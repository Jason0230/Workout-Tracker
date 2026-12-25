# Changelog

## [Unreleased]

### TODO, Now 

### TODO Future, Ordered by Priority
- [ ] A way to edit custom exercises
- [ ] Estimate Muscle Fatigue
- [ ] AI, describe workout

## [v2.0.0] - 2026-12-24 - Progression Charts
### Added
- **Added the Progression Charts Page,** accessible from the sidebar
- **Added Volume Chart**, Shows the volume of a muscle group from a time range of a Week or Month
- **Added Estimated One Rep Max Chart**, Shows the progression of your estimated one rep max of a certain exercise throughout the Week or Month
- Charts currently only have time range of 7 days or 30 days

### Changed
- **More Seeded Workouts for Demo Users**, to allow visualization of charts, spans ~2 months.

## [v1.1.4] - 2026-12-22 - Side Bar and Color Palette Changes
- Added a side bar with navigation to different future features
- Moved logout button to side bar
- Changed Color Palette

## [v1.1.3] - 2026-12-21 - Login Page and Register Page Overhaul
- Overhauled Login Page
- Overhauled Register Page
- Updated Icons
- Changed Exercises to have at least one exercise (Cannot remove all sets from exercise)

## [v1.1.2] - 2026-12-04 - Major Bug Fix
- Fixed Major Bug, where refreshToken wasn't properly being refresh, causing server crash.

## [v1.1.1] - 2026-12-02 - Bug Fixes, and UI Clarity Updates
- Added 0.5 opacity to disabled buttons for easy visibility
- Make it more clear what Exercise is selected
- Fixed Edit Exercise List still saying Add Exercise instead of Edit Exercise
- Creating Exercise is shown in alphabetical order in Exercise List
- Added wrist curl exercises as default exercises

## [v1.1.0] - 2026-12-01 - Exercise Library, Muscle Groups & Equipment
### Added
- **Muscle Groups schema & API:** Added the `MuscleGroup` model, join table for primary/secondary muscle tagging, and the `GET /api/muscle-groups` endpoint.
- **Equipment field** (`equipment String?`) on the `Exercise` Prisma model.
- **17 standardized muscle groups** with primary and secondary muscle tagging across seeded exercises.
- **191 default exercises** pulled from https://github.com/yuhonas/free-exercise-db/tree/main filtered down. 
- **Curated exercise seed script** (`seed.js`) powered by `free-exercise-db` with keyword filtering, base-name deduplication, and equipment normalization.
- **New Exercise Selection Screen** which includes filtering by name, muscle group, and equipment to navigate to desired exercises
- **New Exercise Creation Screen**, to incorporate the new equipment and muscle fields.

### Changed
- **Idempotent seeding:** `seed.js` now renames legacy default exercises in place and updates muscle/equipment links without breaking historical workout foreign keys.
- **Exercise API (`POST /api/exercise`, `PUT /api/exercise/:id`):** Updated controllers to accept and persist `equipment` and `muscleGroups`, preserving existing `equipment` values when omitted on update.

## [v1.0.1] - 2026-11-28 - Bug Fixes of inital Launch
- Fixed Not being able to use Demo Users due to model issues
- Added being redirected to workout log page, when already logged in

## [v1.0.0] - 2026-11-27 - Inital Launch
- Initial production release on Vercel and Railway