// AUTO-GENERATED from vuesp.config.yaml — do not edit by hand.
// Run: node scripts/generators/config.mjs

export const VUESP_CONFIG = {
  "version": 1,
  "project": {
    "name": "vuesp.lcd-2432S024C",
    "board": "esp32",
    "buildProfile": "standard",
    "firmwareVersion": "6.10.0",
    "deviceName": "vuesp.lcd-2432"
  },
  "features": {
    "dashboard": true,
    "discovery": true,
    "ethernet": false,
    "modbus": false,
    "script": true,
    "serial": false,
    "storage": true
  },
  "network": {
    "wifi": {
      "dhcp": true,
      "ip": [
        192,
        168,
        1,
        12
      ],
      "subnet": [
        255,
        255,
        255,
        0
      ],
      "gateway": [
        192,
        168,
        1,
        1
      ],
      "dns": [
        8,
        8,
        8,
        8
      ],
      "ssid": "",
      "password": ""
    },
    "ethernet": {
      "enabled": false,
      "dhcp": true,
      "ip": [
        192,
        168,
        1,
        13
      ],
      "subnet": [
        255,
        255,
        255,
        0
      ],
      "gateway": [
        192,
        168,
        1,
        1
      ],
      "dns": [
        8,
        8,
        8,
        8
      ]
    },
    "auth": {
      "enabled": true,
      "login": "admin",
      "password": "admin"
    },
    "discovery": {
      "enabled": true,
      "interval": 5,
      "port": 12345
    }
  },
  "logging": {
    "level": 3
  },
  "storage": {
    "fs": true,
    "sd": {
      "enabled": true,
      "bus": "spi",
      "cs": 5,
      "clk": 0,
      "cmd": 0,
      "d0": 0,
      "frequency": 4000
    }
  },
  "script": {
    "maxCodeBytes": 512,
    "cacheSlots": 6,
    "maxSavedScripts": 15,
    "maxScripts": 15,
    "maxContexts": 15,
    "stackSize": 64,
    "scratchBytes": 256,
    "maxCallDepth": 4,
    "vars": {
      "u": 10,
      "i": 10,
      "f": 5,
      "s": 2,
      "a": 5,
      "p": 40,
      "e": 4,
      "c": 4
    },
    "maxStringLen": 32,
    "maxArrayLen": 64,
    "maxPwmValue": 255,
    "maxExternalFunctions": 16,
    "maxFunctionParams": 5,
    "maxCallParams": 4,
    "maxEventParams": 4,
    "varPoolBytes": 3072,
    "instrPerTick": 32,
    "usPerTick": 300,
    "updateBudgetUs": 3000,
    "events": [
      {
        "id": 1,
        "name": "btn",
        "args": [
          "gpio",
          "value"
        ],
        "params": 2,
        "description": "button edge",
        "requires": null
      },
      {
        "id": 2,
        "name": "btn_c",
        "args": [
          "gpio",
          "value",
          "count"
        ],
        "params": 3,
        "description": "button click",
        "requires": null
      },
      {
        "id": 3,
        "name": "btn_l",
        "args": [
          "gpio",
          "value"
        ],
        "params": 2,
        "description": "button long press",
        "requires": null
      },
      {
        "id": 4,
        "name": "btn_r",
        "args": [
          "gpio",
          "value"
        ],
        "params": 2,
        "description": "button hold repeat",
        "requires": null
      },
      {
        "id": 5,
        "name": "screen",
        "args": [
          "index"
        ],
        "params": 1,
        "description": "active screen changed",
        "requires": null
      },
      {
        "id": 6,
        "name": "time",
        "args": [
          "hours",
          "minutes"
        ],
        "params": 2,
        "description": "uptime clock",
        "requires": null
      },
      {
        "id": 7,
        "name": "swipe",
        "args": [
          "direction",
          "index"
        ],
        "params": 2,
        "description": "horizontal swipe on the display",
        "requires": null
      },
      {
        "id": 8,
        "name": "touch",
        "args": [
          "x",
          "y",
          "index"
        ],
        "params": 3,
        "description": "short tap on the display",
        "requires": null
      },
      {
        "id": 10,
        "name": "udp",
        "args": [
          "peer",
          "type",
          "size"
        ],
        "params": 3,
        "description": "UDP packet",
        "requires": null
      }
    ],
    "functions": [
      {
        "id": 1,
        "name": "fade",
        "minArgs": 3,
        "maxArgs": 3,
        "ret": "int",
        "description": "PWM fade",
        "requires": null
      },
      {
        "id": 2,
        "name": "udp",
        "minArgs": 2,
        "maxArgs": 2,
        "ret": "int",
        "description": "send UDP data",
        "requires": null
      },
      {
        "id": 3,
        "name": "snext",
        "minArgs": 0,
        "maxArgs": 0,
        "ret": "int",
        "description": "next screen",
        "requires": null
      },
      {
        "id": 4,
        "name": "sprev",
        "minArgs": 0,
        "maxArgs": 0,
        "ret": "int",
        "description": "previous screen",
        "requires": null
      },
      {
        "id": 5,
        "name": "sshow",
        "minArgs": 1,
        "maxArgs": 1,
        "ret": "int",
        "description": "show screen by index",
        "requires": null
      },
      {
        "id": 6,
        "name": "sindex",
        "minArgs": 0,
        "maxArgs": 0,
        "ret": "int",
        "description": "active screen index",
        "requires": null
      },
      {
        "id": 7,
        "name": "sval",
        "minArgs": 2,
        "maxArgs": 2,
        "ret": "int",
        "description": "set data screen label",
        "requires": null
      },
      {
        "id": 8,
        "name": "udpData",
        "minArgs": 1,
        "maxArgs": 1,
        "ret": "any",
        "description": "read UDP payload",
        "requires": null
      },
      {
        "id": 13,
        "name": "sreset",
        "minArgs": 1,
        "maxArgs": 1,
        "ret": "int",
        "description": "restore data screen label",
        "requires": null
      },
      {
        "id": 14,
        "name": "ds",
        "minArgs": 1,
        "maxArgs": 1,
        "ret": "float",
        "description": "Dallas temperature",
        "requires": null
      },
      {
        "id": 15,
        "name": "dsCount",
        "minArgs": 0,
        "maxArgs": 0,
        "ret": "uint",
        "description": "Dallas sensor count",
        "requires": null
      },
      {
        "id": 16,
        "name": "srefresh",
        "minArgs": 0,
        "maxArgs": 0,
        "ret": "int",
        "description": "redraw active screen",
        "requires": null
      }
    ]
  },
  "web": {
    "pages": {
      "gpio": true,
      "settings": true,
      "storage": true
    },
    "dashboard": {
      "cards": [
        "button",
        "date",
        "dimmer",
        "info",
        "input",
        "list",
        "chart",
        "palette"
      ]
    },
    "locales": [
      "ru",
      "en"
    ],
    "menu": [
      {
        "name": "menu.home",
        "icon": "home",
        "path": "/"
      },
      {
        "name": "menu.dashboard",
        "icon": "dashboard",
        "path": "/dashboard/"
      },
      {
        "name": "menu.script",
        "icon": "script",
        "path": "/script/"
      },
      {
        "name": "menu.display",
        "icon": "tv",
        "path": "/device/display/"
      },
      {
        "name": "menu.settings",
        "icon": "settings",
        "path": "/device/settings/"
      },
      {
        "name": "menu.fs",
        "icon": "storage",
        "path": "/device/storage/"
      },
      {
        "name": "menu.gpio",
        "icon": "gpio",
        "path": "/device/gpio/"
      }
    ]
  }
} as const;

export const VUESP_FEATURES = VUESP_CONFIG.features;
export const VUESP_STORAGE = VUESP_CONFIG.storage;
export const VUESP_PAGES = VUESP_CONFIG.web.pages;
export const VUESP_MENU = VUESP_CONFIG.web.menu;
