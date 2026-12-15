import test from 'node:test';
import assert from 'node:assert/strict';

import { useScreens } from '../composables/useScreens.ts';

test('useScreens defaults match the LCD panel', () => {
  const state = useScreens();

  assert.equal(state.width.value, 320);
  assert.equal(state.height.value, 240);
  assert.equal(state.brightness.value, 255);
  assert.equal(state.rotation.value, 1);
  assert.equal(state.swipe.value, true);
  assert.equal(state.loading.value, true);
});

test('toConfig keeps the LCD V1 screen and label format', () => {
  const { screens, toConfig } = useScreens();
  screens.value = [
    { name: 'Photo', type: 'image', location: 'sd', file: '/images/a.jpg', bg: '#112233', labels: [] },
    { name: 'Status', type: 'status', location: 'lfs', file: '', bg: '#000000', labels: [] },
    {
      name: 'A|B\r\nC',
      type: 'data',
      location: 'lfs',
      file: '',
      bg: '#000000',
      labels: [
        { slot: 1, x: 8, y: 24, w: 304, h: 24, size: 2, color: '#FFFFFF', align: 'right', text: 'Hi|there\n!' },
      ],
    },
  ];

  assert.equal(
    toConfig(),
    [
      'V1',
      'screen=0|Photo|image|sd|/images/a.jpg|#112233',
      'screen=1|Status|status',
      'screen=2|A B C|data|#000000',
      'label=2|1|8|24|304|24|2|#FFFFFF|right|Hi there !',
      '',
    ].join('\n'),
  );
});

test('toConfig limits names to 19 characters and fills a fallback', () => {
  const { screens, toConfig } = useScreens();
  screens.value = [
    { name: '1234567890123456789012345', type: 'data', location: 'lfs', file: '', bg: '', labels: [] },
    { name: '   ', type: 'status', location: 'lfs', file: '', bg: '#000000', labels: [] },
    { name: 'Bad', type: 'image', location: 'lfs', file: 'a.jpg', bg: '#000000', labels: [] },
  ];

  assert.equal(
    toConfig(),
    [
      'V1',
      'screen=0|1234567890123456789|data|#000000',
      'screen=1|Screen 2|status',
      'screen=2|Bad|image|lfs|a.jpg|#000000',
      '',
    ].join('\n'),
  );
});
