import axios from "axios";

const API = "/api/items";

export async function fetchItems(params = {}) {
  const { data } = await axios.get(API, { params });
  return data;
}

export async function fetchStats() {
  const { data } = await axios.get(`${API}/stats`);
  return data;
}

export async function createItem(payload) {
  const { data } = await axios.post(API, payload);
  return data;
}

export async function updateItem(id, payload) {
  const { data } = await axios.put(`${API}/${id}`, payload);
  return data;
}

export async function toggleItem(id) {
  const { data } = await axios.patch(`${API}/${id}/toggle`);
  return data;
}

export async function deleteItem(id) {
  await axios.delete(`${API}/${id}`);
}

export async function deleteCompletedItems() {
  const { data } = await axios.delete(`${API}/bulk/completed`);
  return data;
}
