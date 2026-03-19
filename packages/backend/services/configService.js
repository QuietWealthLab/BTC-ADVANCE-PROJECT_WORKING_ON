const fs = require('fs');
const path = require('path');

const configPath = path.join(__dirname, '..', 'settings.json');

function loadConfig() {
  if (!fs.existsSync(configPath)) {
    return {};
  }

  try {
    const raw = fs.readFileSync(configPath, 'utf8');
    return JSON.parse(raw);
  } catch (error) {
    console.error('Failed to load settings.json:', error);
    return {};
  }
}

function saveConfig(config) {
  try {
    fs.writeFileSync(configPath, JSON.stringify(config, null, 2));
    return true;
  } catch (error) {
    console.error('Failed to save settings.json:', error);
    return false;
  }
}

function get(key, fallback = null) {
  const config = loadConfig();
  return config[key] ?? fallback;
}

function set(key, value) {
  const config = loadConfig();
  config[key] = value;
  return saveConfig(config);
}

function getAll() {
  return loadConfig();
}

module.exports = {
  get,
  set,
  getAll,
};
