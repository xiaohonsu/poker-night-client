import { io } from 'socket.io-client';

const SERVER_URL = import.meta.env.VITE_SERVER_URL || 'http://localhost:3001';

export const socket = io(SERVER_URL, {
  autoConnect: true,
  transports: ['websocket', 'polling'],
});

// Promise-based emit helper for request/response style events.
export function emit(event, payload) {
  return new Promise((resolve) => {
    socket.emit(event, payload, (res) => resolve(res || { ok: false, error: 'No response' }));
  });
}

// Small helper to persist the session so a refresh rejoins the same seat.
const KEY = 'poker-night-session';
export function saveSession(s) {
  localStorage.setItem(KEY, JSON.stringify(s));
}
export function loadSession() {
  try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; }
}
export function clearSession() {
  localStorage.removeItem(KEY);
}
