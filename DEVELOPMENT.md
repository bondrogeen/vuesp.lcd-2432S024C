# Vuesp Development Guide

Guide for developing `vuesp.lcd-2432S024C` (Vuesp firmware **6.10.0**, web UI **6.10.0**, `vuesp-components@6.6.0`).

## Prerequisites

- Node.js 24 (CI) / >= 22.18 and npm >= 10
- Python 3.8+
- PlatformIO Core
- Git

## Project Structure

```
vuesp.lcd-2432S024C/
├── vuesp.config.yaml       # single project config (features, storage, script, web, firmware version)
├── vuesp.json              # repository metadata
├── platformio.ini          # envs: esp32 (ILI9341), esp32-st7789 (ST7789)
├── platformio.generated.ini# generated default_envs/build_src_filter
├── config/
│   ├── modules/*.yaml      # module descriptions and firmware/web wiring
│   ├── modules.modbus/...  # optional module metadata (disabled here)
│   └── project.resolved.json
├── scripts/
│   ├── generators/         # config, manifest, default scripts, data-schema, bytecode-vectors
│   ├── defaults/*.js       # factory scripts compiled into src/generated/defaultScripts.h
│   ├── compile-script.mjs  # CLI VBC1 compiler
│   └── script.sh           # full build helper
├── src/
│   ├── config/             # ConfigStore + ConfigFormat (binary /tmp/config.bin, CRC-32)
│   ├── const/              # protocol.h, generated protocol header, features.h
│   ├── runner/bytecode/    # VBC1 compiler runtime, VM, verifier, pack, HTTP API
│   ├── storage/            # sd_manager + storage_web (/api/sd, /api/copy)
│   ├── files/              # LittleFS helpers + files_web (/api/fs)
│   ├── screen/ display/ touch/ speaker/  # board modules
│   ├── webserver/          # HTTP /api, WebSocket /esp, auth middleware
│   ├── tests/              # host C++ unit tests + Makefile
│   └── generated/          # generated headers (vuespConfig.h, scriptManifest.h, ...)
├── vue/                    # Vue 3 + TypeScript + Tailwind 4 web UI
│   ├── src/pages/, components/, composables/, stores/, lib/script/
│   ├── json/               # dashboard.json, suggestions.json, locales, constants
│   ├── public/             # default.json and recovery assets
│   └── scripts/            # protocol-and-json, compress, protocol helpers, screenshot mock
└── data/www/               # built web files for LittleFS
```

Generated files must not be edited by hand:

- `src/generated/vuespConfig.h`, `scriptManifest.h`, `defaultScripts.h`, `gpioConfig.h`, `protocol.modules.h`
- `vue/src/generated/*`, `vue/json/menu.json`, `vuesp.config.schema.json`, `platformio.generated.ini`
- `src/const/protocol.generated.h`, `vue/src/generated/protocol.ts`, `vue/public/default.json` (from `protocol`)

## Configuration

Edit `vuesp.config.yaml` and regenerate:

```bash
cd vue
npm run config
```

Useful checks:

```bash
npm run config:check
npm run manifest:check
npm run default-scripts:check
npm run data-schema:check
npm run protocol:check
npm run bytecode:check
```

Current project config highlights:

- `project.firmwareVersion: "6.10.0"`, `project.board: esp32`;
- features: `script`, `dashboard`, `discovery`, `storage`; `modbus`, `serial`, `ethernet` disabled;
- storage: `fs: true`, SD enabled on SPI `cs: 5`, `frequency: 4000`;
- `script` limits and manifest: 12 functions, 9 events (platform functions/events in `vuesp.config.yaml`);
- `web.dashboard.cards` includes `palette` (`CardPalette` from `vuesp-components@6.6.0`).

`vue/json/suggestions.json` contains only platform-specific functions/events (`sshow`, `snext`, `sprev`, `sindex`, `sval`, `sreset`, `srefresh`; `screen`, `swipe`, `touch`) without duplicating global manifest entries.

## Frontend Development

### Setup

```bash
cd vue
npm ci
```

### Environment Configuration

Create `.env` (excluded from git) to point the dev server at a device:

```env
VITE_IP=192.168.1.100
VITE_AUTH_LOGIN=admin
VITE_AUTH_PASSWORD=admin
```

### Development Server

```bash
npm run dev
```

Vite runs on port 3000 and proxies `/api` and `/esp` to `VITE_IP`. `npm run dev:mock` starts the mock device and Vite without hardware.

### Code Quality

```bash
npm run check           # config/manifest/default-scripts/data-schema/protocol + typecheck + lint
npm run typecheck
npm run lint            # or npm run lint:fix
npm run format
npm run bytecode:check
npm run test:script     # node --test: script compiler, modbus utils, WebSocket tests
npm run tests           # C++ host tests (make -C ../src/tests run)
npm run build-web
```

Full local CI chain:

```bash
cd vue
npm ci
npm run check
npm run bytecode:check
npm run test:script
npm run tests
npm run build-web
cd ..
~/.platformio/penv/bin/pio run -e esp32
~/.platformio/penv/bin/pio run -e esp32-st7789
~/.platformio/penv/bin/pio run -e esp32 -t buildfs
~/.platformio/penv/bin/pio run -e esp32-st7789 -t buildfs
```

### Building

**Web only** (`vue-tsc -b`, Vite build and gzip compression):

```bash
npm run build-web
```

**Full build** (scripts, web, both PlatformIO envs, firmware copy):

```bash
npm run build
```

### Script compiler CLI

```bash
node scripts/compile-script.mjs source.js out.vbc
```

Scripts use the JavaScript-like VBC1 source language; the manifest comes from `vuesp.config.yaml` via `src/generated/scriptManifest.h` / `vue/src/generated/scriptManifest.ts`.

### Screenshots

Screenshots for the README live in `github/images/screen`. Regenerate them without a device:

```bash
cd vue
npm run screen:install   # once: downloads Playwright Chromium
npm run screen           # all screens, dark theme, English UI
```

The mock device (`scripts/screen/mock-device.mjs`) uses the binary WebSocket protocol and `/api/*` endpoints; Vite runs in `screen` mode. Options:

```bash
npm run screen -- dashboard gpio
npm run screen -- --theme=light
npm run screen -- --locale=ru
npm run screen -- --width=1440 --height=900 --scale=2
npm run screen -- --out=/tmp/screens
npm run screen -- --base-url=http://192.168.1.100
```

Standalone mock:

```bash
npm run screen:mock
npm run dev:mock
```

### Public demo

```bash
npm run build:demo
npm run demo
```

The demo build uses `--mode demo` with the browser-side mock in `vue/src/demo/runtime.ts` (including `/api/vm/*`, `/api/fs`, `/api/screens*`, `/api/update` stubs) and copies `demo-dist` to `../vuesp.ru/public/demo-app` on `npm run sync:demo`.

## Backend Development

### PlatformIO Setup

```bash
pio run -e esp32
pio run -e esp32-st7789
```

### Supported Environments

- `esp32` — ESP32 DevKit with **ILI9341** TFT (default env).
- `esp32-st7789` — same board with **ST7789** TFT.

Both envs share TFT pins/flags from `[lcd]` in `platformio.ini` and differ only by `-D ILI9341_DRIVER=1` / `-D ST7789_DRIVER=1`. `platformio.generated.ini` supplies `default_envs` and `build_src_filter` (excludes `src/tests/*` and disabled `modbus`/`serial` sources).

### Building Firmware

```bash
~/.platformio/penv/bin/pio run -e esp32
~/.platformio/penv/bin/pio run -e esp32 -t buildfs
~/.platformio/penv/bin/pio run -e esp32 -t upload
~/.platformio/penv/bin/pio run -e esp32 -t uploadfs
```

Replace `esp32` with `esp32-st7789` for the ST7789 panel.

> `uploadfs` recreates LittleFS and wipes `/tmp/config.bin`, `/screens.cfg`, `/images` and `/www/scripts.bc`. Upload individual web files via `POST /api/fs` to keep device state.

### Debugging

```bash
~/.platformio/penv/bin/pio device monitor -p /dev/ttyUSB0 -b 115200
```

Logging level is configured by `logging.level` in `vuesp.config.yaml` (`VUESP_LOG_LEVEL`, 0–3).

## WebSocket Protocol

Binary protocol over WebSocket at `/esp`:

- first byte: task/key id (`KEY_*` from `src/const/protocol.h`; e.g. `KEY_DISPLAY=22`, `KEY_SPEAKER=23`, `KEY_SCREEN=24`);
- remaining bytes: packed struct data (definitions in `src/const/protocol.h`, layout checks in `src/const/protocol.generated.h`).

### Message Flow

1. Client connects to `ws://device/esp`
2. Server sends device/info structs
3. Client sends commands (struct-encoded binary)
4. Server responds with updated state

### HTTP API

All HTTP routes live under `/api`:

- `/api/fs` — LittleFS file manager
- `/api/sd/*`, `/api/copy` — SD card and cross-storage copy
- `/api/update` — OTA firmware/`littlefs.bin`
- `/api/vm/*` — script capabilities, list, bytecode upload/download
- `/api/screens*` — screens layout, image upload/serve/delete, activate/state/reset/probe
- `/recovery`, `/` — recovery page and static web UI

### Authentication

HTTP Basic Auth is controlled by `settings.authMode` (enabled by default by `network.auth.enabled: true`, login/password `admin`/`admin` — change in Settings/config). The auth middleware is registered on the AsyncWebServer in `src/webserver/webserver.cpp`.

## Testing

### Frontend

```bash
cd vue
npm run typecheck
npm run lint
npm run test:script
npm run build-web
```

`npm run test:script` runs Node tests in `src/lib/script/*.test.ts`, `src/utils/*.test.ts` and `src/stores/*.test.ts` (compiler/decompiler round-trips, bytecode vectors, Modbus codec/bank/frame/mask, WebSocket store).

### Backend (host C++)

```bash
make -C src/tests CXX=g++ all
make -C src/tests CXX=g++ run
make -C src/tests clean
```

Tests: `test_bytecode`, `test_bytecode_pack`, `test_data`, `test_bytecode_json`, `test_modbus`, `test_config_format`. Fixtures: `src/tests/fixtures/bytecode_vectors.h`.

### Bytecode fixtures

```bash
node scripts/generators/bytecode-vectors.mjs
node scripts/generators/bytecode-vectors.mjs --check
```

## Contributing

### Code Style

**Frontend**:
- TypeScript strict mode, Vue 3 Composition API
- Tailwind CSS 4 utilities in markup
- `VCard`, `VButton`, `VIcon`, `VDialog`, `VTextField` from `vuesp-components`
- Types: interfaces `I*`, type aliases `T*`
- Prettier + ESLint

**Backend**:
- Use `strncpy()` instead of `strcpy()`
- Validate inputs; use `TConfigStatus`/error codes
- Avoid blocking I/O in main loop
- Use `VUESP_LOG` helpers from `src/utils/log.h`

### Before Submitting PR

1. Run `npm run check` in `vue/`
2. Run `npm run bytecode:check`, `npm run test:script`, `npm run tests`
3. Run `npm run build-web`
4. Build both PlatformIO envs (`esp32`, `esp32-st7789`) and `buildfs`
5. Test on actual device if hardware changed
6. Update documentation if needed

### Commit Message Convention

```
type(scope): description

[optional body]
[optional footer]
```

Types: `feat`, `fix`, `docs`, `style`, `refactor`, `test`, `chore`

## CI/CD Pipeline

GitHub Actions (`.github/workflows/ci.yml`) on push/PR/tags/workflow_dispatch:

- **frontend**: Node 24, `npm ci`, checks (`config:check`, `manifest:check`, `default-scripts:check`, `data-schema:check`, `protocol:check`, `bytecode:check`, `typecheck`, `lint`, `test:script`), `build-web`, uploads web artifact.
- **backend**: matrix `esp32` and `esp32-st7789`, `pio run` + `buildfs`, uploads firmware/littlefs artifacts for both envs.
- **bytecode**: `make -C src/tests CXX=g++/clang++ all` and `run`.
- **script-compiler**: `test:script`, `default-scripts:check`, `bytecode-vectors --check`.
- **release**: downloads both env artifacts (`firmware-esp32`, `firmware-esp32-st7789`), builds `release.json` and publishes the release.
- **docs**: checks README, package.json JSON and platformio.ini presence.

## Performance Tips

**Frontend**:
- Use computed properties instead of watchers when possible
- Minimize WebSocket message frequency
- Use `@vueuse/core` composables where appropriate

**Backend**:
- ConfigStore batches writes and flushes at most once per second
- Async HTTP server, bounded static buffers for JSON/bytecode APIs
- Limit WebSocket message sizes
- Keep script VM budgets (`instrPerTick`, `usPerTick`, `updateBudgetUs`) in config

## Troubleshooting

### WebSocket Won't Connect

1. Check `VITE_IP` in `.env` for dev server
2. Verify device is on network: `ping 192.168.1.100`
3. Check browser console for errors
4. Ensure device firmware is running and Wi-Fi configured

### Build Failures

```bash
rm -rf build data/www
cd vue && rm -rf node_modules && npm ci
pio --version
```

### TypeScript Errors

```bash
cd vue
npm run typecheck
```

Check `vue/tsconfig.app.json` (`strict`, `strictTemplates`).

## Resources

- [Vue 3 Documentation](https://vuejs.org/)
- [PlatformIO Docs](https://docs.platformio.org/)
- [ESPAsyncWebServer](https://github.com/ESP32Async/ESPAsyncWebServer)
- [Arduino ESP32](https://docs.espressif.com/projects/arduino-esp32/en/latest/)
- [Vite Documentation](https://vitejs.dev/)
