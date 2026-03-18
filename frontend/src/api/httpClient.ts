import axios, { AxiosInstance, InternalAxiosRequestConfig } from "axios";
import { getClerkToken } from "../clerk-store";

const authBaseURL = import.meta.env.VITE_AUTH_API_BASE_URL as string | undefined;
const analyticsBaseURL = import.meta.env.VITE_ANALYTICS_API_BASE_URL as string | undefined;
const aiEngineBaseURL =
  (import.meta.env.VITE_AI_ENGINE_API_BASE_URL as string | undefined) ||
  "http://localhost:8084";
const bookingBaseURL =
  (import.meta.env.VITE_BOOKING_API_BASE_URL as string | undefined) ||
  "http://localhost:8082";

const attachClerkToken = async (
  config: InternalAxiosRequestConfig
): Promise<InternalAxiosRequestConfig> => {
  const token = await getClerkToken();
  if (token) {
    config.headers = config.headers ?? {};
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
};

export const authHttpClient: AxiosInstance = axios.create({
  baseURL: authBaseURL,
  timeout: 15000,
});
authHttpClient.interceptors.request.use(attachClerkToken);

export const analyticsHttpClient: AxiosInstance = axios.create({
  baseURL: analyticsBaseURL,
  timeout: 15000,
});
analyticsHttpClient.interceptors.request.use(attachClerkToken);

export const aiEngineHttpClient: AxiosInstance = axios.create({
  baseURL: aiEngineBaseURL,
  timeout: 30000,
});
aiEngineHttpClient.interceptors.request.use(attachClerkToken);

export const bookingHttpClient: AxiosInstance = axios.create({
  baseURL: bookingBaseURL,
  timeout: 15000,
});
bookingHttpClient.interceptors.request.use(attachClerkToken);

// Legacy shared client – kept for backward compatibility.
export const httpClient: AxiosInstance = analyticsHttpClient ?? authHttpClient;
