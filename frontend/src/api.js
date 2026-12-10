// Every call to our back end goes through this function.
// It adds the login token and turns error answers into thrown errors.
export const API_URL = "http://localhost:3000/api";

export async function apiRequest(path, method = "GET", body) {
  const token = localStorage.getItem("token");

  const headers = { "Content-Type": "application/json" };
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(API_URL + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || "Something went wrong");
  }
  return data;
}

// Today's date as "YYYY-MM-DD"
export function today() {
  return new Date().toLocaleDateString("en-CA");
}

// true if a booking's start time has already passed
export function hasStarted(date, startTime) {
  return new Date(`${date}T${startTime}`) <= new Date();
}
