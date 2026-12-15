// Write numbers 0..99 into label slot 0 of the active Data screen.
// The Data screen should have a label with slot=0.
$u0 = 0;
while ($u0 < 100) {
  sval(0, $u0);
  $u0 = $u0 + 1;
  wait(1s);
}
log('counter done');
