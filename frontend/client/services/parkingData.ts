import type { ParkingLot, ParkingLotResponse } from "@shared/parking-types";
import { getParkingLots as apiGetParkingLots, getParkingLotByCode, searchParkingLotsByName } from "./api";

export interface ParkingListResponse {
  lots: ParkingLot[];
  total: number;
  lastUpdated: string;
}

export async function getParkingLots(
  startIndex: number = 1,
  endIndex: number = 100,
  filters?: {
    addr?: string;
    pklt_knd_nm?: string;
    oper_se_nm?: string;
    chgd_free_nm?: string;
  }
): Promise<ParkingListResponse> {
  const response = await apiGetParkingLots({
    start_index: startIndex,
    end_index: endIndex,
    addr: filters?.addr,
    pklt_knd_nm: filters?.pklt_knd_nm,
    oper_se_nm: filters?.oper_se_nm,
    chgd_free_nm: filters?.chgd_free_nm,
  });

  return {
    lots: response.data,
    total: response.total,
    lastUpdated: new Date().toISOString(),
  };
}

export async function getParkingLotById(pklt_cd: string): Promise<ParkingLot | null> {
  try {
    const parking = await getParkingLotByCode(pklt_cd);
    return parking;
  } catch (error) {
    console.error("Failed to fetch parking lot:", error);
    return null;
  }
}

export async function searchParkingLots(
  query: string,
  startIndex: number = 1,
  endIndex: number = 1000
): Promise<ParkingListResponse> {
  const response = await searchParkingLotsByName({
    name: query,
    start_index: startIndex,
    end_index: endIndex,
  });

  return {
    lots: response.data,
    total: response.total,
    lastUpdated: new Date().toISOString(),
  };
}
