import os
import subprocess
import tempfile
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse, Response

app = FastAPI(title="YoursDreamDecoration Custom Voice Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

MODEL_PATH = "/app/ydd_custom_voice.onnx"
CONFIG_PATH = "/app/ydd_custom_voice.onnx.json"
CACHE: dict[str, bytes] = {}
MAX_CACHE = 120


@app.get("/")
def health():
    return {
        "status": "ok",
        "model": MODEL_PATH,
        "model_exists": os.path.exists(MODEL_PATH),
        "config_exists": os.path.exists(CONFIG_PATH),
        "cached_phrases": len(CACHE),
    }


@app.get("/speak")
def speak(text: str = Query(..., min_length=1, max_length=400)):
    key = text.strip()
    if key in CACHE:
        return Response(content=CACHE[key], media_type="audio/wav", headers={"X-Cache": "HIT"})
    with tempfile.NamedTemporaryFile(suffix=".wav", delete=False) as tmp:
        out_path = tmp.name
    try:
        proc = subprocess.run(
            ["piper", "--model", MODEL_PATH, "--config", CONFIG_PATH, "--output_file", out_path],
            input=key.encode("utf-8"),
            stdout=subprocess.PIPE,
            stderr=subprocess.PIPE,
        )
        if proc.returncode != 0:
            return JSONResponse(
                status_code=500,
                content={
                    "error": "piper_failed",
                    "returncode": proc.returncode,
                    "stderr": proc.stderr.decode("utf-8", errors="ignore")[-500:],
                },
            )
        with open(out_path, "rb") as f:
            wav_bytes = f.read()
        if len(CACHE) < MAX_CACHE:
            CACHE[key] = wav_bytes
        return Response(content=wav_bytes, media_type="audio/wav", headers={"X-Cache": "MISS"})
    finally:
        if os.path.exists(out_path):
            os.remove(out_path)
