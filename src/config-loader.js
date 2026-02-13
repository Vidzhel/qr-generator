const fs = require('fs');
const path = require('path');

const BUILTIN_LOGOS = {
  'youtube': 'youtube.png',
  'instagram': 'instagram.png',
  'donation': 'donation.png'
};

function loadConfig(configPath) {
  const resolvedPath = path.resolve(configPath);

  if (!fs.existsSync(resolvedPath)) {
    throw new Error(`Config file not found: ${resolvedPath}`);
  }

  let config;
  try {
    const content = fs.readFileSync(resolvedPath, 'utf-8');
    config = JSON.parse(content);
  } catch (error) {
    throw new Error(`Failed to parse config file: ${error.message}`);
  }

  // Validate config
  validateConfig(config);

  // Resolve logo path
  if (config.logo) {
    config.logo = resolveLogo(config.logo, resolvedPath);
  }

  return config;
}

function validateConfig(config) {
  // Validate size
  if (config.size !== undefined) {
    if (typeof config.size !== 'number' || config.size < 50 || config.size > 2000) {
      throw new Error('Size must be a number between 50 and 2000');
    }
  }

  // Validate error correction
  if (config.errorCorrection !== undefined) {
    const validLevels = ['L', 'M', 'Q', 'H'];
    if (!validLevels.includes(config.errorCorrection)) {
      throw new Error(`Error correction must be one of: ${validLevels.join(', ')}`);
    }
  }

  // Validate dot style
  if (config.dotStyle !== undefined) {
    const validStyles = ['square', 'rounded', 'dots', 'classy', 'classy-rounded', 'extra-rounded'];
    if (!validStyles.includes(config.dotStyle)) {
      throw new Error(`Dot style must be one of: ${validStyles.join(', ')}`);
    }
  }

  // Validate logo size
  if (config.logo && config.logo.size !== undefined) {
    if (typeof config.logo.size !== 'number' || config.logo.size < 0.1 || config.logo.size > 0.5) {
      throw new Error('Logo size must be a number between 0.1 and 0.5');
    }
  }

  // Validate gradient format
  if (config.foreground && typeof config.foreground === 'object') {
    validateGradient(config.foreground, 'foreground');
  }
  if (config.background && typeof config.background === 'object') {
    validateGradient(config.background, 'background');
  }
}

function validateGradient(gradient, name) {
  if (!gradient.type) {
    throw new Error(`${name} gradient must have a type`);
  }
  if (!Array.isArray(gradient.colorStops) || gradient.colorStops.length < 2) {
    throw new Error(`${name} gradient must have at least 2 color stops`);
  }
  for (const stop of gradient.colorStops) {
    if (typeof stop.offset !== 'number' || stop.offset < 0 || stop.offset > 1) {
      throw new Error(`${name} gradient color stop offset must be between 0 and 1`);
    }
    if (typeof stop.color !== 'string') {
      throw new Error(`${name} gradient color stop must have a color string`);
    }
  }
}

function resolveLogo(logo, configPath) {
  const result = { ...logo };

  if (logo.builtin) {
    // Resolve builtin logo
    const logoFile = BUILTIN_LOGOS[logo.builtin];
    if (!logoFile) {
      throw new Error(`Unknown builtin logo: ${logo.builtin}. Available: ${Object.keys(BUILTIN_LOGOS).join(', ')}`);
    }

    // Look for logo in assets/logos relative to project root
    const projectRoot = path.resolve(__dirname, '..');
    result.resolvedPath = path.join(projectRoot, 'assets', 'logos', logoFile);

    if (!fs.existsSync(result.resolvedPath)) {
      throw new Error(`Builtin logo not found: ${result.resolvedPath}`);
    }
  } else if (logo.path) {
    // Resolve custom logo path relative to config file
    const configDir = path.dirname(configPath);
    result.resolvedPath = path.resolve(configDir, logo.path);

    if (!fs.existsSync(result.resolvedPath)) {
      throw new Error(`Logo file not found: ${result.resolvedPath}`);
    }
  }

  return result;
}

module.exports = { loadConfig };
