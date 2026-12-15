<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue';
import { useDebounceFn, watchDebounced } from '@vueuse/core';

import {
  VAlert,
  VBadge,
  VButton,
  VCard,
  VColorInput,
  VEmptyState,
  VLoader,
  VNumberStepper,
  VSegmentedControl,
  VSlider,
  VTextField,
  VIcon,
} from 'vuesp-components/components';

import ScreenPreview from '@/components/screen/ScreenPreview.vue';
import ScreenUploadDialog from '@/components/screen/ScreenUploadDialog.vue';
import { useScreens } from '@/composables/useScreens';
import { useLocale } from '@/composables/useLocale';

import type { IScreenConfig, IScreenLabelConfig, IScreenUploadResult, TScreenAlign } from '@/types';

const { $t } = useLocale();
const {
  screens,
  active,
  swipe,
  width,
  height,
  brightness,
  rotation,
  fsFree,
  sdFree,
  loading,
  error,
  load,
  save,
  toConfig,
  activate,
  setSwipe,
  setBrightness,
  setRotation,
  removeImage,
  reset,
} = useScreens();

const maxScreens = 8;
const maxLabels = 8;

const uploadOpen = ref(false);
const saving = ref(false);
const actionError = ref('');
const expanded = ref<number | null>(null);
const ready = ref(false);
let lastSaved = '';

const canAdd = computed(() => screens.value.length < maxScreens);
const sdAvailable = computed(() => sdFree.value > 0);

const rotationItems = [
  { label: '0°', value: 1 },
  { label: '180°', value: 3 },
];

const alignItems = computed(() => [
  { label: $t('screens.left'), value: 'left' },
  { label: $t('screens.center'), value: 'center' },
  { label: $t('screens.right'), value: 'right' },
]);

const activeScreen = computed<IScreenConfig | null>(() => screens.value[active.value] ?? null);
const typeLabel = (type: string) => $t(`screens.${type}`);

const formatSize = (bytes: number) => `${(bytes / 1024 / 1024).toFixed(2)} MB`;

const cyrillic = (value: string) => /[\u0400-\u04FF]/.test(value);
const hasCyrillic = computed(() => screens.value.some((screen) => screen.labels.some((label) => cyrillic(label.text))));

watchDebounced(
  brightness,
  (value) => {
    if (!ready.value) return;
    setBrightness(value).catch((cause) => console.warn(cause));
  },
  { debounce: 300 },
);

const autoSave = useDebounceFn(async () => {
  if (!ready.value) return;

  const config = toConfig();
  if (config === lastSaved) return;

  try {
    await save();
    lastSaved = config;
  } catch (cause) {
    console.warn(cause);
    actionError.value = $t('screens.saveError');
  }
}, 400);

watch(
  screens,
  () => {
    if (ready.value) autoSave();
  },
  { deep: true },
);

onMounted(async () => {
  await load();
  lastSaved = toConfig();
  ready.value = true;
});

const toggleExpanded = (index: number) => {
  const next = expanded.value === index ? null : index;
  expanded.value = next;
  if (next !== null) activateScreen(index);
};

const saveAll = async () => {
  saving.value = true;
  actionError.value = '';
  try {
    await save();
    lastSaved = toConfig();
  } catch (cause) {
    console.warn(cause);
    actionError.value = $t('screens.saveError');
  } finally {
    saving.value = false;
  }
};

const commitNewScreen = async (screen: IScreenConfig) => {
  if (!canAdd.value) return;
  actionError.value = '';
  screens.value.push(screen);
  const index = screens.value.length - 1;
  expanded.value = index;

  try {
    await save();
    lastSaved = toConfig();
    await activate(index);
  } catch (cause) {
    console.warn(cause);
    actionError.value = $t('screens.saveError');
  }
};

const addData = async () => {
  await commitNewScreen({
    name: `Data ${screens.value.length + 1}`,
    type: 'data',
    location: 'lfs',
    file: '',
    bg: '#000000',
    labels: [
      {
        slot: 0,
        x: 8,
        y: 24,
        w: 304,
        h: 24,
        size: 2,
        color: '#00FF88',
        align: 'left',
        text: 'Value: {u0}',
      },
    ],
  });
};

const addStatus = async () => {
  await commitNewScreen({
    name: `Status ${screens.value.length + 1}`,
    type: 'status',
    location: 'lfs',
    file: '',
    bg: '#000000',
    labels: [],
  });
};

const onUploaded = async (result: IScreenUploadResult) => {
  uploadOpen.value = false;
  if (!canAdd.value) return;
  if (!result.file || !result.location) {
    actionError.value = $t('screens.uploadError');
    return;
  }

  await commitNewScreen({
    name: result.name || `Image ${screens.value.length + 1}`,
    type: 'image',
    location: result.location,
    file: result.file,
    bg: result.bg,
    labels: [],
  });
};

const activateScreen = async (index: number) => {
  try {
    await activate(index);
  } catch (cause) {
    console.warn(cause);
    actionError.value = $t('screens.saveError');
  }
};

const removeScreen = async (index: number) => {
  if (!window.confirm($t('screens.removeConfirm'))) return;
  actionError.value = '';

  const removed = screens.value[index];
  if (!removed) return;
  screens.value.splice(index, 1);

  if (removed.type === 'image' && removed.file) {
    const used = screens.value.some((screen) => screen.location === removed.location && screen.file === removed.file);
    if (!used) {
      try {
        await removeImage(removed.file, removed.location);
      } catch (cause) {
        console.warn(cause);
      }
    }
  }

  if (!screens.value.length) {
    expanded.value = null;
    try {
      await reset();
      lastSaved = toConfig();
    } catch (cause) {
      console.warn(cause);
      actionError.value = $t('screens.saveError');
    }
    return;
  }

  let nextActive = active.value;
  if (index < nextActive) nextActive -= 1;
  if (nextActive >= screens.value.length) nextActive = Math.max(0, screens.value.length - 1);
  active.value = nextActive;
  expanded.value = nextActive;

  try {
    await save();
    lastSaved = toConfig();
    await activate(nextActive);
  } catch (cause) {
    console.warn(cause);
    actionError.value = $t('screens.saveError');
  }
};

const moveScreen = async (index: number, delta: number) => {
  const target = index + delta;
  if (target < 0 || target >= screens.value.length) return;

  const activeEntry = screens.value[active.value];
  const [item] = screens.value.splice(index, 1);
  if (!item) return;
  screens.value.splice(target, 0, item);

  const nextActive = activeEntry ? screens.value.indexOf(activeEntry) : -1;
  actionError.value = '';
  try {
    await save();
    lastSaved = toConfig();
    if (nextActive >= 0) await activate(nextActive);
    expanded.value = nextActive >= 0 ? nextActive : null;
  } catch (cause) {
    console.warn(cause);
    actionError.value = $t('screens.saveError');
  }
};

const addLabel = (screen: IScreenConfig) => {
  if (screen.labels.length >= maxLabels) return;

  const used = new Set(screen.labels.map((label) => label.slot));
  let slot = 0;
  while (used.has(slot) && slot < maxLabels) slot += 1;

  const label: IScreenLabelConfig = {
    slot,
    x: 8,
    y: Math.min(8 + screen.labels.length * 28, 216),
    w: 304,
    h: 24,
    size: 2,
    color: '#FFFFFF',
    align: 'left',
    text: `Value: {u${slot}}`,
  };
  screen.labels.push(label);
};

const removeLabel = (screen: IScreenConfig, index: number) => {
  screen.labels.splice(index, 1);
};

const onRotation = async (value: string | number) => {
  actionError.value = '';
  try {
    await setRotation(Number(value));
  } catch (cause) {
    console.warn(cause);
    actionError.value = $t('screens.saveError');
  }
};

const toggleSwipe = async () => {
  actionError.value = '';
  try {
    await setSwipe(!swipe.value);
  } catch (cause) {
    console.warn(cause);
    actionError.value = $t('screens.saveError');
  }
};

const confirmReset = async () => {
  if (!window.confirm($t('screens.resetConfirm'))) return;
  actionError.value = '';
  try {
    await reset();
    expanded.value = null;
    lastSaved = toConfig();
  } catch (cause) {
    console.warn(cause);
    actionError.value = $t('screens.saveError');
  }
};

const setAlign = (label: IScreenLabelConfig, value: string | number) => {
  label.align = value as TScreenAlign;
};
</script>

<template>
  <div class="flex flex-col gap-4">
    <VCard variant="glass" padding="lg">
      <div class="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h3 class="text-base font-semibold">{{ $t('screens.title') }}</h3>
          <p class="mt-1 text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.subtitle') }}</p>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <VButton type="icon" color="blue" :disabled="!canAdd" :title="$t('screens.addImageTitle')" :aria-label="$t('screens.addImageTitle')" @click="uploadOpen = true">
            <VIcon name="upload" :size="18" />
          </VButton>
          <VButton type="icon" variant="outline" color="gray" :disabled="!canAdd" :title="$t('screens.addDataTitle')" :aria-label="$t('screens.addDataTitle')" @click="addData">
            <VIcon name="document" :size="18" />
          </VButton>
          <VButton type="icon" variant="outline" color="gray" :disabled="!canAdd" :title="$t('screens.addStatusTitle')" :aria-label="$t('screens.addStatusTitle')" @click="addStatus">
            <VIcon name="info" :size="18" />
          </VButton>
          <VButton type="icon" color="green" :title="$t('screens.save')" :aria-label="$t('screens.save')" :loading="saving" @click="saveAll">
            <VIcon name="save" :size="18" />
          </VButton>
        </div>
      </div>

      <div class="mt-4 grid gap-4 lg:grid-cols-[minmax(0,320px)_1fr]">
        <ScreenPreview :screen="activeScreen" :width="width" :height="height" />

        <div class="flex min-w-0 flex-col gap-3">
          <div class="flex items-center justify-between gap-3">
            <div class="min-w-0">
              <div class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.active') }}</div>
              <div class="truncate text-sm font-medium">{{ activeScreen?.name || '—' }}</div>
            </div>
            <VBadge color="gray" size="sm">{{ active + 1 }} / {{ screens.length }}</VBadge>
          </div>

          <div class="grid grid-cols-2 gap-3 text-sm">
            <div>
              <div class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.freeFs') }}</div>
              <div class="mt-1 font-mono font-medium">{{ formatSize(fsFree) }}</div>
            </div>
            <div>
              <div class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.freeSd') }}</div>
              <div class="mt-1 font-mono font-medium">{{ formatSize(sdFree) }}</div>
            </div>
          </div>

          <VSlider v-model="brightness" :min="8" :max="255" :label="$t('screens.brightness')" show-value />

          <div class="flex flex-wrap items-center gap-2">
            <VSegmentedControl :model-value="rotation" :items="rotationItems" size="sm" @update:model-value="onRotation" />
            <VButton size="sm" :variant="swipe ? 'solid' : 'outline'" :color="swipe ? 'green' : 'gray'" @click="toggleSwipe">
              {{ $t('screens.swipe') }}: {{ swipe ? $t('screens.on') : $t('screens.off') }}
            </VButton>
            <VButton size="sm" variant="outline" color="gray" @click="confirmReset">{{ $t('screens.reset') }}</VButton>
          </div>

          <VAlert v-if="error" variant="error" :title="$t('screens.loadError')" />
          <VAlert v-else-if="actionError" variant="error" :title="actionError" />
          <VAlert v-if="hasCyrillic" variant="warning" :title="$t('screens.cyrillic')" />
        </div>
      </div>
    </VCard>

    <VLoader v-if="loading" />

    <VEmptyState v-else-if="!screens.length" :title="$t('screens.emptyTitle')" :description="$t('screens.emptyHint')" icon="tv" />

    <template v-else>
      <VCard v-for="(screen, index) in screens" :key="index" variant="glass" padding="lg">
        <div class="flex flex-wrap items-center gap-2">
          <VBadge color="gray" size="sm">{{ index + 1 }}</VBadge>

          <div class="min-w-0 flex-1">
            <div class="truncate text-sm font-medium">{{ screen.name }}</div>
            <div class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ typeLabel(screen.type) }}</div>
          </div>

          <VBadge v-if="index === active" color="green" size="sm">{{ $t('screens.active') }}</VBadge>

          <div class="flex flex-wrap items-center gap-1">
            <VButton
              type="icon"
              size="sm"
              variant="outline"
              color="gray"
              :title="$t('screens.configure')"
              :aria-label="$t('screens.configure')"
              @click="toggleExpanded(index)"
            >
              <VIcon name="chevron-down" :class="expanded === index ? 'rotate-180' : ''" :size="16" />
            </VButton>
            <VButton
              type="icon"
              size="sm"
              :variant="index === active ? 'solid' : 'outline'"
              color="blue"
              :title="$t('screens.activate')"
              :aria-label="$t('screens.activate')"
              @click="activateScreen(index)"
            >
              <VIcon name="play-circle" :size="16" />
            </VButton>
            <VButton
              type="icon"
              size="sm"
              variant="outline"
              color="gray"
              :disabled="index === 0"
              :title="$t('screens.up')"
              :aria-label="$t('screens.up')"
              @click="moveScreen(index, -1)"
            >
              <VIcon name="chevron-down" class="rotate-180" :size="16" />
            </VButton>
            <VButton
              type="icon"
              size="sm"
              variant="outline"
              color="gray"
              :disabled="index === screens.length - 1"
              :title="$t('screens.down')"
              :aria-label="$t('screens.down')"
              @click="moveScreen(index, 1)"
            >
              <VIcon name="chevron-down" :size="16" />
            </VButton>
            <VButton size="sm" variant="outline" color="red" @click="removeScreen(index)">{{ $t('screens.remove') }}</VButton>
          </div>
        </div>

        <div v-if="expanded === index" class="mt-4 grid gap-4 lg:grid-cols-[minmax(0,320px)_1fr]">
          <ScreenPreview :screen="screen" :width="width" :height="height" />

          <div class="flex min-w-0 flex-col gap-3">
            <VTextField v-model="screen.name" :label="$t('screens.name')" size="sm" />

            <div v-if="screen.type === 'image'" class="flex flex-wrap items-center gap-2 text-xs text-gray-dark-25 dark:text-gray-light-10">
              <span>{{ $t('screens.location') }}: {{ $t(`screens.storage.${screen.location}`) }}</span>
              <span v-if="screen.file" class="truncate font-mono">{{ screen.file }}</span>
            </div>

            <div v-if="screen.type !== 'status'" class="flex flex-col gap-2">
              <div class="flex items-center justify-between">
                <span class="text-sm font-medium">{{ $t('screens.labels') }}</span>
                <VButton
                  type="icon"
                  size="sm"
                  variant="outline"
                  color="gray"
                  :disabled="screen.labels.length >= maxLabels"
                  :title="$t('screens.addLabel')"
                  :aria-label="$t('screens.addLabel')"
                  @click="addLabel(screen)"
                >
                  <VIcon name="add" :size="16" />
                </VButton>
              </div>

              <VCard v-if="screen.labels.length" variant="outline" padding="lg">
                <div
                  v-for="(label, labelIndex) in screen.labels"
                  :key="labelIndex"
                  class="border-b border-gray-light-10 py-3 first:pt-0 last:border-0 last:pb-0 dark:border-gray-dark-30"
                >
                  <div class="grid grid-cols-3 gap-2 sm:grid-cols-6">
                    <div class="flex flex-col gap-1">
                      <span class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.slot') }}</span>
                      <VNumberStepper v-model="label.slot" :min="0" :max="7" size="sm" />
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.size') }}</span>
                      <VNumberStepper v-model="label.size" :min="1" :max="4" size="sm" />
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.x') }}</span>
                      <VNumberStepper v-model="label.x" :min="0" :max="319" size="sm" />
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.y') }}</span>
                      <VNumberStepper v-model="label.y" :min="0" :max="239" size="sm" />
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.w') }}</span>
                      <VNumberStepper v-model="label.w" :min="1" :max="320" size="sm" />
                    </div>
                    <div class="flex flex-col gap-1">
                      <span class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.h') }}</span>
                      <VNumberStepper v-model="label.h" :min="1" :max="240" size="sm" />
                    </div>
                  </div>

                  <div class="mt-3 flex flex-wrap items-end gap-2">
                    <div class="min-w-0 flex-1">
                      <VTextField v-model="label.text" :label="$t('screens.text')" size="sm" mono />
                    </div>
                    <VColorInput v-model="label.color" :label="$t('screens.color')" show-hex />
                    <VSegmentedControl :model-value="label.align" :items="alignItems" size="sm" @update:model-value="setAlign(label, $event)" />
                    <VButton
                      type="icon"
                      size="sm"
                      variant="outline"
                      color="red"
                      :title="$t('screens.removeLabel')"
                      :aria-label="$t('screens.removeLabel')"
                      @click="removeLabel(screen, labelIndex)"
                    >
                      <VIcon name="trash" :size="16" />
                    </VButton>
                  </div>

                  <p v-if="cyrillic(label.text)" class="mt-2 text-xs text-amber-600 dark:text-amber-400">{{ $t('screens.cyrillic') }}</p>
                </div>
              </VCard>

              <p class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.labelsHint') }}</p>
              <p class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.hint') }}</p>
            </div>
          </div>
        </div>
      </VCard>
    </template>

    <ScreenUploadDialog
      v-if="uploadOpen"
      :sd-available="sdAvailable"
      :width="width"
      :height="height"
      :default-name="`screen-${screens.length + 1}`"
      @close="uploadOpen = false"
      @saved="onUploaded"
    />
  </div>
</template>
