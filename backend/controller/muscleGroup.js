const asyncHandler = require("express-async-handler");
const { prisma } = require("../config/dbConnection");


//@desc Get all of the seeded muscle groups
//@route GET /api/muscle-group
const getMuscleGroups = asyncHandler(async (req, res) => {

    const muscleGroups = await prisma.muscleGroup.findMany({
        orderBy: { name: "asc" },
    });

    res.status(200).json(muscleGroups);
});

module.exports = { getMuscleGroups };