const express = require("express");
const router = express.Router();
const {
    getMuscleGroups
    } = require("../controller/muscleGroup");

router.route("/").get(getMuscleGroups);

module.exports = router;    