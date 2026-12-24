import { Routes, Route } from "react-router-dom";
import WorkoutLog from "./pages/WorkoutLog/WorkoutLog";
import Login from "./pages/AuthPage/Login";
import Register from "./pages/AuthPage/Register"
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";import Layout from "./pages/Layout/Layout";
import ProgressionCharts from "./pages/ProgressionChart/ProgressionCharts";
;


export default function App() {
    return (
        <Routes>
            <Route path="/login" element={
                <PublicRoute>
                    <Login />
                </PublicRoute>
            } />
            <Route path="/register" element={
                <PublicRoute>
                    <Register />
                </PublicRoute>
            } />

            <Route
                path="/workout-log"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <WorkoutLog />
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/history"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <ProgressionCharts/>
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/fatigue"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <p>Work in Progress ^_^</p>
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/custom-exercises"
                element={
                    <ProtectedRoute>
                        <Layout>
                            <p>Work in Progress ^_^</p>
                        </Layout>
                    </ProtectedRoute>
                }
            />

            <Route
                path="/"
                element={
                    <ProtectedRoute>
                        <WorkoutLog />
                    </ProtectedRoute>
                }
            />
        </Routes>



    );
}