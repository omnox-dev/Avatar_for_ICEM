import os
import sys
from dotenv import load_dotenv

# Add backend root to sys.path
sys.path.append(os.getcwd())
load_dotenv()

print("--- Testing Imports ---")
try:
    import edge_tts
    print("✅ edge_tts imported")
except Exception as e:
    print(f"❌ edge_tts failed: {e}")

try:
    from llama_index.llms.groq import Groq
    print("✅ Groq/LlamaIndex imported")
except Exception as e:
    print(f"❌ Groq failed: {e}")

try:
    import onnxruntime
    print(f"✅ onnxruntime imported (Version: {onnxruntime.__version__})")
except Exception as e:
    print(f"❌ onnxruntime failed: {e}")

print("--- Testing Groq Logic ---")
try:
    from core.rag_engine import rag_engine
    print("✅ rag_engine initialized")
except Exception as e:
    print(f"❌ rag_engine failed: {e}")

print("--- TEST COMPLETE ---")
