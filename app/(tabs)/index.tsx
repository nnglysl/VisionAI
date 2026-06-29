import { HelloWave } from "@/components/hello-wave";
import ParallaxScrollView from "@/components/parallax-scroll-view";
import { ThemedText } from "@/components/themed-text";
import { ThemedView } from "@/components/themed-view";
import { Image } from "expo-image";
import { Link } from "expo-router";
import { Platform, StyleSheet, Text } from "react-native";

export default function HomeScreen() {
  const geminiKey = process.env.EXPO_PUBLIC_GEMINI_KEY;

  return (
    <ParallaxScrollView
      headerBackgroundColor={{ light: "#A1CEDC", dark: "#1D3D47" }}
      headerImage={
        <Image
          source={require("@/assets/images/partial-react-logo.png")}
          style={styles.reactLogo}
        />
      }
    >
      {/* TITLE */}
      <ThemedView style={styles.titleContainer}>
        <ThemedText type="title">VisionAI</ThemedText>
        <HelloWave />
      </ThemedView>

      {/* GEMINI KEY DISPLAY */}
      <ThemedView style={styles.stepContainer}>
        <ThemedText type="subtitle">Gemini Key Status</ThemedText>

        <Text selectable style={styles.keyText}>
          {geminiKey ? "✔ Key Loaded" : "❌ Not Found"}
        </Text>

        <Text selectable style={styles.keyValue}>
          {geminiKey ?? "NO KEY"}
        </Text>
      </ThemedView>

      {/* CAMERA BUTTON */}
      <ThemedView style={styles.stepContainer}>
        <Link href="/camera">
          <ThemedText type="subtitle">📷 Open Camera</ThemedText>
        </Link>
      </ThemedView>

      {/* DEV INFO */}
      <ThemedView style={styles.stepContainer}>
        <ThemedText>
          Press{" "}
          {Platform.select({
            ios: "cmd + d",
            android: "cmd + m",
            web: "F12",
          })}{" "}
          for dev tools
        </ThemedText>
      </ThemedView>
    </ParallaxScrollView>
  );
}

const styles = StyleSheet.create({
  titleContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  stepContainer: {
    gap: 8,
    marginBottom: 12,
  },
  reactLogo: {
    height: 178,
    width: 290,
    bottom: 0,
    left: 0,
    position: "absolute",
  },
  keyText: {
    fontWeight: "bold",
    marginTop: 5,
  },
  keyValue: {
    fontSize: 12,
    opacity: 0.7,
  },
});
