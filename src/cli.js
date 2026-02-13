const { Command } = require('commander');
const path = require('path');
const { generateQRCode } = require('./generator.js');
const { loadConfig } = require('./config-loader.js');

function parseGradient(gradientStr) {
  // Format: "linear:45:#ff0000,#0000ff"
  const parts = gradientStr.split(':');
  if (parts.length !== 3) {
    throw new Error('Invalid gradient format. Use: "linear:rotation:#color1,#color2"');
  }

  const [type, rotation, colorsStr] = parts;
  const colors = colorsStr.split(',');

  if (colors.length < 2) {
    throw new Error('Gradient requires at least 2 colors');
  }

  return {
    type,
    rotation: parseInt(rotation, 10),
    colorStops: colors.map((color, index) => ({
      offset: index / (colors.length - 1),
      color: color.trim()
    }))
  };
}

function run() {
  const program = new Command();

  program
    .name('qr-gen')
    .description('Generate styled QR codes with customizable colors, gradients, and logos')
    .version('1.0.0')
    .argument('<data>', 'Data to encode in the QR code (URL, text, etc.)')
    .option('-c, --config <path>', 'Config file path')
    .option('-o, --output <path>', 'Output file path', './qrcode.png')
    .option('-s, --size <pixels>', 'Size in pixels', '300')
    .option('-e, --error-correction <level>', 'Error correction level (L, M, Q, H)', 'Q')
    .option('-b, --background <color>', 'Background color')
    .option('-f, --foreground <color>', 'Foreground color')
    .option('-g, --gradient <spec>', 'Gradient specification: "linear:45:#ff0000,#0000ff"')
    .option('-l, --logo <path>', 'Logo image path')
    .option('--logo-size <ratio>', 'Logo size ratio 0.1-0.5', '0.4')
    .option('-d, --dot-style <type>', 'Dot style: square, rounded, dots, classy, classy-rounded, extra-rounded')
    .option('--format <type>', 'Output format: png, svg', 'png')
    .action(async (data, options) => {
      try {
        // Load config if specified
        let config = {};
        if (options.config) {
          config = loadConfig(options.config);
        }

        // Build options from CLI (these override config)
        const cliOptions = {};

        if (options.size) cliOptions.size = parseInt(options.size, 10);
        if (options.errorCorrection) cliOptions.errorCorrection = options.errorCorrection;
        if (options.background) cliOptions.background = options.background;
        if (options.foreground) cliOptions.foreground = options.foreground;
        if (options.gradient) cliOptions.foreground = parseGradient(options.gradient);
        if (options.logo) cliOptions.logo = { path: options.logo, size: parseFloat(options.logoSize) };
        if (options.logoSize && config.logo) {
          cliOptions.logo = { ...config.logo, size: parseFloat(options.logoSize) };
        }
        if (options.dotStyle) cliOptions.dotStyle = options.dotStyle;
        if (options.format) cliOptions.format = options.format;

        // Merge config with CLI options (CLI takes precedence)
        const finalOptions = {
          ...config,
          ...cliOptions,
          data,
          output: options.output
        };

        // Handle logo merging specially
        if (options.logo) {
          finalOptions.logo = { path: options.logo, size: parseFloat(options.logoSize) };
        } else if (config.logo && options.logoSize) {
          finalOptions.logo = { ...config.logo, size: parseFloat(options.logoSize) };
        }

        await generateQRCode(finalOptions);
        console.log(`QR code generated: ${path.resolve(options.output)}`);
      } catch (error) {
        console.error('Error:', error.message);
        process.exit(1);
      }
    });

  program.parse();
}

module.exports = { run };
