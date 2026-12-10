const YUMMY_API_BASE = "http://localhost:8080";
const TOKEN_KEY = "ye_token";

function getToken() {
  return localStorage.getItem(TOKEN_KEY) || "";
}

function setToken(token) {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
}

function clearAuth() {
  localStorage.removeItem(TOKEN_KEY);
}

async function apiRequest(path, { method = "GET", body = null, requiresAuth = false } = {}) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();

  if (requiresAuth || token) {
    if (!token) throw new Error("Please login first.");
    headers["Authorization"] = `Bearer ${token}`;
  }

  const options = { method, headers };
  if (body !== null) options.body = JSON.stringify(body);

  const response = await fetch(`${YUMMY_API_BASE}${path}`, options);
  const text = await response.text();
  let data = null;

  try {
    data = text ? JSON.parse(text) : null;
  } catch {
    data = text;
  }

  if (!response.ok) {
    const message =
      (data && (data.error || data.message)) ||
      `Request failed with status ${response.status}`;
    throw new Error(message);
  }

  return data;
}

window.YummyAPI = {
  BASE_URL: YUMMY_API_BASE,
  getToken,
  setToken,
  clearAuth,
  AuthAPI: {
    async login(identifier, password) {
      const data = await apiRequest("/api/auth/login", {
        method: "POST",
        body: { identifier, password },
      });
      if (data && data.token) setToken(data.token);
      return data;
    },
    async register({ name, email, mobile, password }) {
      const data = await apiRequest("/api/auth/register", {
        method: "POST",
        body: { name, email, mobile, password },
      });
      if (data && data.token) setToken(data.token);
      return data;
    },
    me() {
      return apiRequest("/api/auth/me", { requiresAuth: true });
    },
    logout() {
      clearAuth();
    },
  },
  MenuAPI: {
    getAll() {
      return apiRequest("/api/menu");
    },
  },
  CartAPI: {
    getCart() {
      return apiRequest("/api/cart", { requiresAuth: true });
    },
    addItem(foodItemId, quantity = 1) {
      return apiRequest("/api/cart", {
        method: "POST",
        body: { foodItemId, quantity },
        requiresAuth: true,
      });
    },
    updateQuantity(cartItemId, quantity) {
      return apiRequest(`/api/cart/${cartItemId}`, {
        method: "PATCH",
        body: { quantity },
        requiresAuth: true,
      });
    },
    removeItem(cartItemId) {
      return apiRequest(`/api/cart/${cartItemId}`, {
        method: "DELETE",
        requiresAuth: true,
      });
    },
  },
  OrderAPI: {
    getOrders() {
      return apiRequest("/api/orders", { requiresAuth: true });
    },
    placeOrder(deliveryAddress) {
      return apiRequest("/api/orders", {
        method: "POST",
        body: { deliveryAddress },
        requiresAuth: true,
      });
    },
  },
};
