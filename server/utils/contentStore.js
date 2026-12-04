const fs = require("fs");
const path = require("path");

const DATA_DIR = path.join(__dirname, "../data");
const CONTENT_PATH = path.join(DATA_DIR, "portfolio-content.json");
const DEFAULT_PATH = path.join(DATA_DIR, "defaultContent.json");

function ensureDataDir() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
}

function readDefaults() {
  ensureDataDir();
  if (fs.existsSync(DEFAULT_PATH)) {
    return JSON.parse(fs.readFileSync(DEFAULT_PATH, "utf8"));
  }
  return { navigation: ["About", "Education", "Skills", "Projects", "Experience", "Contact"] };
}

function readContent() {
  ensureDataDir();
  if (fs.existsSync(CONTENT_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(CONTENT_PATH, "utf8"));
    } catch (err) {
      console.error("Invalid portfolio-content.json, using defaults:", err.message);
    }
  }
  return readDefaults();
}

function writeContent(content) {
  ensureDataDir();
  fs.writeFileSync(CONTENT_PATH, JSON.stringify(content, null, 2), "utf8");
}

function resetContent() {
  const defaults = readDefaults();
  writeContent(defaults);
  return defaults;
}

module.exports = {
  readContent,
  writeContent,
  resetContent,
  readDefaults,
};