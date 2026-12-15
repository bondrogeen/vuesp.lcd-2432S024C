// Show screens 0..2, two seconds each.
$u0 = 0;
while ($u0 < 3) {
  sshow($u0);
  wait(2s);
  $u0 = $u0 + 1;
}
log('tour done');
