import { useLocalSearchParams } from "expo-router";
import { useEffect, useState } from "react";
import { ActivityIndicator, StyleSheet, Text, View } from "react-native";
import { analyzeImage } from "../lib/gemini";

const ANALYSIS_PROMPT = `
Return ONLY valid JSON with this format:
{
  "objects": [],
  "context": "",
  "activities": "",
  "recommendations": ""
}
`;

export default function ResultScreen() {
  const { base64Image } = useLocalSearchParams();

  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    runAnalysis();
  }, []);

  async function runAnalysis() {
    console.log("RUNNING ANALYSIS...");

    setLoading(true);
    setError(null);

    try {
      const result = await analyzeImage(base64Image, ANALYSIS_PROMPT);

      console.log("RAW RESULT:", result);

      const text = result?.candidates?.[0]?.content?.parts?.[0]?.text;

      console.log("TEXT:", text);

      if (!text) {
        throw new Error("Empty Gemini response");
      }

      // remove possible ```json wrappers
      const cleaned = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      const parsed = JSON.parse(cleaned);

      setAnalysis(parsed);
    } catch (err) {
      console.log("ERROR:", err);
      setError("Could not analyze image.");
    } finally {
      setLoading(false);
    }
  }

  if (loading) {
    return (
      <View style={styles.centered}>
        <ActivityIndicator size="large" />
        <Text>Analyzing image...</Text>
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.centered}>
        <Text style={styles.errorText}>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <Text style={styles.sectionTitle}>Objects</Text>
      {analysis?.objects?.map((obj, i) => (
        <Text key={i}>• {obj}</Text>
      ))}

      <Text style={styles.sectionTitle}>Context</Text>
      <Text>{analysis?.context}</Text>

      <Text style={styles.sectionTitle}>Activities</Text>
      <Text>{analysis?.activities}</Text>

      <Text style={styles.sectionTitle}>Recommendations</Text>
      <Text>{analysis?.recommendations}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, paddingTop: 60 },
  centered: { flex: 1, justifyContent: "center", alignItems: "center" },
  sectionTitle: { fontSize: 18, fontWeight: "bold", marginTop: 16 },
  errorText: { color: "red", textAlign: "center" },
});
