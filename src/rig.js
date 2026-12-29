// A console with no window: 6502.ts's parts, with hooks on every read and write.
// Runs in the page (in a worker) and in Node for the tests.
import * as BoardM from '6502.ts/lib/machine/stella/Board';
import * as ConfigM from '6502.ts/lib/machine/stella/Config';
import * as FactoryM from '6502.ts/lib/machine/stella/cartridge/CartridgeFactory';
import * as InfoM from '6502.ts/lib/machine/stella/cartridge/CartridgeInfo';

import { teach } from './teach.js';

const un = (m) => { while (m && typeof m !== 'function' && 'default' in m) m = m.default; return m; };
const Board = un(BoardM), Config = un(ConfigM), Factory = un(FactoryM), Type = un(InfoM).CartridgeType;
teach();
export const W = 160;
export const hooks = { frame: null };             // the page looks in on the work through this

export async function rig(rom, { pal = false, scheme = 'F8' } = {}) {
  const type = rom.length === 2048 ? Type.vanilla_2k : rom.length === 4096 ? Type.vanilla_4k : rom.length === 16384 ? Type.bankswitch_16k_F6 : scheme === '0840' ? Type.bankswitch_8k_econobanking : Type.bankswitch_8k_F8;
  const cart = await new Factory().createCartridge(Uint8Array.from(rom), type);
  const config = Config.create({ tvMode: pal ? 1 : 0, randomSeed: 1, enableAudio: false, emulatePaddles: true });
  const board = new Board(config, cart), bus = board.getBus(), cpu = board.getCpu(), tia = board.getVideoOutput(), pia = board._pia;
  const s = { board, bus, cpu, tia, pia, cart, pal, frame: 0, line: 0, lines: 0, cycles: 0, odd: {}, read: null, write: null, crashed: false };
  const high = tia.getHeight(); s.H = high;
  const surface = { px: new Uint32Array(W * high), getWidth: () => W, getHeight: () => high, getBuffer() { return this.px; }, getByteOrder: () => 0, fill(v) { this.px.fill(v); return this; } };
  tia.setSurfaceFactory(() => surface); s.img = surface.px;
  // The parts are joined here by hand, without the events and checks the page's own player needs: twice as fast.
  const t = tia, p = pia, c = cart, eco = !!bus.event.read.hasHandlers;
  bus.read = (a) => {
    a &= 0x1fff; bus._lastAddressBusValue = a; let v;
    if (a & 0x1000) v = c.read(a); else if (a & 0x80) v = p.read(a); else v = t.read(a);
    bus._lastDataBusValue = v; if (eco) bus.event.read.dispatch(0);
    if (s.read) s.read(a, v); return v;
  };
  // a frame begins where the program switches VSYNC on
  bus.write = (a, v) => {
    a &= 0x1fff; bus._lastDataBusValue = v; bus._lastAddressBusValue = a;
    if (!(a & 0x10bf)) { const on = !!(v & 2); if (on && !s.sync) { s.last = s.line - s.began; s.began = s.line; s.frame++; s.newFrame = true; } s.sync = on; }
    if (s.write) s.write(a, v);
    if (a & 0x1000) c.write(a, v); else if (a & 0x80) p.write(a, v); else t.write(a, v);
    if (eco) bus.event.write.dispatch(0);
  };
  s.sync = false; s.began = 0; s.last = 0;
  board.trap.addHandler(() => { s.crashed = true; });
  cpu.setInvalidInstructionCallback(() => { s.crashed = true; });
  pia.ram.fill(0); board.boot(); pia.ram.fill(0);
  const j = [board.getJoystick0(), board.getJoystick1()].map((k) => ({ U: k.getUp(), D: k.getDown(), L: k.getLeft(), R: k.getRight(), F: k.getFire() }));
  const cp = board.getControlPanel();
  s.stick = (p, keys) => { for (const k of 'UDLRF') j[p][k].toggle(keys.includes(k)); };
  s.reset = (v) => cp.getResetButton().toggle(v); s.select = (v) => cp.getSelectSwitch().toggle(v);
  s.left = (a) => cp.getDifficultySwitchP0().toggle(!a); s.right = (a) => cp.getDifficultySwitchP1().toggle(!a);   // true for A
  s.mono = (v) => cp.getColorSwitch().toggle(v); s.paddle = (n, v) => board.getPaddle(n).setValue(v);
  while (board._subClock) board._cycle();
  s.tickLine = () => {
    for (let i = 0; i < 76 && !s.crashed; i++) { t.cycle(); t.cycle(); t.cycle(); p.cycle(); cpu.cycle(); board._cpuCycles++; if (cpu.executionState === 1) c.notifyCpuCycleComplete(); }
    s.line++;
  };
  // to the end of the frame, or 400 lines if the program has stopped making them
  s.step = () => { s.newFrame = false; let g = 0; while (!s.newFrame && g++ < 400 && !s.crashed) s.tickLine(); if (hooks.frame) hooks.frame(s); return s.newFrame; };
  s.run = (n) => { for (let i = 0; i < n && !s.crashed; i++) s.step(); };
  // put everything back as it was, without starting again from power on
  s.save = () => {
    const seen = new Set(), keep = [], simple = { line: s.line, lines: s.lines, frame: s.frame, sync: s.sync, began: s.began, last: s.last, vs: s.vs, vh: s.vh };
    const walk = (o) => {
      if (o === null || typeof o !== 'object' || seen.has(o)) return; seen.add(o);
      if (ArrayBuffer.isView(o)) { keep.push([o, o.slice()]); return; }
      const own = Object.keys(o).filter((k) => typeof o[k] !== 'function' && Object.getOwnPropertyDescriptor(o, k).writable); keep.push([o, own.map((k) => [k, o[k]])]); for (const k of own) walk(o[k]);
    };
    walk(tia); walk(pia); walk(cpu); walk(cart); walk(board);
    const regs = s.regs?.slice();
    return () => { for (const [o, v] of keep) if (ArrayBuffer.isView(o)) o.set(v); else for (const [k, x] of v) o[k] = x; Object.assign(s, simple); if (regs) s.regs.set(regs); s.crashed = false; s.reads = []; s.frameReads = []; };
  };
  return s;
}
