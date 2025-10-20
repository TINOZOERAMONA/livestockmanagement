// ChartSetup.js
import {
    Chart as ChartJS,
    ArcElement,       // for Pie/Donut charts
    CategoryScale,    // for X-axis in Bar/Line charts
    LinearScale,      // for Y-axis in Bar/Line charts
    BarElement,       // for Bar charts
    PointElement,     // for Line charts
    LineElement,      // for Line charts
    Title,
    Tooltip,
    Legend,
  } from 'chart.js';
  
  // Register all the components you plan to use
  ChartJS.register(
    ArcElement,
    CategoryScale,
    LinearScale,
    BarElement,
    PointElement,
    LineElement,
    Title,
    Tooltip,
    Legend
  );
  