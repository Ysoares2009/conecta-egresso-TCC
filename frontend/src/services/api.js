const API_URL = import.meta.env.VITE_API_URL || "http://localhost:3000/api";
export async function apiFetch(endpoint, options = {}) {
  const token = sessionStorage.getItem("token");
  let response;
  try {
    response = await fetch(API_URL + endpoint, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        ...(token ? { Authorization: "Bearer " + token } : {}),
        ...options.headers,
      },
    });
  } catch {
    throw new Error(
      "Não foi possível conectar ao servidor. Confira se o backend está rodando.",
    );
  }
  const data = await response
    .json()
    .catch(() => ({ message: "Resposta inválida do servidor." }));
  if (!response.ok) {
    if (response.status === 401 && token) {
      sessionStorage.removeItem("token");
      window.dispatchEvent(new Event("sessao-expirada"));
    }
    throw new Error(data.message || "Erro na requisição.");
  }
  return data;
}
