const asyncHandler = require("express-async-handler");
const { prisma } = require("../config/dbConnection");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

//@desc Creates a new User (Register)
//@route POST /api/user
//@access public
//@param {string} username
//@param {string} email - Must be unique to other users
//@param {string} password
const createUser = asyncHandler(async (req, res) => {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
        res.status(400);
        throw new Error("All fields are Mandatory");
    }

    const existingUser = await prisma.user.findFirst({
        where: { email }
    });

    if (existingUser) {
        res.status(400);
        throw new Error("User already exists");
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            username,
            email,
            password: hashedPassword
        },
        select: {
            id: true,
            username: true,
            email: true,
            createdAt: true,
        },
    });

    res.status(200).json(user);
});

//@desc Get a User based on Id
//@route GET /api/user/:id
//@access private
const getUser = asyncHandler(async (req, res) => {
    // check user token is equal to user param
    if (Number(req.params.id) != req.user.id) {
        res.status(403);
        throw new Error("Forbidden");
    }

    const user = await prisma.user.findUnique({
        where: {id: Number(req.params.id)},
        select: {
            id: true,
            username: true,
            email: true,
            createdAt: true,
        }
    });

    if (!user) {
        res.status(404);
        throw new Error("User not Found");
    }

    res.status(200).json(user);
})

//@desc Updates a User
//@route PUT /api/user/:id
//@access private
//@param {string} username
//@param {string} email - Must be unique to other users
//@param {string} password
const updateUser = asyncHandler(async (req, res) => {
    // check user token is equal to user param
    if (Number(req.params.id) != req.user.id) {
        res.status(403);
        throw new Error("Forbidden");
    }

    const user = await prisma.user.findUnique({
        where: {id: Number(req.params.id)},
        select: {
            id: true,
            username: true,
            email: true,
            createdAt: true,
        }
    });

    if (!user) {
        res.status(404);
        throw new Error("User not Found");
    }

    const { username, email, password } = req.body;
        
    let hashedPassword;
    if (password) {
        hashedPassword = await bcrypt.hash(password, 10);
    }

    const updatedUser = await prisma.user.update({
        where: { id: Number(req.params.id) },
        data: {
            ...(username && { username }),
            ...(email && { email }),
            ...(hashedPassword && { password: hashedPassword }),
        },
        select: {
            id: true,
            username: true,
            email: true,
            createdAt: true,
        },
    });

    res.status(200).json(updatedUser);
});

//@desc Deletes a User
//@route DELETE /api/user/:id
//@access private
const deleteUser = asyncHandler(async (req, res) => {
    // check user token is equal to user param
    if (Number(req.params.id) != req.user.id) {
        res.status(403);
        throw new Error("Forbidden");
    }

    const user = await prisma.user.findUnique({
        where: { id: Number(req.params.id) },
    });

    if (!user) {
        res.status(404);
        throw new Error("User not Found");
    }

    const deletedUser = await prisma.user.delete({
        where: { id: Number(req.params.id) },
        select: {
            id: true,
            username: true,
            email: true,
        },
    });

    res.status(200).json(deletedUser);
});

//@desc Login User
//@route POST /api/user/login
//@access public
//@param {string} email
//@param {string} password
const loginUser = asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        res.status(400);
        throw new Error("All fields are Mandatory");
    }

    const user = await prisma.user.findFirst({ where: { email } });

    if (!user) {
        res.status(401);
        throw new Error("Invalid Email or Password");
    }

    const passwordMatches = await bcrypt.compare(password, user.password);

    if (!passwordMatches) {
        res.status(401);
        throw new Error("Invalid Email or Password");
    }

    const accessToken = jwt.sign({ user: { id: user.id, username: user.username, email: user.email } }, 
                                    process.env.JWT_SECRET,
                                    { expiresIn: "15m" }
                                );
    
    const refreshToken = jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );

    // set the first refresh token
    await prisma.user.update({where: {id: user.id}, data: {refreshToken}});
    
    res.cookie("jwt", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production", 
        sameSite: process.env.NODE_ENV === "production" ? "none" : "lax",
        maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days in ms
    })

    res.status(200).json({ accessToken });
});

//@desc Refreshes Access Token
//@route POST /api/user/refresh
//@access public
const refreshToken = asyncHandler(async (req, res) => {
    const cookies = req.cookies;

    if (!cookies?.jwt) {
        res.status(401);
        throw new Error("No refresh token provided");
    }

    const incomingRefreshToken = cookies.jwt;

    const user = await prisma.user.findFirst(
        { where: { refreshToken: incomingRefreshToken } }
    );

    if (!user) {
        let decodedToken;

        try {
            decodedToken = jwt.verify(incomingRefreshToken, process.env.JWT_REFRESH_SECRET);

        }
        catch (err) {
            //Token is garbage/expired and not tied to anyone
            res.status(403);
            throw new Error("Invalid refresh token");
        }

        await prisma.user.update({
                where: { id: decodedToken.id },
                data: { refreshToken: null },
            });

            res.clearCookie("jwt", {
            httpOnly: true,
            secure: process.env.NODE_ENV === "production",
            sameSite: process.env.NODE_ENV === "production",
            });

            res.status(403);
            throw new Error("Refresh token reuse detected — session revoked");
    }

    let decodedToken;

    try {
        decodedToken = jwt.verify(incomingRefreshToken, process.env.JWT_REFRESH_SECRET);
    } catch (err) {
        res.status(403);
        throw new Error("Invalid or expired refresh token");
    }

    if (user.id !== decodedToken.id) {
        res.status(403);
        throw new Error("Invalid or expired refresh token");
    }

    const newAccessToken = jwt.sign(
            { user: { id: user.id, username: user.username, email: user.email } },
            process.env.JWT_SECRET,
            { expiresIn: "15m" }
        );

    const newRefreshToken = jwt.sign(
        { id: user.id },
        process.env.JWT_REFRESH_SECRET,
        { expiresIn: "7d" }
    );

    // set the first refresh token
    await prisma.user.update({ where: { id: user.id }, data: { refreshToken: newRefreshToken } });

    res.cookie("jwt", newRefreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production",
        maxAge: 7 * 24 * 60 * 60 * 1000,
    });

    res.status(200).json({ accessToken: newAccessToken });
});

//@desc Log outs a User
//@route POST /api/user/logout
//@access public
const logoutUser = asyncHandler(async (req, res) => {

    const cookies = req.cookies;

    if (!cookies?.jwt) {
        return res.sendStatus(204); // no content, nothing to do
    }

    const incomingRefreshToken = cookies.jwt;

    const user = await prisma.user.findFirst({
        where: { refreshToken: incomingRefreshToken },
    });

    if (user) {
        await prisma.user.update({
            where: { id: user.id },
            data: { refreshToken: null },
        });
    }

    res.clearCookie("jwt", {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: "strict",
    });

    res.sendStatus(204);

});

//@desc Gets user info
//@route GET /api/user/getMe
//@access private
const getMe = asyncHandler(async (req, res) => {
    const user = await prisma.user.findUnique({
        where: { id: req.user.id },
        select: { id: true, username: true, email: true, createdAt: true }
    })
    res.status(200).json(user);
});


//@desc Creates and Logins into a demo user with seeded workouts, demo account lasts for 1 day
//@route POST /api/user/demo
//@access public
const demoUserLogin = asyncHandler(async (req, res) => {
    // Delete Demo users that are 1 day old
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    await prisma.user.deleteMany({
        where: {
            email: { endsWith: "@demo.local" },
            createdAt: { lt: oneDayAgo },
        },
    }); 

    // Generate Unique Key 
    const uniqueId = `${Date.now()}_${Math.floor(Math.random() * 1000)}`;
    const hashedPassword = await bcrypt.hash(uniqueId, 10);

    const demoUser = await prisma.user.create( {
        data: {
            username: "Demo User",
            email: `demo_${uniqueId}@demo.local`,
            password: hashedPassword
        }
    });

    const exercises = await prisma.exercise.findMany({
        where: { userId: null },
        take: 4,
    });

    if (exercises.length >= 2) {
        const daysAgo = (n) => new Date(Date.now() - n * 24 * 60 * 60 * 1000);
        const scheduleDaysAgo = [54, 50, 46, 41, 37, 33, 28, 24, 20, 15, 11, 8, 5, 2, 0];

        await Promise.all(
            scheduleDaysAgo.map((days, index) => {
                const weightBump = Math.floor(index / 2) * 5;
                const isRecent = index >= 8;

                const workoutExercises = [
                    {
                        exerciseId: exercises[0].id,
                        sets: {
                            create: [
                                { reps: 8, weight: 135 + weightBump, weight_unit: "lb", order: 1 },
                                { reps: 8, weight: 155 + weightBump, weight_unit: "lb", order: 2 },
                                { reps: 6, weight: 175 + weightBump, weight_unit: "lb", order: 3 },
                                ...(isRecent
                                    ? [{ reps: 6, weight: 175 + weightBump, weight_unit: "lb", order: 4 }]
                                    : []),
                            ],
                        },
                    },
                    {
                        exerciseId: exercises[1].id,
                        sets: {
                            create: [
                                { reps: 10, weight: 95 + weightBump, weight_unit: "lb", order: 1 },
                                { reps: 10, weight: 105 + weightBump, weight_unit: "lb", order: 2 },
                                ...(isRecent
                                    ? [{ reps: 8, weight: 115 + weightBump, weight_unit: "lb", order: 3 }]
                                    : []),
                            ],
                        },
                    },
                ];

                if (exercises[2] && index % 2 === 0) {
                    workoutExercises.push({
                        exerciseId: exercises[2].id,
                        sets: {
                            create: [
                                { reps: 10, weight: 115 + weightBump, weight_unit: "lb", order: 1 },
                                { reps: 8, weight: 135 + weightBump, weight_unit: "lb", order: 2 },
                            ],
                        },
                    });
                }

                if (exercises[3] && index % 2 === 1) {
                    workoutExercises.push({
                        exerciseId: exercises[3].id,
                        sets: {
                            create: [
                                { reps: 12, weight: 45 + Math.floor(index / 3) * 5, weight_unit: "lb", order: 1 },
                                { reps: 10, weight: 50 + Math.floor(index / 3) * 5, weight_unit: "lb", order: 2 },
                            ],
                        },
                    });
                }

                return prisma.workout.create({
                    data: {
                        userId: demoUser.id,
                        date: daysAgo(days),
                        workoutExercises: { create: workoutExercises },
                    },
                });
            })
        );
    }


    const accessToken = jwt.sign({ user: { id: demoUser.id, username: demoUser.username, email: demoUser.email } }, 
                                    process.env.JWT_SECRET,
                                    { expiresIn: "15min" }
                                );

    const refreshToken = jwt.sign(
            { id: demoUser.id },
            process.env.JWT_REFRESH_SECRET,
            { expiresIn: "1d" }
    );

    // set the first refresh token
    await prisma.user.update({ where: { id: demoUser.id }, data: { refreshToken: refreshToken } });

    res.cookie("jwt", refreshToken, {
        httpOnly: true,
        secure: process.env.NODE_ENV === "production",
        sameSite: process.env.NODE_ENV === "production",
        maxAge: 24 * 60 * 60 * 1000,
    });
    
    res.status(200).json({ accessToken })         
});


module.exports = { createUser, getUser, updateUser, deleteUser, loginUser, refreshToken, logoutUser, getMe, demoUserLogin };