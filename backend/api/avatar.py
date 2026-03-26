import os
from fastapi import APIRouter, Body
import aiohttp
from dotenv import load_dotenv

load_dotenv()

router = APIRouter(prefix="/avatar", tags=["Avatar Engine"])

@router.post("/talk")
async def create_talk(
    text: str = Body(...), 
    image_url: str = Body("https://api.dicebear.com/7.x/avataaars/svg?seed=Teacher&backgroundColor=6366f1")
):
    """
    Creates a talking avatar video using D-ID + ElevenLabs.
    """
    url = "https://api.d-id.com/talks"
    headers = {
        "Authorization": f"Basic {os.getenv('DID_API_KEY')}",
        "Content-Type": "application/json"
    }
    payload = {
        "script": {
            "type": "text",
            "input": text,
            "provider": {
                "type": "elevenlabs",
                "voice_id": os.getenv("ELEVENLABS_VOICE_ID", "voice-id-here"),
                "voice_config": {
                    "apiKey": os.getenv("ELEVENLABS_API_KEY")
                }
            }
        },
        "source_url": image_url,
        "config": {
            "fluent": True,
            "stitch": True
        }
    }
    async with aiohttp.ClientSession() as session:
        async with session.post(url, json=payload, headers=headers) as resp:
            data = await resp.json()
            return data

@router.post("/tts")
async def generate_tts(text: str = Body(embed=True)):
    """
    Generates high-quality TTS audio using only your preferred engine (TTS.ai Piper Bella).
    """
    from dotenv import load_dotenv
    load_dotenv(override=True) # Ensure latest .env settings are used

    tts_key = os.getenv("TTS_AI_API_KEY")
    tts_url = os.getenv("TTS_AI_BASE_URL", "https://api.tts.ai/v1/")
    tts_voice = os.getenv("TTS_AI_VOICE", "en_US-bella-medium")
    tts_model = os.getenv("TTS_AI_MODEL", "piper")

    print(f"--- [TTS DEBUG] Initializing Synthesis: {tts_model} | {tts_voice} ---")
    
    try:
        url = f"{tts_url.rstrip('/')}/tts/"
        headers = {
            "Authorization": f"Bearer {tts_key}",
            "Content-Type": "application/json"
        }
        payload = {
            "model": tts_model,
            "text": text,
            "voice": tts_voice,
            "format": "mp3"
        }

        async with aiohttp.ClientSession() as session:
            async with session.post(url, json=payload, headers=headers) as resp:
                if resp.status == 200:
                    data = await resp.json()
                    uuid = data.get("uuid")
                    result_url = data.get("result_url")
                    
                    if not result_url and uuid:
                        # Quiet Adaptive Polling (Highly Resilient)
                        import asyncio
                        for _ in range(15): # Increased patience for high-fidelity jobs
                            await asyncio.sleep(1.0) # Slower heartbeat for stability
                            status_url = f"{tts_url.rstrip('/')}/tts/{uuid}/"
                            try:
                                async with session.get(status_url, headers=headers) as poll_resp:
                                    if poll_resp.status == 200:
                                        p_data = await poll_resp.json()
                                        result_url = p_data.get("result_url") or p_data.get("url")
                                        if result_url or p_data.get("status") in ["failed", "error"]:
                                            break
                            except: continue # Ignore transient network blips during polling
                    
                    if result_url:
                        async with session.get(result_url) as audio_resp:
                            if audio_resp.status == 200:
                                audio_data = await audio_resp.read()
                                from fastapi.responses import StreamingResponse
                                import io
                                print(f"--- [TTS DEBUG] Audio Stream Synchronized ({len(audio_data)} bytes) ---")
                                return StreamingResponse(
                                    io.BytesIO(audio_data), 
                                    media_type="audio/mpeg",
                                    headers={"Content-Disposition": "inline; filename=tts.mp3"}
                                )
                
                print(f"--- [TTS DEBUG] Synthesis Job Timeout. ---")
    except Exception as e:
        print(f"--- [TTS DEBUG] Synthesis Pipeline connection failed. ---")

    from fastapi import HTTPException
    raise HTTPException(status_code=502, detail="Neural Voice Focus is currently recalibrating. Try again in 3s.")

@router.get("/status/{talk_id}")
async def get_talk_status(talk_id: str):
    url = f"https://api.d-id.com/talks/{talk_id}"
    headers = {
        "Authorization": f"Basic {os.getenv('DID_API_KEY')}",
        "accept": "application/json"
    }
    async with aiohttp.ClientSession() as session:
        async with session.get(url, headers=headers) as resp:
            return await resp.json()
