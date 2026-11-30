/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_WEATHER_MODE?: "mock" | "live" | "backend";
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
