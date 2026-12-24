
import { Chart as ChartJS, Legend, Title, CategoryScale } from "chart.js/auto";
ChartJS.register(Legend, Title, CategoryScale);
import { Line } from "react-chartjs-2";

import { useMemo, useRef } from "react";
import "./Chart.css";

const getCssVar = (name) =>
  getComputedStyle(document.documentElement).getPropertyValue(name).trim();


const getDateKey = (daysAgo) => {
  const d = new Date();
  d.setDate(d.getDate() - daysAgo);
  return d.toLocaleDateString("en-CA"); // "YYYY-MM-DD"
};

export default function VolumeChart({ chartData, muscle, days, unit = "lb"}) {

    days = Number(days);

    const tooltipRef = useRef(null);

    const { labels, current, previous, currentRadii, previousRadii } = useMemo(() => {
        const volumeByDate = new Map(
            chartData.map((d) => [d.date, d.muscleVolume[muscle] || 0])
        );

        const labels = [];
        const current = [];
        const previous = [];
        // only display dots on these points
        const currentRadii = [];
        const previousRadii = [];

        let currTotal = 0;
        let prevTotal = 0;

        for (let i = days - 1; i>= 0; i--) {
            const currDate = getDateKey(i);
            const prevDate = getDateKey(days + i);

            const currVol = volumeByDate.get(currDate) || 0;
            const prevVol = volumeByDate.get(prevDate) || 0;

            currTotal += currVol;
            prevTotal += prevVol;

            labels.push(currDate.slice(5)); // "MM-DD"
            current.push(currTotal);
            previous.push(prevTotal);

            currentRadii.push(currVol > 0 ? 3 : 0);
            previousRadii.push(prevVol > 0 ? 3 : 0);
        }
        return { labels, current, previous, currentRadii, previousRadii };
    }, [chartData, muscle, days]);


    if (!muscle) return <p className="chart-empty">No volume data yet.</p>;


    const handleTooltip = ({ tooltip }) => {
        const el = tooltipRef.current;
        if (!el) return;

        if (tooltip.opacity === 0 || !tooltip.dataPoints?.length) {
            el.innerHTML = `<span class="tooltip-placeholder">Hover over chart for details</span>`;
            return;
        }

        const date = tooltip.dataPoints[0].label;

        // Show both Current and Previous datasets
        const items = tooltip.dataPoints
            .map((point) => {
                const label = point.datasetIndex === 0 ? "Current" : "Prev";
                const val = point.parsed.y.toLocaleString();
                return `<span class="tooltip-value">${label}: ${val} ${unit}</span>`;
            })
            .join(` <span class="tooltip-placeholder">|</span> `);


        const currPoint = tooltip.dataPoints.find((p) => p.datasetIndex === 0);
        const prevPoint = tooltip.dataPoints.find((p) => p.datasetIndex === 1);

        let difference = "";
        if (currPoint && prevPoint) {
            const diff = currPoint.parsed.y - prevPoint.parsed.y;
            const sign = diff > 0 ? "+" : diff < 0 ? "-" : "";
            difference = `<span class="tooltip-placeholder">|</span> <span class="tooltip-value">Diff: ${sign}${Math.abs(diff).toLocaleString()} ${unit}</span>`;
        }

            el.innerHTML = `<span class="tooltip-date">${date}</span> ${items}`;
        }
    
    const options = {
        responsive: true,
        maintainAspectRatio: false,
        interaction: {
            mode: "index",      
            intersect: false,  
        },
        plugins: {
            legend: {
                display: true,
                position: "bottom",
                labels: {
                    color: "#e2e8f0", 
                    font: { size: 13, family: "IBM Plex Mono, monospace" },
                    padding: 16,
                },
            },
            tooltip: {
                enabled: false,
                external: handleTooltip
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
                callback: (value) => (value >= 1000 ? `${value / 1000}k ${unit}` : `${value} ${unit}`),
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
            
            borderColor: "#e0d6c2",
            backgroundColor: "rgba(224, 214, 194, 0.10)",
            fill: true,
            borderWidth: 2.5,
            pointBackgroundColor: "#e0d6c2",
            pointBorderColor: "#18181b",
            pointRadius: currentRadii,
            
            tension: 0,
        },
        {
            label: `Previous ${days} Days`,
            data: previous,
            borderColor: "#64748b",
            backgroundColor: "transparent",
            borderWidth: 2,
            pointBackgroundColor: "#64748b",
            pointBorderColor: "#18181b",
            pointRadius: previousRadii,
            borderDash: [5, 5],
            tension: 0,
        }],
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