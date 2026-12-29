// Emulators and cartridges guess what kind of cartridge an 8K or 16K file is from bytes that other
// kinds usually contain. An old game can hold some of those by chance. Stella and the UnoCart
// take the ending of the name over their guess, so such a file is given the ending that says
// what it is. This errs on the side of saying so.
const SIGNS = [                                  // the bytes, and how often they have to appear
  ['853f', 2], ['853ea900', 1], ['853e', 2],     // 3F, 3E
  ['8de01f', 1], ['8de05f', 1], ['8de9ff', 1], ['0ce01f', 1], ['ade01f', 1], ['ade9ff', 1], ['adedff', 1], ['adf3bf', 1],   // E0
  ['8d4002', 1], ['ad4002', 1], ['bd1f02', 1], ['2cc002', 1], ['8dc002', 1], ['adc002', 1],   // UA
  ['2000d0c6c5', 1], ['20c3f8a582', 1], ['d0fb2073fe', 1], ['2000f084d6', 1],   // FE
  ['ade2ff', 1], ['ade5ff', 1], ['ade51f', 1], ['ade71f', 1], ['0ce71f', 1], ['8de7ff', 1], ['8de71f', 1], ['adb80c', 1],   // E7 and GL, which are 16K
  ['ad0008', 2], ['ad4008', 2], ['2c0008', 2], ['0c00084c', 2], ['0cff0f4c', 2],   // 0840
];
export function ending(rom, scheme) {
  const t = Array.from(rom, (v) => v.toString(16).padStart(2, '0')).join('');
  const times = (s) => { let n = 0; for (let i = t.indexOf(s); i >= 0; i = t.indexOf(s, i + 1)) if (!(i & 1)) n++; return n; };
  const banks = Array.from({ length: rom.length / 4096 }, (_, i) => i * 4096), twice = banks.every((b) => { for (let i = 0; i < 128; i++) if (rom[b + i] !== rom[b + i + 128]) return false; return true; });   // F8 with extra memory
  const same = rom.length === 8192 && [...rom.subarray(0, 4096)].every((v, i) => v === rom[4096 + i]);
  const odd = twice || same || SIGNS.some(([s, n]) => times(s) >= n && !(scheme === '0840' && s.includes('0008')));
  return odd ? ({ '0840': '084', F6: 'f6' }[scheme] ?? 'f8') : 'a26';   // not .bin: a Mac takes that for an old kind of archive and will not open it in Stella
}
