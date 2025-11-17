# API Documentation

## Base URL
```
http://localhost:8000
```

## Endpoints

### 1. 주차장 목록 조회

**GET** `/parking-lots`

서울시 OpenAPI를 호출하여 주차장 목록을 조회합니다.

#### Query Parameters

| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|--------|------|
| `start_index` | integer | 선택 | 1 | 시작 인덱스 (1-based) |
| `end_index` | integer | 선택 | 5 | 종료 인덱스 (최대 1000) |
| `addr` | string | 선택 | - | 주소 필터 (서울 API에 전달) |
| `pklt_cd` | string | 선택 | - | 주차장 코드 필터 |
| `prk_now_info_pvsn_yn` | string | 선택 | - | 주차현황 정보 제공여부 (0, 1, 2, 3) |
| `pklt_knd_nm` | string | 선택 | - | 주차장 종류명 필터 (클라이언트 측) |
| `oper_se_nm` | string | 선택 | - | 운영구분명 필터 (클라이언트 측) |
| `chgd_free_nm` | string | 선택 | - | 유무료구분명 필터 (클라이언트 측) |

#### Response

```json
{
  "total": 5,
  "data": [
    {
      "pklt_nm": "초안산근린공원주차장(구)",
      "addr": "도봉구 창동 24-0",
      "pklt_cd": "1010089",
      "pklt_knd": "NW",
      "pklt_knd_nm": "노외 주차장",
      "oper_se": "1",
      "oper_se_nm": "시간제 주차장",
      "telno": null,
      "prk_now_info_pvsn_yn": "0",
      "prk_now_info_pvsn_yn_nm": "미연계중",
      "tpkct": 71,
      "chgd_free_se": "Y",
      "chgd_free_nm": "유료",
      "nght_free_opn_yn": "N",
      "nght_free_opn_yn_name": "야간 미개방",
      "wd_oper_bgng_tm": "0900",
      "wd_oper_end_tm": "1900",
      "we_oper_bgng_tm": "0900",
      "we_oper_end_tm": "1900",
      "lhldy_bgng": "0900",
      "lhldy": "1900",
      "last_data_sync_tm": "2022-01-12 15:16:35",
      "sat_chgd_free_se": "N",
      "sat_chgd_free_nm": "무료",
      "lhldy_yn": "N",
      "lhldy_nm": "무료",
      "mntl_cmut_crg": "0",
      "crb_pklt_mng_group_no": null,
      "prk_crg": 0,
      "prk_hm": null,
      "add_crg": 300,
      "add_unit_tm_mnt": 10,
      "bus_prk_crg": 0,
      "bus_prk_hm": 0,
      "bus_prk_add_hm": 0,
      "bus_prk_add_crg": 0,
      "dly_max_crg": 0,
      "lat": null,
      "lot": null
    }
  ]
}
```

#### Example

```bash
# 기본 조회
GET /parking-lots?start_index=1&end_index=10

# 강남구 주차장 검색
GET /parking-lots?start_index=1&end_index=100&addr=강남

# 유료 주차장만 필터링
GET /parking-lots?start_index=1&end_index=100&chgd_free_nm=유료
```

---

### 2. 주차장 코드로 조회

**GET** `/parking-lots/{pklt_cd}`

주차장 코드로 특정 주차장 정보를 조회합니다.

#### Path Parameters

| 파라미터 | 타입 | 필수 | 설명 |
|---------|------|------|------|
| `pklt_cd` | string | 필수 | 주차장 코드 |

#### Response

```json
{
  "pklt_nm": "압구정 428 공영주차장(구)",
  "addr": "강남구 압구정동 428-0",
  "pklt_cd": "1033125",
  "pklt_knd": "NW",
  "pklt_knd_nm": "노외 주차장",
  "oper_se": "1",
  "oper_se_nm": "시간제 주차장",
  "telno": "02-2176-0971",
  "prk_now_info_pvsn_yn": "1",
  "prk_now_info_pvsn_yn_nm": "현재~20분이내 연계데이터 존재(현재 주차대수 표현)",
  "tpkct": 344,
  "chgd_free_se": "Y",
  "chgd_free_nm": "유료",
  "nght_free_opn_yn": "N",
  "nght_free_opn_yn_name": "야간 미개방",
  "wd_oper_bgng_tm": "0900",
  "wd_oper_end_tm": "2100",
  "we_oper_bgng_tm": "0900",
  "we_oper_end_tm": "2100",
  "lhldy_bgng": "0900",
  "lhldy": "2100",
  "last_data_sync_tm": "2020-07-07 18:25:48",
  "sat_chgd_free_se": "N",
  "sat_chgd_free_nm": "무료",
  "lhldy_yn": "N",
  "lhldy_nm": "무료",
  "mntl_cmut_crg": "200000",
  "crb_pklt_mng_group_no": null,
  "prk_crg": 400,
  "prk_hm": 5,
  "add_crg": 400,
  "add_unit_tm_mnt": 5,
  "bus_prk_crg": 0,
  "bus_prk_hm": 0,
  "bus_prk_add_hm": 0,
  "bus_prk_add_crg": 0,
  "dly_max_crg": null,
  "lat": null,
  "lot": null
}
```

#### Example

```bash
GET /parking-lots/1033125
```

#### Error Response

```json
{
  "detail": "Parking lot not found"
}
```
Status: `404 Not Found`

---

### 3. 주차장명으로 검색

**GET** `/parking-lots/search/name`

주차장명으로 검색합니다 (부분 일치).

#### Query Parameters

| 파라미터 | 타입 | 필수 | 기본값 | 설명 |
|---------|------|------|--------|------|
| `name` | string | 필수 | - | 검색할 주차장명 |
| `start_index` | integer | 선택 | 1 | 시작 인덱스 |
| `end_index` | integer | 선택 | 1000 | 종료 인덱스 (최대 1000) |

#### Response

```json
{
  "total": 2,
  "data": [
    {
      "pklt_nm": "압구정 428 공영주차장(구)",
      ...
    }
  ]
}
```

#### Example

```bash
GET /parking-lots/search/name?name=압구정&start_index=1&end_index=100
```

---

## 필드 설명

### 주요 필드

| 필드명 | 타입 | 설명 |
|--------|------|------|
| `pklt_nm` | string | 주차장명 |
| `addr` | string | 주소 |
| `pklt_cd` | string | 주차장 코드 |
| `pklt_knd_nm` | string | 주차장 종류명 (노상 주차장, 노외 주차장 등) |
| `oper_se_nm` | string | 운영구분명 (시간제 주차장 등) |
| `tpkct` | integer | 총 주차면 |
| `chgd_free_nm` | string | 유무료구분명 (유료, 무료) |
| `wd_oper_bgng_tm` | string | 평일 운영 시작시각 (HHMM 형식) |
| `wd_oper_end_tm` | string | 평일 운영 종료시각 (HHMM 형식) |
| `lat` | float | 위도 |
| `lot` | float | 경도 |

### 주차현황 정보 제공여부 (`prk_now_info_pvsn_yn`)

- `0`: 미연계중
- `1`: 현재~20분이내 연계데이터 존재 (현재 주차대수 표현)
- `2`: 20~120분이내 연계데이터 존재 (정보수집중)
- `3`: 120~2일이내 연계데이터 존재 (통신점검중)

---

## 에러 처리

### 404 Not Found
```json
{
  "detail": "Parking lot not found"
}
```

### 500 Internal Server Error
```json
{
  "detail": "Error message"
}
```

---

## 주의사항

- 한 번에 최대 1000건까지 조회 가능 (`end_index - start_index + 1 <= 1000`)
- 서울시 OpenAPI 응답에 따라 일부 필드가 `null`일 수 있습니다
- 페이지네이션은 `start_index`와 `end_index`로 제어합니다
