
const GEMINI_KEY = process.env.EXPO_PUBLIC_GEMINI_KEY;

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`;

export async function analyzeImage(base64Image, prompt) {
  try {
    console.log("GEMINI KEY:", GEMINI_KEY);

    if (!GEMINI_KEY) throw new Error("Missing API key");
    if (!base64Image || typeof base64Image !== "string") {
      throw new Error("Invalid base64 image");
    }

    const cleanBase64 = base64Image.replace(/^data:image\/\w+;base64,/, "");

    const response = await fetch(GEMINI_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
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
      }),
    });

    const data = await response.json();

    console.log("GEMINI RAW RESPONSE:", JSON.stringify(data));

    if (data?.error) {
      console.log("GEMINI API ERROR:", data.error);
      return null;
    }

    return data;
  } catch (err) {
    console.log("GEMINI FETCH ERROR:", err);
    return null;
  }
}
