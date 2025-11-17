# Seoul Public Parking Lot API

서울시 공영주차장 정보를 제공하는 FastAPI 기반 REST API (서울시 OpenAPI 호출)

## 설치 및 실행

```bash
pip install -r requirements.txt

# .env 파일 생성 후 인증키 설정
echo "SEOUL_API_KEY=your_api_key_here" > .env

# 서버 실행
uvicorn main:app --reload
```

API 문서: http://localhost:8000/docs

## 주요 엔드포인트

- `GET /parking-lots` - 주차장 목록 조회
- `GET /parking-lots/{pklt_cd}` - 주차장 코드로 조회
- `GET /parking-lots/search/name?name={name}` - 주차장명 검색
