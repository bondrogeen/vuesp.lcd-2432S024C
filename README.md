# vuesp.lcd-2432S024C

Sunton/DIYmalls **ESP32-2432S024C**: ESP32, 2.4" 240×320 TFT, capacitive touch, microSD and a local Vuesp web interface.

Прошивка **6.10.0**, web UI **6.10.0** на Vue 3 + TypeScript + Tailwind CSS 4. Общие компоненты подключаются из npm-пакета `vuesp-components@6.6.0`.

## Что умеет

- локальный экран диагностики: Wi-Fi/IP/RSSI, uptime, heap, touch, драйвер, размер, SD;
- несколько экранов со свайпом: диагностика, картинка и живые данные;
- загрузка картинок через браузер с предпросмотром, масштабом, поворотом и перетаскиванием (WYSIWYG 320×240), хранение в LittleFS или на SD;
- карточка экрана на главной (превью 320×240, загрузка картинки, счётчик и переход к настройкам);
- автосохранение экранов, добавление Status/Data/Image с немедленной активацией, сброс к стандартному экрану;
- текстовые метки на экране с подстановками переменных и портов ScriptRunner;
- ёмкостный тач **CST820** (I2C);
- microSD через штатный модуль `storage`: единый файловый менеджер `/device/storage/` для LittleFS и SD (просмотр, папки, загрузка, скачивание, переименование, удаление, копирование между хранилищами);
- подсветка: яркость 0–255, включение/выключение;
- ориентация: альбомная / альбомная перевёрнутая;
- RGB-светодиод (active-low), динамик, LDR, вход батареи, кнопка BOOT;
- страница **`/device/display/`**: конструктор экранов устройства;
- плитки dashboard: яркость, подсветка, ориентация, тач, SD, LDR, батарея, BOOT и beep, палитра RGB;
- OTA по Wi-Fi (`/api/update`), ScriptRunner на bytecode VM (`/api/vm/*`), discovery, GPIO, dashboard, LittleFS.

## Плата

| Параметр | Значение |
| --- | --- |
| MCU | ESP32, 4 МБ flash, 520 КБ SRAM |
| Экран | 2.4", 240×320, **ILI9341** (есть сборка под **ST7789**) |
| Тач | **CST820** (I2C) |
| SD | microSD, SPI (VSPI) |
| USB | USB-C, CH340 |
| RGB | R/G/B = GPIO4 / 16 / 17, active-low |
| Звук | DAC GPIO26, FM8002A |
| LDR / батарея | GPIO34 / GPIO35 |
| Кнопки | BOOT GPIO0, RESET |

Распиновка:

| Группа | Сигнал | GPIO |
| --- | --- | --- |
| Дисплей | MOSI / MISO / SCLK / CS / DC / BL | 13 / 12 / 14 / 15 / 2 / 27 |
| Тач | SDA / SCL / RST / INT | 33 / 32 / 25 / 21 |
| SD | CS / MOSI / MISO / SCK | 5 / 23 / 19 / 18 |
| RGB | R / G / B | 4 / 16 / 17 |
| LDR / батарея | ADC | 34 / 35 |
| Динамик | DAC | 26 |

Внешние разъёмы:

| Разъём | Контакты |
| --- | --- |
| P1 | `VIN`, `IO1/TX`, `IO3/RX`, `GND` |
| P3 | `GND`, `IO35`, `IO22`, `IO21` |
| CN1 | `GND`, `3V3`, `IO22`, `IO21` |
| P4 | динамик (выход FM8002A) |

Полная карта GPIO и список выводов в GPIO-интерфейсе — в [DOCS.md](DOCS.md#распиновка).

## Сборка

Конфигурация проекта — `vuesp.config.yaml` (`firmwareVersion: 6.10.0`, `storage.sd.enabled: true`, `cs: 5`). Из неё генерируются `src/generated/*`, `vue/src/generated/*`, `platformio.generated.ini` и `vuesp.config.schema.json`.

Веб-интерфейс и проверки:

```bash
cd vue
npm ci
npm run check
npm run bytecode:check
npm run test:script
npm run tests
npm run build-web
```

Прошивка и файловая система (окружения `esp32` — ILI9341 и `esp32-st7789` — ST7789):

```bash
cd ..
~/.platformio/penv/bin/pio run -e esp32
~/.platformio/penv/bin/pio run -e esp32-st7789
~/.platformio/penv/bin/pio run -e esp32 -t buildfs
~/.platformio/penv/bin/pio run -e esp32-st7789 -t buildfs
```

Заливка:

```bash
~/.platformio/penv/bin/pio run -e esp32 -t upload
~/.platformio/penv/bin/pio run -e esp32 -t uploadfs
```

Если экран пустой/белый или картинка «мусорная» — у платы может стоять **ST7789**:

```bash
~/.platformio/penv/bin/pio run -e esp32-st7789 -t upload
~/.platformio/penv/bin/pio run -e esp32-st7789 -t uploadfs
```

## Ограничения

- 4 МБ flash и нет PSRAM; локальный UI сделан на TFT_eSPI без LVGL. Полный кадр в RAM не помещается, JPEG декодируется блоками.
- SD-карта работает через штатный модуль `storage` (`storage.sd.enabled: true`, SPI CS5, частота 4000 кГц). Форматирование SD на ESP32 в штатном storage недоступно: `sdFormatSupported()` возвращает `false`, `/api/sd/format` отвечает `state: false`, действие скрыто в UI.
- Ориентация локального экрана — только альбомная (обычная/перевёрнутая).
- RGB-светодиод активен низким уровнем; по умолчанию все каналы выключены.
- LDR и вход батареи отдаются как ADC-порты без калибровки.
- На экране до 8 экранов и до 8 меток на экран; шрифт TFT_eSPI — только ASCII, кириллица заменяется на `?`.
- Картинки хранятся как JPEG 320×240 (готовятся в браузере), лимит 300 КБ, примерно 20–40 КБ на кадр.
- `uploadfs` пересоздаёт LittleFS и стирает `/tmp/config.bin`, `/screens.cfg` и загруженные картинки. Для обновления только веб-интерфейса заливайте файлы через `POST /api/fs`.

## Репозиторий

<https://github.com/bondrogeen/vuesp.lcd-2432S024C>
