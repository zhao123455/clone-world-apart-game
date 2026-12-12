'use client';

import { createContext, useCallback, useContext, useEffect, useRef, useState } from 'react';
import type { Command } from './commands';
import { firstJourney, type Feedback, type Gathering, type Place, type Snapshot } from './world';
import { play, silence } from './sound';

export type View = 'home' | Place | 'explore' | 'map' | 'profile' | 'bag' | 'skills' | 'alchemy' | 'cultivate' | 'bonds' | 'market' | 'tasks' | 'daily' | 'letters' | 'ranking' | 'world' | 'settings' | 'wealth' | 'guide';
const initialOptions = { sound: true, music: true, motion: true };
type Options = typeof initialOptions;
const SAVE_KEY = 'yun-yin.key.v1';
const PREF_KEY = 'yun-yin.options.v1';

function deviceKey() {
  let token = localStorage.getItem(SAVE_KEY);
  if (!token || !/^[0-9a-f]{64}$/.test(token)) {
    token = Array.from(crypto.getRandomValues(new Uint8Array(32)), n => n.toString(16).padStart(2, '0')).join('');
    localStorage.setItem(SAVE_KEY, token);
  }
  return token;
}
export function useSession() {
  const [snapshot, setSnapshot] = useState<Snapshot>(() => ({ state: firstJourney(), version: 0, today: 'loading' }));
  const [view, setView] = useState<View>('home');
  const [options, setOptions] = useState<Options>(initialOptions);
  const [hidden, setHidden] = useState(false);
  const [report, setReport] = useState<Feedback['report']>();
  const [notice, setNotice] = useState('');
  const [connection, setConnection] = useState<'loading' | 'online' | 'offline'>('loading');
  const [busy, setBusy] = useState(false);
  const [retreat, setRetreat] = useState(false);
  const key = useRef('');
  const revision = useRef(-1);
  const lock = useRef(false);
  const noticeTimeout = useRef<number | undefined>(undefined);
  const preferences = useRef(initialOptions);
  const toast = useCallback((text: string) => {
    window.clearTimeout(noticeTimeout.current);
    setNotice(text);
    noticeTimeout.current = window.setTimeout(() => setNotice(''), 2800);
  }, []);
  const open = useCallback((next: View) => {
    window.clearTimeout(noticeTimeout.current);
    setNotice(''); setView(next); setHidden(false);
  }, []);
  const home = useCallback(() => { open('home'); setRetreat(false); }, [open]);
  const toggle = useCallback((setting: keyof Options) => {
    const config = preferences.current;
    const replacement = { ...config, [setting]: !config[setting] };
    setOptions(replacement); preferences.current = replacement;
    play(replacement.sound, replacement.music, 'tap');
    try { localStorage.setItem(PREF_KEY, JSON.stringify(replacement)); } catch {}
  }, []);
  const send = useCallback(async (action: Command): Promise<Feedback | undefined> => {
    if (lock.current) return;
    const loading = action.type === 'load';
    if (!loading && revision.current < 0) { toast('正在连接云端存档，请稍候'); return; }
    lock.current = true; setBusy(true);
    try {
      if (!key.current) key.current = deviceKey();
      const res = await fetch('/api/journey', {
        method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Cloud-Key': key.current },
        body: JSON.stringify({ action, version: Math.max(0, revision.current) }), signal: AbortSignal.timeout(12000),
      });
      const data: Snapshot = await res.json();
      if (data.state) {
        setSnapshot(data); revision.current = data.version; setConnection('online');
        if (data.state.expedition || action.type === 'reset' || action.type === 'leave') home();
      }
      if (res.status >= 500 || res.status === 404 || res.status === 401) throw new Error('save unavailable');
      if (!res.ok) { toast(data.error || '操作未生效，请重试'); return; }
      const fx = data.effect || {};
      const prefs = preferences.current;
      if (fx.report) { setReport(fx.report); play(prefs.sound, prefs.music, fx.report.good ? 'rise' : 'cast'); }
      else if (action.type === 'cast') play(prefs.sound, prefs.music, 'cast');
      else if (fx.note) play(prefs.sound, prefs.music, action.type === 'advance' ? 'rise' : 'reward');
      if (fx.note) toast(fx.note);
      return fx;
    } catch {
      revision.current = -1; setConnection('offline');
      if (!loading) toast('连接中断，请重新同步存档');
    } finally { lock.current = false; setBusy(false); }
  }, [home, toast]);
  const community = useCallback(async (): Promise<Gathering> => {
    const res = await fetch('/api/journey', { headers: { 'X-Cloud-Key': key.current }, cache: 'no-store' });
    if (!res.ok) throw new Error('unavailable');
    return res.json();
  }, []);
  useEffect(() => {
    try {
      const stored: Partial<Options> = JSON.parse(localStorage.getItem(PREF_KEY) ?? '{}');
      preferences.current = { ...initialOptions, motion: !window.matchMedia('(prefers-reduced-motion: reduce)').matches, ...stored };
      setOptions(preferences.current);
    } catch {}
    void send({ type: 'load' });
    const tap = (ev: PointerEvent) => {
      if (!(ev.target instanceof Element) || !ev.target.closest('button:not(:disabled)')) return;
      const prefs = preferences.current;
      play(prefs.sound, prefs.music, 'tap');
    };
    const visibility = () => {
      if (document.hidden) silence();
      else if (Date.now() - lastSynced > 60000) { lastSynced = Date.now(); void send({ type: 'load' }); }
    };
    let lastSynced = Date.now();
    window.addEventListener('pointerdown', tap);
    document.addEventListener('visibilitychange', visibility);
    return () => {
      silence(); window.clearTimeout(noticeTimeout.current);
      window.removeEventListener('pointerdown', tap);
      document.removeEventListener('visibilitychange', visibility);
    };
  }, [send]);
  const fighting = !!snapshot.state.expedition;
  useEffect(() => {
    const keydown = (ev: KeyboardEvent) => {
      if (ev.altKey || ev.metaKey || ev.ctrlKey || ev.repeat || ev.isComposing) return;
      if (ev.target instanceof HTMLInputElement) {
        if (ev.key === 'Escape') ev.target.blur();
        return;
      }
      if (ev.key === 'Escape') {
        if (report) { setReport(undefined); return; }
        if (fighting) { setRetreat(r => !r); return; }
        if (hidden || view !== 'home') home(); else open('settings');
        return;
      }
      if (fighting || report || view !== 'home') return;
      const shortcuts: Record<string, View> = { c: 'profile', b: 'bag', g: 'skills', x: 'cultivate', l: 'alchemy', y: 'bonds', f: 'market', m: 'map', j: 'tasks', t: 'world' };
      const k = ev.key.toLowerCase();
      if (k === 'h') setHidden(old => !old);
      if (shortcuts[k]) open(shortcuts[k]);
    };
    window.addEventListener('keydown', keydown);
    return () => window.removeEventListener('keydown', keydown);
  }, [fighting, report, view, hidden, home, open]);
  return { s: snapshot.state, today: snapshot.today, view, options, hidden, report, notice, connection, busy, retreat, toggle, send, community, toast, open, home, setHidden, setReport, setRetreat };
}
export type Session = ReturnType<typeof useSession>;
export const GameContext = createContext<Session | null>(null);
export function useGame() {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('Game session required');
  return ctx;
}
