import { Routes, Route } from "react-router-dom";
import WorkoutLog from "./components/WorkoutLog";
import Login from "./pages/Login";
import Register from "./pages/Register"
import ProtectedRoute from "./components/ProtectedRoute";
import PublicRoute from "./components/PublicRoute";import Layout from "./pages/Layout";
import ProgressionCharts from "./components/ProgressionCharts";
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