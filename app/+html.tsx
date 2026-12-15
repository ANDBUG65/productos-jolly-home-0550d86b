import { ScrollViewStyleReset } from "expo-router/html";
import type { PropsWithChildren } from "react";

/**
 * Screenshot bridge — lets the ProductOS surface capture a CLEAN, rectangular
 * screenshot of the app's own DOM (via SnapDOM), with no device-frame chrome.
 * The parent posts `productos-screenshot-request`; this replies with a PNG.
 * Used by Publish → Screenshot Mode (bare capture). Mirrors
 * productos-develop/src/inngest/screenshot-script.ts.
 */
const SCREENSHOT_BRIDGE = `(function() {
  if (window.__PRODUCTOS_SCREENSHOT_INIT) return;
  window.__PRODUCTOS_SCREENSHOT_INIT = true;
  var SNAPDOM_URL = "https://cdn.jsdelivr.net/npm/@zumer/snapdom/dist/snapdom.js";
  var loaderPromise = null;
  function loadSnapdom() {
    if (window.snapdom) return Promise.resolve(window.snapdom);
    if (loaderPromise) return loaderPromise;
    loaderPromise = new Promise(function(resolve, reject) {
      var s = document.createElement("script");
      s.src = SNAPDOM_URL; s.crossOrigin = "anonymous";
      s.onload = function() { if (window.snapdom) resolve(window.snapdom); else reject(new Error("snapdom global missing")); };
      s.onerror = function() { loaderPromise = null; reject(new Error("Failed to load snapdom")); };
      document.head.appendChild(s);
    });
    return loaderPromise;
  }
  function reply(source, payload) {
    var target = source || window.parent;
    try { target.postMessage(payload, "*"); } catch (_) { try { window.parent.postMessage(payload, "*"); } catch (__) {} }
  }
  function currentScreenName() {
    try {
      var path = location.pathname || "";
      var cut = path.length;
      var qi = path.indexOf("?"); if (qi >= 0 && qi < cut) cut = qi;
      var hi = path.indexOf("#"); if (hi >= 0 && hi < cut) cut = hi;
      path = path.slice(0, cut);
      var parts = path.split("/");
      var last = "";
      for (var i = 0; i < parts.length; i++) {
        var p = parts[i];
        if (!p) continue;
        if (p.charAt(0) === "(" && p.charAt(p.length - 1) === ")") continue; // route group
        last = p;
      }
      var dot = last.lastIndexOf("."); if (dot > 0) last = last.slice(0, dot);
      last = last.split("-").join(" ").split("_").join(" ").trim();
      if (!last || last === "index") last = "Home";
      var words = last.split(" ");
      for (var w = 0; w < words.length; w++) {
        if (words[w]) words[w] = words[w].charAt(0).toUpperCase() + words[w].slice(1);
      }
      return words.join(" ");
    } catch (_) { return "Home"; }
  }
  window.addEventListener("message", function(e) {
    var data = e.data;
    if (!data) return;
    if (data.type === "productos-page-info-request") {
      reply(e.source, { type: "productos-page-info-result", requestId: (data.requestId || ""), screen: currentScreenName(), path: location.pathname, title: document.title || "" });
      return;
    }
    if (data.type !== "productos-screenshot-request") return;
    var requestId = (data && data.requestId) || "";
    loadSnapdom().then(function(snapdom) {
      return snapdom.toCanvas(document.documentElement, { scale: 1, embedFonts: true });
    }).then(function(canvas) {
      reply(e.source, { type: "productos-screenshot-result", requestId: requestId, dataUrl: canvas.toDataURL("image/png"), width: canvas.width, height: canvas.height });
    }).catch(function(err) {
      reply(e.source, { type: "productos-screenshot-error", requestId: requestId, error: String((err && err.message) || err || "screenshot failed") });
    });
  });
  try { window.parent.postMessage({ type: "productos-screenshot-ready" }, "*"); } catch (_) {}
})();`;

/**
 * Custom HTML template for Expo Router web.
 * Loads @expo/vector-icons font families from CDN so they render correctly
 * in the Blaxel iframe preview (Metro-served fonts get blocked by CORS).
 */
export default function Root({ children }: PropsWithChildren) {
  return (
    <html lang="en">
      <head>
        <meta charSet="utf-8" />
        <meta httpEquiv="X-UA-Compatible" content="IE=edge" />
        <meta
          name="viewport"
          content="width=device-width, initial-scale=1, shrink-to-fit=no"
        />
        {/* Load commonly used icon fonts from CDN to avoid CORS issues in iframe preview */}
        <link
          href="https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf"
          rel="preload"
          as="font"
          type="font/ttf"
          crossOrigin="anonymous"
        />
        {/*
          System-font parity for the web preview.
          react-native-web's default font stack falls through to the browser's
          generic sans-serif — on Windows/Linux reviewers that's Segoe UI / DejaVu,
          which has WIDER metrics than iOS SF Pro or Android Roboto. Text like
          "Insights" then wraps in the preview iframe but fits fine in Expo Go
          on device. We ship Inter (a proven SF Pro substitute, OFL-licensed) and
          Roboto (Android's real system font), then pin body font-family so
          preview text metrics track the device.
        */}
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Roboto:wght@400;500;700&display=swap"
          rel="stylesheet"
        />
        <style dangerouslySetInnerHTML={{ __html: `
          /* Body font stack — real system font first (Mac reviewers already
             see SF Pro), then our web-safe stand-ins for other OSes. */
          html, body, #root, #expo-root {
            font-family: -apple-system, BlinkMacSystemFont, "SF Pro Text",
                         "Segoe UI Variable Text", "Segoe UI", Inter, Roboto,
                         "Helvetica Neue", Arial, sans-serif;
            -webkit-font-smoothing: antialiased;
            -moz-osx-font-smoothing: grayscale;
          }
          @font-face {
            font-family: 'Ionicons';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/Ionicons.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'MaterialIcons';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/MaterialIcons.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'MaterialCommunityIcons';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/MaterialCommunityIcons.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'FontAwesome';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/FontAwesome.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'FontAwesome5_Regular';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/FontAwesome5_Regular.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'FontAwesome5_Solid';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/FontAwesome5_Solid.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'FontAwesome5_Brands';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/FontAwesome5_Brands.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'FontAwesome6_Regular';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/FontAwesome6_Regular.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'FontAwesome6_Solid';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/FontAwesome6_Solid.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'FontAwesome6_Brands';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/FontAwesome6_Brands.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'Feather';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/Feather.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'AntDesign';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/AntDesign.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'Entypo';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/Entypo.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'EvilIcons';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/EvilIcons.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'Foundation';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/Foundation.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'Octicons';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/Octicons.ttf') format('truetype');
            font-display: swap;
          }
          @font-face {
            font-family: 'SimpleLineIcons';
            src: url('https://cdn.jsdelivr.net/npm/@expo/vector-icons@14.0.4/build/vendor/react-native-vector-icons/Fonts/SimpleLineIcons.ttf') format('truetype');
            font-display: swap;
          }
        `}} />
        <ScrollViewStyleReset />
        {/* Screenshot bridge for Publish → Screenshot Mode (clean, frame-free capture). */}
        <script dangerouslySetInnerHTML={{ __html: SCREENSHOT_BRIDGE }} />
      </head>
      <body>{children}</body>
    </html>
  );
}