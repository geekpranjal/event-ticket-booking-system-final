import axios from "axios";

const productionApiUrl = "https://event-ticket-booking-system-final.onrender.com/api";
const configuredApiUrl = import.meta.env.VITE_API_URL?.trim();
const defaultApiUrl = import.meta.env.DEV ? "/api" : productionApiUrl;

const API = axios.create({
    baseURL: (configuredApiUrl || defaultApiUrl).replace(/\/+$/, ""),
    headers: {
        "Content-Type": "application/json"
    }
});

// Automatically attach JWT token to requests
API.interceptors.request.use(
    (config) => {
        const token = localStorage.getItem("token");

        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }

        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Notify app if an authenticated request fails with 401
API.interceptors.response.use(
    (response) => response,
    (error) => {
        const requestUrl = error.config?.url || "";
        const isAuthRoute =
            requestUrl.includes("/auth/login") ||
            requestUrl.includes("/auth/register");

        if (error.response?.status === 401 && !isAuthRoute) {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            window.dispatchEvent(new Event("auth:unauthorized"));
        }

        return Promise.reject(error);
    }
);

export default API;
