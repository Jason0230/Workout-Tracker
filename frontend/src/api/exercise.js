import { apiFetch } from "./api";

// GET /api/exercise
export const getExercises = ({ muscleGroupId, primaryOnly } = {}) => {
    const params = new URLSearchParams();
    if (muscleGroupId) params.set("muscleGroupId", muscleGroupId);
    if (primaryOnly) params.set("primaryOnly", "true");

    const query = params.toString();
    return apiFetch(`/exercise${query ? `?${query}` : ""}`);
}

// POST /api/exercise
export const createExercise = (name, equipment, muscleGroups) => apiFetch("/exercise", { method: "POST", body: JSON.stringify({name, equipment, muscleGroups})});

// GET /api/exercise/:id
export const getExercise = (id) => apiFetch(`/exercise/${id}`);

// PUT /api/exercise/:id
export const updateExercise = (id, name, equipment, muscleGroups) => apiFetch(`/exercise/${id}`, { method: "PUT", body: JSON.stringify({name, equipment, muscleGroups}) });

// DELETE /api/exercise/:id
export const deleteExercise = (id) => apiFetch(`/exercise/${id}`, { method: "DELETE" });
