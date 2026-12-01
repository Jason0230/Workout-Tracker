
import { useState, useEffect } from "react";
import { getMuscleGroups } from "../api/muscleGroup";
import { createExercise, updateExercise } from "../api/exercise";

import "./ExerciseForm.css";

// Form for creating/editing an Exercise 
// initialExercise is for Editing

/* 
    exercise = {
        name: "name",
        muscleGroups: [
        {
            muscleGroupId: Int,
            isPrimary: Bool
        }
        ]
    }
*/
export default function ExerciseForm( { initialExercise=null, onSubmit } ) {
    // list of muscle groups from database
    const [muscleGroups, setMuscleGroups] = useState([]);

    // Name of new/edited exercise
    const [name, setName] = useState(initialExercise?.name ?? "");
    // ids of muscle groups that are primary 
    const [primaryIds, setPrimaryIds] = useState(
        initialExercise?.muscleGroups
        ?.filter((mg) => (mg.isPrimary))
        .map((mg) => String(mg.muscleGroupId))
        ?? [""]); //require one primary muscle group

    const [secondaryIds, setSecondaryIds] = useState(
        initialExercise?.muscleGroups
        ?.filter((mg) => (!mg.isPrimary))
        .map((mg) => String(mg.muscleGroupId))
        ?? []
    );

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    // load muscleGroups from api
    useEffect(() => {
        getMuscleGroups().then(
            (data) => {
                setMuscleGroups(data)
            }).catch(console.error);
    }, []);

    // set of selected muscle groups ids (since there cannot be duplicate muscle groups)
    const selectedMuscleGroups = new Set([...primaryIds, ...secondaryIds].filter(Boolean));

    const updateList = (setter, index, value) => {
        setter((prev) => prev.map((item, i) => (i === index ? value : item)));
    };

    const removeFromList = (setter, index) => {
        setter((prev) => prev.filter((_, i) => i !== index));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");

        const validPrimary = primaryIds.filter(Boolean);
        const validSecondary = secondaryIds.filter(Boolean);

        if (!name.trim() || validPrimary.length === 0) {
            setError("Please enter a name and select at least one primary muscle group.");
            return;
        }

        const musclePayload = [
            ...validPrimary.map((id) => ({ muscleGroupId: Number(id), isPrimary: true })),
            ...validSecondary.map((id) => ({ muscleGroupId: Number(id), isPrimary: false })),
        ];

        setSubmitting(true);

        try {
            const saved = initialExercise 
                ? await updateExercise(initialExercise.id, name.trim(), musclePayload)
                : await createExercise(name.trim(), musclePayload);

            onSubmit?.(saved);
        } catch (err) {
            setError(err.message);
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <form onSubmit={handleSubmit}>

            <div className="exerciseFormHeader">
                <label>
                    Exercise Name:
                </label>
                <input 
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        required
                    />
            </div>

            {/* Primary Muscle Group */}
            <div className="primaryMuscleGroupSection">
                <label>Primary Muscle Group</label>
                {
                    primaryIds.map((id, index) => (
                        <div className="primarySelect" key={`primary-${index}`}>
                            <select
                                value={id}
                                onChange={(e) => updateList(setPrimaryIds, index, e.target.value)}
                                required={index === 0}
                            >
                                <option value="" disabled={true}>Select a Muscle Group</option>

                                {muscleGroups.map((mg, index) => (
                                        <option
                                            key={mg.id}
                                            value={String(mg.id)}
                                            disabled={selectedMuscleGroups.has(String(mg.id)) && String(mg.id) !== id}
                                            
                                        >
                                            {mg.name}
                                        </option>
                                ))
                                }
                            </select>

                            {/* Delete button for each primary */}
                            <button 
                                className="deletePrimary" 
                                type="button"
                                onClick={() => removeFromList(setPrimaryIds, index)}
                                disabled={primaryIds.length <= 1}>-</button>
                        </div>
                    ))
                }

                {/* Add primary button */}
                <button 
                    type="button"
                    className="addPrimary"
                    onClick={() => setPrimaryIds((prev) => [...prev, ""])}
                    disabled={primaryIds.length + secondaryIds.length >= muscleGroups.length}
                    >Add Primary</button>
            </div>



            {/* Secondary Muscle Group */}
            <div className="secondaryMuscleGroupSection">
                <label>Secondary Muscle Group</label>
                {
                    secondaryIds.map((id, index) => (
                        <div className="secondarySelect" key={`secondary-${index}`}>
                            <select
                                value={id}
                                onChange={(e) => updateList(setSecondaryIds, index, e.target.value)}
                            >
                                <option value="" disabled={true}>Select a Muscle Group</option>

                                {muscleGroups.map((mg, index) => (
                                        <option
                                            key={mg.id}
                                            value={String(mg.id)}
                                            disabled={selectedMuscleGroups.has(String(mg.id)) && String(mg.id) !== id}         
                                        >
                                            {mg.name}
                                        </option>
                                ))
                                }
                            </select>

                            {/* Delete button for each primary */}
                            <button 
                                className="deleteSecondary" 
                                type="button"
                                onClick={() => removeFromList(setSecondaryIds, index)}
                                >-</button>
                        </div>
                    ))
                }

                {/* Add secondary button */}
                <button 
                    type="button"
                    className="addSecondary"
                    onClick={() => setSecondaryIds((prev) => [...prev, ""])}
                    disabled={primaryIds.length + secondaryIds.length >= muscleGroups.length}
                    >Add Secondary</button>
            </div>
            
            {error && <p role="alert">{error}</p>}

            <button type="submit" disabled={submitting}>
                {submitting ? "Saving..." : initialExercise ? "Update Exercise" : "Create Exercise"}
            </button>

        </form>
    );
}