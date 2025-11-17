import { useEffect, useState, useCallback, useRef } from "react";
import { Search, Filter, Loader2, MapPin, Navigation } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ParkingCard from "./ParkingCard";
import type { ParkingLot } from "@shared/parking-types";
import { getParkingLots, searchParkingLots, type ParkingListResponse } from "@/services/parkingData";

interface Location {
  lat: number;
  lng: number;
}

function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

export default function ParkingList() {
  const [lots, setLots] = useState<ParkingLot[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedType, setSelectedType] = useState<string | null>(null);
  const [selectedFeeType, setSelectedFeeType] = useState<string | null>(null);
  const [userLocation, setUserLocation] = useState<Location | null>(null);
  const [locationError, setLocationError] = useState<string | null>(null);
  const [useNearby, setUseNearby] = useState(false);
  const [currentEndIndex, setCurrentEndIndex] = useState(100);
  const [hasMore, setHasMore] = useState(false);
  const currentEndIndexRef = useRef(100);

  const getCurrentLocation = useCallback(() => {
    if (!navigator.geolocation) {
      setLocationError("위치 서비스를 지원하지 않습니다");
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          lat: position.coords.latitude,
          lng: position.coords.longitude,
        });
        setLocationError(null);
        setUseNearby(true);
      },
      (error) => {
        setLocationError("위치 정보를 가져올 수 없습니다");
        console.error("Geolocation error:", error);
      }
    );
  }, []);

  const fetchData = useCallback(async (append: boolean = false) => {
    try {
      setLoading(true);

      let startIndex: number;
      let endIndex: number;

      if (append) {
        const currentEnd = currentEndIndexRef.current;
        startIndex = currentEnd + 1;
        endIndex = currentEnd + 100;
      } else {
        startIndex = 1;
        endIndex = 100;
      }

      if (endIndex <= startIndex) {
        setLoading(false);
        setHasMore(false);
        return;
      }

      let response: ParkingListResponse;

      if (searchQuery.trim()) {
        response = await searchParkingLots(searchQuery, startIndex, Math.min(endIndex, 1000));
      } else {
        response = await getParkingLots(startIndex, Math.min(endIndex, 1000), {
          pklt_knd_nm: selectedType === "street" ? "노상 주차장" :
            selectedType === "off-street" ? "노외 주차장" :
              selectedType === "attached" ? "부설주차장" : undefined,
          chgd_free_nm: selectedFeeType === "free" ? "무료" :
            selectedFeeType === "paid" ? "유료" : undefined,
        });
      }

      let processedLots = response.lots;

      if (useNearby && userLocation) {
        processedLots = processedLots
          .filter((lot) => lot.lat !== null && lot.lot !== null)
          .map((lot) => ({
            ...lot,
            distance: calculateDistance(
              userLocation.lat,
              userLocation.lng,
              lot.lat!,
              lot.lot!
            ),
          }))
          .sort((a, b) => (a.distance || 0) - (b.distance || 0))
          .slice(0, 50);
      }

      const requestedCount = endIndex - startIndex + 1;

      if (append) {
        setLots((prev) => {
          const existingIds = new Set(prev.map(lot => lot.pklt_cd).filter(Boolean));

          const newLots = processedLots.filter(lot => {
            if (!lot.pklt_cd) return true;
            const isDuplicate = existingIds.has(lot.pklt_cd);
            return !isDuplicate;
          });

          const updatedLots = [...prev, ...newLots];

          currentEndIndexRef.current = endIndex;
          setCurrentEndIndex(endIndex);

          const actualLoaded = updatedLots.length;
          const hasMoreData = response.total > endIndex && endIndex < 1000;
          setHasMore(hasMoreData);

          return updatedLots;
        });
      } else {
        currentEndIndexRef.current = endIndex;
        setLots(processedLots);
        setCurrentEndIndex(endIndex);

        const hasMoreData = response.total > endIndex && endIndex < 1000;
        setHasMore(hasMoreData);
      }
    } catch (error) {
      console.error("Failed to fetch parking lots:", error);
    } finally {
      setLoading(false);
    }
  }, [searchQuery, selectedType, selectedFeeType, useNearby, userLocation]);

  useEffect(() => {
    currentEndIndexRef.current = 100;
    setCurrentEndIndex(100);
    fetchData(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchQuery, selectedType, selectedFeeType, useNearby, userLocation]);

  // Filter lots based on type and fee (client-side filtering for already loaded data)
  // Remove duplicates based on pklt_cd
  const filteredLots = lots.filter((lot, index, self) => {
    if (lot.pklt_cd) {
      return index === self.findIndex((l) => l.pklt_cd === lot.pklt_cd);
    }
    // For lots without pklt_cd, use index and name combination
    return index === self.findIndex((l, i) =>
      !l.pklt_cd && i === index && l.pklt_nm === lot.pklt_nm
    );
  });

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };


  const typeOptions = [
    { value: "street", label: "노상", color: "bg-blue-100 text-blue-700" },
    { value: "off-street", label: "노외", color: "bg-teal-100 text-teal-700" },
    { value: "attached", label: "부설", color: "bg-purple-100 text-purple-700" },
  ];

  const feeOptions = [
    { value: "free", label: "무료" },
    { value: "paid", label: "유료" },
  ];

  return (
    <div className="space-y-6">
      {/* Stats */}
      <div className="bg-white dark:bg-slate-950 rounded-xl border border-border p-5">
        <div className="flex items-center justify-between">
          <div className="space-y-1">
            <p className="text-sm text-muted-foreground">총 주차장 수</p>
            <p className="text-2xl sm:text-3xl font-bold text-primary">
              {lots.length}개
            </p>
          </div>
          {useNearby && userLocation && (
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setUseNearby(false);
                setUserLocation(null);
              }}
              className="gap-2"
            >
              <MapPin className="w-4 h-4" />
              전체 보기
            </Button>
          )}
        </div>
      </div>

      {/* Location Button and Search Bar */}
      <div className="flex gap-3">
        {!useNearby && (
          <Button
            variant="outline"
            onClick={getCurrentLocation}
            className="gap-2 whitespace-nowrap"
            disabled={!!locationError}
          >
            <Navigation className="w-4 h-4" />
            내 주변 찾기
          </Button>
        )}
        <div className="relative flex-1">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-muted-foreground pointer-events-none" />
          <Input
            placeholder="주차장명, 주소, 구명으로 검색..."
            value={searchQuery}
            onChange={(e) => handleSearch(e.target.value)}
            className="pl-11 h-11 rounded-lg"
          />
        </div>
      </div>

      {locationError && (
        <div className="text-sm text-red-500">{locationError}</div>
      )}

      {useNearby && userLocation && (
        <div className="text-sm text-muted-foreground">
          현재 위치 기준 가까운 주차장 {lots.length}개
        </div>
      )}

      {/* Filters */}
      <div className="space-y-3">
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4 text-muted-foreground" />
          <h3 className="text-sm font-medium text-foreground">필터</h3>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          {/* Clear filters */}
          <Button
            variant={
              !selectedType && !selectedFeeType ? "default" : "outline"
            }
            size="sm"
            onClick={() => {
              setSelectedType(null);
              setSelectedFeeType(null);
            }}
            className="text-xs h-9"
          >
            전체
          </Button>

          {/* Type filters */}
          {typeOptions.map((option) => (
            <Button
              key={option.value}
              variant={selectedType === option.value ? "default" : "outline"}
              size="sm"
              onClick={() =>
                setSelectedType(
                  selectedType === option.value ? null : option.value
                )
              }
              className="text-xs h-9"
            >
              {option.label}
            </Button>
          ))}

          {/* Fee filters */}
          {feeOptions.map((option) => (
            <Button
              key={option.value}
              variant={selectedFeeType === option.value ? "default" : "outline"}
              size="sm"
              onClick={() =>
                setSelectedFeeType(
                  selectedFeeType === option.value ? null : option.value
                )
              }
              className="text-xs h-9"
            >
              {option.label}
            </Button>
          ))}
        </div>
      </div>

      {/* Results Count */}
      <div className="text-sm text-muted-foreground">
        {searchQuery && (
          <p>
            검색결과: <span className="font-semibold">{filteredLots.length}</span>
            개
          </p>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center py-12 gap-4">
          <Loader2 className="w-8 h-8 text-primary animate-spin" />
          <p className="text-sm text-muted-foreground">주차장 정보 로딩 중...</p>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredLots.length === 0 && (
        <div className="flex flex-col items-center justify-center py-12 gap-3">
          <MapPin className="w-12 h-12 text-muted-foreground opacity-50" />
          <div className="text-center space-y-1">
            <p className="font-medium text-foreground">
              {searchQuery
                ? "검색 결과가 ��습니다"
                : "주차장 정보를 찾을 수 없습니다"}
            </p>
            <p className="text-sm text-muted-foreground">
              {searchQuery
                ? "다른 검색어를 시도해보세요"
                : "나중에 다시 시도해주세요"}
            </p>
          </div>
        </div>
      )}

      {/* Parking List Grid */}
      {!loading && filteredLots.length > 0 && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fade-in">
            {filteredLots.map((lot, index) => (
              <ParkingCard
                key={lot.pklt_cd ? `parking-${lot.pklt_cd}` : `parking-${index}-${lot.pklt_nm}`}
                parking={lot}
              />
            ))}
          </div>

          {/* Load More Button */}
          {hasMore && !useNearby && (
            <div className="flex justify-center pt-6">
              <Button
                variant="outline"
                onClick={() => {
                  fetchData(true);
                }}
                disabled={loading}
                className="gap-2"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    로딩 중...
                  </>
                ) : (
                  "더 보기"
                )}
              </Button>
            </div>
          )}
        </>
      )}

    </div>
  );
}
