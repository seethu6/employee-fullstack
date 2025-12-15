import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8085",
});

// Token Interceptor
api.interceptors.request.use((config) => {
  const token = "dummy-token"; // replace when JWT available
  config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export default api;
