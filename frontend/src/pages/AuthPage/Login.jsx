
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import { IconKey, IconAt, IconEye, IconEyeOff } from '@tabler/icons-react';

import "./auth.css";


export default function Login() {

    const { login, demoLogin } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState("");

    const [password, setPassword] = useState("");
    const [passwordError, setPasswordError] = useState("");
    const [showPassword, setShowPassword] = useState(false);

    const [submitting, setSubmitting] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();

        const missingEmail = email.trim() === "";
        const missingPassword = password.trim() === "";

        if (missingEmail || missingPassword) {
            setEmailError(missingEmail ? "Email is Required" : "");
            setPasswordError(missingPassword ? "Password is Required" : "");
            return;
        }
        
        setSubmitting(true);

        try {
            await login(email, password);
            navigate("/workout-log", { replace: true });
        }
        catch (err) {
            const msg = (err.message || "").toLowerCase();

            if (msg.includes("invalid email or password")) {
                setEmailError("Invalid Email or Password");
                setPasswordError("Invalid Email or Password");
            } else {
                setEmailError(err.message || "Login failed. Please try again.");
            }

        }
        finally {
            setSubmitting(false);
        }
        
    }

    const handleDemoSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        if (loading) return;
        setLoading(true);

        try {
            await demoLogin();
            navigate("/workout-log", { replace: true });
        }
        catch (err) {
        }
        finally {
            setSubmitting(false);
            setLoading(false);
        }
    }

    return (
        <div className="auth-page">
            <div className="auth-card">

                <div className="auth-header">
                    <p>Sign In</p>
                </div>

                <form className="auth-form" onSubmit={handleSubmit} noValidate>

                    <div className={`auth-field ${emailError !== "" ? "error-field" : ""}`}>
                        <div className="icon">
                            <IconAt stroke={2}/>
                        </div>
                        
                        <input 
                            id="email" 
                            type="email"
                            value={email}
                            placeholder="Email Address"
                            onChange= {(e) => {
                                setEmail(e.target.value)
                                if (emailError) setEmailError("");
                            }}
                        />
                        
                    </div>
                    
                    <p>{emailError === "" ? "\u00A0" : emailError}</p>
                    
                    <div className={`auth-field ${passwordError !== "" ? "error-field" : ""}`} >
                        <div className="icon">
                            <IconKey />
                        </div>
                        
                        
                        <input 
                        id="password" 
                        type={showPassword ? "text" : "password"}
                        placeholder="Password"
                        className="password"
                        value={password}
                        onChange= {(e) => {
                            setPassword(e.target.value)
                            if (passwordError) setPasswordError("");
                            }}
                        />

                        <button type="button" className={`password-icon ${passwordError !== "" ? "error-field" : ""}`} onClick={() => {setShowPassword(!showPassword)}}>
                            {showPassword ? <IconEyeOff/> : <IconEye/>}
                        </button>
                        
                    </div>
                    <p>{passwordError === "" ? "\u00A0" : passwordError}</p>

                    

                    <button type="submit" disabled={submitting}>
                        {submitting ? "Logging in..." : "Log In"}
                    </button> 
                </form>


                <div className="register">
                    <p>No account? <Link to="/register">Register</Link></p>
                </div>
                
                <button type="button" className="demo-button" onClick={handleDemoSubmit}>Use Demo Instead?</button>

                
            </div>

        </div>
        
    );


}