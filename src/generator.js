const { QRCodeCanvas } = require('@loskir/styled-qr-code-node');
const fs = require('fs');
const path = require('path');

const DOT_STYLES = {
  'square': 'square',
  'rounded': 'rounded',
  'dots': 'dots',
  'classy': 'classy',
  'classy-rounded': 'classy-rounded',
  'extra-rounded': 'extra-rounded'
};

const ERROR_CORRECTION = {
  'L': 'L',
  'M': 'M',
  'Q': 'Q',
  'H': 'H'
};

function buildGradient(gradientConfig) {
  if (!gradientConfig || typeof gradientConfig === 'string') {
    return gradientConfig;
  }

  return {
    type: gradientConfig.type || 'linear',
    rotation: gradientConfig.rotation || 0,
    colorStops: gradientConfig.colorStops || []
  };
}

async function generateQRCode(options) {
  const {
    data,
    output,
    size = 300,
    errorCorrection = 'Q',
    background = '#ffffff',
    foreground = '#000000',
    dotStyle = 'square',
    logo = null,
    format = 'png'
  } = options;

  if (!data) {
    throw new Error('Data is required');
  }

  // Build QR code configuration
  const qrConfig = {
    data,
    width: size,
    height: size,
    qrOptions: {
      errorCorrectionLevel: ERROR_CORRECTION[errorCorrection] || 'Q'
    },
    dotsOptions: {
      type: DOT_STYLES[dotStyle] || 'square'
    },
    backgroundOptions: {},
    cornersSquareOptions: {
      type: dotStyle === 'rounded' || dotStyle === 'extra-rounded' ? 'extra-rounded' : 'square'
    },
    cornersDotOptions: {
      type: dotStyle === 'rounded' || dotStyle === 'extra-rounded' ? 'dot' : 'square'
    }
  };

  // Handle background
  if (background === 'transparent') {
    qrConfig.backgroundOptions.color = 'rgba(0,0,0,0)';
  } else if (typeof background === 'object') {
    qrConfig.backgroundOptions.gradient = buildGradient(background);
  } else {
    qrConfig.backgroundOptions.color = background;
  }

  // Handle foreground
  if (typeof foreground === 'object') {
    qrConfig.dotsOptions.gradient = buildGradient(foreground);
    qrConfig.cornersSquareOptions.gradient = buildGradient(foreground);
    qrConfig.cornersDotOptions.gradient = buildGradient(foreground);
  } else {
    qrConfig.dotsOptions.color = foreground;
    qrConfig.cornersSquareOptions.color = foreground;
    qrConfig.cornersDotOptions.color = foreground;
  }

  // Handle logo
  if (logo) {
    const logoPath = logo.path || logo.resolvedPath;
    if (logoPath && fs.existsSync(logoPath)) {
      const ext = path.extname(logoPath).toLowerCase();
      const logoContent = fs.readFileSync(logoPath);
      let mimeType = 'image/png';
      if (ext === '.jpg' || ext === '.jpeg') {
        mimeType = 'image/jpeg';
      }
      const dataUri = `data:${mimeType};base64,${logoContent.toString('base64')}`;

      qrConfig.image = dataUri;
      qrConfig.imageOptions = {
        crossOrigin: 'anonymous',
        margin: 5,
        imageSize: logo.size || 0.4
      };
    }
  }

  // Generate QR code
  const qrCode = new QRCodeCanvas(qrConfig);

  // Ensure output directory exists
  const outputDir = path.dirname(path.resolve(output));
  if (!fs.existsSync(outputDir)) {
    fs.mkdirSync(outputDir, { recursive: true });
  }

  // Save to file
  if (format === 'svg') {
    const svgString = await qrCode.toDataUrl('svg');
    // Extract SVG content from data URL
    const svgContent = Buffer.from(svgString.split(',')[1], 'base64').toString('utf-8');
    fs.writeFileSync(output, svgContent);
  } else {
    const buffer = await qrCode.toBuffer('png');
    fs.writeFileSync(output, buffer);
  }
}

module.exports = { generateQRCode };
