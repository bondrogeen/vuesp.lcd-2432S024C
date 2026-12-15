// BOOT button (GPIO0) examples. Click toggles the free output GPIO22.
// Events come from ports with "isButton" enabled on the GPIO page.

on('btn_c', (gpio, value, count) => {
  $p22 = $p22 ? 0 : 1;
  log('btn_c', gpio, value, count, $p22);
});

on('btn_l', (gpio, value) => {
  $p22 = $p22 ? 0 : 1;
  log('btn_l', gpio, value, $p22);
});

on('btn_r', (gpio, value) => {
  log('btn_r', gpio, value);
});
