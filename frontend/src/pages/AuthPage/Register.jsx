
import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

import "./auth.css";
import { IconKey, IconAt, IconEye, IconEyeOff, IconUser } from '@tabler/icons-react';


export default function Register() {

    const { register } = useAuth();
    const navigate = useNavigate();

    const [email, setEmail] = useState("");
    const [emailError, setEmailError] = useState("");

    const [username, setUsername] = useState("");
    const [usernameError, setUsernameError] = useState("");

    const [password, setPassword] = useState("");
    const [showPassword, setShowPassword] = useState(false);
    const [passwordError, setPasswordError] = useState("");

    const [confirmPassword, setConfirmPassword] = useState("");
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [confirmPasswordError, setConfirmPasswordError] = useState("");

    const [error, setError] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setSubmitting(true);

        setEmailError("");
        setUsernameError("");
        setPasswordError("");
        setConfirmPasswordError("");

        const missingEmail = email.trim() === "";
        const missingUsername = username.trim() === "";
        const missingPassword = password.trim() === "";
        const missingConfirmPassword = confirmPassword.trim() === "";

        let errorFound = false;
        
        if (missingEmail || missingUsername || missingPassword || missingConfirmPassword) {
            setEmailError(missingEmail ? "Email is Required" : "");
            setUsernameError(missingUsername ? "Username is Required" : "");
            setPasswordError(missingPassword ? "Password is Required" : "");
            setConfirmPasswordError(missingConfirmPassword ? "Password is Required" : "");
            setSubmitting(false);
            return;
        }
        

        if (password !== confirmPassword) {
            setPasswordError("Passwords must match");
            setConfirmPasswordError("Passwords must match");

            errorFound = true;
        }

        if (!email.includes("@")) {
            setEmailError("Enter a valid email address");
            errorFound = true;
        }

        if (errorFound) {
            setSubmitting(false);
            return;
        }

        try {
            await register(username, email, password);
            navigate("/");
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                <div className="auth-header">
                        <p>Register</p>
                </div>

                <form className={`auth-form`} onSubmit={handleSubmit} noValidate>

                    <div className={`auth-field ${emailError !== "" ? "error-field" : ""}`}>

                        <div className="icon">
                            <IconAt/>
                        </div>

                        <input 
                        id="email" 
                        type="email"
                        placeholder="Email"
                        value={email}
                        onChange= {(e) => {
                            setEmail(e.target.value);
                            setEmailError("");
                        }}
                        />
                    </div>

                    <p>{emailError === "" ? "\u00A0" : emailError}</p>

                    <div className={`auth-field ${usernameError !== "" ? "error-field" : ""}`}>

                        <div className="icon">
                            <IconUser/>
                        </div>

                        <input 
                            id="username" 
                            type="text"
                            placeholder="Username"
                            value={username}
                            onChange= {(e) => {
                                setUsername(e.target.value);
                                setUsernameError("");
                            }}
                        />

                    </div>

                    <p>{usernameError === "" ? "\u00A0" : usernameError}</p>
                    

                    <div className={`auth-field ${passwordError !== "" ? "error-field" : ""}`}>
                        <div className="icon">
                            <IconKey/>
                        </div>
                        

                        <input 
                            id="password" 
                            type={showPassword ? "text" : "password"}
                            className="password"
                            placeholder="Password"
                            value={password}
                            onChange= {(e) => {
                                setPassword(e.target.value);
                                setPasswordError("");
                            }}
                        />

                        <button type="button" className="password-icon" onClick={() => {setShowPassword(!showPassword)}}>
                            {showPassword ? <IconEyeOff/> : <IconEye/>}
                        </button>
                    </div>

                    <p>{passwordError === "" ? "\u00A0" : passwordError}</p>
                    
                    <div className={`auth-field ${confirmPasswordError !== "" ? "error-field" : ""}`}>
                        <div className="icon">
                            <IconKey/>
                        </div>

                        <input 
                            id="confirm-password" 
                            type={showConfirmPassword ? "text" : "password"}
                            className="password"
                            placeholder="Confirm Password"
                            value={confirmPassword}
                            onChange= {(e) => {
                                setConfirmPassword(e.target.value);
                                setConfirmPasswordError("");
                            }}
                        />

                        <button type="button" className="password-icon" onClick={() => {setShowConfirmPassword(!showConfirmPassword)}}>
                            {showConfirmPassword ? <IconEyeOff/> : <IconEye/>}
                        </button>
                    </div>

                    <p>{confirmPasswordError === "" ? "\u00A0" : confirmPasswordError}</p>
                    

                    <button type="submit" disabled={submitting}>
                        {submitting ? "Loading..." : "Register"}
                    </button>

                </form>

                <div className="register">
                        <p>Already Have an Account? <Link to="/login">Sign In</Link></p>
                </div>
            </div>
        </div>
    );
}