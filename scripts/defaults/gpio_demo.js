// Demo sequence: blink GPIO22 three times, then turn it off.
// GPIO22 is the free output exposed on the P3/CN1 headers.

$u0 = 0;
while ($u0 < 3) {
  $p22 = 1;
  wait(300ms);
  $p22 = 0;
  wait(300ms);
  $u0 = $u0 + 1;
}

log('gpio_demo done');
