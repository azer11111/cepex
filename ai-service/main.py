from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.responses import StreamingResponse
import easyocr
import cv2
import numpy as np
import re
import os
import json
from typing import Dict, List
import fitz
from matching import rank_matches

app = FastAPI(title="CEPEX AI Service")

languages_env = os.getenv('OCR_LANGUAGES', 'en,fr')
languages = [lang.strip() for lang in languages_env.split(',') if lang.strip()]
reader = easyocr.Reader(languages)

max_pages_env = os.getenv('OCR_MAX_PAGES', '3')
try:
    OCR_MAX_PAGES = max(1, int(max_pages_env))
except ValueError:
    OCR_MAX_PAGES = 3

def preprocess_image(image_bytes):
    nparr = np.frombuffer(image_bytes, np.uint8)
    img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
    if img is None: return None
    gray = cv2.cvtColor(img, cv2.COLOR_BGR2GRAY)
    return cv2.GaussianBlur(gray, (3, 3), 0)

def preprocess_image_array(img_bgr: np.ndarray):
    if img_bgr is None:
        return None
    gray = cv2.cvtColor(img_bgr, cv2.COLOR_BGR2GRAY)
    return cv2.GaussianBlur(gray, (3, 3), 0)

def pdf_to_images(pdf_bytes: bytes, max_pages: int) -> List[np.ndarray]:
    doc = fitz.open(stream=pdf_bytes, filetype='pdf')
    images: List[np.ndarray] = []
    page_count = min(len(doc), max_pages)
    for i in range(page_count):
        page = doc.load_page(i)
        pix = page.get_pixmap(dpi=200)
        img_bytes = pix.tobytes('png')
        nparr = np.frombuffer(img_bytes, np.uint8)
        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)
        if img is not None:
            images.append(img)
    doc.close()
    return images

def pdf_page_count(pdf_bytes: bytes) -> int:
    doc = fitz.open(stream=pdf_bytes, filetype='pdf')
    try:
        return len(doc)
    finally:
        doc.close()

def sse_event(payload: dict) -> str:
    return f"data: {json.dumps(payload)}\n\n"

@app.post("/ocr")
async def perform_ocr(file: UploadFile = File(...)):
    try:
        content = await file.read()
        filename = (file.filename or '').lower()
        content_type = (file.content_type or '').lower()

        text_parts: List[str] = []

        is_pdf = filename.endswith('.pdf') or content_type == 'application/pdf'
        if is_pdf:
            pages = pdf_to_images(content, OCR_MAX_PAGES)
            if not pages:
                raise HTTPException(status_code=400, detail="Invalid PDF")
            for img in pages:
                processed = preprocess_image_array(img)
                if processed is None:
                    continue
                results = reader.readtext(processed, detail=0)
                text_parts.append(" ".join(results))
        else:
            processed_img = preprocess_image(content)
            if processed_img is None:
                raise HTTPException(status_code=400, detail="Invalid image")
            results = reader.readtext(processed_img, detail=0)
            text_parts.append(" ".join(results))

        text = " ".join([p for p in text_parts if p])
        company_name = re.search(r'(?:Company Name|Nom de la Société):?\s*([\w\s]+)', text, re.I)
        tax_id = re.search(r'(?:Tax ID|Matricule Fiscal):?\s*([\dA-Z\-]+)', text, re.I)
        return {"full_text": text, "extracted": {"company_name": company_name.group(1).strip() if company_name else None, "tax_id": tax_id.group(1).strip() if tax_id else None}}
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/ocr/stream")
async def perform_ocr_stream(file: UploadFile = File(...)):
    content = await file.read()
    filename = (file.filename or '').lower()
    content_type = (file.content_type or '').lower()
    is_pdf = filename.endswith('.pdf') or content_type == 'application/pdf'

    async def event_generator():
        try:
            yield sse_event({"status": "started", "progress": 5})

            if is_pdf:
                total_pages = min(pdf_page_count(content), OCR_MAX_PAGES)
                if total_pages <= 0:
                    raise HTTPException(status_code=400, detail="Invalid PDF")

                yield sse_event({"status": "pages", "pages_total": total_pages, "progress": 10})

                doc = fitz.open(stream=content, filetype='pdf')
                try:
                    text_parts: List[str] = []
                    for idx in range(total_pages):
                        page_num = idx + 1
                        yield sse_event({"status": "page_started", "page": page_num, "pages_total": total_pages})

                        page = doc.load_page(idx)
                        pix = page.get_pixmap(dpi=200)
                        img_bytes = pix.tobytes('png')
                        nparr = np.frombuffer(img_bytes, np.uint8)
                        img = cv2.imdecode(nparr, cv2.IMREAD_COLOR)

                        processed = preprocess_image_array(img)
                        if processed is not None:
                            results = reader.readtext(processed, detail=0)
                            text_parts.append(" ".join(results))

                        progress = 10 + int(70 * (page_num / total_pages))
                        yield sse_event({"status": "page_done", "page": page_num, "pages_total": total_pages, "progress": progress})

                    text = " ".join([p for p in text_parts if p])
                finally:
                    doc.close()
            else:
                yield sse_event({"status": "pages", "pages_total": 1, "progress": 10})
                yield sse_event({"status": "page_started", "page": 1, "pages_total": 1})

                processed_img = preprocess_image(content)
                if processed_img is None:
                    raise HTTPException(status_code=400, detail="Invalid image")
                results = reader.readtext(processed_img, detail=0)
                text = " ".join(results)

                yield sse_event({"status": "page_done", "page": 1, "pages_total": 1, "progress": 80})

            company_name = re.search(r'(?:Company Name|Nom de la Société):?\s*([\w\s]+)', text, re.I)
            tax_id = re.search(r'(?:Tax ID|Matricule Fiscal):?\s*([\dA-Z\-]+)', text, re.I)
            result = {
                "full_text": text,
                "extracted": {
                    "company_name": company_name.group(1).strip() if company_name else None,
                    "tax_id": tax_id.group(1).strip() if tax_id else None,
                },
            }
            yield sse_event({"status": "completed", "progress": 100, "result": result})
        except HTTPException as e:
            yield sse_event({"status": "error", "progress": 100, "message": str(e.detail)})
        except Exception as e:
            yield sse_event({"status": "error", "progress": 100, "message": str(e)})

    return StreamingResponse(event_generator(), media_type='text/event-stream')

@app.post("/match")
async def get_matches(target_company: Dict, candidates: List[Dict]):
    try:
        return {"matches": rank_matches(target_company, candidates)}
    except HTTPException as e:
        raise e
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))

@app.get("/health")
def health(): return {"status": "ok"}

if __name__ == "__main__":
    import uvicorn
    uvicorn.run(app, host="0.0.0.0", port=8000)
