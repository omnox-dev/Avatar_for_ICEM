from fastapi import APIRouter
from api.voice import router as voice_router
from api.avatar import router as avatar_router
from api.chat import router as chat_router

api_router = APIRouter()
api_router.include_router(voice_router)
api_router.include_router(avatar_router)
api_router.include_router(chat_router)

@api_router.get("/status")
async def get_api_status():
    return {"status": "operational", "version": "1.0.0"}
