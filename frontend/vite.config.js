import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

export default defineConfig({
  plugins: [react()],
  base: "/task-manager-fullstack/",
  server: {
    proxy: {
      "/api": "http://localhost:8000"
    }
  }
});
//deploy github pages v2