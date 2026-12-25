/* 
    List of json objects

    {
        date: ___;
        muscleVolume: {
            Volumne
            Primary:  (Set x Weight x Rep)
            Secondary: 1/2 x Set x Weight x Rep
            Chest: 15000lb ...
        }
        one-rep-max {
            Chest Press: estimated 1 rep max
        }
    }

*/

import { useEffect, useMemo, useState } from "react";
import { getWorkouts } from "../../api/workout";

import "./ProgressionCharts.css";

import VolumeChart from "./VolumeChart";
import OneRepMaxChart from "./OneRepMaxChart";
import InfoButton from "../../components/InfoButton";



const KG_TO_LB = 2.20462;
const breakpoint = 768;

export default function ProgressionCharts() {

    const [workouts, setWorkouts] = useState([]);
    const [selectedExercise, setSelectedExercise] = useState("");
    const [selectedMuscle, setSelectedMuscle] = useState("");

    const [volumeRange, setVolumeRange] = useState(7);
    const [oneRepRange, setOneRepRange] = useState(7);

    const [volumeUnits, setVolumeUnits] = useState("lb");
    const [onRepMaxUnits, setOnRepMaxUnits] = useState("lb");

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        let ignore = false;


        getWorkouts()
            .then((data) => { if (!ignore) setWorkouts(data); })
            .catch((err) => { if (!ignore) setError(err.message); })
            .finally(() => { if (!ignore) setLoading(false); });
   
        return () => { ignore = true }; 
    }, []);


    const normalize_weights = (sets, targetUnit = "lb") => {
        return sets.map((set) => {
            const weight = Number(set.weight) || 0;
            const fromUnit = (set.unit || "lb").toLowerCase();
            const toUnit = targetUnit.toLowerCase();

            let converted = weight;
                if (weight > 0 && fromUnit !== toUnit) {
                converted = Math.round((fromUnit === "kg" ? weight * KG_TO_LB : weight / KG_TO_LB) * 10) / 10;
            }
            return {
                ...set,
                weight: converted,
                reps: Number(set.reps) || 0,
                unit: toUnit,
            };
        }
    );
    };


    const addVolume = (data, exercise, sets) => {
        const normalized_sets = normalize_weights(sets, volumeUnits);     // convert any kg to lb

        const totalVolume = normalized_sets.reduce((sum, set) => {
            const weight = Number(set.weight) || 0;
            const reps = Number(set.reps) || 0;
            return sum + weight * reps;
        }, 0);

        if (totalVolume == 0) return;

        const muscles = exercise.muscleGroups || [];

        muscles.forEach((m) => {
            const name = m.muscleGroup?.name || m.name; 
            const multiplier = m.isPrimary ? 1 : 0.5;   

            data.muscleVolume[name] =
            (data.muscleVolume[name] || 0) + totalVolume * multiplier;
        });

    }

    const addOneRepMax = (data, exercise, sets) => {
        const normalized_sets = normalize_weights(sets, onRepMaxUnits);     // convert any kg to lb

        const name = exercise.name;
        if (!name) return;

        // Start with existing max in case the same exercise was logged twice on the same day
        let best1RM = data.one_rep_max[name] || 0;

        normalized_sets.forEach((set) => {
            const weight = Number(set.weight) || 0;
            const reps = Number(set.reps) || 0;

            if (weight <= 0 || reps <= 0) return;

            const estimated = reps === 1 ? weight : weight * (1 + reps / 30);

            if (estimated > best1RM) {
            best1RM = estimated;
            }
        });

        if (best1RM > 0) {
            data.one_rep_max[name] = Math.round(best1RM * 10) / 10;
        }
    }

    const buildChartData = (workoutList) => {
        const byDate = new Map();

        workoutList.forEach(curr_workout => {
            const date = curr_workout.date.slice(0, 10); // "YYYY-MM-DD"
            const exercises = curr_workout.workoutExercises || []; // array

            if (!byDate.has(date)) {
                byDate.set(date, {
                    date,
                    muscleVolume: {},
                    one_rep_max: {},
                });
            }

            let workout_data = byDate.get(date);;

            exercises.forEach((e) => {
                const exercise = e.exercise;
                const sets = e.sets;

                // Calculate Volume
                addVolume(workout_data, exercise, sets);

                // Calculate 1 rep max
                addOneRepMax(workout_data, exercise, sets);
            });
        });

        // Convert Map to array and sort oldest -> newest for charts
        return Array.from(byDate.values()).sort((a, b) => a.date.localeCompare(b.date));
    }

    const chartData = useMemo(() => buildChartData(workouts), [workouts, volumeUnits, onRepMaxUnits]);

    const availableExercises = useMemo(() => {
        const exerciseSet = new Set();

        chartData.forEach((day) => {
            Object.keys(day.one_rep_max).forEach((name) => {
                exerciseSet.add(name);
            });
        });

        return Array.from(exerciseSet).sort(); // alphabetical for your dropdown
    }, [chartData]);

    const availableMuscle = useMemo(() => {
        const muscleSet = new Set();

        chartData.forEach((day) => {
            Object.keys(day.muscleVolume).forEach((muscle) => {
            muscleSet.add(muscle);
            });
        });

        return Array.from(muscleSet).sort();
    }, [chartData]);
    
    
    const activeExercise = selectedExercise || availableExercises[0] || "";
    const activeMuscle = selectedMuscle || availableMuscle[0] || "";

    return (
        <div className="progression-charts">

            <div className="progression-header">
                <p>Progression Charts</p>
            </div>
            <hr />

            <div className="progression-content">

                
                <div className="chart">
                    <div className="chart-header">
                        <p>Volume Progression</p>
                    </div>
                    
                    <div className="chart-content">
                        <div className="chart-dropdowns">
                            {/* Muscle Selection Dropdown */}
                            <select value={selectedMuscle} className="main" onChange={(e) => setSelectedMuscle(e.target.value)}> 
                                {availableMuscle.map((m) => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </select>

                            <select value={volumeRange} className="range" onChange={(e) => setVolumeRange(e.target.value)}>
                                <option key={"One Week"} value={7}>7 Days</option>
                                <option key={"One Month"} value={30}>30 Days</option>
                            </select>

                            <select value={volumeUnits} className="units" onChange={(e) => setVolumeUnits(e.target.value)}>
                                <option key={"lb"} value={"lb"}>lb</option>
                                <option key={"kg"} value={"kg"}>kg</option>
                            </select>
                        </div>
                        
                        <div className="chart-content-header">
                            <p>{activeMuscle} Volume over {volumeRange} days</p>
                            <InfoButton className="info-button" align="left-bottom" mobile_align="left-bottom">
                                <p>{"Volume = Reps x Weight \n\nIf Muscle is not Primary:\nVolume = 0.5 x Reps x Weight"}</p>
                            </InfoButton>
                        </div>
                        
                        <VolumeChart 
                            chartData={chartData} 
                            muscle={activeMuscle}
                            days={volumeRange}
                            unit={volumeUnits}
                            />
                    </div>
                    
                </div>
                
                <hr></hr>
                
                <div className="chart">
                    <div className="chart-header">
                        <p>Strength Progression</p>
                    </div>

                    <div className="chart-content">
                        <div className="chart-dropdowns">
                            {/* One rep max Dropdown */}
                            <select value={selectedExercise} className="main" onChange={(e) => setSelectedExercise(e.target.value)}> 
                                {availableExercises.map((m) => (
                                    <option key={m} value={m}>{m}</option>
                                ))}
                            </select>

                            <select value={oneRepRange} className="range" onChange={(e) => setOneRepRange(e.target.value)}>
                                <option key={"One Week"} value={7}>7 Days</option>
                                <option key={"One Month"} value={30}>30 Days</option>
                            </select>

                            <select value={onRepMaxUnits} className="units" onChange={(e) => setOnRepMaxUnits(e.target.value)}>
                                <option key={"lb"} value={"lb"}>lb</option>
                                <option key={"kg"} value={"kg"}>kg</option>
                            </select>
                        </div>

                        <div className="chart-content-header">
                            <p>{activeExercise} Estimated One Rep Max</p>
                            <InfoButton className="info-button" align="left-bottom" mobile_align="left-bottom">
                                <p>{"Uses Epley Formula:\nEst 1RM = Weight * (1 + Reps/30)"}</p>
                            </InfoButton>
                        </div>

                        <OneRepMaxChart 
                            chartData={chartData}
                            exercise={activeExercise}
                            days={oneRepRange}
                            unit={onRepMaxUnits}
                        />
                    </div>
                </div>

            </div>

        </div>
    );
}