import axios from "axios";

// Address of the Django backend. Change it here if your backend runs elsewhere.
export const API_BASE_URL = "http://127.0.0.1:8000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Turns any Axios error into one sentence we can show to the user.
export function getErrorMessage(error) {
  if (error.response) {
    const data = error.response.data;
    if (data && data.message) return data.message;
    return `Request failed (status ${error.response.status}).`;
  }
  if (error.request) {
    return "Cannot reach the server. Make sure the Django backend is running on http://127.0.0.1:8000.";
  }
  return error.message || "Something went wrong.";
}

// Standard list / get / create / update / delete calls for one resource.
function crud(path) {
  return {
    list: (search = "") => api.get(`/${path}/`, { params: search ? { search } : {} }),
    get: (id) => api.get(`/${path}/${id}/`),
    create: (data) => api.post(`/${path}/`, data),
    update: (id, data) => api.patch(`/${path}/${id}/`, data),
    remove: (id) => api.delete(`/${path}/${id}/`),
  };
}

export const dashboardApi = {
  get: () => api.get("/dashboard/"),
};

export const productApi = {
  ...crud("products"),
  lowStock: () => api.get("/products/low-stock/"),
};

export const customerApi = crud("customers");

export const employeeApi = crud("employees");

export const stockApi = {
  // params example: { product: 3, type: "IN", search: "mouse" }
  list: (params = {}) => api.get("/stock-movements/", { params }),
  // data example: { product: 3, movement_type: "IN", quantity: 10, note: "New delivery" }
  create: (data) => api.post("/stock-movements/", data),
};

export const saleApi = {
  list: (search = "") => api.get("/sales/", { params: search ? { search } : {} }),
  get: (id) => api.get(`/sales/${id}/`),
  create: (data) => api.post("/sales/", data),
};

export default api;
