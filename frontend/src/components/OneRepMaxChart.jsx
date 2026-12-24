
import { Chart as ChartJS, Legend, Title, CategoryScale } from "chart.js/auto";
ChartJS.register(Legend, Title, CategoryScale);
import { Line } from "react-chartjs-2";

import { useMemo } from "react";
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

    days = Number(days);

    if (!chartData.length) {
        return <p className="chart-empty">No data yet.</p>;
    }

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
                backgroundColor: "#18181b",
                borderColor: "rgba(224, 214, 194, 0.35)",
                borderWidth: 1,
                cornerRadius: 6,
                padding: 12,
                displayColors: false, // hides the little color box
                titleColor: "#94a3b8",
                titleFont: { size: 12, family: "IBM Plex Mono, monospace" },
                bodyColor: "#e0d6c2",
                bodyFont: { size: 14, weight: "bold", family: "IBM Plex Mono, monospace" },
                callbacks: {
                title: (items) => items[0]?.label || "",
                label: (ctx) => `Est. 1RM: ${ctx.parsed.y} ${unit}`,
                },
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
        <div className="chart-container">
            <Line data={data} options={options} />
        </div>
    );
}