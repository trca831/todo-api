import { httpApi } from "./httpApi";
import { mockApi } from "./mockApi";

export const usingMock = import.meta.env.VITE_USE_MOCK === "true";
export const api = usingMock ? mockApi : httpApi;
export const MAX_PLAYERS = 11;

export const playerKey = (p) => `${p.firstName} ${p.lastName}`.toLowerCase();
export const fullName = (p) => `${p.firstName} ${p.lastName}`;
