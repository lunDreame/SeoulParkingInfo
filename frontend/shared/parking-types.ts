export interface ParkingLot {
  pklt_nm: string | null;
  addr: string | null;
  pklt_cd: string | null;
  pklt_knd: string | null;
  pklt_knd_nm: string | null;
  oper_se: string | null;
  oper_se_nm: string | null;
  telno: string | null;
  prk_now_info_pvsn_yn: string | null;
  prk_now_info_pvsn_yn_nm: string | null;
  tpkct: number | null;
  chgd_free_se: string | null;
  chgd_free_nm: string | null;
  nght_free_opn_yn: string | null;
  nght_free_opn_yn_name: string | null;
  wd_oper_bgng_tm: string | null;
  wd_oper_end_tm: string | null;
  we_oper_bgng_tm: string | null;
  we_oper_end_tm: string | null;
  lhldy_bgng: string | null;
  lhldy: string | null;
  last_data_sync_tm: string | null;
  sat_chgd_free_se: string | null;
  sat_chgd_free_nm: string | null;
  lhldy_yn: string | null;
  lhldy_nm: string | null;
  mntl_cmut_crg: string | null;
  crb_pklt_mng_group_no: string | null;
  prk_crg: number | null;
  prk_hm: number | null;
  add_crg: number | null;
  add_unit_tm_mnt: number | null;
  bus_prk_crg: number | null;
  bus_prk_hm: number | null;
  bus_prk_add_hm: number | null;
  bus_prk_add_crg: number | null;
  dly_max_crg: number | null;
  lat: number | null;
  lot: number | null;
  distance?: number;
}

export interface ParkingLotResponse {
    total: number;
    data: ParkingLot[];
}

