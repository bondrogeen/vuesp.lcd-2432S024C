import { ref } from 'vue';

import type { IScreenConfig, IScreensResponse, IScreenUploadResult, TScreenLocation } from '@/types';

const sanitize = (value: string, max = 63) => value.replace(/[|\r\n]+/g, ' ').trim().slice(0, max);

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export const useScreens = () => {
  const screens = ref<IScreenConfig[]>([]);
  const active = ref(0);
  const swipe = ref(true);
  const width = ref(320);
  const height = ref(240);
  const brightness = ref(255);
  const rotation = ref(1);
  const fsFree = ref(0);
  const sdFree = ref(0);
  const loading = ref(true);
  const error = ref('');

  const load = async () => {
    loading.value = true;
    try {
      const response = await fetch('/api/screens', { cache: 'no-store' });
      if (!response.ok) throw new Error('load');
      const data = (await response.json()) as IScreensResponse;
      screens.value = data.screens ?? [];
      active.value = data.active ?? 0;
      swipe.value = data.swipe === undefined ? true : data.swipe === 1;
      width.value = data.width || 320;
      height.value = data.height || 240;
      brightness.value = data.brightness ?? 255;
      rotation.value = data.rotation ?? 1;
      fsFree.value = data.fsFree ?? 0;
      sdFree.value = data.sdFree ?? 0;
      error.value = '';
    } catch (cause) {
      console.warn(cause);
      error.value = 'load';
    } finally {
      loading.value = false;
    }
  };

  const toConfig = () => {
    const lines = ['V1'];

    screens.value.forEach((screen, index) => {
      const name = sanitize(screen.name, 19) || `Screen ${index + 1}`;
      const bg = screen.bg || '#000000';

      if (screen.type === 'image') {
        const location = screen.location === 'sd' ? 'sd' : 'lfs';
        lines.push(`screen=${index}|${name}|image|${location}|${sanitize(screen.file)}|${bg}`);
      } else if (screen.type === 'data') {
        lines.push(`screen=${index}|${name}|data|${bg}`);
      } else {
        lines.push(`screen=${index}|${name}|status`);
      }

      if (screen.type === 'status') return;

      (screen.labels ?? []).forEach((label) => {
        lines.push(
          `label=${index}|${label.slot}|${label.x}|${label.y}|${label.w}|${label.h}|${label.size}|${label.color}|${label.align}|${sanitize(label.text)}`,
        );
      });
    });

    return `${lines.join('\n')}\n`;
  };

  const save = async () => {
    const body = new FormData();
    body.append('config', new Blob([toConfig()], { type: 'text/plain' }), 'screens.cfg');

    const response = await fetch('/api/screens', { method: 'POST', body });
    const data = (await response.json()) as { state?: boolean };
    if (!response.ok || !data.state) throw new Error('save');
  };

  const activate = async (index: number) => {
    const response = await fetch(`/api/screens/activate?index=${index}`, { method: 'POST' });
    const data = (await response.json()) as { state?: boolean };
    if (!response.ok || !data.state) throw new Error('activate');
    active.value = index;
  };

  const postState = async (query: string) => {
    const response = await fetch(`/api/screens/state?${query}`, { method: 'POST' });
    const data = (await response.json()) as { state?: boolean };
    if (!response.ok || !data.state) throw new Error('state');
  };

  const setSwipe = async (enabled: boolean) => {
    await postState(`swipe=${enabled ? 1 : 0}`);
    swipe.value = enabled;
  };

  const setBrightness = async (value: number) => {
    brightness.value = value;
    await postState(`brightness=${value}`);
  };

  const setRotation = async (value: number) => {
    rotation.value = value;
    await postState(`rotation=${value}`);
  };

  const uploadImage = async (blob: Blob, name: string, location: TScreenLocation) => {
    const body = new FormData();
    body.append('file', blob, `${name}.jpg`);

    const response = await fetch(
      `/api/screens/image?name=${encodeURIComponent(name)}&location=${location}`,
      {
        method: 'POST',
        body,
      },
    );
    const data = (await response.json()) as IScreenUploadResult;
    if (!response.ok || !data.state) throw new Error('upload');
    return data;
  };

  const removeImage = async (file: string, location: TScreenLocation) => {
    if (!file) return;
    const response = await fetch(
      `/api/screens/image?location=${location}&file=${encodeURIComponent(file)}`,
      { method: 'DELETE' },
    );
    if (!response.ok) throw new Error('remove');
  };

  const reset = async () => {
    const response = await fetch('/api/screens/reset', { method: 'POST' });
    if (!response.ok) throw new Error('reset');
    await wait(300);
    await load();
  };

  return {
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
    toConfig,
    save,
    activate,
    setSwipe,
    setBrightness,
    setRotation,
    uploadImage,
    removeImage,
    reset,
  };
};
