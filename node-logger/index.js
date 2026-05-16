const axios = require("axios");
const { v4: uuidv4 } = require("uuid");

const FLASK_API = process.env.FLASK_API_URL || "http://flask-api:5000";
const SERVICE_NAME = "node-logger";
const INTERVAL_MS = 60000;

const LOG_TEMPLATES = [
  { level: "INFO",    message: "Request processed successfully" },
  { level: "INFO",    message: "User session started" },
  { level: "INFO",    message: "Database query executed in 12ms" },
  { level: "WARNING", message: "Response time exceeded 500ms" },
  { level: "WARNING", message: "Memory usage above 70%" },
  { level: "WARNING", message: "Retrying failed request" },
  { level: "ERROR",   message: "Connection timeout after 3 attempts" },
  { level: "ERROR",   message: "Failed to reach upstream service" },
  { level: "ERROR",   message: "Unhandled exception in worker thread" },
];

function randomLog() {
  return LOG_TEMPLATES[Math.floor(Math.random() * LOG_TEMPLATES.length)];
}

async function sendLog() {
  const log = randomLog();
  const payload = {
    service: SERVICE_NAME,
    level:   log.level,
    message: `[${uuidv4().slice(0, 8)}] ${log.message}`,
  };
  try {
    await axios.post(`${FLASK_API}/api/logs`, payload);
    console.log(`[${payload.level}] ${payload.message}`);
  } catch (err) {
    console.error(`Failed to send log: ${err.message}`);
  }
}

async function waitForApi() {
  console.log("Waiting for Flask API to be ready...");
  while (true) {
    try {
      await axios.get(`${FLASK_API}/api/health`);
      console.log("Flask API is ready! Starting log generation...");
      break;
    } catch {
      console.log("Flask API not ready yet, retrying in 3s...");
      await new Promise((res) => setTimeout(res, 3000));
    }
  }
}

async function main() {
  await waitForApi();
  setInterval(sendLog, INTERVAL_MS);
  sendLog();
}

main();
