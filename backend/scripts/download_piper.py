import requests
import os

MODELS_DIR = "models"
if not os.path.exists(MODELS_DIR):
    os.makedirs(MODELS_DIR)

files = {
    "en_US-bella-medium.onnx": "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/bella/medium/en_US-bella-medium.onnx",
    "en_US-bella-medium.onnx.json": "https://huggingface.co/rhasspy/piper-voices/resolve/v1.0.0/en/en_US/bella/medium/en_US-bella-medium.onnx.json"
}

for name, url in files.items():
    print(f"Downloading {name}...")
    try:
        r = requests.get(url, allow_redirects=True, timeout=120)
        if r.status_code == 200:
            with open(os.path.join(MODELS_DIR, name), "wb") as f:
                f.write(r.content)
            print(f"✅ Success: {name} ({len(r.content)} bytes)")
        else:
            print(f"❌ Failed: {name} (Status: {r.status_code})")
            # Fallback to main branch if v1.0.0 fails
            if "v1.0.0" in url:
                url_alt = url.replace("v1.0.0", "main")
                print(f"Trying fallback to main: {url_alt}")
                r = requests.get(url_alt, allow_redirects=True, timeout=120)
                if r.status_code == 200:
                     with open(os.path.join(MODELS_DIR, name), "wb") as f:
                        f.write(r.content)
                     print(f"✅ Success: {name} ({len(r.content)} bytes)")
    except Exception as e:
        print(f"❌ Error downloading {name}: {e}")
