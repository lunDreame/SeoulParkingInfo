import { useParams, Link } from "react-router-dom";
import { useEffect, useState } from "react";
import Header from "@/components/Header";
import { ChevronLeft, Loader2, MapPin, Phone, Clock, ParkingCircle, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ParkingLot } from "@shared/parking-types";
import { getParkingLotById } from "@/services/parkingData";

export default function ParkingDetail() {
  const { id } = useParams<{ id: string }>();
  const [parking, setParking] = useState<ParkingLot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      if (!id) return;

      try {
        setLoading(true);
        const data = await getParkingLotById(id);
        if (data) {
          setParking(data);
        } else {
          setError(true);
        }
      } catch (err) {
        console.error("Failed to fetch parking lot:", err);
        setError(true);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex items-center justify-center">
          <div className="flex flex-col items-center gap-4">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-muted-foreground">로딩 중...</p>
          </div>
        </main>
      </div>
    );
  }

  if (error || !parking) {
    return (
      <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
        <Header />
        <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <Link to="/">
            <Button variant="outline" className="gap-2 mb-8">
              <ChevronLeft className="w-4 h-4" />
              뒤로가기
            </Button>
          </Link>

          <div className="flex flex-col items-center justify-center py-12 gap-3 text-center">
            <AlertCircle className="w-12 h-12 text-muted-foreground opacity-50" />
            <div className="space-y-1">
              <p className="font-medium text-foreground">주차장을 찾을 수 없습니다</p>
              <p className="text-sm text-muted-foreground">존재하지 않는 주차장이거나 삭제되었을 수 있습니다.</p>
            </div>
          </div>
        </main>
      </div>
    );
  }

  const hasRealTimeInfo = parking.prk_now_info_pvsn_yn === "1";

  const getTypeLabel = () => {
    return parking.pklt_knd_nm || "주차장";
  };

  const formatTime = (time: string | null) => {
    if (!time || time.length !== 4) return "-";
    return `${time.substring(0, 2)}:${time.substring(2)}`;
  };

  const getUpdateTime = (timeString: string | null) => {
    if (!timeString) return "-";
    try {
      const date = new Date(timeString);
      return date.toLocaleString("ko-KR");
    } catch {
      return timeString;
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-background to-secondary/20">
      <Header />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Back Button */}
        <Link to="/">
          <Button variant="outline" className="gap-2 mb-8">
            <ChevronLeft className="w-4 h-4" />
            뒤로가기
          </Button>
        </Link>

        {/* Main Content */}
        <div className="space-y-6">
          {/* Header */}
          <div className="space-y-3">
            <div className="flex items-start gap-3">
              <h1 className="text-3xl sm:text-4xl font-bold text-foreground">
                {parking.pklt_nm || "주차장명 없음"}
              </h1>
              {parking.pklt_knd_nm && (
                <span className="inline-block px-3 py-1 rounded-full text-sm font-medium bg-primary/10 text-primary whitespace-nowrap">
                  {getTypeLabel()}
                </span>
              )}
            </div>

            {parking.addr && (
              <div className="flex items-center gap-2 text-muted-foreground">
                <MapPin className="w-5 h-5 flex-shrink-0" />
                <span>{parking.addr}</span>
              </div>
            )}
          </div>

          {/* Real-time Status */}
          <div className="bg-white dark:bg-slate-950 rounded-xl border border-border p-6 space-y-4">
            <h2 className="text-xl font-semibold text-foreground">주차 현황</h2>

            {hasRealTimeInfo ? (
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-green-600 dark:text-green-500 flex-shrink-0" />
                  <p className="text-sm text-green-700 dark:text-green-200">
                    {parking.prk_now_info_pvsn_yn_nm || "실시간 정보 제공 중"}
                  </p>
                </div>
                <p className="text-xs text-muted-foreground">
                  총 주차면: {parking.tpkct || 0}면
                </p>
              </div>
            ) : (
              <div className="flex items-center gap-3 p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                <AlertCircle className="w-5 h-5 text-yellow-600 dark:text-yellow-500 flex-shrink-0" />
                <p className="text-sm text-yellow-700 dark:text-yellow-200">
                  {parking.prk_now_info_pvsn_yn_nm || "실시간 주차 현황 정보를 제공하지 않습니다."}
                </p>
              </div>
            )}
          </div>

          {/* Information Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Operating Hours */}
            <div className="bg-white dark:bg-slate-950 rounded-xl border border-border p-6 space-y-4">
              <h2 className="text-lg font-semibold text-foreground flex items-center gap-2">
                <Clock className="w-5 h-5" />
                운영시간
              </h2>

              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    평일
                  </p>
                  <p className="text-base font-medium text-foreground">
                    {formatTime(parking.wd_oper_bgng_tm)} ~{" "}
                    {formatTime(parking.wd_oper_end_tm)}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    주말
                  </p>
                  <p className="text-base font-medium text-foreground">
                    {formatTime(parking.we_oper_bgng_tm)} ~{" "}
                    {formatTime(parking.we_oper_end_tm)}
                  </p>
                </div>
              </div>
            </div>

            {/* Fee Information */}
            <div className="bg-white dark:bg-slate-950 rounded-xl border border-border p-6 space-y-4">
              <h2 className="text-lg font-semibold text-foreground">
                요금 정보
              </h2>

              <div className="space-y-3">
                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    유무료 구분
                  </p>
                  <p className="text-base font-medium text-foreground">
                    {parking.chgd_free_nm || "-"}
                  </p>
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-1">
                    야간 무료 개방
                  </p>
                  <p className="text-base font-medium text-foreground">
                    {parking.nght_free_opn_yn_name || "-"}
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Detailed Information */}
          <div className="bg-white dark:bg-slate-950 rounded-xl border border-border p-6 space-y-4">
            <h2 className="text-lg font-semibold text-foreground">상세 정보</h2>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  주차장명
                </p>
                <p className="text-base text-foreground">{parking.pklt_nm || "-"}</p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  주차장 코드
                </p>
                <p className="text-base text-foreground font-mono">
                  {parking.pklt_cd || "-"}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  운영 구분
                </p>
                <p className="text-base text-foreground">
                  {parking.oper_se_nm || "-"}
                </p>
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-1">
                  총 주차 면수
                </p>
                <p className="text-base text-foreground">
                  {parking.tpkct || 0}면
                </p>
              </div>

              {parking.addr && (
                <div className="md:col-span-2">
                  <p className="text-sm text-muted-foreground mb-1">
                    주소
                  </p>
                  <p className="text-base text-foreground">{parking.addr}</p>
                </div>
              )}

              {parking.telno && (
                <div className="md:col-span-2">
                  <p className="text-sm text-muted-foreground mb-1">
                    연락처
                  </p>
                  <p className="text-base text-foreground font-mono">
                    {parking.telno}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Disclaimer */}
          <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
            <p className="text-sm text-blue-900 dark:text-blue-100 flex items-start gap-2">
              <img
                src="https://cdn-icons-png.flaticon.com/64/7420/7420995.png"
                alt="정보"
                className="w-4 h-4 flex-shrink-0 mt-0.5"
              />
              제공되는 정보는 일반시민이 이용가능한 공영, 공공 부설주차장을 안내하고 있으며, 주차장 여건에 따라 실제 정보와 다를 수 있습니다.
            </p>
          </div>
        </div>
      </main>
    </div>
  );
}
