import axios from "axios";

export function createHttpClient(getToken: () => string | null) {
  const client = axios.create();

  client.interceptors.request.use((config) => {
    const token = getToken();
    if (token) {
      config.headers = config.headers ?? {};
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  });

  return client;
}

