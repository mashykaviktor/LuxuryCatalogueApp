const { getDefaultConfig } = require('expo/metro-config');

// Deliberately not using @tamagui/cli/metro's withTamagui here. It's a
// build-time optimization (static CSS extraction / component flattening),
// not something the app needs at runtime — Tamagui's own setup guide says
// as much: "skip it, note that you skipped it, confirm the app runs
// first." It also turned out to hit a real, intermittent crash: on a cache
// miss, @tamagui/compiler-core's yuku.cjs does a plain `require()` of the
// ESM-only `yuku-analyzer` package, which Node refuses outright. That's a
// bug inside the published package, not something fixable from here.
module.exports = getDefaultConfig(__dirname);
