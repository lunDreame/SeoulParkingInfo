import logging
from typing import Optional
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from models import ParkingLot, ParkingLotResponse
from seoul_api import call_seoul_api, get_all_parking_lots

logging.basicConfig(
    level=logging.INFO,
    format='%(asctime)s - %(name)s - %(levelname)s - %(message)s'
)
logger = logging.getLogger(__name__)

app = FastAPI(
    title="Seoul Public Parking Lot API",
    description="API for Seoul public parking lot information (calls Seoul OpenAPI)",
    version="1.0.0"
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/", tags=["Health"])
async def root():
    """Health check endpoint"""
    return {"message": "Seoul Public Parking Lot API", "status": "running"}


@app.get("/parking-lots", response_model=ParkingLotResponse, tags=["Parking Lots"])
async def get_parking_lots(
    start_index: int = Query(1, ge=1, description="Start index (1-based, for Seoul API)"),
    end_index: int = Query(5, ge=1, le=1000, description="End index (1-based, max 1000 per request)"),
    addr: Optional[str] = Query(None, description="Filter by address (passed to Seoul API)"),
    pklt_cd: Optional[str] = Query(None, description="Filter by parking lot code (passed to Seoul API)"),
    prk_now_info_pvsn_yn: Optional[str] = Query(None, description="Filter by real-time info availability (0, 1, 2, 3)"),
    pklt_knd_nm: Optional[str] = Query(None, description="Filter by parking lot type name (client-side filter)"),
    oper_se_nm: Optional[str] = Query(None, description="Filter by operation type name (client-side filter)"),
    chgd_free_nm: Optional[str] = Query(None, description="Filter by charge/free type name (client-side filter)")
):
    """
    Get list of parking lots by calling Seoul OpenAPI
    
    - **start_index**: Start index for Seoul API (1-based)
    - **end_index**: End index for Seoul API (1-based, max 1000)
    - **addr**: Filter by address (passed to Seoul API)
    - **pklt_cd**: Filter by parking lot code (passed to Seoul API)
    - **prk_now_info_pvsn_yn**: Filter by real-time info availability (0, 1, 2, 3)
    - **pklt_knd_nm**: Client-side filter by parking lot type name
    - **oper_se_nm**: Client-side filter by operation type name
    - **chgd_free_nm**: Client-side filter by charge/free type name
    """
    try:
        result = call_seoul_api(
            start_index=start_index,
            end_index=end_index,
            addr=addr,
            pklt_cd=pklt_cd,
            prk_now_info_pvsn_yn=prk_now_info_pvsn_yn
        )
        
        filtered_data = result['data']
        
        if pklt_knd_nm:
            filtered_data = [p for p in filtered_data if p.get('pklt_knd_nm') == pklt_knd_nm]
            logger.info(f"Filtered by parking lot type '{pklt_knd_nm}': {len(filtered_data)} results")
        
        if oper_se_nm:
            filtered_data = [p for p in filtered_data if p.get('oper_se_nm') == oper_se_nm]
            logger.info(f"Filtered by operation type '{oper_se_nm}': {len(filtered_data)} results")
        
        if chgd_free_nm:
            filtered_data = [p for p in filtered_data if p.get('chgd_free_nm') == chgd_free_nm]
            logger.info(f"Filtered by charge type '{chgd_free_nm}': {len(filtered_data)} results")
        
        parking_lot_models = []
        for item in filtered_data:
            try:
                parking_lot_models.append(ParkingLot(**item))
            except Exception as e:
                logger.warning(f"Failed to parse parking lot item: {e}")
                continue
        
        return ParkingLotResponse(total=len(filtered_data), data=parking_lot_models)
    
    except Exception as e:
        logger.error(f"Error retrieving parking lots: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/parking-lots/{pklt_cd}", response_model=ParkingLot, tags=["Parking Lots"])
async def get_parking_lot_by_code(pklt_cd: str):
    """
    Get parking lot information by parking lot code (calls Seoul OpenAPI)
    
    - **pklt_cd**: Parking lot code
    """
    try:
        result = call_seoul_api(
            start_index=1,
            end_index=1,
            pklt_cd=pklt_cd
        )
        
        if not result['data']:
            logger.warning(f"Parking lot not found: {pklt_cd}")
            raise HTTPException(status_code=404, detail="Parking lot not found")
        
        return ParkingLot(**result['data'][0])
    
    except HTTPException:
        raise
    except Exception as e:
        logger.error(f"Error retrieving parking lot: {e}")
        raise HTTPException(status_code=500, detail=str(e))


@app.get("/parking-lots/search/name", response_model=ParkingLotResponse, tags=["Parking Lots"])
async def search_parking_lots_by_name(
    name: str = Query(..., description="Parking lot name to search (partial match)"),
    start_index: int = Query(1, ge=1, description="Start index for Seoul API"),
    end_index: int = Query(1000, ge=1, le=1000, description="End index for Seoul API")
):
    """
    Search parking lots by name (calls Seoul API and filters client-side)
    
    - **name**: Parking lot name to search (partial match)
    - **start_index**: Start index for Seoul API
    - **end_index**: End index for Seoul API
    """
    try:
        result = call_seoul_api(
            start_index=start_index,
            end_index=end_index
        )
        
        filtered_data = [
            p for p in result['data']
            if p.get('pklt_nm') and name in p.get('pklt_nm', '')
        ]
        
        logger.info(f"Searched by name '{name}': {len(filtered_data)} results")
        
        parking_lot_models = []
        for item in filtered_data:
            try:
                parking_lot_models.append(ParkingLot(**item))
            except Exception as e:
                logger.warning(f"Failed to parse parking lot item: {e}")
                continue
        
        return ParkingLotResponse(total=len(filtered_data), data=parking_lot_models)
    
    except Exception as e:
        logger.error(f"Error searching parking lots: {e}")
        raise HTTPException(status_code=500, detail=str(e))


if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000, reload=True)
