import os
import logging
import httpx
from typing import Optional, Dict, List
from xml.etree import ElementTree as ET
from dotenv import load_dotenv

load_dotenv()

logger = logging.getLogger(__name__)

SEOUL_API_BASE_URL = "http://openapi.seoul.go.kr:8088"
API_KEY = os.getenv("SEOUL_API_KEY", "")


def parse_xml_response(xml_content: str) -> Dict:
    """Parse XML response from Seoul OpenAPI"""
    try:
        root = ET.fromstring(xml_content)
        
        result_code = root.find(".//CODE")
        result_message = root.find(".//MESSAGE")
        
        code = result_code.text if result_code is not None else None
        message = result_message.text if result_message is not None else None
        
        if code != "INFO-000":
            error_msg = f"API Error: {code} - {message}"
            logger.error(error_msg)
            raise Exception(error_msg)
        
        list_total_count = root.find(".//list_total_count")
        total_count = int(list_total_count.text) if list_total_count is not None else 0
        
        rows = root.findall(".//row")
        data = []
        seen_ids = set()
        
        for row in rows:
            item = {}
            for child in row:
                tag = child.tag.lower()
                text = child.text.strip() if child.text else None
                
                if text and text != '':
                    if tag in ['tpkct', 'prk_crg', 'prk_hm', 'add_crg', 'add_unit_tm_mnt', 
                              'bus_prk_crg', 'bus_prk_hm', 'bus_prk_add_hm', 'bus_prk_add_crg', 
                              'dly_max_crg']:
                        try:
                            item[tag] = int(text) if text else None
                        except (ValueError, TypeError):
                            item[tag] = None
                    elif tag == 'mntl_cmut_crg':
                        try:
                            item[tag] = str(int(text)) if text else None
                        except (ValueError, TypeError):
                            item[tag] = None
                    elif tag in ['lat', 'lot']:
                        try:
                            item[tag] = float(text) if text else None
                        except (ValueError, TypeError):
                            item[tag] = None
                    else:
                        item[tag] = text
                else:
                    item[tag] = None
            
            pklt_cd = item.get('pklt_cd')
            if pklt_cd and pklt_cd in seen_ids:
                continue
            
            if pklt_cd:
                seen_ids.add(pklt_cd)
            
            data.append(item)
        
        return {
            "total": total_count,
            "data": data,
            "code": code,
            "message": message
        }
    
    except ET.ParseError as e:
        logger.error(f"XML parsing error: {e}")
        raise Exception(f"Failed to parse XML response: {e}")
    except Exception as e:
        logger.error(f"Error parsing response: {e}")
        raise


def call_seoul_api(
    start_index: int = 1,
    end_index: int = 5,
    addr: Optional[str] = None,
    pklt_cd: Optional[str] = None,
    prk_now_info_pvsn_yn: Optional[str] = None
) -> Dict:
    """
    Call Seoul OpenAPI to get parking lot information
    
    Args:
        start_index: Start index (1-based)
        end_index: End index (1-based, max 1000 per request)
        addr: Address filter (optional)
        pklt_cd: Parking lot code (optional)
        prk_now_info_pvsn_yn: Real-time info availability (0, 1, 2, 3)
    
    Returns:
        Dictionary containing total count and data list
    """
    if not API_KEY:
        raise Exception("SEOUL_API_KEY environment variable is not set")
    
    url = f"{SEOUL_API_BASE_URL}/{API_KEY}/xml/GetParkInfo/{start_index}/{end_index}"
    
    params = []
    if addr:
        params.append(addr)
    else:
        params.append("")
    
    if pklt_cd:
        params.append(pklt_cd)
    else:
        params.append("")
    
    if prk_now_info_pvsn_yn is not None:
        params.append(prk_now_info_pvsn_yn)
    
    if params:
        url += "/" + "/".join(params)
    
    try:
        logger.info(f"Calling Seoul API: {url}")
        with httpx.Client(timeout=30.0) as client:
            response = client.get(url)
            response.raise_for_status()
            
            result = parse_xml_response(response.text)
            logger.info(f"API call successful: {result['total']} total records, {len(result['data'])} returned")
            return result
    
    except httpx.HTTPError as e:
        logger.error(f"HTTP error calling Seoul API: {e}")
        raise Exception(f"Failed to call Seoul API: {e}")
    except Exception as e:
        logger.error(f"Error calling Seoul API: {e}")
        raise


def get_all_parking_lots(
    addr: Optional[str] = None,
    pklt_cd: Optional[str] = None,
    prk_now_info_pvsn_yn: Optional[str] = None
) -> List[Dict]:
    """
    Get all parking lots by making multiple API calls if needed
    Seoul API limits to 1000 records per request
    """
    all_data = []
    start_index = 1
    batch_size = 1000
    
    while True:
        end_index = start_index + batch_size - 1
        logger.info(f"Fetching records {start_index} to {end_index}")
        
        result = call_seoul_api(
            start_index=start_index,
            end_index=end_index,
            addr=addr,
            pklt_cd=pklt_cd,
            prk_now_info_pvsn_yn=prk_now_info_pvsn_yn
        )
        
        all_data.extend(result['data'])
        
        if len(result['data']) < batch_size or end_index >= result['total']:
            break
        
        start_index = end_index + 1
    
    logger.info(f"Retrieved {len(all_data)} total parking lots")
    return all_data
