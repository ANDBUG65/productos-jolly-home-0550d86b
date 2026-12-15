import "../global.css";
import { useEffect, useState } from "react";
import { Platform } from "react-native";
import { Stack } from "expo-router";
import { PaperProvider } from "react-native-paper";
import { StatusBar } from "expo-status-bar";
import * as Font from "expo-font";
import Ionicons from "@expo/vector-icons/Ionicons";
import MaterialIcons from "@expo/vector-icons/MaterialIcons";
import MaterialCommunityIcons from "@expo/vector-icons/MaterialCommunityIcons";
import FontAwesome from "@expo/vector-icons/FontAwesome";
import FontAwesome5 from "@expo/vector-icons/FontAwesome5";
import Feather from "@expo/vector-icons/Feather";
import AntDesign from "@expo/vector-icons/AntDesign";
import Entypo from "@expo/vector-icons/Entypo";
import Octicons from "@expo/vector-icons/Octicons";
import {
  SafeAreaProvider,
  SafeAreaInsetsContext,
  type EdgeInsets,
} from "react-native-safe-area-context";
import { GestureHandlerRootView } from "react-native-gesture-handler";

// Web: icon fonts are loaded from CDN via app/+html.tsx (@font-face rules).
// Native (Expo Go / EAS): those @font-face rules do nothing — icon TTFs must be
// registered with the runtime via Font.loadAsync. We fire this on native only
// and INTENTIONALLY do NOT gate render on it — the first paint may show boxes
// for a frame, then icons swap in as fonts register. Gating on `fontsLoaded`
// caused permanent blank-white when a single font fetch hiccuped (documented
// in past incidents), so preload is fire-and-forget instead.
function useIconFontPreloadOnNative() {
  useEffect(() => {
    if (Platform.OS === "web") return;
    Font.loadAsync({
      ...Ionicons.font,
      ...MaterialIcons.font,
      ...MaterialCommunityIcons.font,
      ...FontAwesome.font,
      ...FontAwesome5.font,
      ...Feather.font,
      ...AntDesign.font,
      ...Entypo.font,
      ...Octicons.font,
    }).catch(() => {
      /* non-blocking — a missed preload just means icons swap in when their
         individual component eventually calls the same loadAsync internally. */
    });
  }, []);
}

export {
  // Re-export so Expo Router shows the red error overlay instead of blank white.
  ErrorBoundary,
} from "expo-router";

// NO `unstable_settings` anchor here. expo-router 58 (SDK 58) THROWS when the
// root layout's anchor / initialRouteName names a route that doesn't exist
// ("The initial route name "(tabs)" was not found in the layout"), and this
// starter — like every single-screen or drawer app — has no app/(tabs). Only a
// tab app adds `export const unstable_settings = { anchor: "(tabs)" };`, and
// only once app/(tabs)/_layout.tsx exists. (SDK 54's expo-router ignored it.)

// ── ProductOS web-preview safe areas ────────────────────────────────────
// In the develop preview the app runs inside a device FRAME that reports the
// device's real safe-area insets over a postMessage bridge ("biela:deviceInfo"
// with CSS vars like --safe-top). react-native-safe-area-context reads CSS
// env() which is 0 inside that iframe, so WITHOUT this every app's
// useSafeAreaInsets() returns 0 → headers sit under the notch and tab bars get
// clipped by the rounded bottom corner. Consume the bridge and force the insets
// so every app renders edge-to-edge correctly in the preview. No-op on real
// devices (the message never arrives → native insets are used as normal).
function usePreviewInsets(): EdgeInsets | null {
  const [insets, setInsets] = useState<EdgeInsets | null>(null);
  useEffect(() => {
    if (Platform.OS !== "web" || typeof window === "undefined") return;
    const px = (v?: string) => (v ? parseFloat(v) || 0 : 0);
    const onMsg = (e: MessageEvent) => {
      const d = e?.data as { type?: string; payload?: { vars?: Record<string, string> } } | undefined;
      if (!d || d.type !== "biela:deviceInfo" || !d.payload?.vars) return;
      const v = d.payload.vars;
      setInsets({
        top: px(v["--safe-top"]),
        bottom: px(v["--safe-bottom"]),
        left: px(v["--safe-left"]),
        right: px(v["--safe-right"]),
      });
    };
    window.addEventListener("message", onMsg);
    // Handle the mount race — ask the frame to (re)send device info.
    try {
      window.parent?.postMessage({ type: "biela:requestDeviceInfo" }, "*");
    } catch {
      /* not embedded */
    }
    return () => window.removeEventListener("message", onMsg);
  }, []);
  return insets;
}

export default function RootLayout() {
  const previewInsets = usePreviewInsets();
  useIconFontPreloadOnNative();

  // SafeAreaProvider supplies insets to children — do NOT wrap in SafeAreaView here.
  // Edge-to-edge: headers bleed into the status bar / Dynamic Island, tab bars reach
  // the bottom edge. Each screen owns its own insets via useSafeAreaInsets().
  const tree = (
    <PaperProvider
      settings={{
        icon: (props) => <MaterialCommunityIcons {...props} />,
      }}
    >
      <Stack
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: "transparent" },
        }}
      >
        <Stack.Screen name="index" />
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="modal" options={{ presentation: "modal" }} />
      </Stack>
      <StatusBar style="light" />
    </PaperProvider>
  );

  return (
    // GestureHandlerRootView must be the outermost wrapper: drawers, swipeables
    // and RNGH gestures silently do nothing ON DEVICE without it (web falls
    // back to DOM events, which is why its absence never showed in the preview).
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        {/* In the preview, override env()-derived (zero) insets with the frame's
            real device insets so useSafeAreaInsets() is correct for every app. */}
        {previewInsets ? (
          <SafeAreaInsetsContext.Provider value={previewInsets}>
            {tree}
          </SafeAreaInsetsContext.Provider>
        ) : (
          tree
        )}
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}