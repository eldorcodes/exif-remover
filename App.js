import React, { useEffect, useRef, useState } from "react";
import {
  View,
  Text,
  Image,
  TouchableOpacity,
  StyleSheet,
  Animated,
  Alert,
  StatusBar,
} from "react-native";
import * as ImagePicker from "expo-image-picker";
import * as ImageManipulator from "expo-image-manipulator";
import * as MediaLibrary from "expo-media-library";
import { Ionicons } from "@expo/vector-icons";
import { LinearGradient } from "expo-linear-gradient";
import { SafeAreaView } from "react-native-safe-area-context";
import * as FileSystem from "expo-file-system/legacy";

export default function App() {
  const [showSplash, setShowSplash] = useState(true);
  const fadeAnim = useRef(new Animated.Value(1)).current;
  const [image, setImage] = useState(null);
  const [processing, setProcessing] = useState(false);
  const [progress] = useState(new Animated.Value(0));

  useEffect(() => {
    // Fade out splash after 2 seconds
    setTimeout(() => {
      Animated.timing(fadeAnim, {
        toValue: 0,
        duration: 800,
        useNativeDriver: true,
      }).start(() => setShowSplash(false));
    }, 2000);
  }, []);

  const pickImage = async () => {
    const { status } = await ImagePicker.requestMediaLibraryPermissionsAsync();
    if (status !== "granted") {
      Alert.alert("Permission Required", "Please allow photo access to select images.");
      return;
    }

    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      quality: 1,
    });

    if (!result.canceled) setImage(result.assets[0].uri);
  };

 

const cleanImage = async () => {
  if (!image) return Alert.alert("No Image", "Please select an image first.");
  setProcessing(true);
  Animated.timing(progress, { toValue: 1, duration: 2500, useNativeDriver: false }).start();

  try {
    let localUri = image;

    // ✅ Convert content:// to file:// on Android
    if (localUri.startsWith("content://")) {
      const fileName = localUri.split("/").pop();
      const dest = `${FileSystem.cacheDirectory}${fileName}`;
      await FileSystem.copyAsync({ from: localUri, to: dest });
      localUri = dest;
    }

    const result = await ImageManipulator.manipulateAsync(
      localUri,
      [],
      { compress: 1, format: ImageManipulator.SaveFormat.JPEG }
    );

    const { status } = await MediaLibrary.requestPermissionsAsync();
    if (status === "granted") {
      await MediaLibrary.saveToLibraryAsync(result.uri);
      Alert.alert("Success ✅", "EXIF data removed and photo saved!");
    } else {
      Alert.alert("Permission Denied", "Cannot save cleaned image.");
    }
  } catch (e) {
    console.error(e);
    Alert.alert("Error", "Something went wrong while cleaning image.");
  } finally {
    setProcessing(false);
    progress.setValue(0);
  }
};

  const progressWidth = progress.interpolate({
    inputRange: [0, 1],
    outputRange: ["0%", "100%"],
  });

  // SPLASH SCREEN
  if (showSplash) {
    return (
      <LinearGradient colors={["#0277BD", "#004D40"]} style={styles.splashGradient}>
        <StatusBar barStyle="light-content" />
        <Animated.View style={[styles.splashContainer, { opacity: fadeAnim }]}>
          <Image
            source={require("./assets/splash-icon.png")}
            style={styles.splashLogo}
            resizeMode="contain"
          />
          <Text style={styles.splashTitle}>EXIF Remover</Text>
          <Text style={styles.splashSubtitle}>Clean Photos. Protect Privacy.</Text>
        </Animated.View>
      </LinearGradient>
    );
  }

  // MAIN SCREEN
  return (
    <LinearGradient colors={["#0277BD", "#004D40"]} style={styles.gradient}>
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />
        <Text style={styles.title}>EXIF Remover & Photo Cleaner</Text>

        <View style={styles.card}>
          {image ? (
            <Image source={{ uri: image }} style={styles.image} />
          ) : (
            <View style={styles.placeholder}>
              <Ionicons name="image-outline" size={60} color="#aaa" />
              <Text style={styles.placeholderText}>No image selected</Text>
            </View>
          )}
        </View>

        {processing ? (
          <View style={styles.progressContainer}>
            <Text style={styles.progressText}>Cleaning EXIF data...</Text>
            <View style={styles.progressBar}>
              <Animated.View style={[styles.progressFill, { width: progressWidth }]} />
            </View>
          </View>
        ) : (
          <>
            <TouchableOpacity style={styles.button} onPress={pickImage}>
              <Ionicons name="image-outline" size={20} color="#fff" />
              <Text style={styles.buttonText}>Pick Image</Text>
            </TouchableOpacity>

            <TouchableOpacity style={[styles.button, styles.cleanButton]} onPress={cleanImage}>
              <Ionicons name="trash-outline" size={20} color="#fff" />
              <Text style={styles.buttonText}>Remove EXIF Data</Text>
            </TouchableOpacity>
          </>
        )}
      </SafeAreaView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  splashGradient: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
  },
  splashContainer: {
    alignItems: "center",
  },
  splashLogo: {
    width: 180,
    height: 180,
    marginBottom: 20,
  },
  splashTitle: {
    fontSize: 26,
    fontWeight: "700",
    color: "#fff",
  },
  splashSubtitle: {
    fontSize: 14,
    color: "#E0F7FA",
    marginTop: 6,
  },
  gradient: {
    flex: 1,
  },
  container: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    fontSize: 22,
    fontWeight: "700",
    color: "#fff",
    marginBottom: 25,
    textAlign: "center",
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 20,
    shadowColor: "#000",
    shadowOpacity: 0.2,
    shadowOffset: { width: 0, height: 6 },
    shadowRadius: 10,
    elevation: 6,
    width: 280,
    height: 280,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 25,
  },
  image: { width: "100%", height: "100%", borderRadius: 20 },
  placeholder: { alignItems: "center", justifyContent: "center" },
  placeholderText: { color: "#888", marginTop: 10, fontSize: 14 },
  button: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#1E88E5",
    paddingVertical: 15,
    borderRadius: 14,
    width: "80%",
    marginVertical: 8,
    shadowColor: "#000",
    shadowOpacity: 0.15,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
  },
  cleanButton: {
    backgroundColor: "#00C853",
  },
  buttonText: {
    color: "#fff",
    fontWeight: "600",
    fontSize: 16,
    marginLeft: 8,
  },
  progressContainer: { width: "80%", alignItems: "center" },
  progressText: { marginBottom: 10, fontSize: 14, color: "#fff" },
  progressBar: {
    width: "100%",
    height: 10,
    backgroundColor: "rgba(255,255,255,0.3)",
    borderRadius: 5,
    overflow: "hidden",
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#fff",
    borderRadius: 5,
  },
});