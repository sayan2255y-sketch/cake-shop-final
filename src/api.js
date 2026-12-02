
const API_BASE_URL =
  import.meta.env.VITE_API_URL || "https://cake-shop-api-7m13.onrender.com";

export const apiUrl = (path) => {
  return `${API_BASE_URL}${path.startsWith("/") ? path : `/${path}`}`;
};
