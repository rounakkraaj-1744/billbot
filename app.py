import os
import time
from fastapi import FastAPI, File, UploadFile, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from fastapi.responses import JSONResponse
import uvicorn
from detection import analyze_image
from PIL import Image
import mimetypes

upload_dir = os.path.join(os.getcwd(), "uploads")
os.makedirs(upload_dir, exist_ok=True)

app = FastAPI(title="Billboard Compliance API", version="1.0")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],    
)

app.mount("/files", StaticFiles(directory=upload_dir), name="files")

ALLOWED_EXTENSIONS = {'.jpg', '.jpeg', '.png', '.bmp', '.tiff', '.webp'}
MAX_FILE_SIZE = 10 * 1024 * 1024  # 10MB

@app.post("/analyze")
async def analyze(file: UploadFile = File(...)):
    try:
        if not file:
            raise HTTPException(status_code=400, detail="No file provided")

        file_content = await file.read()
        if len(file_content) > MAX_FILE_SIZE:
            raise HTTPException(status_code=413, detail="File too large. Maximum size is 10MB")
        
        await file.seek(0)
        
        file_extension = os.path.splitext(file.filename.lower())[1]
        if file_extension not in ALLOWED_EXTENSIONS:
            raise HTTPException(
                status_code=400, 
                detail=f"Unsupported file type. Allowed: {', '.join(ALLOWED_EXTENSIONS)}"
            )
        
        mime_type, _ = mimetypes.guess_type(file.filename)
        if mime_type and not mime_type.startswith('image/'):
            raise HTTPException(status_code=400, detail="File must be an image")
        
        ts = int(time.time() * 1000)
        safe_name = "".join(c for c in file.filename if c.isalnum() or c in ('_', '-', '.')).rstrip()
        if not safe_name:
            safe_name = "uploaded_image.jpg"
        saved_name = f"{ts}_{safe_name}"
        saved_path = os.path.join(upload_dir, saved_name)
        
        with open(saved_path, "wb") as f:
            f.write(file_content)
        
        print(f"File saved: {saved_path} ({len(file_content)} bytes)")
        
        try:
            with Image.open(saved_path) as img:
                print(f"Image verified: {img.format}, {img.size}, {img.mode}")
        except Exception as img_error:
            if os.path.exists(saved_path):
                os.remove(saved_path)
            raise HTTPException(status_code=400, detail=f"Invalid image file: {str(img_error)}")
        
        print("Starting image analysis...")
        violations, redacted_img = analyze_image(saved_path)
        
        if violations is None:
            violations = ["Analysis failed - no results returned"]
        
        redacted_filename = f"redacted_{saved_name}"
        redacted_path = os.path.join(upload_dir, redacted_filename)
        redacted_exists = False
        
        if redacted_img is not None:
            try:
                redacted_img.save(redacted_path)
                redacted_exists = True
                print(f"Redacted image saved: {redacted_path}")
            except Exception as e:
                print(f"Error saving redacted image: {e}")
        
        original_url = f"/files/{saved_name}"
        redacted_url = f"/files/{redacted_filename}" if redacted_exists else None
        
        print(f"Analysis complete. Violations: {violations}")
        
        return JSONResponse({
            "ok": True,
            "violations": violations,
            "image": {
                "original": original_url,
                "redacted": redacted_url
            },
            "meta": {
                "filename": saved_name,
                "received_mime": file.content_type,
                "file_size": len(file_content),
                "analysis_timestamp": time.time()
            }
        })
        
    except HTTPException:
        raise
    except Exception as e:
        print(f"Unexpected error during analysis: {e}")
        import traceback
        traceback.print_exc()
        
        try:
            if 'saved_path' in locals() and os.path.exists(saved_path):
                os.remove(saved_path)
            if 'redacted_path' in locals() and os.path.exists(redacted_path):
                os.remove(redacted_path)
        except:
            pass
            
        raise HTTPException(status_code=500, detail=f"Server Error: {str(e)}")

@app.get("/health")
def health_check():
    """Health check endpoint."""
    return {
        "ok": True, 
        "service": "billboard-compliance-api",
        "upload_dir": upload_dir,
        "upload_dir_exists": os.path.exists(upload_dir)
    }

@app.get("/")
def root():
    """Root endpoint."""
    return {
        "message": "Billboard Compliance API", 
        "version": "1.0", 
        "status": "running",
        "endpoints": ["/analyze", "/health", "/files"]
    }

# Error handlers
@app.exception_handler(404)
async def not_found_handler(request, exc):
    return JSONResponse(
        status_code=404,
        content={"ok": False, "error": "Endpoint not found"}
    )

@app.exception_handler(500)
async def internal_error_handler(request, exc):
    return JSONResponse(
        status_code=500,
        content={"ok": False, "error": "Internal server error"}
    )

def run_server():
    """Run the FastAPI server."""
    print("Starting Billboard Compliance API...")
    print(f"Upload directory: {upload_dir}")
    print("Available endpoints:")
    print("  POST /analyze - Upload and analyze billboard images")
    print("  GET /health - Health check")
    print("  GET /files/<filename> - Serve uploaded files")
    print("  GET / - API info")
    
    uvicorn.run(
        "app:app",  # Use string import for reload to work
        host="0.0.0.0", 
        port=8000, 
        reload=True,
        log_level="info"
    )

if __name__ == "__main__":
    run_server()