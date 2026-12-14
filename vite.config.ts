import {defineConfig, loadEnv} from "vite";
import {VitePWA} from "vite-plugin-pwa";
import react from "@vitejs/plugin-react-swc";

export default defineConfig(({mode}) => {
    const env = loadEnv(mode, ".", "VITE_");
    const base = env.VITE_BASE_PATH || "/";

    return {
        base,

        server: {
            port: 9119,
            open: "/",
            host: true,
        },

        resolve: {
            dedupe: ["react", "react-dom"],
        },

        plugins: [
            VitePWA({
                registerType: "autoUpdate",

                devOptions: {
                    enabled: true,
                },

                includeAssets: ["favicon.ico"],

                manifest: {
                    name: "Taski",
                    short_name: "Taski",
                    description: "An offline-first todo and calendar app",

                    theme_color: "#ffffff",
                    background_color: "#ffffff",

                    start_url: `${base}dashboard`,
                    scope: base,
                    display: "standalone",

                    icons: [
                        {
                            src: "android-chrome-192x192.png",
                            sizes: "192x192",
                            type: "image/png",
                        },
                        {
                            src: "android-chrome-512x512.png",
                            sizes: "512x512",
                            type: "image/png",
                        },
                    ],
                },
            }),

            react(),
        ],
    };
});
