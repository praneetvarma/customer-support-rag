import axios from "axios";

const api = axios.create({
  baseURL: "https://customer-support-rag-2.onrender.com",
});

export default api;