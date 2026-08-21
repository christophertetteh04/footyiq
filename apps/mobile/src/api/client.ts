import Constants from "expo-constants";
import { Platform } from "react-native";

const API_PORT = 3000;
const LOCALHOSTS = new Set(["localhost", "127.0.0.1", "0.0.0.0"]);

type ExpoGoConstants = typeof Constants & {
  manifest?: { debuggerHost?: string };
  manifest2?: {
    extra?: {
      expoClient?: { hostUri?: string };
      expoGo?: { debuggerHost?: string };
    };
  };
};

function stripTrailingSlash(url: string) {
  return url.replace(/\/+$/, "");
}

function getHost(value?: string | null) {
  if (!value) return null;

  try {
    const urlish = value.includes("://") ? value : `http://${value}`;
    return new URL(urlish).hostname;
  } catch {
    return value.split(":")[0] || null;
  }
}

function isLocalhostUrl(url: string) {
  const host = getHost(url);
  return host ? LOCALHOSTS.has(host) : false;
}

function getExpoDevHost() {
  const constants = Constants as ExpoGoConstants;
  return getHost(
    Constants.expoConfig?.hostUri ??
      constants.manifest2?.extra?.expoClient?.hostUri ??
      constants.manifest2?.extra?.expoGo?.debuggerHost ??
      constants.manifest?.debuggerHost,
  );
}

function resolveApiBaseUrl() {
  const configured = Constants.expoConfig?.extra?.apiBaseUrl as string | undefined;

  if (configured && !isLocalhostUrl(configured)) {
    return stripTrailingSlash(configured);
  }

  const expoDevHost = getExpoDevHost();
  if (expoDevHost && !LOCALHOSTS.has(expoDevHost)) {
    return `http://${expoDevHost}:${API_PORT}`;
  }

  if (Platform.OS === "android" && configured && isLocalhostUrl(configured)) {
    return `http://10.0.2.2:${API_PORT}`;
  }

  return stripTrailingSlash(configured ?? `http://localhost:${API_PORT}`);
}

const API_BASE_URL: string = resolveApiBaseUrl();

export class ApiError extends Error {
  constructor(public status: number, message: string) {
    super(message);
  }
}

async function request<T>(path: string, options: RequestInit & { token?: string | null } = {}): Promise<T> {
  const { token, ...init } = options;
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(init.headers as Record<string, string> | undefined),
  };
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(`${API_BASE_URL}${path}`, { ...init, headers });

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new ApiError(res.status, body.message ?? `Request failed with status ${res.status}`);
  }
  // 204 / empty bodies
  const text = await res.text();
  return (text ? JSON.parse(text) : undefined) as T;
}

export const api = {
  get: <T>(path: string, token?: string | null) => request<T>(path, { method: "GET", token }),
  post: <T>(path: string, body?: unknown, token?: string | null) =>
    request<T>(path, { method: "POST", body: body ? JSON.stringify(body) : undefined, token }),
};

export { API_BASE_URL };
