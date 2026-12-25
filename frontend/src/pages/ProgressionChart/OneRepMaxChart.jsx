
import { Chart as ChartJS, Legend, Title, CategoryScale } from "chart.js/auto";
ChartJS.register(Legend, Title, CategoryScale);
import { Line } from "react-chartjs-2";

import { useEffect, useMemo, useRef } from "react";
import "./Chart.css";

const getCssVar = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();

const accent = getCssVar("--accent-color") || "#c5bca8";
const muted = getCssVar("--text-disabled") || "#636870";
const border = getCssVar("--border-focus");

const getDateKey = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString("en-CA"); // "YYYY-MM-DD"
};

export default function OneRepMaxChart({ chartData, exercise, days, unit = "lb"}) {
    const tooltipRef = useRef(null);
    days = Number(days);

    const { labels, current } = useMemo(() => {
        const exerciseByDate = new Map(
            chartData.map((d) => [d.date, d.one_rep_max[exercise] || null])
        );

        const labels = [];
        const current = [];

        for (let i = days - 1; i>= 0; i--) {
            const currDate = getDateKey(i);

            labels.push(currDate.slice(5)); // "MM-DD"
            current.push(exerciseByDate.get(currDate) ?? null);
        }
        return { labels, current };
    }, [chartData, exercise, days]);


    if (!exercise) return <p className="chart-empty">No data yet.</p>;

    const handleTooltip = ({ tooltip }) => {
        const el = tooltipRef.current;
        if (!el) return;

        if (tooltip.opacity === 0 || !tooltip.dataPoints?.length) {
            el.innerHTML = `<span class="tooltip-placeholder">Hover over chart for details</span>`;
            return;
        }

        const point = tooltip.dataPoints[0];
        const date = point.label;
        const value = point.parsed.y;

        el.innerHTML = `
                        <span class="tooltip-date">${date}</span>
                        <span class="tooltip-value">Est. 1RM: ${value} ${unit}</span>
                    `;
    }
    
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: "nearest",      
            axis: "x",
            intersect: false,  
        },
        plugins: {
            legend: {
                display: false
            },
            tooltip: {
                enabled: false,
                external: handleTooltip,
            },

        
        },
        scales: {
            x: {
            ticks: {
                color: "#e2e8f0", // brighter x-axis labels
                font: { size: 12, family: "IBM Plex Mono, monospace" },
            },
            grid: {
                color: "rgba(255, 255, 255, 0.12)",
            },
            border: {
                color: "rgba(255, 255, 255, 0.35)", // bottom axis line
            },
            },
            y: {
            beginAtZero: true,
            ticks: {
                color: "#e2e8f0", // brighter y-axis numbers
                font: { size: 12, family: "IBM Plex Mono, monospace" },
                padding: 8,
                callback: (value) => `${value} ${unit}`,
            },
            grid: {
                color: "rgba(255, 255, 255, 0.15)", // more visible horizontal lines
            },
            border: {
                display: true,
                color: "rgba(255, 255, 255, 0.5)", // crisp, visible y-axis line
                width: 1.5,
            },
            },
        },
    };

    const data = {
        labels,
        datasets: [
        {
            label: `Last ${days} Days`,
            data: current,
            borderColor: accent,
            backgroundColor: "#36343A",
            pointBorderColor: "#F4F5F4",
            spanGaps: true,
            tension: 0,
        }
        ],
        options
    };

    return (
        <div className="chart-wrapper">

            <div className="chart-tooltip-bar" ref={tooltipRef}>
                <span className="tooltip-placeholder">Hover over chart for details</span>
            </div>

            <div className="chart-container"> 
                <Line data={data} options={options} />
            </div>
        </div>
        
    );
}