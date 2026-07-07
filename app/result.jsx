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

      const parsed = JSON.parse(cleaned);

      setAnalysis(parsed);
    } catch (err) {
      console.log("ERROR:", err);
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  // LOADING SCREEN
  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" />

        <Text style={styles.loadingText}>Analyzing image...</Text>
      </View>
    );
  }

  // ERROR SCREEN
  if (error) {
    return (
      <View style={styles.center}>
        <Text style={styles.error}>{error}</Text>

        <TouchableOpacity
          style={styles.retryButton}
          onPress={() => {
            hasRun.current = false;
            run();
          }}
        >
          <Text style={styles.retryText}>Retry</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container} showsVerticalScrollIndicator={false}>
      {/* IMAGE */}
      {photoUri && (
        <Image
          source={{ uri: photoUri }}
          style={styles.image}
          resizeMode="contain"
        />
      )}

      <Text style={styles.title}>Analysis Result</Text>

      {/* OBJECTS */}

      <Text style={styles.sectionTitle}>Objects</Text>

      {Array.isArray(analysis?.objects) &&
        analysis.objects.map((item, index) =>
          typeof item === "string" ? (
            <View key={index} style={styles.card}>
              <Text style={styles.description}>• {item}</Text>
            </View>
          ) : (
            <View key={index} style={styles.card}>
              <Text style={styles.objectTitle}>{item.name || "Unknown"}</Text>

              {item.type && (
                <Text style={styles.description}>
                  <Text style={styles.bold}>Type:</Text> {item.type}
                </Text>
              )}

              {item.details && (
                <Text style={styles.description}>
                  <Text style={styles.bold}>Details:</Text> {item.details}
                </Text>
              )}
            </View>
          ),
        )}

      {/* CONTEXT */}

      <Text style={styles.sectionTitle}>Context</Text>

      <View style={styles.card}>
        <Text style={styles.description}>
          {analysis?.context || "No context available."}
        </Text>
      </View>

      {/* ACTIVITIES */}

      <Text style={styles.sectionTitle}>Activities</Text>

      <View style={styles.card}>
        <Text style={styles.description}>
          {analysis?.activities || "No activities detected."}
        </Text>
      </View>

      {/* RECOMMENDATIONS */}

      <Text style={styles.sectionTitle}>Recommendations</Text>

      <View style={styles.card}>
        {Array.isArray(analysis?.recommendations) ? (
          analysis.recommendations.map((rec, index) => (
            <Text key={index} style={styles.description}>
              • {rec}
            </Text>
          ))
        ) : (
          <Text style={styles.description}>
            {analysis?.recommendations || "No recommendations."}
          </Text>
        )}
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FFFFFF",
    padding: 20,
    paddingTop: 50,
  },

  image: {
    width: "100%",
    height: 300,
    borderRadius: 15,
    marginBottom: 20,
    backgroundColor: "#EEEEEE",
  },

  title: {
    fontSize: 26,
    fontWeight: "bold",
    marginBottom: 20,
    color: "#222",
  },

  sectionTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginTop: 20,
    marginBottom: 12,
    color: "#111",
  },

  card: {
    backgroundColor: "#F6F6F6",
    borderRadius: 15,
    padding: 15,
    marginBottom: 15,
  },

  description: {
    fontSize: 16,
    lineHeight: 25,
    color: "#333",
    textAlign: "justify",
  },

  objectTitle: {
    fontSize: 18,
    fontWeight: "bold",
    marginBottom: 8,
    color: "#222",
  },

  bold: {
    fontWeight: "bold",
  },

  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#fff",
    padding: 20,
  },

  loadingText: {
    marginTop: 10,
    fontSize: 16,
  },

  error: {
    color: "red",
    textAlign: "center",
    fontSize: 16,
  },

  retryButton: {
    marginTop: 20,
    backgroundColor: "#222",
    paddingHorizontal: 25,
    paddingVertical: 12,
    borderRadius: 10,
  },

  retryText: {
    color: "white",
    fontWeight: "bold",
  },
});
