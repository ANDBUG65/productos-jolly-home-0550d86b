/// <reference types="nativewind/types" />

// TypeScript 6 (Expo SDK 56+) checks side-effect imports; lets
// `import "../global.css"` in app/_layout.tsx resolve.
declare module "*.css";