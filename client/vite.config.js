import { existsSync } from "node:fs"
import path from "node:path"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv } from "vite"
import { dependencies } from "./package.json"

export default defineConfig(({ mode }) => {
  const { LOCAL_NODE_MODULES } = loadEnv(mode, __dirname, "LOCAL_")
  const alias = { "@": path.resolve(__dirname, "src") }

  // An optional external dependency directory can supply missing packages on shared drives.
  if (LOCAL_NODE_MODULES) {
    for (const name of Object.keys(dependencies)) {
      if (!existsSync(path.resolve(__dirname, "node_modules", name))) {
        alias[name] = path.resolve(LOCAL_NODE_MODULES, name)
      }
    }
  }

  return { plugins: [react()], resolve: { alias } }
})
