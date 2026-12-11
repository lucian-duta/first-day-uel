import { startDevice } from './logic.js';
const KEY = 'first-day-uel-v1';
const fresh = () => ({ i: 0, phase: 'welcome', results: {}, flags: { leaks: [], device: startDevice() }, startedAt: 0, endedAt: 0 });
let s = fresh();
try { const saved = JSON.parse(localStorage.getItem(KEY)); if (saved && saved.flags) s = { ...fresh(), ...saved }; } catch { /* private browsing: play without saving */ }
export const state = s;
export function save() { try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* same */ } }
export function reset() { Object.assign(state, fresh()); save(); }
export function leak(how) { if (!state.flags.leaks.includes(how)) state.flags.leaks.push(how); save(); }
