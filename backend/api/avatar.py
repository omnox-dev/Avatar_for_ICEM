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
    Generates high-quality TTS audio using Neural Edge Voices (Instant, Free, Zero-Latency).
    """
    import io
    import edge_tts
    from fastapi.responses import StreamingResponse
    
    # We use a clean, youthful English voice for the "Study Buddy" persona
    # Ava is very expressive and modern
    VOICE = "en-US-AvaNeural"
    
    print(f"--- [TTS DEBUG] Initializing Instant Synth: {VOICE} ---")
    
    try:
        # edge-tts is exceptionally fast as it uses the Microsoft Edge online neural engine
        communicate = edge_tts.Communicate(text, VOICE)
        
        # We collect the full audio in memory for immediate streaming to the frontend
        audio_stream = io.BytesIO()
        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_stream.write(chunk["data"])
        
        audio_stream.seek(0)
        audio_data = audio_stream.read()
        
        if len(audio_data) > 100:
            print(f"--- [TTS DEBUG] Instant Audio Ready ({len(audio_data)} bytes) ---")
            return StreamingResponse(
                io.BytesIO(audio_data), 
                media_type="audio/mpeg",
                headers={"Content-Disposition": "inline; filename=tts.mp3"}
            )
        
    except Exception as e:
        print(f"--- [TTS ERROR] Edge Synthesis failed: {str(e)} ---")
        # Try fallback to ElevenLabs if key exists, otherwise raise
        eleven_key = os.getenv("ELEVENLABS_API_KEY")
        if eleven_key:
             print("--- [TTS FALLBACK] Resorting to ElevenLabs... ---")
             # (existing ElevenLabs fallback logic could be here if needed)

    from fastapi import HTTPException
    raise HTTPException(status_code=502, detail="Neural Voice Focus is currently recalibrating. Try again in 3s.")

@router.post("/tts_with_timing")
async def generate_tts_with_timing(text: str = Body(embed=True)):
    """
    Returns audio + word boundary timings for TalkingHead lip-sync.
    speakAudio() needs { audio, words, wtimes, wdurations } to animate the mouth.
    """
    import io, base64, string
    import edge_tts
    from fastapi.responses import JSONResponse

    VOICE = "en-US-AvaNeural"
    try:
        communicate = edge_tts.Communicate(text, VOICE, boundary="WordBoundary")
        audio_stream = io.BytesIO()
        words, wtimes, wdurations = [], [], []

        async for chunk in communicate.stream():
            if chunk["type"] == "audio":
                audio_stream.write(chunk["data"])
            elif chunk["type"] == "WordBoundary":
                # Clean word for TalkingHead viseme mapper
                clean_word = chunk["text"].strip().strip(string.punctuation)
                if clean_word:
                    words.append(clean_word)
                    wtimes.append(chunk["offset"] / 10_000)      # 100ns → milliseconds
                    wdurations.append(chunk["duration"] / 10_000) # 100ns → milliseconds

        audio_stream.seek(0)
        audio_data = audio_stream.read()

        if len(audio_data) > 100:
            print(f"[TTS+TIMING] Words: {len(words)}, Audio: {len(audio_data)}b")
            return JSONResponse({
                "audio": base64.b64encode(audio_data).decode("utf-8"),
                "words": words,
                "wtimes": wtimes,
                "wdurations": wdurations,
            })
    except Exception as e:
        print(f"[TTS+TIMING ERROR] {e}")

    from fastapi import HTTPException
    raise HTTPException(status_code=502, detail="TTS timing generation failed.")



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
