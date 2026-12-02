const { prisma } = require("../config/dbConnection");
const fs = require("fs");
const path = require("path");

const raw = JSON.parse(fs.readFileSync(path.join(__dirname, "exercises.json"), "utf-8"));

const OLD_TO_NEW_NAME = {
  "Bench Press"           :     "Barbell Bench Press",
  "Incline Bench Press"   :     "Barbell Incline Bench Press",
  "Overhead Press"        :     "Standing Military Press",
  "Squat"                 :     "Barbell Squat",
  "Romanian Deadlift"     :     "Romanian Deadlift",
  "Deadlift"              :     "Barbell Deadlift",
  "Leg Press"             :     "Leg Press",
  "Pull-up"               :     "Pullups",
  "Barbell Row"           :     "Bent Over Barbell Row",
  "Lat Pulldown"          :     "Full Range-Of-Motion Lat Pulldown",
  "Bicep Curl"            :     "Dumbbell Bicep Curl",
  "Tricep Pushdown"       :     "Triceps Pushdown",
  "Lateral Raise"         :     "Side Lateral Raise",
}

const EQUIPMENT_MAP = {
  barbell: "Barbell",
  dumbbell: "Dumbbell",
  cable: "Cable",
  machine: "Machine",
  "body only": "Bodyweight",
  kettlebells: "Kettlebell",
  "e-z curl bar": "EZ-Bar",
};


const SUPPORTED_MUSCLE_GROUPS = [
  "abdominals",
  "abductors",
  "adductors",
  "biceps",
  "calves",
  "chest",
  "forearms",
  "glutes",
  "hamstrings",
  "lats",
  "lower back",
  "middle back",
  "neck",
  "quadriceps",
  "shoulders",
  "traps",
  "triceps"
];

function formatMuscleName(str) {
  return str
    .split(" ")
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase())
    .join(" ");
}

const KEYWORDS = [
  // Chest
  "bench press",
  "chest press",
  "incline dumbbell press",
  "butterfly",
  "dumbbell flyes",
  "cable crossover",
  "pushup",
  "dips - chest",
  // Back
  "lat pulldown",
  "seated cable rows",
  "bent over barbell row",
  "one-arm dumbbell row",
  "pullups",
  "chin-up",
  "deadlift",
  "hyperextension",
  "face pull",

  // Legs
  "barbell squat",
  "goblet squat",
  "hack squat",
  "smith machine squat",
  "leg press",
  "leg extensions",
  "leg curls",
  "calf raises",
  "lunge",
  "hip thrust",
  "thigh abductor",
  "thigh adductor",
  "glute kickback",

  // Shoulders
  "shoulder press",
  "military press",
  "lateral raise",
  "front dumbbell raise",
  "reverse flyes",
  "shrug",

  // Biceps
  "barbell curl",
  "dumbbell bicep curl",
  "hammer curls",
  "preacher curl",
  "ez-bar curl",
  "cable curl",

  // Triceps
  "triceps pushdown",
  "tricep extension",
  "triceps extension",
  "skullcrusher",
  "dips - triceps",

  // Core
  "crunch",
  "plank",
  "leg raise",
  "russian twist",
  "sit-up",

  // Forearms
  "wrist curl"
];

const ALLOWED_CATEGORIES = new Set(["strength", "powerlifting"]);
const ALLOWED_EQUIPMENT = new Set([
    "barbell",
    "dumbbell",
    "cable",
    "machine",
    "body only",
    "kettlebells",
    "e-z curl bar",
    null, // some bodyweight exercises have null equipment
]);

const NOISE_REGEX = /bosu|band|chain|board|stability ball|exercise ball|medicine ball|palms-in|palms-out|behind the neck|neck|twist|floor|bench-dips|kettlebell|3\/4|Wide-Grip/i;

const filtered = raw.filter((ex) => {
    const nameLower = ex.name.toLowerCase();
    const matchesKeyword = KEYWORDS.some((kw) => nameLower.includes(kw));

    if (ex.name.includes("Lat Pulldown")) {
      return true;
    }

    const goodCategory = ALLOWED_CATEGORIES.has(ex.category);
    const goodEquipment = ALLOWED_EQUIPMENT.has(ex.equipment);
    const hasMuscles = ex.primaryMuscles?.length > 0;

    const notNiche = !NOISE_REGEX.test(ex.name);

    return goodCategory && goodEquipment && hasMuscles && matchesKeyword && notNiche;
});


// removes - after e.g. (bench press - medium grip)
// Suffixes to prefer when multiple variations share the same base name
const PREFERRED_SUFFIX_REGEX = /medium grip|standard|chest version/i;

function getBaseName(name) {
  return name.split(" - ")[0].trim();
}

function deduplicateByBaseName(exercises) {
  const byBase = new Map();

  for (const ex of exercises) {
    const baseName = getBaseName(ex.name);
    const existing = byBase.get(baseName);

    if (!existing) {
      byBase.set(baseName, ex);
      continue;
    }

    // Prefer exact base name (no " - ") first, then preferred suffixes (e.g. "Medium Grip")
    const currentIsExact = ex.name === baseName;
    const existingIsExact = existing.name === baseName;
    const currentIsPreferred = PREFERRED_SUFFIX_REGEX.test(ex.name);
    const existingIsPreferred = PREFERRED_SUFFIX_REGEX.test(existing.name);

    if (currentIsExact && !existingIsExact) {
      byBase.set(baseName, ex);
    } else if (!existingIsExact && currentIsPreferred && !existingIsPreferred) {
      byBase.set(baseName, ex);
    }
  }

  return Array.from(byBase.values()).map((ex) => ({
    ...ex,
    name: getBaseName(ex.name), // truncate the " - ..." part
  }));
}

const curated = deduplicateByBaseName(filtered).map((ex) => {

  // normalizes it to fit prisma schema
  const muscleMap = new Map();
      for (const m of ex.primaryMuscles) muscleMap.set(formatMuscleName(m), true);
      for (const m of ex.secondaryMuscles || []) {
        const formatted = formatMuscleName(m);
        if (!muscleMap.has(formatted)) muscleMap.set(formatted, false);
      }
      return {
        name: ex.name,
        equipment: EQUIPMENT_MAP[ex.equipment] ?? null,
        muscles: Array.from(muscleMap.entries()).map(([name, isPrimary]) => ({
          name,
          isPrimary,
        
        })),
}});

async function main() {
  const exercises = filtered;
  const muscleIdByName = {};

  // 1. Make sure all Muscle Groups are added in the database
  for (const rawName of SUPPORTED_MUSCLE_GROUPS) {
    const name = formatMuscleName(rawName);

    // check if the muscle group is already added
    let mg = await prisma.muscleGroup.findFirst({ where: { name }  });

    if (!mg) {
      mg = await prisma.muscleGroup.create({ data: { name } });
    }

    muscleIdByName[name] = mg.id;
  }

  // 2. Rename old exercises from prev versions
  for (const [oldName, newName] of Object.entries(OLD_TO_NEW_NAME)) {
    const oldEx = await prisma.exercise.findFirst({
      where: { name: oldName, userId: null },
    });
    const newAlreadyExists = await prisma.exercise.findFirst({
      where: { name: newName, userId: null },
    });
    if (oldEx && !newAlreadyExists) {
      await prisma.exercise.update({
        where: { id: oldEx.id },
        data: { name: newName },
      });
    }
  }

  // 3. Add Exercises, or update old exercises muscle groups
  for (const ex of curated) {
    const muscleLinks = ex.muscles.map((m) => ({
      muscleGroupId: muscleIdByName[m.name],
      isPrimary: m.isPrimary,
    }));

    const existing = await prisma.exercise.findFirst({
      where: { name: ex.name, userId: null },
    });

    // update
    if (existing) {
      await prisma.exercise.update({
        where: { id: existing.id },
        data: {
          equipment: ex.equipment,
          muscleGroups: {
            deleteMany: {},      // replaces muscle links on this exercise only
            create: muscleLinks,
          },
        },
      });
    }
    // add
    else {
      await prisma.exercise.create({
        data: {
          name: ex.name,
          equipment: ex.equipment,
          userId: null,
          muscleGroups: { create: muscleLinks },
        },
      });
    }




  }
  
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });