import type { ParkingLot, ParkingLotResponse } from "@shared/parking-types";

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8000";

async function fetchAPI<T>(endpoint: string, options?: RequestInit): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;

    const response = await fetch(url, {
        ...options,
        headers: {
            "Content-Type": "application/json",
            ...options?.headers,
        },
    });

    if (!response.ok) {
        const error = await response.json().catch(() => ({ detail: "Unknown error" }));
        throw new Error(error.detail || `HTTP error! status: ${response.status}`);
    }

    return response.json();
}

export interface GetParkingLotsParams {
    start_index?: number;
    end_index?: number;
    addr?: string;
    pklt_cd?: string;
    prk_now_info_pvsn_yn?: string;
    pklt_knd_nm?: string;
    oper_se_nm?: string;
    chgd_free_nm?: string;
}

export async function getParkingLots(
    params: GetParkingLotsParams = {}
): Promise<ParkingLotResponse> {
    const queryParams = new URLSearchParams();

    if (params.start_index !== undefined) {
        queryParams.append("start_index", params.start_index.toString());
    }
    if (params.end_index !== undefined) {
        queryParams.append("end_index", params.end_index.toString());
    }
    if (params.addr) {
        queryParams.append("addr", params.addr);
    }
    if (params.pklt_cd) {
        queryParams.append("pklt_cd", params.pklt_cd);
    }
    if (params.prk_now_info_pvsn_yn) {
        queryParams.append("prk_now_info_pvsn_yn", params.prk_now_info_pvsn_yn);
    }
    if (params.pklt_knd_nm) {
        queryParams.append("pklt_knd_nm", params.pklt_knd_nm);
    }
    if (params.oper_se_nm) {
        queryParams.append("oper_se_nm", params.oper_se_nm);
    }
    if (params.chgd_free_nm) {
        queryParams.append("chgd_free_nm", params.chgd_free_nm);
    }

    const queryString = queryParams.toString();
    const endpoint = `/parking-lots${queryString ? `?${queryString}` : ""}`;

    return fetchAPI<ParkingLotResponse>(endpoint);
}

export async function getParkingLotByCode(pklt_cd: string): Promise<ParkingLot> {
    return fetchAPI<ParkingLot>(`/parking-lots/${pklt_cd}`);
}

export interface SearchParkingLotsByNameParams {
    name: string;
    start_index?: number;
    end_index?: number;
}

export async function searchParkingLotsByName(
    params: SearchParkingLotsByNameParams
): Promise<ParkingLotResponse> {
    const queryParams = new URLSearchParams();
    queryParams.append("name", params.name);

    if (params.start_index !== undefined) {
        queryParams.append("start_index", params.start_index.toString());
    }
    if (params.end_index !== undefined) {
        queryParams.append("end_index", params.end_index.toString());
    }

    return fetchAPI<ParkingLotResponse>(`/parking-lots/search/name?${queryParams.toString()}`);
}

