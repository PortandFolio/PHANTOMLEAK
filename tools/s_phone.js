function phoneFor(code, rng) {
  const sep = ["-", " ", ""][nextInt(rng, 3)];
  if (code === "US") return "+1" + sep + "555" + sep + "01" + pad(nextInt(rng, 100), 2);
  if (code === "GB") return "+44" + sep + "7700" + sep + "900" + pad(nextInt(rng, 1e3), 3);
  if (code === "CH") return "+41" + sep + "70" + sep + "000" + sep + pad(nextInt(rng, 1e4), 4);
  return "+33" + sep + "6" + sep + "00" + sep + "00" + sep + pad(nextInt(rng, 1e4), 4);
}
