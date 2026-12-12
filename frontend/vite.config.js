import react from "@vitejs/plugin-react";
import process from "node:process";
import { defineConfig, loadEnv } from "vite";

const productionApiUrl = "https://event-ticket-booking-system-final.onrender.com/api";

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
    const env = loadEnv(mode, process.cwd(), "VITE_");

    if (mode === "production") {
        const configuredApiUrl = env.VITE_API_URL?.trim();

        if (!configuredApiUrl) {
            throw new Error("VITE_API_URL must be set to the production API URL before building.");
        }
        if (/^VITE_API_URL\s*=/i.test(configuredApiUrl)) {
            throw new Error("VITE_API_URL must contain only the URL; remove the 'VITE_API_URL=' prefix.");
        }

        let parsedApiUrl;
        try {
            parsedApiUrl = new URL(configuredApiUrl);
        } catch {
            throw new Error("VITE_API_URL must be a valid absolute production URL.");
        }

        const normalizedApiUrl = `${parsedApiUrl.origin}${parsedApiUrl.pathname.replace(/\/+$/, "")}`;
        if (
            parsedApiUrl.protocol !== "https:" ||
            parsedApiUrl.search ||
            parsedApiUrl.hash ||
            normalizedApiUrl !== productionApiUrl
        ) {
            throw new Error(`VITE_API_URL must be set to ${productionApiUrl}.`);
        }
    }

    return {
        plugins: [react()],
        server: {
            proxy: {
                "/api": {
                    target: "http://localhost:5000",
                    changeOrigin: true
                }
            }
        }
    };
});
