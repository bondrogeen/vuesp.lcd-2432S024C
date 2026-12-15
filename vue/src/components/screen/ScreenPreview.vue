<script setup lang="ts">
import { computed } from 'vue';

import type { IScreenLabelConfig } from '@/types';
import type { IScreenPreviewProps } from './types';

import { useLocale } from '@/composables/useLocale';

const { $t } = useLocale();
const { screen = null, width = 320, height = 240 } = defineProps<IScreenPreviewProps>();

const imageUrl = computed(() => {
  if (screen?.type !== 'image' || !screen.file) return '';
  const location = screen.location || 'lfs';
  return `/api/screens/image?location=${location}&file=${encodeURIComponent(screen.file)}`;
});

const containerStyle = computed(() => ({
  aspectRatio: `${width} / ${height}`,
  maxWidth: `${width}px`,
  backgroundColor: screen?.bg || '#000000',
}));

const pxX = (value: number) => `${(value / width) * 100}%`;
const pxY = (value: number) => `${(value / height) * 100}%`;
const pxFont = (value: number) => `${(value / width) * 100}cqw`;

const statusLeft = [
  { label: 'Wi-Fi:', value: 'vuesp', color: '#4ade80' },
  { label: 'IP:', value: '192.168.1.50', color: '#f3f4f6' },
  { label: 'RSSI:', value: '-61 dBm', color: '#f3f4f6' },
  { label: 'Uptime:', value: '0:12:40', color: '#f3f4f6' },
  { label: 'Heap:', value: '180 KB', color: '#f3f4f6' },
  { label: 'Min heap:', value: '120 KB', color: '#f3f4f6' },
];

const statusRight = [
  { label: 'Touch:', value: 'idle', color: '#d1d5db' },
  { label: 'Raw:', value: '120,340', color: '#f3f4f6' },
  { label: 'Count:', value: '12', color: '#f3f4f6' },
  { label: 'Driver:', value: 'ILI9341', color: '#f3f4f6' },
  { label: 'Size:', value: '320x240', color: '#f3f4f6' },
  { label: 'SD:', value: '12/1024 MB', color: '#f3f4f6' },
];

const statusFooter = [
  'Board: ESP32-2432S024C',
  'Swipe to change screens',
  'SD card is optional; status updates every 5 s',
];

const statusTextStyle = (x: number, y: number, color: string, size = 8) => ({
  left: pxX(x),
  top: pxY(y),
  fontSize: pxFont(size),
  lineHeight: 1,
  color,
});

const labelStyle = (label: IScreenLabelConfig) => {
  // TFT_eSPI built-in font 1 is 8 px high; textsize multiplies it.
  const fontSize = label.size * 8;

  return {
    left: pxX(label.x),
    top: pxY(label.y),
    width: pxX(label.w),
    height: pxY(label.h),
    color: label.color,
    backgroundColor: screen?.bg || '#000000',
    fontSize: pxFont(fontSize),
    lineHeight: 1,
    textAlign: label.align,
  };
};
</script>

<template>
  <div
    class="@container relative w-full overflow-hidden rounded-lg bg-black ring-1 ring-inset ring-gray-light-10 dark:ring-gray-dark-30"
    :style="containerStyle"
  >
    <img v-if="screen?.type === 'image' && imageUrl" :src="imageUrl" alt="" class="absolute inset-0 size-full object-cover" />

    <div v-else-if="screen?.type === 'status'" class="absolute inset-0" :style="{ backgroundColor: screen?.bg || '#000000' }">
      <div
        class="absolute inset-x-0 top-0 flex items-center justify-between bg-[#000080] text-white"
        :style="{ height: pxY(34), paddingInline: pxX(8) }"
      >
        <span class="font-semibold" :style="{ fontSize: pxFont(16), lineHeight: 1 }">VUESP LCD</span>
        <span :style="{ fontSize: pxFont(8), lineHeight: 1 }">6.10.0</span>
      </div>

      <template v-for="(row, index) of statusLeft" :key="`left-${index}`">
        <span class="absolute whitespace-nowrap" :style="statusTextStyle(8, 44 + index * 16, '#9ca3af')">{{ row.label }}</span>
        <span class="absolute whitespace-nowrap" :style="statusTextStyle(72, 44 + index * 16, row.color)">{{ row.value }}</span>
      </template>

      <template v-for="(row, index) of statusRight" :key="`right-${index}`">
        <span class="absolute whitespace-nowrap" :style="statusTextStyle(168, 44 + index * 16, '#9ca3af')">{{ row.label }}</span>
        <span class="absolute whitespace-nowrap" :style="statusTextStyle(232, 44 + index * 16, row.color)">{{ row.value }}</span>
      </template>

      <div class="absolute inset-x-0" :style="{ top: pxY(150), height: '1px', backgroundColor: '#4b5563' }"></div>

      <span
        v-for="(line, index) of statusFooter"
        :key="`footer-${index}`"
        class="absolute whitespace-nowrap"
        :style="statusTextStyle(8, 160 + index * 16, '#9ca3af')"
      >
        {{ line }}
      </span>
    </div>

    <div v-else class="absolute inset-0" :style="{ backgroundColor: screen?.bg || '#000000' }"></div>

    <div
      v-for="(label, index) in screen?.labels || []"
      :key="index"
      class="absolute overflow-hidden whitespace-nowrap font-mono"
      :style="labelStyle(label)"
    >
      {{ label.value || label.text }}
    </div>

    <div
      v-if="screen?.type === 'image' && !imageUrl"
      class="absolute inset-0 flex items-center justify-center text-xs text-white/70"
    >
      {{ $t('screens.emptyImage') }}
    </div>
  </div>
</template>
