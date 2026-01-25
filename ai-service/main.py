from fastapi import FastAPI, File, UploadFile, HTTPException
import easyocr
import cv2
import numpy as np
import re
from typing import Dict, List
from matching import rank_matches

app = FastAPI(title="CEPEX AI Service")
reader = easyocr.Reader(['en', 'fr'])

def preprocess_image(image_bytes):
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None: return None
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    return cv2.GaussianBlur(gray, (3, 3), 0)

@app.post("/ocr")
async def perform_ocr(file: UploadFile = File(...)):
    try:
        content = await file.read()
        processed_img = preprocess_image(content)
        if processed_img is None: raise HTTPException(status_code=400, detail="Invalid image")
        results = reader.readtext(processed_img, detail=0)
        text = " ".join(results)
        company_name = re.search(r'(?:Company Name|Nom de la Société):?\s*([\w\s]+)', text, re.I)
        tax_id = re.search(r'(?:Tax ID|Matricule Fiscal):?\s*([\dA-Z\-]+)', text, re.I)
        return {"full_text": text, "extracted": {"company_name": company_name.group(1).strip() if company_name else None, "tax_id": tax_id.group(1).strip() if tax_id else None}}
    except Exception as e: raise HTTPException(status_code=500, detail=str(e))

@app.post("/match")
async def get_matches(target_company: Dict, candidates: List[Dict]):
    try: return {"matches": rank_matches(target_company, candidates)}
    except Exception as e: raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health(): return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
