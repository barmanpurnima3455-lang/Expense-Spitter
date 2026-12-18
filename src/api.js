const API = "/api";
async function request(path, options = {}) {
  const response = await fetch(`${API}${path}`, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = response.status === 204 ? null : await response.json();
  if (!response.ok) throw new Error(data?.error || "Something went wrong");
  return data;
}
export const api = {
  groups: () => request("/groups"),
  group: id => request(`/groups/${id}`),
  createGroup: body => request("/groups", { method: "POST", body: JSON.stringify(body) }),
  addMember: (id, body) => request(`/groups/${id}/members`, { method: "POST", body: JSON.stringify(body) }),
  addExpense: (id, body) => request(`/groups/${id}/expenses`, { method: "POST", body: JSON.stringify(body) }),
  deleteExpense: (id, expenseId) => request(`/groups/${id}/expenses/${expenseId}`, { method: "DELETE" }),
  settle: (id, body) => request(`/groups/${id}/settlements`, { method: "POST", body: JSON.stringify(body) }),
  deleteGroup: id => request(`/groups/${id}`, { method: "DELETE" })
};
