from fastapi import FastAPI, UploadFile, File
from pydantic import BaseModel
from TTS.api import TTS
import uuid
import os
from transformers import pipeline
import tempfile
from fastapi.responses import JSONResponse
import shutil

app = FastAPI()

# Load the TTS model
tts = TTS(model_name="tts_models/en/ljspeech/tacotron2-DDC", progress_bar=False, gpu=False)

class TTSRequest(BaseModel):
    text: str

@app.post("/speak")
def speak(request: TTSRequest):
    filename = f"{uuid.uuid4()}.wav"
    output_path = os.path.join("tts_output", filename)
    os.makedirs("tts_output", exist_ok=True)
    
    tts.tts_to_file(text=request.text, file_path=output_path)
    return {"audio_path": output_path}


#  speech-to-text pipeline
asr = pipeline("automatic-speech-recognition", model="facebook/wav2vec2-base-960h")

@app.post("/transcribe")
async def transcribe(file: UploadFile = File(...)):
    with tempfile.NamedTemporaryFile(delete=False, suffix=".wav") as tmp:
        tmp.write(await file.read())
        tmp_path = tmp.name

    result = asr(tmp_path)

    return {"text": result["text"]}

#  Image-to-Text Pipeline 
caption_pipeline = pipeline("image-to-text", model="nlpconnect/vit-gpt2-image-captioning")

@app.post("/caption")
async def caption_image(file: UploadFile = File(...)):
    try:
        file_id = str(uuid.uuid4())
        tmp_path = f"tmp_{file_id}.png"
        with open(tmp_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)

        result = caption_pipeline(tmp_path)

        os.remove(tmp_path)

        return JSONResponse(content= result[0]["generated_text"])
    except Exception as e:
        return JSONResponse(content={"error": str(e)}, status_code=500)