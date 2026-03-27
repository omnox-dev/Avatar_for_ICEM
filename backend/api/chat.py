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
        from typing import AsyncGenerator
        
        if hasattr(response, "response"):
            return {"response": response.response}
        elif hasattr(response, "response_gen"):
            # If it's a LlamaIndex StreamingResponse, we collect it
            full_text = ""
            async for token in response.response_gen:
                full_text += token
            return {"response": full_text}
        elif isinstance(response, AsyncGenerator):
            # If it's a direct AsyncGenerator (fallback mode), we collect it
            full_text = ""
            async for chunk in response:
                if isinstance(chunk, str):
                    full_text += chunk
                elif hasattr(chunk, "delta") and chunk.delta is not None:
                    # LlamaIndex CompletionResponse: This is the standard path
                    full_text += chunk.delta
                elif hasattr(chunk, "text") and not hasattr(chunk, "delta"):
                    # Fallback for systems that don't differentiate delta from full text
                    full_text = chunk.text
            return {"response": full_text.strip()}
        else:
            # Final fallback
            return {"response": str(response)}
            
    except Exception as e:
        print(f"--- [CHAT ERROR] Response processing failed: {str(e)} ---")
        raise HTTPException(status_code=500, detail="AI Study Buddy currently unavailable.")
