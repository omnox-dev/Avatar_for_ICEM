from fastapi import APIRouter, Body, HTTPException
from core.rag_engine import rag_engine
import os

router = APIRouter(prefix="/chat", tags=["Neural Chat Engine"])

@router.post("/message")
async def process_chat_message(message: str = Body(embed=True)):
    """
    Singleton REST endpoint for AI Chat. Provides immediate responses from the RAG engine.
    """
    try:
        # We'll use a standard subject and mode for the singleton call
        response = await rag_engine.query_with_context(
            user_query=message,
            subject="General",
            mode="simplified"
        )
        
        # Handle the response based on the engine return type
        if hasattr(response, "response"):
            return {"response": response.response}
        elif hasattr(response, "response_gen"):
            # If it's a stream, we collect it into a single response for this REST call
            full_text = ""
            async for token in response.response_gen:
                full_text += token
            return {"response": full_text}
        else:
            return {"response": str(response)}
            
    except Exception as e:
        print(f"--- [CHAT ERROR] Response processing failed: {str(e)} ---")
        raise HTTPException(status_code=500, detail="AI Study Buddy currently unavailable.")
