import os
from fastapi import FastAPI, WebSocket
from fastapi.middleware.cors import CORSMiddleware
from dotenv import load_dotenv

from api.router import api_router

load_dotenv()

app = FastAPI(title="SuccessSunflower API", debug=True)
print("🚀 API: Initializing Startup Sequence...")

# Add CORS middleware
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(api_router, prefix="/api/v1")

@app.get("/")
async def root():
    return {"message": "AI Study Buddy API is running"}

@app.get("/health")
async def health():
    return {"status": "healthy"}

import json
from core.rag_engine import rag_engine

from fastapi import FastAPI, WebSocket, WebSocketDisconnect
# ...
@app.websocket("/ws/chat")
async def websocket_chat_endpoint(websocket: WebSocket):
    await websocket.accept()
    try:
        while True:
            raw_data = await websocket.receive_text()
            data = json.loads(raw_data)
            user_query = data.get("message", "")
            subject = data.get("subject", "General")
            mode = data.get("mode", "simplified")
            
            response_stream = await rag_engine.query_with_context(
                user_query=user_query,
                subject=subject,
                mode=mode
            )
            
            # --- Stream the response back asynchronously ---
            if hasattr(response_stream, "response_gen"):
                # LlamaIndex Async Response Generator
                async for text in response_stream.response_gen:
                    await websocket.send_text(text)
            elif hasattr(response_stream, "__aiter__"):
                # Direct Async Generator (e.g., from Gemini)
                async for response in response_stream:
                    await websocket.send_text(getattr(response, 'delta', str(response)))
            else:
                # Sync Fallback (e.g., in Mock Mode)
                for text in response_stream:
                    await websocket.send_text(str(text))
            
            # --- Send End-of-Stream Marker ---
            await websocket.send_text("__END__")
                    
    except WebSocketDisconnect:
        print("Frontend disconnected from Chat WS")
    except Exception as e:
        print(f"WS Error: {e}")

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=False)
