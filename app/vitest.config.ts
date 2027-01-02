import { defineConfig } from "vitest/config";
import react from "@vitejs/plugin-react";
import os from "node:os";
import path from "node:path";

const mocksDir = path.resolve(__dirname, "src/test/__mocks__");

// 日付の扱いはJST固定（src/data/jstDate.ts）。JSTでもUTCでもないゾーンで走らせることで、
// 「JSTを指定し忘れた」と「UTCで組んだ日付をローカルのフィールドで読んだ」の
// 両方のタイムゾーン依存バグを検出できる（UTC固定だと後者が素通りする）。
process.env.TZ = "America/Los_Angeles";

// コア数の多いPCでは、既定の並列数（コア数-1）だと jsdom の描画がCPUを奪い合い、
// 重い画面のテストが制限時間（5秒）を超える。上限を設け、少コア環境では既定値に従う。
const maxWorkers = Math.max(1, Math.min(8, os.availableParallelism() - 1));

export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      // Vitest は PWA プラグインを読まないため、仮想モジュールをスタブに向ける
      "virtual:pwa-register/react": path.join(mocksDir, "pwaRegisterReact.ts"),
    },
  },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test/setup.ts"],
    globals: true,
    css: false,
    maxWorkers,
    exclude: ["e2e/**", "node_modules/**"],
  },
});
