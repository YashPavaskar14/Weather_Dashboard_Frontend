import axios from "axios";

const api = axios.create({
  baseURL: "/api",   // ⚠️ NOT localhost:8080
});

export default api;
