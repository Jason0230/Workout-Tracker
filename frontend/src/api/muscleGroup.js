import { apiFetch } from "./api";

// GET /api/muscle-group
export const getMuscleGroups = () => apiFetch("/muscle-group");