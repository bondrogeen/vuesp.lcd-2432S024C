<script setup lang="ts">
import { computed, onMounted, ref } from 'vue';

import { VAlert, VBadge, VButton, VCard, VIcon } from 'vuesp-components/components';

import ScreenPreview from '@/components/screen/ScreenPreview.vue';
import ScreenUploadDialog from '@/components/screen/ScreenUploadDialog.vue';
import { useScreens } from '@/composables/useScreens';
import { useLocale } from '@/composables/useLocale';

import type { IScreenUploadResult } from '@/types';

const { $t } = useLocale();
const { screens, active, width, height, sdFree, load, save, activate } = useScreens();

const uploadOpen = ref(false);
const busy = ref(false);
const error = ref('');
const maxScreens = 8;

const canAdd = computed(() => screens.value.length < maxScreens);
const sdAvailable = computed(() => sdFree.value > 0);
const activeScreen = computed(() => screens.value[active.value] ?? null);

onMounted(load);

const onUploaded = async (result: IScreenUploadResult) => {
  uploadOpen.value = false;
  if (!canAdd.value) return;
  if (!result.file || !result.location) {
    error.value = $t('screens.uploadError');
    return;
  }

  busy.value = true;
  error.value = '';

  try {
    screens.value.push({
      name: result.name || `Image ${screens.value.length + 1}`,
      type: 'image',
      location: result.location,
      file: result.file,
      bg: result.bg,
      labels: [],
    });
    await save();
    await activate(screens.value.length - 1);
  } catch (cause) {
    console.warn(cause);
    error.value = $t('screens.saveError');
  } finally {
    busy.value = false;
  }
};
</script>

<template>
  <VCard variant="glass" padding="lg" :title="$t('screens.title')" :subtitle="$t('screens.homeSubtitle')">
    <div class="grid gap-4 lg:grid-cols-[minmax(0,320px)_1fr]">
      <ScreenPreview :screen="activeScreen" :width="width" :height="height" />

      <div class="flex flex-col gap-3">
        <div>
          <div class="text-xs text-gray-dark-25 dark:text-gray-light-10">{{ $t('screens.active') }}</div>
          <div class="truncate text-sm font-medium">{{ activeScreen?.name || '—' }}</div>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <VButton
            color="blue"
            :loading="busy"
            :disabled="!canAdd"
            :title="$t('screens.addImageTitle')"
            :aria-label="$t('screens.addImageTitle')"
            @click="uploadOpen = true"
          >
            <VIcon name="upload" :size="18" />
            <span class="ml-1">{{ $t('screens.addImage') }}</span>
          </VButton>

          <VButton variant="outline" color="gray" to="/device/display/">
            <VIcon name="settings" :size="18" />
            <span class="ml-1">{{ $t('screens.open') }}</span>
          </VButton>
        </div>

        <div class="flex flex-wrap items-center gap-2">
          <VBadge color="gray" size="sm">{{ $t('screens.count', { count: screens.length }) }}</VBadge>
          <VBadge v-if="!canAdd" color="amber" size="sm">{{ $t('screens.limit') }}</VBadge>
        </div>

        <VAlert v-if="error" variant="error" :title="error" />
      </div>
    </div>

    <ScreenUploadDialog
      v-if="uploadOpen"
      :sd-available="sdAvailable"
      :width="width"
      :height="height"
      :default-name="`screen-${screens.length + 1}`"
      @close="uploadOpen = false"
      @saved="onUploaded"
    />
  </VCard>
</template>
