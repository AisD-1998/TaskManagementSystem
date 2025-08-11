import axios from "axios";

const fallbackBaseUrl = "http://localhost:5000/api";
const baseURL = (import.meta as any)?.env?.VITE_API_URL || fallbackBaseUrl;

export const api = axios.create({ baseURL });
