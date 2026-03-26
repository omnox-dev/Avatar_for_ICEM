import os
from llama_index.core import SimpleDirectoryReader, VectorStoreIndex, StorageContext, load_index_from_storage, Settings
from llama_index.llms.google_genai import GoogleGenAI
from llama_index.embeddings.google_genai import GoogleGenAIEmbedding
from dotenv import load_dotenv

load_dotenv()

DATA_PATH = "data/books"
STORAGE_PATH = "data/index_storage"

# Configure Gemini dynamically from .env
# Ensure GOOGLE_API_KEY is set in your .env file
Settings.llm = GoogleGenAI(model=os.getenv("LLM_MODEL", "models/gemini-2.5-flash"))
Settings.embed_model = GoogleGenAIEmbedding(model_name=os.getenv("EMBEDDING_MODEL", "models/text-embedding-004"))

def ingest_cbse_books():
    """
    Ingests CBSE PDFs from data/books into a Vector Index using Gemini.
    """
    if not os.path.exists(DATA_PATH) or not os.listdir(DATA_PATH):
        print(f"No books found in {DATA_PATH}. Please add your CBSE PDFs.")
        return

    print("🚀 Ingesting CBSE Books with Gemini...")
    documents = SimpleDirectoryReader(DATA_PATH).load_data()
    index = VectorStoreIndex.from_documents(documents)
    
    # Save index for later use
    if not os.path.exists(STORAGE_PATH):
        os.makedirs(STORAGE_PATH)
    index.storage_context.persist(persist_dir=STORAGE_PATH)
    print(f"✅ Books ingested and indexed at {STORAGE_PATH}")

if __name__ == "__main__":
    ingest_cbse_books()
