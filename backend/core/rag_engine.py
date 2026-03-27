import os
from llama_index.llms.groq import Groq
from llama_index.embeddings.google_genai import GoogleGenAIEmbedding
from llama_index.core import StorageContext, load_index_from_storage, Settings
from dotenv import load_dotenv

load_dotenv()

# Configure Ultra-Fast Groq LLM
groq_key = os.getenv("GROQ_API_KEY")
if groq_key and "your_groq_api_key" not in groq_key:
    Settings.llm = Groq(model="llama-3.3-70b-versatile", api_key=groq_key)
    print("🚀 Neural Core: Groq Llama 3.3 Active (Ultra-Fast)")
else:
    from llama_index.llms.google_genai import GoogleGenAI
    Settings.llm = GoogleGenAI(model="models/gemini-2.5-flash")
    print("🚀 Neural Core: Gemini 2.5 Active (Quality Fallback)")

# We keep Gemini for Embeddings as it's highly robust
Settings.embed_model = GoogleGenAIEmbedding(model_name=os.getenv("EMBEDDING_MODEL", "models/text-embedding-004"))

STORAGE_PATH = "data/index_storage"

class StudyBuddyRAG:
    def __init__(self):
        """
        Initializes the RAG Engine, attempting to load the persisted index.
        """
        self.index = self._load_index()

    def _load_index(self):
        """
        Try to load vector index from local storage.
        """
        if os.path.exists(STORAGE_PATH) and any(os.scandir(STORAGE_PATH)):
            try:
                print(f"📚 Loading existing vector index from {STORAGE_PATH}...")
                storage_context = StorageContext.from_defaults(persist_dir=STORAGE_PATH)
                return load_index_from_storage(storage_context)
            except Exception as e:
                print(f"❌ Error loading index: {e}")
        
        print("⚠️ No index found or empty storage. Run 'python scripts/ingest_books.py' first.")
        return None

    async def query_with_context(self, user_query: str, subject: str = "General", mode: str = "simplified"):
        """
        Queries Gemini with tutoring personas. Supports MOCK_MODE toggle for token-saving.
        """
        # --- MOCK CHECK FOR TESTING (ZERO TOKENS) ---
        if os.getenv("MOCK_MODE") == "True":
            print(f"🛠️ MOCK MODE DEBUG: Received '{user_query}'")
            class MockStreamingResponse:
                def __init__(self, text):
                    self.response_gen = [word + " " for word in text.split()]
                def __iter__(self):
                    for word in self.response_gen:
                        yield word
                    
            if not user_query.strip():
                return MockStreamingResponse("Not OK")
            return MockStreamingResponse("OK")

        # --- REAL GEMINI/RAG LOGIC (USES TOKENS) ---
        from core.teacher_prompts import TEACHER_PROMPTS, BASE_SYSTEM_PROMPT
        prompt_mode = TEACHER_PROMPTS.get(mode, TEACHER_PROMPTS["simplified"])
        full_system_prompt = f"{BASE_SYSTEM_PROMPT}\n{prompt_mode}\nTopic: {subject}"

        if self.index:
            query_engine = self.index.as_query_engine(
                streaming=True,
                similarity_top_k=3
            )
            # Use async query to avoid event loop conflicts
            response = await query_engine.aquery(f"Instruction: {full_system_prompt}\nUser: {user_query}")
            return response
        else:
            # Fallback to direct Gemini async stream
            response = await Settings.llm.astream_complete(
                f"{full_system_prompt}\n\nStudent says: {user_query}"
            )
            return response

# Global instance for the API to use
rag_engine = StudyBuddyRAG()
