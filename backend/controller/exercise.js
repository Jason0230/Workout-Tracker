const asyncHandler = require("express-async-handler");
const { prisma } = require("../config/dbConnection");


// json to include muscle groups on json return
const includeMuscleGroups = {
    muscleGroups: {
        include: {
            muscleGroup: true,
        },
    },
};

//@desc Gets all Exercises in api
//@query Supports optional ?muscleGroupId=1&primaryOnly=true)
//@route GET /api/exercise
//@access private
const getExercises = asyncHandler(async (req, res) => {
    const { muscleGroupId, primaryOnly } = req.query;

    const exercises = await prisma.exercise.findMany( {
        where: {
            OR: [
            { userId: null },
            { userId: req.user.id },],

            ...( muscleGroupId && 
                { muscleGroup: {
                    some: {
                        muscleGroupId: Number(muscleGroupId),
                        ...(primaryOnly == "true" && { isPrimary: true })
                    }
                    
                    }  
                }
            )
        },
        include: includeMuscleGroups,
        orderBy: { name: "asc" },
    } );

    res.status(200).json(exercises);
});

//@decs Add a new Exercise to the api
//@route POST /api/exercise
//@access private
//@param {string} name - Name of new Exercise
//@param { [{isPrimary: Boolean, muscleGroup: Int}] } muscleGroups - Muscle Group for new Exercise
const createExercise = asyncHandler(async (req, res) => {
    const { name, muscleGroups, equipment } = req.body;

    if (!name || !Array.isArray(muscleGroups) || muscleGroups.length === 0) {
        res.status(400);
        throw new Error("Name and at Least One Muscle Group is required");
    }

    try {
        const exercise = await prisma.exercise.create({
            data: {
                name,
                userId: req.user.id,
                equipment: equipment || null,
                muscleGroups: {
                    create: muscleGroups.map((mg) => ({
                        muscleGroupId: Number(mg.muscleGroupId),
                        isPrimary: Boolean(mg.isPrimary),
                    }))
                }
            },
            include: includeMuscleGroups,
        })

        res.status(201).json(exercise);
    }
    // catch duplication error
    catch (err) {
        if (err.code == "P2002") {
            res.status(409);
            throw new Error("You already have an exercise with that name");
        }

        throw err;
    }
});

//@desc Get a single Exercise, with id
//@route GET /api/exercise/:id
//@access private
const getExercise = asyncHandler(async (req, res) => {

    const exercise = await prisma.exercise.findFirst({
        where: { 
            id: Number(req.params.id),
            OR: [ 
                { userId: Number(req.user.id) },
                { userId: null }]
        },
        include: includeMuscleGroups,
    });

    if (!exercise) {
        res.status(404);
        throw new Error("Exercise not Found");
    }

    res.status(200).json(exercise);
})

//@desc Update an single Exercise, with id
//@route PUT /api/exercise/:id
//@access private
//@param {string} name - New Name of new Exercise
//@param { [{isPrimary: Boolean, muscleGroup: Int}] } muscleGroups - Muscle Group for new Exercise
const updateExercise = asyncHandler(async (req, res) => {
    const exercise = await prisma.exercise.findFirst({ 
        where: {
            id: Number(req.params.id),
            userId: req.user.id         // can only edit own exercises
        }});

    if (!exercise) {
        res.status(404);
        throw new Error("Exercise not Found");
    }

    const { name, muscleGroups, equipment } = req.body;

    if (!name || !Array.isArray(muscleGroups) || muscleGroups.length === 0) {
        res.status(400);
        throw new Error("Name and at Least One Muscle Group is required");
    }
    const updatedExercise = await prisma.exercise.update(
        {
            where: { 
                id: Number(req.params.id),
                userId: req.user.id,
            },

            data: { 
                name,
                ...(equipment && { equipment }),
                muscleGroups: {
                    deleteMany: {}, // clears old links

                    create: muscleGroups.map((mg) => ({
                        muscleGroupId: Number(mg.muscleGroupId),
                        isPrimary: Boolean(mg.isPrimary),
                    })),
                }
            },
            include: includeMuscleGroups
        }
    );

    res.status(200).json(updatedExercise);
});

//@desc Delete Exercise with id
//@route DELETE /api/exercise/:id
//@access private
const deleteExercise = asyncHandler(async (req, res) => {
    const exercise = await prisma.exercise.findFirst({
        where: {
            id: Number(req.params.id),
            userId: req.user.id,
        }
    });

    if (!exercise) {
        res.status(404);
        throw new Error("Exercise not Found")
    }

    const deletedExercise = await prisma.exercise.delete({ 
        where: { 
            id: Number(req.params.id),
            userId: req.user.id
        } 
    });

    res.status(200).json(deletedExercise);

});

module.exports = { getExercises, createExercise, getExercise, updateExercise, deleteExercise }