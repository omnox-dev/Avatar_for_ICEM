# 🎓 Prof. Aiden - AI Study Buddy (HKThon Edition)

Welcome to the future of Class 10 Board preparation. **Prof. Aiden** is a competition-ready, premium AI tutor that combines ultra-realistic neural voices with interactive 3D avatars to provide a personalized, immersive learning experience.

---

## 🚀 Quick Setup Guide

### 1. Prerequisites
* **Node.js**: v18+ (for Next.js frontend)
* **Python**: v3.9+ (for FastAPI backend)
* **API Keys**:
    * **Google Gemini API**: For the AI brain (LLM).
    * **TTS.ai (Kokoro)**: For primary Tier-1 human voice.
    * **ElevenLabs**: For Tier-2 fallback voice.

### 2. Backend Setup (FastAPI)
```bash
cd backend
python -m venv venv
# Windows
venv\Scripts\activate
# Linux/Mac
source venv/bin/activate

pip install -r requirements.txt
```

**Configure `.env` in `/backend`:**
```env
GOOGLE_API_KEY=your_key
ELEVENLABS_API_KEY=your_key
TTS_AI_API_KEY=your_key
TTS_AI_BASE_URL=https://api.tts.ai/v1/
TTS_AI_VOICE=af_bella
```

**Run Backend:**
```bash
py main.py
```

### 3. Frontend Setup (Next.js)
```bash
cd frontend
npm install
```

**Run Frontend:**
```bash
npm run dev
```

---

## 🎭 Feature Showcase

### 🧠 Triple-Tier Neural Voice Engine
Never worry about API limits or robot voices again. Prof. Aiden intelligently switches between:
1. **TTS.ai (Kokoro)**: State-of-the-art human cadence.
2. **ElevenLabs (Turbo v2.5)**: High-fidelity fallback.
3. **Google Neural / Microsoft Edge**: Native browser fallback for 100% uptime.

### 👁️ Dual-Vision Avatar Interface
Choose your learning style:
* **The Brand Blob**: An innovative, pulsing AI entity that reacts to thought and speech (Glassmorphic design).
* **3D Vision**: A human-like 3D teacher using **TalkingHead.js** that lip-syncs to every word in real-time.

---

## 🛠️ Troubleshooting & Build Fixes

### "Module not found: Can't resolve <dynamic>"
This error occurs because `TalkingHead.js` uses internal dynamic imports for its lip-sync modules. We have fixed this by using the CDN-based import strategy in `TalkingAvatar.tsx` to bypass the Next.js/Turbopack strict bundling requirements.

### Audio Blocked Error
Modern browsers block autoplay audio. You **must click the "Enter Session" button** on the overlay to unlock the neural audio interface before the AI starts its greeting.

---

## 📜 Roadmap
- [x] High-Quality TTS Proxying (Backend)
- [x] Multi-Tier Voice Fallbacks (Frontend)
- [x] 3D Avatar Rendering & Lip-sync
- [x] Glassmorphic UI Dashboard

---
**Built for the HKThon AI competition with 🧠 & 🎙️.**
