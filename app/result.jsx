import { useLocalSearchParams } from "expo-router";
import { useEffect, useRef, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

import { analyzeImage } from "../lib/gemini";
import { PROMPTS } from "../lib/prompts";

export default function Result() {
  const params = useLocalSearchParams();

  const photoUri = typeof params.photoUri === "string" ? params.photoUri : null;

  const base64Image =
    typeof params.base64Image === "string" ? params.base64Image : null;

  const promptKey =
    typeof params.promptKey === "string" ? params.promptKey : "academic";

  const [loading, setLoading] = useState(true);
  const [analysis, setAnalysis] = useState(null);
  const [error, setError] = useState(null);

  const hasRun = useRef(false);

  useEffect(() => {
    if (hasRun.current) return;
    hasRun.current = true;
    run();
  }, []);

  async function run() {
    try {
      console.log("RUNNING GEMINI...");

      setLoading(true);
      setError(null);
      setAnalysis(null);

      if (!base64Image) {
        throw new Error("No image received.");
      }

      const prompt = PROMPTS[promptKey];

      const result = await analyzeImage(base64Image, prompt);

      const text = result?.candidates?.[0]?.content?.parts?.find(
        (p) => p.text,
      )?.text;

      if (!text) {
        throw new Error("Gemini returned an empty response.");
      }

      const cleaned = text
        .replace(/```json/g, "")
        .replace(/```/g, "")
        .trim();

      console.log("PARSED JSON:", cleaned);

      const parsed = JSON.parse(cleaned);

      setAnalysis(parsed);
    } catch (err) {
      console.log("ERROR:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // ---------------- LOADING ----------------

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />
        <Text style={{ marginTop: 10 }}>Analyzing image...</Text>
      </View>
    );
  }

  // ---------------- ERROR ----------------

  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>

        <TouchableOpacity
          onPress={() => {
            hasRun.current = false;
            run();
          }}
        >
          <Text style={styles.retry}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  // ---------------- RESULT ----------------

  return (
    <ScrollView style={styles.container}>
      {/* DISPLAY CAPTURED IMAGE */}
      {photoUri && (
        <Image
          source={{ uri: photoUri }}
          style={styles.image}
          resizeMode="contain"
        />
      )}

      <Text style={styles.title}>Analysis Result</Text>

      {/* OBJECTS */}
      <Text style={styles.section}>Objects</Text>

      {Array.isArray(analysis?.objects) &&
        analysis.objects.map((item, index) => {
          if (typeof item === "string") {
            return (
              <Text key={index} style={styles.item}>
                • {item}
              </Text>
            );
          }

          return (
            <View key={index} style={styles.objectCard}>
              <Text style={styles.objectTitle}>• {item.name || "Unknown"}</Text>

              {item.type && (
                <Text style={styles.objectText}>
                  <Text style={styles.bold}>Type:</Text> {item.type}
                </Text>
              )}

              {item.details && (
                <Text style={styles.objectText}>
                  <Text style={styles.bold}>Details:</Text> {item.details}
                </Text>
              )}
            </View>
          );
        })}

      {/* CONTEXT */}
      <Text style={styles.section}>Context</Text>

      <Text style={styles.paragraph}>
        {analysis?.context || "No context available."}
      </Text>

      {/* ACTIVITIES */}
      <Text style={styles.section}>Activities</Text>

      <Text style={styles.paragraph}>
        {analysis?.activities || "No activities detected."}
      </Text>

      {/* RECOMMENDATIONS */}
      <Text style={styles.section}>Recommendations</Text>

      {Array.isArray(analysis?.recommendations) ? (
        analysis.recommendations.map((rec, index) => (
          <Text key={index} style={styles.item}>
            • {rec}
          </Text>
        ))
      ) : (
        <Text style={styles.paragraph}>
          {analysis?.recommendations || "No recommendations."}
        </Text>
      )}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
    padding: 20,
    paddingTop: 50,
  },

  image: {
    width: "100%",
    height: 300,
    borderRadius: 12,
    marginBottom: 20,
    backgroundColor: "#f2f2f2",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
  },

  title: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 20,
  },

  section: {
    fontSize: 18,
    fontWeight: "bold",
    marginTop: 20,
    marginBottom: 10,
  },

  paragraph: {
    fontSize: 15,
    lineHeight: 22,
  },

  item: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 8,
  },

  objectCard: {
    backgroundColor: "#F4F4F4",
    borderRadius: 10,
    padding: 10,
    marginBottom: 12,
  },

  objectTitle: {
    fontSize: 16,
    fontWeight: "bold",
  },

  objectText: {
    marginTop: 4,
    fontSize: 14,
  },

  bold: {
    fontWeight: "bold",
  },

  error: {
    color: "red",
    textAlign: "center",
    fontSize: 16,
  },

  retry: {
    marginTop: 15,
    color: "blue",
    fontWeight: "bold",
  },
});
