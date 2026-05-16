const API = "/api";
let currentFilter = "ALL";
let allLogs = [];

// Clock
function updateClock() {
    document.getElementById("clock").textContent = new Date().toLocaleTimeString();
}
setInterval(updateClock, 1000);
updateClock();

// Chart setup
const ctx = document.getElementById("metrics-chart").getContext("2d");
const chart = new Chart(ctx, {
    type: "line",
    data: {
        labels: [],
        datasets: [
            { label: "CPU %",    data: [], borderColor: "#3182ce", tension: 0.4, fill: false },
            { label: "Memory %", data: [], borderColor: "#805ad5", tension: 0.4, fill: false },
            { label: "Disk %",   data: [], borderColor: "#d69e2e", tension: 0.4, fill: false }
        ]
    },
    options: {
        responsive: true,
        plugins: { legend: { labels: { color: "#a0aec0" } } },
        scales: {
            x: { ticks: { color: "#4a5568" }, grid: { color: "#1a1d27" } },
            y: { min: 0, max: 100, ticks: { color: "#4a5568" }, grid: { color: "#2d3748" } }
        }
    }
});

// Update metric cards
function updateCards(data) {
    document.getElementById("cpu-value").textContent    = `${data.cpu}%`;
    document.getElementById("memory-value").textContent = `${data.memory}%`;
    document.getElementById("disk-value").textContent   = `${data.disk}%`;
    document.getElementById("cpu-bar").style.width      = `${data.cpu}%`;
    document.getElementById("memory-bar").style.width   = `${data.memory}%`;
    document.getElementById("disk-bar").style.width     = `${data.disk}%`;
    document.getElementById("requests-value").textContent = data.total_requests;
}

// Update chart with history
function updateChart(history) {
    const reversed = [...history].reverse();
    chart.data.labels                = reversed.map(r => r.timestamp);
    chart.data.datasets[0].data     = reversed.map(r => r.cpu);
    chart.data.datasets[1].data     = reversed.map(r => r.memory);
    chart.data.datasets[2].data     = reversed.map(r => r.disk);
    chart.update();
}

// Render logs
function renderLogs() {
    const feed = document.getElementById("logs-feed");
    const filtered = currentFilter === "ALL"
        ? allLogs
        : allLogs.filter(l => l.level === currentFilter);

    feed.innerHTML = filtered.map(log => `
        <div class="log-entry ${log.level}">
            <span class="log-time">${log.timestamp}</span>
            <span class="log-level">${log.level}</span>
            <span class="log-message">${log.message}</span>
        </div>
    `).join("");
    feed.scrollTop = 0;
}

// Filter logs by level
function filterLogs(level) {
    currentFilter = level;
    document.querySelectorAll(".filter-btn").forEach(btn => btn.classList.remove("active"));
    event.target.classList.add("active");
    renderLogs();
}

// Set connection status
function setStatus(online) {
    document.getElementById("status-text").textContent = online ? "Live" : "Disconnected";
    document.querySelector(".status-dot").style.background = online ? "#48bb78" : "#e53e3e";
}

// Fetch all data
async function fetchAll() {
    try {
        const [metricsRes, historyRes, logsRes] = await Promise.all([
            fetch(`${API}/metrics`),
            fetch(`${API}/metrics/history`),
            fetch(`${API}/logs`)
        ]);
        const metrics = await metricsRes.json();
        const history = await historyRes.json();
        allLogs       = await logsRes.json();

        updateCards(metrics);
        updateChart(history);
        renderLogs();
        setStatus(true);
    } catch (err) {
        setStatus(false);
        console.error("Fetch error:", err);
    }
}

// Fetch every 5 seconds
fetchAll();
setInterval(fetchAll, 5000);
