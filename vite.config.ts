import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import electron from "vite-plugin-electron/simple";

export default defineConfig({
    plugins: [
        react({
            jsxImportSource: "preact",
        }),
        electron({
            main: {
                entry: "editor/main.ts",
            },
        }),
    ],
    resolve: {
        alias: {
            "@lib": "/lib",
        },
    },
});
