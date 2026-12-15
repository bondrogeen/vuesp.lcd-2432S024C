// AUTO-GENERATED from vuesp.config.yaml — do not edit by hand.
// Run: node scripts/generators/script-manifest.mjs

export const SCRIPT_EVENTS = [
  { id: 1, name: 'btn', params: 2, args: ['gpio', 'value'], description: 'button edge' },
  { id: 2, name: 'btn_c', params: 3, args: ['gpio', 'value', 'count'], description: 'button click' },
  { id: 3, name: 'btn_l', params: 2, args: ['gpio', 'value'], description: 'button long press' },
  { id: 4, name: 'btn_r', params: 2, args: ['gpio', 'value'], description: 'button hold repeat' },
  { id: 5, name: 'screen', params: 1, args: ['index'], description: 'active screen changed' },
  { id: 6, name: 'time', params: 2, args: ['hours', 'minutes'], description: 'uptime clock' },
  { id: 7, name: 'swipe', params: 2, args: ['direction', 'index'], description: 'horizontal swipe on the display' },
  { id: 8, name: 'touch', params: 3, args: ['x', 'y', 'index'], description: 'short tap on the display' },
  { id: 10, name: 'udp', params: 3, args: ['peer', 'type', 'size'], description: 'UDP packet' },
] as const;

export const SCRIPT_EVENT_ARG_NAMES: Readonly<Record<string, readonly string[]>> = {
  btn: ['gpio', 'value'],
  btn_c: ['gpio', 'value', 'count'],
  btn_l: ['gpio', 'value'],
  btn_r: ['gpio', 'value'],
  screen: ['index'],
  time: ['hours', 'minutes'],
  swipe: ['direction', 'index'],
  touch: ['x', 'y', 'index'],
  udp: ['peer', 'type', 'size'],
};

export const SCRIPT_FUNCTIONS = [
  { id: 1, name: 'fade', min: 3, max: 3, ret: 'int', description: 'PWM fade' },
  { id: 2, name: 'udp', min: 2, max: 2, ret: 'int', description: 'send UDP data' },
  { id: 3, name: 'snext', min: 0, max: 0, ret: 'int', description: 'next screen' },
  { id: 4, name: 'sprev', min: 0, max: 0, ret: 'int', description: 'previous screen' },
  { id: 5, name: 'sshow', min: 1, max: 1, ret: 'int', description: 'show screen by index' },
  { id: 6, name: 'sindex', min: 0, max: 0, ret: 'int', description: 'active screen index' },
  { id: 7, name: 'sval', min: 2, max: 2, ret: 'int', description: 'set data screen label' },
  { id: 8, name: 'udpData', min: 1, max: 1, ret: 'any', description: 'read UDP payload' },
  { id: 13, name: 'sreset', min: 1, max: 1, ret: 'int', description: 'restore data screen label' },
  { id: 14, name: 'ds', min: 1, max: 1, ret: 'float', description: 'Dallas temperature' },
  { id: 15, name: 'dsCount', min: 0, max: 0, ret: 'uint', description: 'Dallas sensor count' },
  { id: 16, name: 'srefresh', min: 0, max: 0, ret: 'int', description: 'redraw active screen' },
] as const;

export const SCRIPT_LIMITS = {
  maxSavedScripts: 15,
  cacheSlots: 6,
  maxScripts: 15,
  maxContexts: 15,
  maxCodeBytes: 512,
  stackSize: 64,
  scratchBytes: 256,
  maxStringLen: 32,
  maxArrayLen: 64,
  maxEventParams: 4,
  instrPerTick: 32,
  usPerTick: 300,
  updateBudgetUs: 3000,
  vars: { u: 10, i: 10, f: 5, s: 2, a: 5, p: 40, e: 4, c: 4 },
} as const;
