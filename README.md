# QR Code Generator CLI

A Node.js CLI tool for generating styled QR codes with customizable colors, gradients, logos, and designs.

## Installation

```bash
npm install
```

## Usage

```bash
./bin/qr-gen.js [options] <data>
```

### Options

| Option | Description | Default |
|--------|-------------|---------|
| `-c, --config <path>` | Config file path | - |
| `-o, --output <path>` | Output file path | `./qrcode.png` |
| `-s, --size <pixels>` | Size in pixels | `300` |
| `-e, --error-correction <L\|M\|Q\|H>` | Error correction level | `Q` |
| `-b, --background <color>` | Background color | `#ffffff` |
| `-f, --foreground <color>` | Foreground color | `#000000` |
| `-g, --gradient <spec>` | Gradient: `"linear:angle:#color1,#color2"` | - |
| `-l, --logo <path>` | Logo image path (PNG/JPG) | - |
| `--logo-size <ratio>` | Logo size ratio (0.1-0.5) | `0.4` |
| `-d, --dot-style <type>` | Dot style (see below) | `square` |
| `--format <type>` | Output format: `png`, `svg` | `png` |

### Dot Styles

- `square` - Standard square dots
- `rounded` - Rounded corners
- `dots` - Circular dots
- `classy` - Classic style
- `classy-rounded` - Classic with rounded corners
- `extra-rounded` - Extra rounded corners

## Examples

### Using a Config File

```bash
# YouTube-styled QR code
./bin/qr-gen.js -c ./configs/youtube.json "https://youtube.com/@channel" -o youtube.png

# Instagram-styled QR code
./bin/qr-gen.js -c ./configs/instagram.json "https://instagram.com/user" -o instagram.png

# Simple black on transparent
./bin/qr-gen.js -c ./configs/web-black.json "https://example.com" -o qr.png
```

### Using CLI Options

```bash
# Basic QR code
./bin/qr-gen.js "https://example.com"

# Custom size and color
./bin/qr-gen.js -s 500 -f "#ff0000" -d rounded "https://example.com" -o red.png

# Transparent background
./bin/qr-gen.js -b transparent -f "#000000" "https://example.com" -o transparent.png

# With gradient
./bin/qr-gen.js -g "linear:45:#ff0000,#0000ff" -d dots "https://example.com" -o gradient.png

# With custom logo
./bin/qr-gen.js -l ./my-logo.png --logo-size 0.3 -e H "https://example.com" -o logo.png
```

## Config Files

Config files are JSON files that define QR code styling. CLI options override config values.

### Basic Config

```json
{
  "size": 300,
  "errorCorrection": "Q",
  "background": "#ffffff",
  "foreground": "#000000",
  "dotStyle": "rounded"
}
```

### With Gradient

```json
{
  "size": 400,
  "errorCorrection": "H",
  "background": "#ffffff",
  "foreground": {
    "type": "linear",
    "rotation": 45,
    "colorStops": [
      { "offset": 0, "color": "#f09433" },
      { "offset": 0.5, "color": "#dc2743" },
      { "offset": 1, "color": "#bc1888" }
    ]
  },
  "dotStyle": "classy-rounded"
}
```

### With Logo

```json
{
  "size": 400,
  "errorCorrection": "H",
  "background": "#ffffff",
  "foreground": "#ff0000",
  "dotStyle": "rounded",
  "logo": {
    "builtin": "youtube",
    "size": 0.3
  }
}
```

For custom logos:

```json
{
  "logo": {
    "path": "./path/to/logo.png",
    "size": 0.3
  }
}
```

### Built-in Logos

- `youtube` - YouTube play button
- `instagram` - Instagram camera icon
- `donation` - Heart icon

## Included Configs

| Config | Description |
|--------|-------------|
| `web-white.json` | White foreground, transparent background |
| `web-black.json` | Black foreground, transparent background |
| `youtube.json` | Red with YouTube logo |
| `instagram.json` | Instagram gradient with logo |
| `donation.json` | Red gradient with heart logo |

## Error Correction Levels

| Level | Recovery Capacity |
|-------|-------------------|
| `L` | ~7% |
| `M` | ~15% |
| `Q` | ~25% |
| `H` | ~30% |

Use higher error correction (`H`) when adding logos to ensure the QR code remains scannable.

## License

MIT
