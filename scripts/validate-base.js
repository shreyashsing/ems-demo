const { spawnSync, spawn } = require("child_process");
const fs = require("fs");
const path = require("path");
const http = require("http");

const repoRoot = path.resolve(__dirname, "..");
const HEALTH_CHECK_INTERVAL_MS = 200;
const SERVER_READY_ATTEMPTS = 25; // 25 * 200ms = 5000ms (5 seconds total wait time)
const FRONTEND_DIR = "Front end";
const BACKEND_DIR = "backend";
const REQUIRED_FILES = [
  `${FRONTEND_DIR}/index.html`,
  `${FRONTEND_DIR}/styles/base.css`,
  `${FRONTEND_DIR}/styles/modules.css`,
  `${FRONTEND_DIR}/scripts/app.js`,
  `${FRONTEND_DIR}/scripts/modules/greeting.js`,
  `${FRONTEND_DIR}/scripts/modules/feature-list.js`,
  `${BACKEND_DIR}/server.js`,
  `${BACKEND_DIR}/modules/health/handler.js`,
  `${BACKEND_DIR}/modules/status/handler.js`
];
const JS_FILES_TO_CHECK = REQUIRED_FILES.filter((file) => file.endsWith(".js"));

function runNodeCheck(relativePath) {
  const filePath = path.join(repoRoot, relativePath);
  const result = spawnSync(process.execPath, ["--check", filePath], {
    stdio: "pipe",
    encoding: "utf8"
  });

  if (result.status !== 0) {
    throw new Error(`Syntax check failed for ${relativePath}\n${result.stderr}`);
  }
}

function assertPathExists(relativePath) {
  const filePath = path.join(repoRoot, relativePath);
  if (!fs.existsSync(filePath)) {
    throw new Error(`Missing required file: ${relativePath}`);
  }
}

function waitForServer(port, attempts = SERVER_READY_ATTEMPTS) {
  return new Promise((resolve, reject) => {
    let tries = 0;
    const interval = setInterval(() => {
      tries += 1;
      const req = http.get(`http://127.0.0.1:${port}/api/health`, (res) => {
        res.resume();
        clearInterval(interval);
        resolve();
      });

      req.on("error", () => {
        if (tries >= attempts) {
          clearInterval(interval);
          reject(new Error("Backend server did not become ready in time"));
        }
      });
    }, HEALTH_CHECK_INTERVAL_MS);
  });
}

function getJson(pathname, port) {
  return new Promise((resolve, reject) => {
    http
      .get(`http://127.0.0.1:${port}${pathname}`, (res) => {
        let body = "";
        res.on("data", (chunk) => {
          body += chunk;
        });
        res.on("end", () => {
          try {
            resolve({ statusCode: res.statusCode, body: JSON.parse(body) });
          } catch (error) {
            reject(new Error(`Invalid JSON from ${pathname}: ${body}`));
          }
        });
      })
      .on("error", (error) => reject(error));
  });
}

async function run() {
  REQUIRED_FILES.forEach(assertPathExists);
  JS_FILES_TO_CHECK.forEach(runNodeCheck);

  const port = 3100;
  const backend = spawn(process.execPath, [path.join(repoRoot, `${BACKEND_DIR}/server.js`)], {
    env: { ...process.env, PORT: String(port) },
    stdio: "pipe"
  });

  try {
    await waitForServer(port);

    const health = await getJson("/api/health", port);
    if (health.statusCode !== 200 || health.body.status !== "ok") {
      throw new Error("Health endpoint validation failed");
    }

    const status = await getJson("/api/status", port);
    if (status.statusCode !== 200 || status.body.phase !== "base") {
      throw new Error("Status endpoint validation failed");
    }
  } finally {
    if (!backend.killed && backend.exitCode === null) {
      backend.kill("SIGTERM");
    }
  }

  console.log("Validation successful: frontend files, module syntax, and backend routes are runnable.");
}

run().catch((error) => {
  console.error(error.message);
  process.exit(1);
});
