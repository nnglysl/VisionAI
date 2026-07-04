import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { analyzeImage } from "../lib/gemini";
import { PROMPTS } from "../lib/prompts";

export default function Result() {
  const params = useLocalSearchParams();

  // ✅ SAFE PARAM PARSING
  const base64Image =
    typeof params.base64Image === "string" ? params.base64Image : null;

  const promptKey = params.promptKey || "academic";

  const [loading, setLoading] = useState(true);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);

  const imageUri = base64Image ? `data:image/jpeg;base64,${base64Image}` : null;

  useEffect(() => {
    run();
  }, []);

  async function run() {
    try {
      setLoading(true);
      setError(null);

      console.log("========== RESULT ==========");
      console.log("PROMPT KEY:", promptKey);
      console.log("BASE64 EXISTS:", !!base64Image);
      console.log("BASE64 LENGTH:", base64Image?.length);

      // ❌ HARD STOP IF NO IMAGE
      if (!base64Image || base64Image.length < 50) {
        throw new Error("Missing or invalid image data");
      }

      const prompt = PROMPTS[promptKey] || PROMPTS.academic;

      console.log("PROMPT:", prompt);

      const result = await analyzeImage(base64Image, prompt);

      console.log("FULL GEMINI RESULT:", JSON.stringify(result, null, 2));

      if (!result) {
        throw new Error("Gemini returned null");
      }

      if (result.error) {
        throw new Error(result.error.message);
      }

      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;

      console.log("RAW TEXT:", text);

      if (!text) {
        throw new Error("Gemini returned empty text");
      }

      const cleaned = text.replace(/```json|```/g, "").trim();

      console.log("CLEANED:", cleaned);

      let parsed;
      try {
        parsed = JSON.parse(cleaned);
      } catch (e) {
        throw new Error("Invalid JSON from Gemini");
      }

      console.log("PARSED:", parsed);

      setAnalysis(parsed);
    } catch (err) {
      console.log("RESULT ERROR:", err);
      console.log("ERROR MESSAGE:", err.message);

      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // LOADING UI
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text>Analyzing...</Text>
      </View>
    );
  }

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Result ({promptKey})</Text>

      {imageUri && <Image source={{ uri: imageUri }} style={styles.image} />}

      {error && <Text style={styles.error}>{error}</Text>}

      {analysis && (
        <>
          <Text style={styles.section}>Objects</Text>
          {analysis.objects?.map((item, index) => (
            <Text key={index}>• {item}</Text>
          ))}

          <Text style={styles.section}>Context</Text>
          <Text>{analysis.context}</Text>

          <Text style={styles.section}>Feedback</Text>
          <Text>{analysis.feedback}</Text>
        </>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    paddingTop: 50,
    backgroundColor: "#fff",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  title: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 15,
  },

  image: {
    width: "100%",
    height: 250,
    marginBottom: 20,
  },

  section: {
    fontWeight: "bold",
    fontSize: 18,
    marginBottom: 10,
  },

  error: {
    color: "red",
    fontWeight: "bold",
    marginVertical: 20,
  },
});
