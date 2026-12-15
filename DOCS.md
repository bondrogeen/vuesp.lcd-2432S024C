# ESP32-2432S024C — экран, тач, SD и Vuesp

**Коротко:** `vuesp.lcd-2432S024C` — прошивка Vuesp **6.10.0** для платы **Sunton/DIYmalls ESP32-2432S024C**. Это ESP32 с экраном 2.4" 240×320 (ILI9341 или ST7789), ёмкостным тачем CST820, microSD, RGB-светодиодом, динамиком, LDR и входом батареи. Web UI — **6.10.0** на `vuesp-components@6.6.0`.

## Что это за устройство

Плата собрана вокруг ESP32:

- 2.4" TFT 240×320, драйвер **ILI9341** (по умолчанию) или **ST7789** (отдельное окружение);
- ёмкостный тач **CST820** по I2C;
- microSD на VSPI, подключена через штатный модуль `storage`;
- RGB-светодиод (общий анод, active-low);
- динамик через DAC GPIO26 и усилитель FM8002A;
- LDR на GPIO34 и вход батареи на GPIO35;
- USB-C с CH340, кнопки BOOT/RESET.

Локальный экран показывает статусы и диагностику, а веб-интерфейс даёт страницы управления экраном/тачем/хранилищем и конструктор дополнительных экранов с картинками и живыми данными. OTA, discovery, GPIO, dashboard и ScriptRunner на bytecode VM входят в штатный набор Vuesp 6.10.

## Архитектура 6.10

- `vuesp.config.yaml` — единый файл настроек проекта: версия прошивки, `deviceName`, борд `esp32`, фичи (`script`, `dashboard`, `discovery`, `storage`), `storage.sd` (`enabled: true`, `bus: spi`, `cs: 5`, `frequency: 4000`), сеть, лимиты VM, события/функции ScriptRunner, меню и карточки dashboard.
- `config/modules/*.yaml` — описания модулей (firmware-файлы, web-страницы, локали, протокол, события/функции).
- `src/generated/*` — сгенерированные `vuespConfig.h`, `scriptManifest.h`, `defaultScripts.h`, `gpioConfig.h`, `protocol.modules.h`; `vue/src/generated/*` — конфиг и манифест для UI.
- `platformio.generated.ini` — генерируемые `firmware_version`, `device_name`, `default_envs` и `build_src_filter`.
- `src/config/ConfigStore` + `src/config/ConfigFormat` — бинарное хранилище настроек `/tmp/config.bin` в LittleFS: заголовок/записи с CRC-32, ключи `device`, `ports`, `display`, `speaker`, `screen`, `settings` и др.; отложенная запись и запись не чаще 1 раза в секунду.
- `src/runner/bytecode` — bytecode VM (`VBC1`), верификатор, упаковка скриптов `/www/scripts.bc`, HTTP API `/api/vm/*` и WebSocket-команды ScriptRunner.
- `src/storage/sd_manager` + `src/files/storage` — штатный модуль SD и общие файловые операции; `src/screen`, `src/display`, `src/touch`, `src/speaker` — платовые модули.
- `src/webserver` — ESPAsyncWebServer: HTTP API под `/api`, WebSocket `/esp`, Basic Auth при `settings.authMode`, SPA-фолбэк на LittleFS.

## Характеристики

| Параметр | Значение |
| --- | --- |
| MCU | ESP32, 240 МГц |
| Flash / SRAM | 4 МБ / 520 КБ, PSRAM нет |
| Экран | 2.4", 240×320, ILI9341 / ST7789 |
| Тач | CST820, I2C 0x15 |
| SD | microSD по SPI (VSPI, CS5) |
| Разделы | `default.csv` (OTA, 2×1.25 МБ app) |
| Среда | PlatformIO + Arduino, `espressif32@7.0.1` |
| Версии | firmware 6.10.0, web 6.10.0, `vuesp-components@6.6.0` |

## Распиновка

Плата — **ESP32-2432S024C** (C-версия, ёмкостный CST820). Таблицы для 2.8″ `ESP32-2432S028R` с XPT2046 сюда не подходят: там другой тач и подсветка на GPIO21.

### Разъёмы на плате

На шелкографии подписаны `P1`, `P3`, `CN1` и `P4`. Порядок контактов на JST зависит от ориентации разъёма — проверяйте по шелкографии и мультиметром.

| Разъём | Состав | Назначение |
| --- | --- | --- |
| **P1** (4-pin) | `VIN` (5V), `IO1/TX`, `IO3/RX`, `GND` | UART0 через CH340 и питание |
| **P3** (4-pin) | `GND`, `IO35`, `IO22`, `IO21` | внешние GPIO, датчики |
| **CN1** (4-pin) | `GND`, `3V3`, `IO22`, `IO21` | внешние GPIO / I2C |
| **P4** (2-pin) | динамик | выход FM8002A, не GPIO |

`IO21` и `IO22` — общие цепи: один и тот же вывод выведен и на P3, и на CN1.

### Внутренние цепи

| Сигнал | GPIO | Примечание |
| --- | --- | --- |
| TFT MOSI / MISO / SCLK / CS | 13 / 12 / 14 / 15 | HSPI, заняты дисплеем |
| TFT DC / BL | 2 / 27 | подсветка через AO3402 |
| Touch SDA / SCL / RST / INT | 33 / 32 / 25 / 21 | CST820, адрес `0x15` |
| SD CS / MOSI / MISO / SCK | 5 / 23 / 19 / 18 | VSPI |
| RGB R / G / B | 4 / 16 / 17 | active-low, 255 = off |
| Speaker | 26 | DAC, только через усилитель |
| LDR | 34 | ADC, input-only |
| Battery | 35 | ADC, input-only, выведен на P3 |
| BOOT | 0 | strapping, кнопка BOOT |

Дисплей и SD разнесены по разным SPI: TFT_eSPI использует HSPI (`USE_HSPI_PORT=1`), SD — VSPI через `SD.begin(5, SPI, 4000000)`.

### Полная карта GPIO

| GPIO | Где / назначение | В GPIO-интерфейсе |
| ---: | --- | --- |
| 0 | кнопка BOOT, strapping | да |
| 1 | P1 `TX`, UART0 / CH340 | нет |
| 2 | TFT `DC`, strapping | нет |
| 3 | P1 `RX`, UART0 / CH340 | нет |
| 4 | RGB `R` | да |
| 5 | SD `CS`, strapping | нет |
| 6–11 | SPI flash модуля | не использовать |
| 12 | TFT `MISO`, strapping | нет |
| 13 | TFT `MOSI`, strapping | нет |
| 14 | TFT `SCLK`, strapping | нет |
| 15 | TFT `CS`, strapping | нет |
| 16 | RGB `G` | да |
| 17 | RGB `B` | да |
| 18 | SD `SCK` | нет |
| 19 | SD `MISO` | нет |
| 20 | не выведен | — |
| 21 | P3/CN1, INT CST820 | нет |
| 22 | P3/CN1, свободный GPIO / I2C | да |
| 23 | SD `MOSI` | нет |
| 24 | не выведен | — |
| 25 | тач `RST` | нет |
| 26 | динамик, DAC / FM8002A | нет, отдельный `KEY_SPEAKER` |
| 27 | подсветка TFT, AO3402 | нет, отдельный `KEY_DISPLAY` |
| 28–31 | не выведены | — |
| 32 | тач `SCL` | нет |
| 33 | тач `SDA` | нет |
| 34 | LDR, ADC | да |
| 35 | P3, батарея, ADC, input-only | да |
| 36 | на C-версии не подключён | — |
| 37–38 | нет на ESP32-WROOM-32 | — |
| 39 | на C-версии не подключён | — |

### GPIO-интерфейс

Страница **`/device/gpio/`** показывает не все выводы ESP32, а список из `ports[]` в `src/gpio/gpio.cpp`. Автоматического перебора пинов нет.

Сейчас в интерфейсе **7 карточек**: `0`, `4`, `16`, `17`, `22`, `34`, `35`.

| Внешний GPIO | Где доступен | В интерфейсе |
| ---: | --- | --- |
| 0 | кнопка BOOT | да |
| 1 | P1 `TX` / UART0 | нет — занят CH340 |
| 3 | P1 `RX` / UART0 | нет — занят CH340 |
| 21 | P3 и CN1, INT тача | нет — занят CST820 |
| 22 | P3 и CN1 | да |
| 35 | P3, input-only / батарея | да |

Итого из внешних выводов на странице есть **0, 22, 35**. `1` и `3` не показываются, чтобы не сломать USB-serial; `21` не показывается, потому что используется как INT тача.

Пины `4`, `16`, `17`, `34` тоже есть в интерфейсе, хотя это внутренние цепи RGB и LDR. `26` и `27` управляются отдельными протоколами (`KEY_SPEAKER`, `KEY_DISPLAY`), а не как сырые GPIO.

### Варианты платы

- **C** (эта плата): CST820, SDA33/SCL32/RST25/INT21, подсветка GPIO27.
- **R**: XPT2046, другие пины тача (25/32/33/36/39) и подсветка GPIO21; прошивка и таблицы этой платы для R-версии не подходят.

## Локальный экран

Диагностический экран обновляется раз в секунду и показывает:

- Wi-Fi: SSID, IP, RSSI;
- uptime, свободный и минимальный heap;
- тач: состояние, последние координаты, raw-координаты, число нажатий;
- драйвер (`ILI9341`/`ST7789`), разрешение;
- SD: объём и занятое место.

Подсветка управляется ШИМ на GPIO27. Яркость 0 выключает подсветку.

Экранов может быть несколько: свайп влево/вправо перелистывает их по кругу, внизу рисуются точки-индикаторы. Стандартный экран после сброса — диагностика Status; экраны можно добавлять, менять местами и удалять, а при удалении последнего выполняется сброс к статусу.

## Веб-страница Display и dashboard

На главной странице есть карточка **Экраны** (`ScreenHomeCard`): превью активного экрана 320×240, загрузка картинки в диалоге с выбором LittleFS/SD, счётчик экранов и ссылка на `/device/display/`.

Страница **`/device/display/`** объединяет управление экранами:

- сверху превью активного экрана 320×240, яркость, ориентация, переключатель свайпа, свободное место LittleFS/SD и сброс;
- список до 8 карточек экранов: настройка, показ, перемещение и удаление;
- добавление экранов с картинкой, данными и статусом; новый экран сразу сохраняется и активируется;
- изменения сохраняются автоматически с задержкой 400 мс, плюс есть кнопка «Сохранить»;
- раскрытие карточки активирует экран; при удалении неиспользуемая картинка удаляется из своего хранилища (LittleFS/SD), при удалении последнего экрана выполняется сброс к стандартному статусу;
- загрузка картинок, живые метки и предупреждение о кириллице.

Яркость, подсветка, ориентация, тач, SD, LDR, батарея, кнопка, beep и палитра RGB управляются плитками dashboard (`vue/json/dashboard.json`). Настройки хранятся в `ConfigStore` (`/tmp/config.bin`). Состояние тача и SD-карты доступно через GPIO/dashboard и страницу `/device/storage/`.

Протокол: `KEY_DISPLAY` (22), структура `Display` (44 байта). Команды: `CMD_GET`, `CMD_SET`.

## Экраны, картинки и скрипты

Раздел **Screens** на странице `/device/display/` позволяет собрать до 8 экранов:

- **Status** — встроенная диагностика;
- **Image** — JPEG 320×240, загруженный через браузер (LittleFS или SD);
- **Data** — цветной фон и до 8 текстовых меток.

Новый экран добавляется кнопкой, сразу сохраняется в `/screens.cfg` и активируется. Карточка экрана раскрывается для редактирования названия, меток и фона. Изменения сохраняются автоматически (debounce 400 мс) и вручную кнопкой «Сохранить». Пустые метки Status-экрана не редактируются: он показывает встроенную диагностику.

### Загрузка картинки

В диалоге загрузки картинка сразу показывается в кадре 320×240:

- перетаскивание мышью/пальцем, колесо или ползунок масштаба 10–400%;
- `Fit` / `Fill` / `Reset`, поворот на 90°;
- цвет фона (он же фон экрана);
- имя файла и выбор хранилища: **LittleFS** или **SD**.

В браузере картинка рендерится в canvas 320×240 и уходит на устройство уже готовым JPEG (quality 0.85), поэтому превью совпадает с экраном. На устройстве кадр декодируется `TJpg_Decoder` блоками и выводится через `pushImage`; при rotation 3 TFT_eSPI сам разворачивает вывод. Если карта SD вынута, экран с SD-картинкой показывает `SD missing`.

### Метки и переменные

Текст метки может содержать подстановки:

- `{u0}` — `$u0` (uint);
- `{i0}` — `$i0` (int);
- `{f0}` / `{f0:1}` — float с 2 или 1 знаком после запятой (0–3);
- `{s0}` — строка `$s0`;
- `{p34}` — сырое значение порта GPIO34 (ADC).

Метки перерисовываются 4 раза в секунду и только при изменении текста. Экранные шрифты TFT_eSPI — ASCII, поэтому кириллица в метке заменяется на `?`; веб-интерфейс предупреждает об этом.

Пример скрипта для экрана Data:

```text
while ($u0 < 100) {
  $u0 = $p34;
  $f0 = $p35 * 3.3 / 4095 * 2;
  sval(0, $f0);
  wait(1s);
}
```

### ScriptRunner (bytecode VM)

Скрипты компилируются в bytecode `VBC1` (пакет `/www/scripts.bc`, лимит 512 байт на скрипт, 6 слотов кэша, до 15 сохранённых скриптов). Функции и события задаются в `vuesp.config.yaml`: id и арность попадают в `src/generated/scriptManifest.h` и `vue/src/generated/scriptManifest.ts`, а `/api/vm/capabilities` возвращает фактический манифест устройства.

Функции:

| ID | Функция | Назначение |
| ---: | --- | --- |
| 1 | `fade(port, value, time)` | плавное изменение PWM-порта |
| 2 | `udp(peer, value)` | отправка UDP-пакета |
| 3 | `snext()` | следующий экран |
| 4 | `sprev()` | предыдущий экран |
| 5 | `sshow(n)` | показать экран `n` (с нуля) |
| 6 | `sindex()` | вернуть индекс активного экрана |
| 7 | `sval(slot, value)` | задать метке текст или число вручную |
| 8 | `udpData(type)` | прочитать полезную нагрузку последнего UDP-пакета |
| 13 | `sreset(slot)` | вернуть метке шаблон |
| 14 | `ds(id)` | температура датчика Dallas |
| 15 | `dsCount()` | число датчиков Dallas |
| 16 | `srefresh()` | перерисовать активный экран |

События:

| ID | Событие | Аргументы |
| ---: | --- | --- |
| 1 | `btn` | `gpio`, `value` |
| 2 | `btn_c` | `gpio`, `value`, `count` |
| 3 | `btn_l` | `gpio`, `value` |
| 4 | `btn_r` | `gpio`, `value` |
| 5 | `screen` | `index` |
| 6 | `time` | `hours`, `minutes` |
| 7 | `swipe` | `direction`, `index` |
| 8 | `touch` | `x`, `y`, `index` |
| 10 | `udp` | `peer`, `type`, `size` |

События `screen`, `swipe`, `touch` эмитятся экраном устройства, `btn*` — GPIO-кнопками, `time` — раз в секунду, `udp` — модулем discovery. Пример:

```text
on('btn_c', (gpio, value, count) => {
  snext();
  log('screen', sindex());
});
```

```text
on('touch', (x, y, index) => {
  log('touch', x, y, index);
});
```

### Примеры скриптов

Стартовый набор лежит в `scripts/defaults/*.js`, компилируется в `src/generated/defaultScripts.h` и на устройстве доступен как `/www/scripts.bc`:

| Имя | Что делает |
| --- | --- |
| `boot` | пишет приветствие в лог, экраны не меняет |
| `data_counter` | пишет числа 0–99 в метку 0 через `sval()` |
| `gpio_demo` | мигает GPIO22 три раза |
| `gpio_events` | примеры обработчиков `btn_c`, `btn_l`, `btn_r` |
| `screen_log` | логирует `screen` при смене экрана |
| `screen_next` | показывает экран 1 и логирует индекс |
| `screen_tour` | по очереди показывает экраны 0–2 по 2 секунды |
| `swipe_log` | логирует `swipe`: направление и индекс |
| `touch_log` | логирует `touch`: x, y и индекс экрана |

`data_counter` рассчитан на экран типа **Data** с меткой `slot=0`. События `touch`, `swipe` и `screen` регистрируются только после ручного запуска соответствующего скрипта.

Подсказки для редактора: `vue/json/suggestions.json` содержит только платовые функции `sshow`, `snext`, `sprev`, `sindex`, `sval`, `sreset`, `srefresh` и события `screen`, `swipe`, `touch` — без дублей глобальных функций/событий. Глобальные `fade()`, `udp()`, `udpData()`, `ds()`, `dsCount()` и события `btn*`, `time`, `udp` приходят из манифеста, собранного из `vuesp.config.yaml`.

### Конфиг и API

Раскладка хранится в **`/screens.cfg`** (текст, до 6 КБ), активный экран и режим свайпа — в `ConfigStore` (`/tmp/config.bin`). Картинки лежат в `/images/` на LittleFS или SD. Формат строк:

```text
V1
screen=0|Status|status
screen=1|Photo|image|lfs|/images/photo.jpg|#000000
screen=2|Data|data|#000000
label=2|0|8|16|304|32|4|#00FF88|left|Temp: {f0} C
```

HTTP API (все пути под `/api`):

| Метод | URI | Назначение |
| --- | --- | --- |
| GET | `/api/screens` | JSON: `active`, `count`, `width`, `height`, `brightness`, `rotation`, `swipe`, `fsFree`, `sdFree`, `screens` |
| POST | `/api/screens` | multipart `config` с текстом `screens.cfg` |
| GET | `/api/screens/image?location=lfs&file=/images/x.jpg` | отдать JPEG |
| POST | `/api/screens/image?name=x&location=lfs` | multipart `file`, лимит 300 КБ |
| DELETE | `/api/screens/image?location=lfs&file=/images/x.jpg` | удалить файл |
| POST | `/api/screens/activate?index=1` | показать экран |
| GET | `/api/screens/state` | JSON состояния: `state`, `active`, `count`, `width`, `height`, `brightness`, `rotation`, `swipe`, `heap`, `free`, `fsFree`, `sdFree` |
| POST | `/api/screens/state?swipe=0` | свайп (`swipe=1\|0`), яркость (`brightness=0..255`), ориентация (`rotation=1\|3`) |
| POST | `/api/screens/reset` | вернуть один статусный экран |
| GET | `/api/screens/probe?x=0&y=0&w=32&h=32` | диагностика: сколько пикселей отличается от чёрного |

Протокол: `KEY_SCREEN` (24), структура `Screen` (44 байта). Команды: `CMD_GET`, `CMD_SET` (активный экран и свайп), `CMD_CHANGE` (следующий), `CMD_RESTORE`. На dashboard есть плитки экрана/данных.

### ScriptRunner API

| Метод | URI | Назначение |
| --- | --- | --- |
| GET | `/api/vm/capabilities` | лимиты, функции и события VM |
| GET | `/api/vm/list` | список сохранённых скриптов и их состояний |
| GET | `/api/vm/bytecode?name=...` | скачать bytecode скрипта |
| POST | `/api/vm/bytecode?name=...&run=1` | загрузить bytecode (multipart/body), опционально запустить |

WebSocket `/esp` также принимает бинарные команды ScriptRunner (`KEY_SCRIPTCMD`).

## Тач CST820

- I2C: SDA33, SCL32, 400 кГц, адрес `0x15`;
- сброс: RST25, импульс INT21;
- после сброса регистр `0xFE = 0xFF` отключает автоматический сон;
- координаты читаются из регистров `0x02`/`0x03`;
- локальный экран использует альбомную ориентацию; сырые координаты показываются рядом с преобразованными.

## SD-карта и файловый менеджер

SD подключена через штатный модуль `storage` (`storage.sd.enabled: true`, `bus: spi`, `cs: 5`, `frequency: 4000`):

- CS5, SCK18, MISO19, MOSI23 (VSPI);
- карта монтируется при старте (`setupStorage()`) и по запросу через `sdInfo()`;
- в UI и на экране показываются объём и занятое место.

На странице **`/device/storage/`** штатные `StorageCard` показывают **LittleFS** и **SD** (если `storage.sd.enabled`). Доступны:

- вход в папки и возврат по хлебным крошкам;
- просмотр файлов и их размера;
- загрузка файлов и создание папок;
- переименование/перемещение и удаление;
- скачивание файлов;
- перетаскивание файлов и папок между LittleFS и SD (копирование через `/api/copy`, папки — рекурсивно).

HTTP API:

- LittleFS: `/api/fs` — `GET ?file=/path`, `POST` (multipart `file[i]`), `DELETE ?file=/path&recursive=1`, `POST ?format=true`, `POST ?mkdir=/path`, `POST ?rename=/from&to=/to`.
- SD: `GET /api/sd/info`, `GET /api/sd/list?path=/`, `GET /api/sd?file=/path`, `POST /api/sd` (multipart `file[i]`), `DELETE /api/sd?file=/path&recursive=1`, `POST /api/sd/mkdir?path=/dir`, `POST /api/sd/rename?from=/a&to=/b`, `POST /api/sd/format?fat=16|32`.
- Копирование между хранилищами: `POST /api/copy?from=fs|sd&to=sd|fs&file=/path&dir=/dest/`.

Форматирование SD на ESP32 в штатном storage недоступно: `sdFormatSupported()` возвращает `false`, `/api/sd/format` отвечает `{"state":false}`, а UI не показывает действие форматирования. Отформатируйте карту на ПК (FAT32/FAT16).

## RGB, динамик, LDR, батарея и кнопка

- **RGB** R4/G16/B17 — три PWM-порта, active-low (255 = выключено). На dashboard есть карточка **palette** типа `palette` на базе `CardPalette` из `vuesp-components@6.6.0`. Текущий цвет хранится в `Device.rgb` как `#RRGGBB` или пустая строка; карточка отправляет один `KEY_DEVICE` с `CMD_SET`, прошивка атомарно обновляет все три канала.
- **Динамик** GPIO26 — отдельный протокол `KEY_SPEAKER` (23), короткий beep через `tone()`. На dashboard есть плитка **beep**; частота/длительность по умолчанию 1000 Гц / 150 мс. Усилитель FM8002A имеет фиксированный коэффициент, поэтому `volume` сохраняется, но не меняет громкость.
- **LDR** GPIO34 — ADC-порт; на dashboard плитка `light` показывает процент.
- **Батарея** GPIO35 — ADC-порт; плитка `battery` показывает напряжение из расчёта делителя 1:2 (при другой схеме нужно калибровать).
- **Кнопка BOOT** GPIO0 — вход с прерыванием; плитка `button` показывает `PRESSED`/`RELEASED`, события `btn_c`/`btn_l` доступны ScriptRunner. Не удерживайте кнопку при включении — это strapping-пин.
- Все они доступны на странице GPIO и через ScriptRunner/порты Vuesp. Свободный GPIO22 выведен на P3; внешние I2C/OneWire-датчики штатно не заведены.

## Плитки dashboard

- **brightness / backlight / orientation / touch / SD** — экран;
- **light / battery / button** — LDR, батарея, BOOT;
- **beep** — короткий звук динамика;
- **palette** — выбор цвета RGB-светодиода: палитра, свой цвет, выключение.

## Сборка и прошивка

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
~/.platformio/penv/bin/pio run -e esp32 -t buildfs
```

Окружения PlatformIO:

| Env | Драйвер | Флаги |
| --- | --- | --- |
| `esp32` | ILI9341 | `-D ILI9341_DRIVER=1` + общие TFT-флаги |
| `esp32-st7789` | ST7789 | `-D ST7789_DRIVER=1` + общие TFT-флаги |

Общие TFT-флаги: `TFT_WIDTH=240`, `TFT_HEIGHT=320`, `TFT_MISO=12`, `TFT_MOSI=13`, `TFT_SCLK=14`, `TFT_CS=15`, `TFT_DC=2`, `TFT_RST=-1`, `TFT_BL=27`, `USE_HSPI_PORT=1`, `LOAD_GLCD/FONT2/FONT4`, `SPI_FREQUENCY=40000000`. `default_envs = esp32` в `platformio.generated.ini`; второй env собирается явно через `-e esp32-st7789`.

Заливка:

```bash
~/.platformio/penv/bin/pio run -e esp32 -t upload
~/.platformio/penv/bin/pio run -e esp32 -t uploadfs
```

Для ST7789:

```bash
~/.platformio/penv/bin/pio run -e esp32-st7789 -t upload
~/.platformio/penv/bin/pio run -e esp32-st7789 -t uploadfs
```

OTA и файлы:

- прошивка и `littlefs.bin` — через `POST /api/update`;
- отдельные файлы LittleFS — через `POST /api/fs` (`/api/update` с `littlefs.bin` перезаписывает FS целиком);
- SD — через `/api/sd` и `/api/copy`;
- API ScriptRunner — `/api/vm/*`;
- экраны — `/api/screens*`;
- recovery — `/recovery`.

Раздел `default.csv` оставляет два OTA-слота по 1.25 МБ.

> `pio run -t uploadfs` пересоздаёт LittleFS целиком: пропадут `/tmp/config.bin` (Wi-Fi, яркость, порты, состояние экранов), `/screens.cfg` и загруженные картинки. Для обновления только веб-интерфейса загружайте файлы через `POST /api/fs`.

## Ограничения

- Нет PSRAM; локальный UI без LVGL, только TFT_eSPI.
- Ориентация локального экрана — альбомная (1/3).
- SD — штатный модуль storage; форматирование SD на ESP32 недоступно.
- LDR/батарея без калибровки.
- RGB active-low; не путать 0 и 255.
- Драйвер экрана определяется при сборке; ILI9341 и ST7789 — разные окружения.
- Шрифт TFT_eSPI только ASCII; кириллица в метках заменяется на `?`.

## Источники

- [ESPboards CYD ESP32-2432S024](https://espboards.dev/esp32/cyd-esp32-2432s024)
- [CYDc pin reference для ESP32-2432S024C](https://github.com/jtobinart/Micropython_CYDc_ESP32-2432S024C)
- [CYD PINS.md — разъёмы P1/P3/CN1/P4](https://github.com/witnessmenow/ESP32-Cheap-Yellow-Display/blob/main/PINS.md)
- [Sunton factory docs](https://github.com/jpduhen/CYD_2.4inch_ESP32-2432S024)
- [elik745i/ESP32-2432S024C-Remote](https://github.com/elik745i/ESP32-2432S024C-Remote)
- [CST820 driver reference](https://github.com/F1ATB/ESP32-2432S028-2432S024-2432S032-JC2432W328)
