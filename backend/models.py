from typing import Optional
from pydantic import BaseModel, Field


class ParkingLot(BaseModel):
    """Parking lot information model"""
    pklt_nm: Optional[str] = Field(None, description="주차장명")
    addr: Optional[str] = Field(None, description="주소")
    pklt_cd: Optional[str] = Field(None, description="주차장코드")
    pklt_knd: Optional[str] = Field(None, description="주차장 종류")
    pklt_knd_nm: Optional[str] = Field(None, description="주차장 종류명")
    oper_se: Optional[str] = Field(None, description="운영구분")
    oper_se_nm: Optional[str] = Field(None, description="운영구분명")
    telno: Optional[str] = Field(None, description="전화번호")
    prk_now_info_pvsn_yn: Optional[str] = Field(None, description="주차현황 정보 제공여부")
    prk_now_info_pvsn_yn_nm: Optional[str] = Field(None, description="주차현황 정보 제공여부명")
    tpkct: Optional[int] = Field(None, description="총 주차면")
    chgd_free_se: Optional[str] = Field(None, description="유무료구분")
    chgd_free_nm: Optional[str] = Field(None, description="유무료구분명")
    nght_free_opn_yn: Optional[str] = Field(None, description="야간무료개방여부")
    nght_free_opn_yn_name: Optional[str] = Field(None, description="야간무료개방여부명")
    wd_oper_bgng_tm: Optional[str] = Field(None, description="평일 운영 시작시각(HHMM)")
    wd_oper_end_tm: Optional[str] = Field(None, description="평일 운영 종료시각(HHMM)")
    we_oper_bgng_tm: Optional[str] = Field(None, description="주말 운영 시작시각(HHMM)")
    we_oper_end_tm: Optional[str] = Field(None, description="주말 운영 종료시각(HHMM)")
    lhldy_bgng: Optional[str] = Field(None, description="공휴일 운영 시작시각(HHMM)")
    lhldy: Optional[str] = Field(None, description="공휴일 운영 종료시각(HHMM)")
    last_data_sync_tm: Optional[str] = Field(None, description="최종데이터 동기화 시간")
    sat_chgd_free_se: Optional[str] = Field(None, description="토요일 유,무료 구분")
    sat_chgd_free_nm: Optional[str] = Field(None, description="토요일 유,무료 구분명")
    lhldy_yn: Optional[str] = Field(None, description="공휴일 유,무료 구분")
    lhldy_nm: Optional[str] = Field(None, description="공휴일 유,무료 구분명")
    mntl_cmut_crg: Optional[str] = Field(None, description="월 정기권 금액")
    crb_pklt_mng_group_no: Optional[str] = Field(None, description="노상 주차장 관리그룹번호")
    prk_crg: Optional[int] = Field(None, description="기본 주차 요금")
    prk_hm: Optional[int] = Field(None, description="기본 주차 시간(분 단위)")
    add_crg: Optional[int] = Field(None, description="추가 단위 요금")
    add_unit_tm_mnt: Optional[int] = Field(None, description="추가 단위 시간(분 단위)")
    bus_prk_crg: Optional[int] = Field(None, description="버스 기본 주차 요금")
    bus_prk_hm: Optional[int] = Field(None, description="버스 기본 주차 시간(분 단위)")
    bus_prk_add_hm: Optional[int] = Field(None, description="버스 추가 단위 시간(분 단위)")
    bus_prk_add_crg: Optional[int] = Field(None, description="버스 추가 단위 요금")
    dly_max_crg: Optional[int] = Field(None, description="일 최대 요금")
    lat: Optional[float] = Field(None, description="위도")
    lot: Optional[float] = Field(None, description="경도")


class ParkingLotResponse(BaseModel):
    """Response model for parking lot list"""
    total: int
    data: list[ParkingLot]
