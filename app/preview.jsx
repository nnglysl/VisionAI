import * as FileSystem from "expo-file-system/legacy";
import { useLocalSearchParams, useRouter } from "expo-router";
import {
  Image,
  Platform,
  StyleSheet,
  Text,
  TouchableOpacity,
  useWindowDimensions,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

export default function Preview() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const { width } = useWindowDimensions();

  const { photoUri } = useLocalSearchParams();

  const isTablet = width >= 768;

  // ✅ BASE64 FUNCTION (FIXED)
  async function imageToBase64(uri) {
    try {
      const base64 = await FileSystem.readAsStringAsync(uri, {
        encoding: FileSystem.EncodingType.Base64,
      });

      return base64;
    } catch (err) {
      console.log("Base64 Error:", err);
      return null;
    }
  }

  // ✅ GO ANALYZE
  async function goAnalyze(promptKey) {
    const base64 = await imageToBase64(photoUri);

    if (!base64) {
      console.log("Failed to generate base64");
      return;
    }

    router.push({
      pathname: "/result",
      params: {
        photoUri,
        base64Image: base64,
        promptKey,
      },
    });
  }

  return (
    <View style={styles.container}>
      <Image
        source={{ uri: photoUri }}
        style={[
          styles.image,
          {
            maxWidth: isTablet ? 600 : "100%",
          },
        ]}
      />

      <View
        style={[
          styles.buttonRow,
          {
            bottom: insets.bottom + 20,
          },
        ]}
      >
        <TouchableOpacity
          style={styles.btn}
          onPress={() => goAnalyze("academic")}
        >
          <Text style={styles.btnText}>
            {Platform.OS === "ios" ? "Academic (iOS)" : "Academic"}
          </Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btn}
          onPress={() => goAnalyze("safety")}
        >
          <Text style={styles.btnText}>Safety</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.btn}
          onPress={() => goAnalyze("inventory")}
        >
          <Text style={styles.btnText}>Inventory</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000",
  },

  image: {
    flex: 1,
    resizeMode: "contain",
    alignSelf: "center",
  },

  buttonRow: {
    position: "absolute",
    left: 10,
    right: 10,
    flexDirection: "row",
    justifyContent: "space-between",
  },

  btn: {
    backgroundColor: "#1e1e1e",
    padding: 10,
    borderRadius: 8,
  },

  btnText: {
    color: "white",
    fontSize: 12,
  },
});
