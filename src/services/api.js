const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";

async function request(endpoint, options = {}) {
  const token = localStorage.getItem("token");

  const headers = {
    "Content-Type": "application/json",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers,
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    // Token vencido o inválido: cerrar sesión y volver al login
    // (se excluye el login, donde un 401 significa credenciales incorrectas)
    if (response.status === 401 && endpoint !== "/auth/login") {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/";
      throw new Error("Tu sesión expiró. Iniciá sesión nuevamente.");
    }

    const message = data?.message || "Error en la comunicación con el servidor";
    throw new Error(message);
  }

  return data;
}

export const api = {
  // Auth
  login: (username, password) =>
    request("/auth/login", {
      method: "POST",
      body: JSON.stringify({ username, password }),
    }),
  getProfile: () => request("/auth/profile"),

  // Socios (TRAINER)
  getMembers: () => request("/users?role=MEMBER"),
  createMember: (memberData) =>
    request("/users", {
      method: "POST",
      body: JSON.stringify(memberData),
    }),
  deleteMember: (id) =>
    request(`/users/${id}`, {
      method: "DELETE",
    }),

  // Catálogo de ejercicios
  getExercises: () => request("/exercises"),
  createExercise: (name) =>
    request("/exercises", {
      method: "POST",
      body: JSON.stringify({ name }),
    }),
  deleteExercise: (id) =>
    request(`/exercises/${id}`, {
      method: "DELETE",
    }),

  // Rutinas
  getUserRoutines: (userId, week) =>
    request(`/routines/user/${userId}${week ? `?week=${week}` : ""}`),
  createRoutine: (routineData) =>
    request("/routines", {
      method: "POST",
      body: JSON.stringify(routineData),
    }),
  duplicateDay: (payload) =>
    request("/routines/duplicate-day", {
      method: "POST",
      body: JSON.stringify(payload),
    }),
  updateRoutine: (id, data) =>
    request(`/routines/${id}`, {
      method: "PUT",
      body: JSON.stringify(data),
    }),
  updateProgress: (id, progressData) =>
    request(`/routines/${id}/progress`, {
      method: "PATCH",
      body: JSON.stringify(progressData),
    }),
  deleteRoutine: (id) =>
    request(`/routines/${id}`, {
      method: "DELETE",
    }),
};