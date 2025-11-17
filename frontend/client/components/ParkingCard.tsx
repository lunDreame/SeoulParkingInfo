import { Link } from "react-router-dom";
import { MapPin, Phone, Clock, AlertCircle } from "lucide-react";
import type { ParkingLot } from "@shared/parking-types";
import { cn } from "@/lib/utils";

interface ParkingCardProps {
  parking: ParkingLot;
}

export default function ParkingCard({ parking }: ParkingCardProps) {
  const getTypeColor = (typeName: string | null) => {
    if (!typeName) return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200";
    
    if (typeName.includes("노상")) {
      return "bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-200";
    }
    if (typeName.includes("노외")) {
      return "bg-teal-100 text-teal-700 dark:bg-teal-900 dark:text-teal-200";
    }
    if (typeName.includes("부설")) {
      return "bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-200";
    }
    return "bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-200";
  };

  const getFeeColor = (feeType: string | null) => {
    return feeType === "무료"
      ? "text-green-600 dark:text-green-400"
      : "text-orange-600 dark:text-orange-400";
  };

  const formatTime = (time: string | null) => {
    if (!time || time.length !== 4) return "-";
    return `${time.substring(0, 2)}:${time.substring(2)}`;
  };

  const hasRealTimeInfo = parking.prk_now_info_pvsn_yn === "1";

  return (
    <Link
      to={`/parking/${parking.pklt_cd}`}
      className="group bg-white dark:bg-slate-950 rounded-xl border border-border hover:border-primary/50 dark:hover:border-primary/30 hover:shadow-lg transition-all duration-300 overflow-hidden"
    >
      <div className="p-5 space-y-4">
        {/* Header */}
        <div className="space-y-2">
          <div className="flex items-start justify-between gap-2">
            <h3 className="font-semibold text-lg text-foreground line-clamp-2 flex-1 group-hover:text-primary transition-colors">
              {parking.pklt_nm || "주차장명 없음"}
            </h3>
            {parking.pklt_knd_nm && (
              <span
                className={cn(
                  "text-xs font-medium px-2.5 py-1 rounded-full whitespace-nowrap",
                  getTypeColor(parking.pklt_knd_nm)
                )}
              >
                {parking.pklt_knd_nm}
              </span>
            )}
          </div>

          {/* Address */}
          {parking.addr && (
            <div className="flex items-start gap-2 text-sm text-muted-foreground">
              <MapPin className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span className="line-clamp-2">{parking.addr}</span>
            </div>
          )}

          {/* Distance */}
          {parking.distance !== undefined && (
            <div className="text-xs text-primary font-medium">
              거리: {parking.distance.toFixed(1)}km
            </div>
          )}
        </div>

        {/* Real-time Info Status */}
        {!hasRealTimeInfo && (
          <div className="flex items-center gap-2 text-xs text-muted-foreground">
            <AlertCircle className="w-4 h-4" />
            {parking.prk_now_info_pvsn_yn_nm || "실시간 정보 미제공"}
          </div>
        )}

        {/* Info Grid */}
        <div className="grid grid-cols-2 gap-3">
          {/* Fee Type */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">요금:</span>
            <span className={cn("text-sm font-medium", getFeeColor(parking.chgd_free_nm))}>
              {parking.chgd_free_nm || "-"}
            </span>
          </div>

          {/* Total Spaces */}
          <div className="flex items-center gap-2">
            <span className="text-xs text-muted-foreground">규모:</span>
            <span className="text-sm font-medium text-foreground">
              {parking.tpkct || 0}면
            </span>
          </div>

          {/* Operating Hours */}
          {parking.wd_oper_bgng_tm && parking.wd_oper_end_tm && (
            <div className="col-span-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Clock className="w-4 h-4 flex-shrink-0" />
              <span className="truncate">
                평일: {formatTime(parking.wd_oper_bgng_tm)} ~{" "}
                {formatTime(parking.wd_oper_end_tm)}
              </span>
            </div>
          )}

          {/* Phone */}
          {parking.telno && (
            <div className="col-span-2 flex items-center gap-2 text-xs text-muted-foreground">
              <Phone className="w-4 h-4 flex-shrink-0" />
              <span className="break-all">{parking.telno}</span>
            </div>
          )}
        </div>

        {/* Night Free Opening Badge */}
        {parking.nght_free_opn_yn === "Y" && (
          <div className="pt-2 border-t border-border">
            <span className="inline-block text-xs font-medium px-2 py-1 bg-accent/10 text-accent rounded-full">
              {parking.nght_free_opn_yn_name || "야간 무료 개방"}
            </span>
          </div>
        )}
      </div>
    </Link>
  );
}
