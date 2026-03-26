import os
from fastapi import APIRouter
import aiohttp
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(prefix="/voice", tags=["Voice Engine"])

ELEVENLABS_API_KEY = os.getenv("ELEVENLABS_API_KEY")

@router.post("/tts")
async def text_to_speech(text: str):
    """
    Converts text to speech using ElevenLabs API.
    """
    url = "https://api.elevenlabs.io/v1/text-to-speech/voice-id-here" # placeholder voice ID
    headers = {
        "Accept": "audio/mpeg",
        "Content-Type": "application/json",
        "xi-api-key": ELEVENLABS_API_KEY
    }
    payload = {
        "text": text,
        "model_id": "eleven_monolingual_v1",
        "voice_settings": {
            "stability": 0.5,
            "similarity_boost": 0.5
        }
    }
    async with aiohttp.ClientSession() as session:
        async with session.post(url, json=payload, headers=headers) as resp:
            if resp.status == 200:
                return await resp.read()
            return {"error": f"Failed to generate TTS: {resp.status}"}
