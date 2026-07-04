const GEMINI_KEY = process.env.EXPO_PUBLIC_GEMINI_KEY;

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`;

export async function analyzeImage(base64Image, prompt) {
  try {
    console.log("GEMINI KEY:", GEMINI_KEY ? "LOADED" : "MISSING");

    if (!GEMINI_KEY) throw new Error("Missing API key");

    if (!base64Image || typeof base64Image !== "string") {
      throw new Error("Invalid base64 image");
    }

    // REMOVE PREFIX SAFELY
    const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const payload = {
      contents: [
        {
          parts: [
            { text: prompt },
            {
              inline_data: {
                mime_type: "image/jpeg",
                data: cleanBase64,
              },
            },
          ],
        },
      ],
    };

    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    });

    // 🔥 IMPORTANT CHECK
    if (!response.ok) {
      const errorText = await response.text();
      console.log("GEMINI HTTP ERROR:", errorText);
      throw new Error("Gemini request failed");
    }

    const data = await response.json();

    console.log("GEMINI RAW RESPONSE:", JSON.stringify(data, null, 2));

    if (data?.error) {
      console.log("GEMINI API ERROR:", data.error);
      throw new Error(data.error.message);
    }

    return data;
  } catch (err) {
    console.log("GEMINI FETCH ERROR:", err.message);
    return null;
  }
}
