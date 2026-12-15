module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ["babel-preset-expo", { jsxImportSource: "nativewind" }],
    ],
    plugins: [
      // `@/` alias resolution for require()/import in Metro AND EAS/Hermes.
      // tsconfig `paths` alone is NOT honored by Metro's resolver, so `@/assets/...`
      // fails at EAS bundle time without this. Keep alias in sync with tsconfig "@/*": ["./*"].
      [
        "module-resolver",
        {
          root: ["./"],
          alias: { "@": "./" },
          extensions: [
            ".ios.js", ".android.js", ".js", ".jsx", ".ts", ".tsx", ".json",
            ".png", ".jpg", ".jpeg", ".gif", ".webp", ".svg",
          ],
        },
      ],
      // Hermes safety: Hermes cannot parse ES `#private` class fields/methods.
      // Downlevel them (loose + consistent) so both Expo Go runtime AND the
      // production EAS Hermes build succeed. Without these, expo-router/entry.js
      // and any dep using `#private` throws "private properties are not supported".
      ["@babel/plugin-transform-class-properties", { loose: true }],
      ["@babel/plugin-transform-private-methods", { loose: true }],
      ["@babel/plugin-transform-private-property-in-object", { loose: true }],
      // react-native-reanimated/plugin MUST be the LAST plugin.
      "react-native-reanimated/plugin",
    ],
    // RN 0.81+ (still in 0.88 / SDK 58) ships its DOM-events polyfills (Event.js etc.) as Flow source. Flow strips the
    // `+NONE: 0` type annotation to a bare `NONE;` class field; under `loose: true` above that
    // compiles to `this.NONE = void 0` in the constructor. The same file ALSO does
    // `Object.defineProperty(Event.prototype, 'NONE', { value: 0 })` (writable:false), so Hermes
    // strict-mode rejects the constructor assignment → "Cannot assign to read-only property 'NONE'"
    // (device/Hermes only; web/JSC doesn't enforce it). Scope `loose: false` to just this dir so the
    // instance field uses defineProperty (an own writable property) and doesn't hit the frozen proto.
    overrides: [
      {
        // Function, not a RegExp: SDK 58's Metro loads this config once
        // without a filename, and Babel throws on RegExp patterns then.
        include: (filename) =>
          !!filename && /node_modules\/react-native\/src\/private\/webapis/.test(filename),
        plugins: [
          ["@babel/plugin-transform-class-properties", { loose: false }],
          ["@babel/plugin-transform-private-methods", { loose: false }],
          ["@babel/plugin-transform-private-property-in-object", { loose: false }],
        ],
      },
    ],
  };
};