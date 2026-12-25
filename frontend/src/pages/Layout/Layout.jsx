/* Contains Layout for the The Main Page
    Child is the content 
*/

import { useLocation, NavLink } from "react-router-dom";
import "./Layout.css";
import { IconUserCircle, IconMenu2Filled } from '@tabler/icons-react';
import { useAuth } from "../../context/AuthContext";
import { useState } from "react";

export default function Layout( {children} ) {
    const { user, logout } = useAuth();

    const [isOpen, setIsOpen] = useState(false);

    return (
        <div className="layout">
            {/* Mobile Device */}
            <button className="menu-button" onClick={() => setIsOpen(!isOpen)}>
                <IconMenu2Filled/>
            </button>

            {isOpen && <div className="backdrop" onClick={() => setIsOpen(false)}/>}
            
            <aside className={`sidebar ${isOpen ? "open" : ""}`}>

                <div className="user">
                    <IconUserCircle className="icon"/>
                    <p>Hello {user.username}</p>
                </div>

                <hr class="divider"></hr>

                <NavLink to="/workout-log">Workout Log</NavLink>
                <NavLink to="/charts">Progression Charts</NavLink>
                <NavLink to="/fatigue">Fatigue</NavLink>
                <NavLink to="/custom-exercises">Manage Custom Exercises</NavLink>

                <button className="logout" onClick={logout}>Logout</button>
            </aside>
            
            {/* Content */}
            <div className="content">
                {children}
            </div>

        </div>
    );
}