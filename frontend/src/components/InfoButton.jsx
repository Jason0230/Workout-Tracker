import { useEffect, useRef, useState } from "react";
import { IconInfoCircle } from '@tabler/icons-react';
import "./InfoButton.css";

/* Clicks info button and pops up and aligns */
export default function InfoButton({ align = "right-bottom", mobile_align = "right-bottom", children }) {

    const valid_aligns = ["top-left", "top-center", "top-right", "right-top", "right-bottom", "left-top", "left-bottom", "bottom-left", "bottom-center", "bottom-right"];

    const [isOpen, setIsOpen] = useState(false);

    const containerRef = useRef(null);

    useEffect(() => {
        if (!isOpen) return;

        function handleClickOutside(e) {
            if (containerRef.current && !containerRef.current.contains(e.target)) {
                setIsOpen(false);
            }
        }

        document.addEventListener("mousedown", handleClickOutside);
        return () => {document.removeEventListener("mousedown", handleClickOutside)}

    }, [isOpen]);

    return (
        <div className="info-container" ref={containerRef}>
            <button className="info-button" onClick={() => setIsOpen(!isOpen)}>
                <IconInfoCircle/>
            </button>

            <div className={`info-content ${valid_aligns.includes(align) ? align : "right-bottom"} ${valid_aligns.includes(mobile_align) ? `mobile-${mobile_align}` : "mobile-right-bottom"} ${isOpen ? "" : "closed"}`}>
                {children}
            </div>
        </div>
        
    );
}