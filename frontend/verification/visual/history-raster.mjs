import { matchesFrame } from '#verification/visual/frame.mjs';

// Desktop history can composite all three activity dots on their own layer.
// Both Chromium builds produced the same complete set of 23 edge pixels.
const historyDots = [
  [1078, 526, 0xc8cec3ff, 0xc9cec4ff],
  [1091, 526, 0xc7cdc2ff, 0xc8cdc2ff],
  [1078, 527, 0x809283ff, 0x809183ff],
  [1080, 527, 0x758979ff, 0x748878ff],
  [1081, 527, 0xb9c1b6ff, 0xbac2b6ff],
  [1082, 527, 0xc9cfc3ff, 0xc9cec4ff],
  [1083, 527, 0xdcdfd6ff, 0xdddfd6ff],
  [1086, 527, 0xdcdfd6ff, 0xdddfd6ff],
  [1087, 527, 0xc9cfc3ff, 0xc9cec4ff],
  [1088, 527, 0xb8c0b6ff, 0xb9c1b6ff],
  [1089, 527, 0x748878ff, 0x738778ff],
  [1090, 527, 0x375542ff, 0x375541ff],
  [1091, 527, 0x819284ff, 0x819384ff],
  [1080, 528, 0xbac2b6ff, 0xbac2b7ff],
  [1082, 528, 0x667c6cff, 0x657c6bff],
  [1083, 528, 0x526b59ff, 0x516b59ff],
  [1084, 528, 0x3d5b48ff, 0x3d5a47ff],
  [1085, 528, 0x3d5b48ff, 0x3d5a47ff],
  [1086, 528, 0x526b59ff, 0x516b59ff],
  [1087, 528, 0x667c6cff, 0x657c6bff],
  [1088, 528, 0x8e9f90ff, 0x909f90ff],
  [1089, 528, 0xbac2b7ff, 0xbbc3b7ff],
  [1090, 528, 0xf8f5eeff, 0xf7f5eeff],
];

// The library drawer dims these same three markers.
const macDrawer = [
  [1078, 526, 0x898a81ff, 0x8a8a82ff],
  [1091, 526, 0x888980ff, 0x898980ff],
  [1078, 527, 0x5e665bff, 0x5e655bff],
  [1080, 527, 0x576055ff, 0x576054ff],
  [1081, 527, 0x808279ff, 0x818279ff],
  [1082, 527, 0x8a8a81ff, 0x8a8a82ff],
  [1083, 527, 0x95948cff, 0x96948cff],
  [1086, 527, 0x95948cff, 0x96948cff],
  [1087, 527, 0x8a8a81ff, 0x8a8a82ff],
  [1088, 527, 0x7f8179ff, 0x808279ff],
  [1089, 527, 0x576054ff, 0x565f54ff],
  [1090, 527, 0x324134ff, 0x324133ff],
  [1080, 528, 0x818279ff, 0x81827aff],
  [1082, 528, 0x4e584dff, 0x4e584cff],
  [1084, 528, 0x364537ff, 0x364437ff],
  [1085, 528, 0x364537ff, 0x364437ff],
  [1087, 528, 0x4e584dff, 0x4e584cff],
  [1088, 528, 0x666d62ff, 0x676d62ff],
  [1089, 528, 0x81827aff, 0x81837aff],
  [1090, 528, 0xa6a19bff, 0xa5a19bff],
];
const linuxDrawer = [
  [1091, 526, 0x888980ff, 0x898980ff],
  [1080, 527, 0x576054ff, 0x565f54ff],
  [1082, 527, 0x898a81ff, 0x898981ff],
  [1087, 527, 0x898a81ff, 0x898981ff],
  [1088, 527, 0x7f8179ff, 0x808279ff],
  [1091, 527, 0x5e655bff, 0x5e665bff],
  [1080, 528, 0x808279ff, 0x80827aff],
  [1082, 528, 0x4e584cff, 0x4d584cff],
  [1083, 528, 0x424e41ff, 0x414e41ff],
  [1084, 528, 0x354437ff, 0x354436ff],
  [1085, 528, 0x354437ff, 0x354436ff],
  [1086, 528, 0x424e41ff, 0x414e41ff],
  [1087, 528, 0x4e584cff, 0x4d584cff],
  [1088, 528, 0x666d62ff, 0x676d62ff],
  [1089, 528, 0x80827aff, 0x81837aff],
  [1090, 528, 0xa6a19bff, 0xa5a19bff],
];

const mac = 'verification/references/';
const linux = mac + 'linux-x64/';
export const markerFrames = new Map([
  [mac + '2-history.png', historyDots],
  [mac + '3-library-drawer.png', macDrawer],
  [mac + '7-account-menu.png', historyDots],
  [linux + '2-history.png', historyDots],
  [linux + '3-library-drawer.png', linuxDrawer],
  [linux + '7-account-menu.png', historyDots],
]);

export function matchesHistoryMarkers(path, expected, actual, width, height) {
  const pattern = markerFrames.get(path);

  if (!pattern || width !== 1440 || height !== 900) return false;

  if (expected.length !== width * height * 4) return false;

  return matchesFrame(pattern, expected, actual, width);
}
