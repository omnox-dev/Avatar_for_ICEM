const BACKEND_URL = "http://localhost:8000/api/v1/avatar";

export const createAvatarTalk = async (text: string, imageUrl: string = "https://api.dicebear.com/7.x/avataaars/svg?seed=Teacher&backgroundColor=6366f1") => {
  try {
    const response = await fetch(`${BACKEND_URL}/talk`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, image_url: imageUrl })
    });
    return await response.json();
  } catch (err) {
    console.error("Backend Avatar Error:", err);
    return null;
  }
};

export const getTalkStatus = async (talkId: string) => {
  try {
    const response = await fetch(`${BACKEND_URL}/status/${talkId}`);
    return await response.json();
  } catch (err) {
    console.error("Backend Status Error:", err);
    return null;
  }
};
