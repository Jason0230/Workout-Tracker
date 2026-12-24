

// Header: Buttons: Filter by muscle group, 

import { useEffect, useState } from "react";
import { getExercises } from "../../api/exercise";
import { getMuscleGroups } from "../../api/muscleGroup";
import Modal from "../../components/Modal";
import ExerciseForm from "./ExerciseForm";

import "./ExerciseList.css";

import { EQUIPMENT_OPTIONS } from "../../constants/equipment";

// Body: Scrollable list of valid exercises based on the filter
export default function ExerciseList({ onSubmit, initialExercise = null }) {
    // List of muscle groups from database
    const [muscleGroups, setMuscleGroups] = useState([]);

    // The id of the exercise that was selected
    const [selectedId, setSelectedId] = useState(initialExercise?.id ?? null);

    // create modal visiblity state boolean 
    const [createModalVisible, setCreateModalVisible] = useState(false);

    // Filters
    // 1. Search by Name
    const [search, setSearch] = useState("");
    // 2. Filter by Muscle 
    const [selectedMuscleId, setSelectedMuscleId] = useState("");
    // 3. Filter by muscle and primary muscle
    const [primaryOnly, setPrimaryOnly] = useState(false);
    // 4. Filter by user created only
    const [customOnly, setCustomOnly] = useState(false);
    // 5. Filter by Equipment
    const [selectedEquipment, setSelectedEquipment] = useState("");

    const [exercises, setExercises] = useState([]);

    useEffect(() => {
        getExercises().then(setExercises).catch(console.error);
        getMuscleGroups().then(setMuscleGroups).catch(console.error);
    }, []);

    const handleExerciseCreated = (newExercise) => {
        console.log("Created exercise:", newExercise);
        setExercises((prev) =>
                [...prev, newExercise].sort((a, b) =>
                    a.name.localeCompare(b.name)
                )
            );
        setSelectedId(newExercise.id); // auto-select the new exercise
        setCreateModalVisible(false);
    };

    // get the all valid exercises based on the filters
    const filteredExercises = exercises.filter((ex) => {
        const matchesSearch = ex.name
            .toLowerCase()
            .includes(search.trim().toLowerCase());

        const matchesCustom = !customOnly || ex.userId != null;
        
        const matchesMuscle =
            !selectedMuscleId ||
            ex.muscleGroups.some(
                (mg) =>
                    mg.muscleGroupId === Number(selectedMuscleId) &&
                    (!primaryOnly || mg.isPrimary)
            );

        const matchesEquipment = 
            !selectedEquipment || 
            (selectedEquipment === "none"
            ? !ex.equipment
            : ex.equipment === selectedEquipment);

        return matchesSearch && matchesCustom && matchesMuscle && matchesEquipment;
    });

    // check if the selected id is visible, if not unselect it
    const isSelectionVisible = filteredExercises.some((ex) => ex.id === selectedId);
    const activeSelectedId = isSelectionVisible ? selectedId : null;

    const exerciseMap = new Map(exercises.map(ex => [ex.id, ex.name]));

    return (
        <div className="exerciseList">  
            {/* Contains Filters */}
            <div className="exerciseListHeader">

                <label>Filter:</label>

                <div className="filterOptions">
                    {/* search filter */}
                    <div className="searchFilter">
                        <input 
                            id="searchFilterInput"
                            placeholder="Search"
                            type="text" 
                            className="searchFilterInput"
                            value={search}
                            onChange={(e) => {
                                setSearch(e.target.value);
                                
                            }}
                        />
                    </div>
                    

                    {/* Muscle Group Filter */}
                    <div className="muscleGroupFilter">
                        <select 
                            value={selectedMuscleId} 
                            className="muscleGroupSelect"
                            onChange={(e) => {
                                setSelectedMuscleId(e.target.value)
                                if (!e.target.value) setPrimaryOnly(false);
                            }}
                        >
                            <option value="">All Muscle Groups</option>
                            {muscleGroups.map((mg) => (
                                <option 
                                    key={mg.id} 
                                    value={mg.id}>
                                        {mg.name}
                                </option>
                            ))}
                        </select>
                    </div>
                    
                    <div className="checkboxContainer">
                        {/* Primary Only */}
                        <label>
                            <input
                                type="checkbox"
                                className="checkbox"
                                checked={primaryOnly}
                                disabled={!selectedMuscleId}
                                onChange={(e) => setPrimaryOnly(e.target.checked)}
                            />
                            Primary only
                        </label>
                        
                        {/* Custom exercises toggle */}
                        <label>
                            <input
                                type="checkbox"
                                className="checkbox"
                                checked={customOnly}
                                onChange={(e) => setCustomOnly(e.target.checked)}
                            />
                            Custom Exercises
                        </label>

                    </div>

                    {/* Equipment Filter */}
                    <div className="equipmentFilter">
                        <select value={selectedEquipment} onChange={(e) => setSelectedEquipment(e.target.value)}>
                            <option value="">All Equipment</option>

                            {EQUIPMENT_OPTIONS.map((eq) => (
                                <option key={eq} value={eq}>
                                    {eq}
                                </option>
                            ))}

                            <option value="none">None / Unspecified</option>

                        </select>
                    </div>

                </div>
            </div>


            {/* Contains Exercises based on the filters */}
            <div className="exerciseListBody">

                {filteredExercises.length == 0 ?
                
                <div className="emptyState">
                    <p>No exercises found</p>
                    <span>Try adjusting your search or filters.</span>
                </div> 

                :

                <ul>
                    {
                        filteredExercises.map((ex) => (
                            <li 
                                key={ex.id}
                                className={selectedId === ex.id ? "exerciseItem selected" : "exerciseItem"} 
                                onClick={() => setSelectedId(ex.id)}>
                                <strong>{ex.name}</strong>
                            </li>
                        ))
                    }
                </ul>
                }

                
            </div>

            <div className="exerciseListFooter">

                {/* Display selected exercise for better display */}
                {activeSelectedId && 
                <label>Selected: {exerciseMap.get(selectedId)}</label>
                }
                

                {/* Submit Button */}
                <button
                    className="submitButton"
                    type="button"
                    disabled={!activeSelectedId}
                    onClick={() => {
                        onSubmit?.(activeSelectedId);
                        setSelectedId(null);
                    }}
                >
                    {!!initialExercise ? "Edit Exercise" : "Add Exercise"}
                </button>

                {/* Create new Exercise Button */}
                <button
                    className="createButton"
                    type="button"
                    onClick={() => setCreateModalVisible(true)}
                >Create New Exercise</button>

                {/* Create Modal code */}
                <Modal 
                    isOpen={createModalVisible} 
                    onClose={() => setCreateModalVisible(false)}
                    title={"Create New Exercise"}
                    >
                    <ExerciseForm onSubmit={handleExerciseCreated} />
                </Modal>

            </div>
        </div>
    );
}

