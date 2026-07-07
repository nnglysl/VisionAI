const GEMINI_KEY = process.env.EXPO_PUBLIC_GEMINI_KEY;

const GEMINI_URL = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${GEMINI_KEY}`;

export async function analyzeImage(base64Image, prompt, retry = 0) {
  try {
    console.log("Gemini attempt", retry + 1);

    if (!GEMINI_KEY) throw new Error("Missing API key");

    if (!base64Image) throw new Error("No image provided");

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
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    const data = await response.json();

    console.log("GEMINI RAW:", JSON.stringify(data, null, 2));

    // ❌ HANDLE ERRORS
    if (!response.ok) {
      const err = data?.error;

      // 🔁 RATE LIMIT HANDLING (429)
      if (err?.code === 429) {
        console.log("Rate limit hit. Waiting...");

        const delay = parseInt(err?.details?.[2]?.retryDelay) || 25;

        if (retry < 2) {
          await new Promise((r) => setTimeout(r, delay * 1000));
          return analyzeImage(base64Image, prompt, retry + 1);
        }
      }

      throw new Error(err?.message || "Gemini error");
    }

    return data;
  } catch (err) {
    console.log("GEMINI ERROR:", err.message);
    throw err;
  }
}
