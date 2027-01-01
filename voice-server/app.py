import io
import subprocess
from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import Response

app = FastAPI(title="YoursDreamDecoration Custom Voice Server")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["GET", "POST"],
    allow_headers=["*"],
)

MODEL_PATH = "ydd_custom_voice.onnx"


@app.get("/")
def health():
    return {"status": "ok", "model": MODEL_PATH}


@app.get("/speak")
def speak(text: str = Query(..., min_length=1, max_length=400)):
    proc = subprocess.run(
        ["piper", "--model", MODEL_PATH, "--output_file", "-"],
        input=text.encode("utf-8"),
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        check=True,
    )
    return Response(content=proc.stdout, media_type="audio/wav")
