import React, { createContext, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { RoundedBox } from '@react-three/drei';
import * as THREE from 'three';
import { createRobotShell } from './robot-shell';
import { useScenarioTime } from './scenario-time.jsx';
import { salesScenarioDurations } from '../hr-packs';

// Sales Pack meeting room. One clay-style room, five scenarios of at most 8 s,
// and a camera that glides to a different shot for each scenario.
const VISUALS = ['pipeline', 'followup', 'suggest', 'invoice', 'reports'];
const CORAL = '#e8836f', CORAL_INK = '#b8432f', CORAL_BG = '#fbe3de';
const C = {
  bg: '#e6e8ed', wall: '#eef0f3', floor: '#e9ebef', rug: '#dadee5', table: '#c3ab91', chair: '#c9b29a',
  leg: '#9aa3b0', frame: '#b8bfc9', slate: '#3d4856', slateCell: '#4a5666', ink: '#303945', muted: '#738298',
  blue: '#7f9cc0', amber: '#e3a560', lavender: '#b4a7d6', mint: '#8fcfae', grey: '#aab3bf',
};
const FONT = '"Archivo","Noto Sans TC","Noto Sans CJK TC","PingFang TC",sans-serif';

// Text that appears inside the room (copy from sales-pack-copy.md where it exists).
const TEXT = {
  zh: {
    pipeline: '商機總覽', pipelineValue: '進行中商機金額',
    kpi: ['進行中商機數', '合約審閱中', '待用印', '待開立發票'],
    pill: '進行中商機金額  NT$48.6M', statusPill: '合約審閱 4 · 待用印 2 · 待開票 3',
    win: '成交機率', followUp: '需要跟進', cardStage: '待用印・成交機率',
    stages: ['待用印', '合約審閱', '議價協商', '提案報價'], kpiCards: [['進行中商機數', 23, 'blue'], ['合約審閱中', 4, 'amber'], ['待用印', 2, 'lavender'], ['待開立發票', 3, 'mint']],
    copyEmail: '複製 Email', downloadPpt: '下載 PPT',
    suggest: '信件更新建議', dialogTitle: '更新建議', dialogBody: '科技公司 · 階段 → 合約審閱', skip: '略過', confirm: '確認', applied: '更新套用完成',
    updTitle: '可更新', updCount: '3 筆', updRows: [['科技公司', '階段 → 合約審閱'], ['生醫公司', '會議更新'], ['物流公司', '新訂單交付更新']], applyAll: '全部套用', pickTitle: '選擇要套用的更新', selectAll: '全選', pickCount: (n) => '已選 ' + n + ' / 3', applySome: (n) => '套用 ' + n + ' 筆', appliedSub: '3 筆商機已更新',
    invoice: '發票期別追蹤', month: '12月', week: ['日', '一', '二', '三', '四', '五', '六'],
    inst: [
      { pill: '已開立', date: '12/08', line: '物流公司 第3期', day: 8, tone: 'mint' },
      { pill: '已申請', date: '12/16', line: '生醫公司 第1期', day: 16, tone: 'blue' },
      { pill: '待開立', date: '12/22', line: '科技公司 第2期', day: 22, tone: 'amber' },
    ],
    warnPill: '已成交未建期別', warnCo: '製造公司', warnLine: '12/18 成交，尚未建立期別', tileDay: '18', tileCo: '製造公司',
    paid: '科技公司 第 1 期 · 已收款', issued: '物流公司 第 1 期 · 已開立',
    processing: '整理中…', reports: '週報 · 月報', funnelTitle: '銷售漏斗', prioLegend: ['高', '中', '低'], funnelStages: ['潛在客戶', '需求確認', '提案報價', '議價協商', '合約審閱', '待用印'], dealsUnit: '筆', genWeekly: '產生週報', genMonthly: '產生月報', slideTitle: 'APAC Pipeline Review・12 月', downloadDeck: '下載簡報', dlDone: '下載完成', checklist: ['週報摘要', '月報四類', '匯出就緒'],
    deals: ['科技公司', '生醫公司', '物流公司'],
    appliedLine: '商機已更新', warnSub: '尚未建立期別', wonUnit: '成交', catUnit: '類', dealUnit: '筆',
    legend: [['進行中商機', 23], ['合約審閱', 4], ['待用印', 2], ['待開票', 3]],
    readoutNote: '情境示意', emailCopied: '已複製 Email',
  },
  en: {
    pipeline: 'Pipeline overview', pipelineValue: 'Open pipeline value',
    kpi: ['Open opportunities', 'Contract review', 'Awaiting seal', 'Invoice to issue'],
    pill: 'Open pipeline value  NT$48.6M', statusPill: 'Contract review 4 · Awaiting seal 2 · Invoice to issue 3',
    win: 'Win probability', followUp: 'Needs follow-up', cardStage: 'Awaiting seal · Win probability',
    stages: ['Awaiting seal', 'Contract review', 'Negotiation', 'Proposal'], kpiCards: [['Open opportunities', 23, 'blue'], ['Contract review', 4, 'amber'], ['Awaiting seal', 2, 'lavender'], ['Invoice to issue', 3, 'mint']],
    copyEmail: 'Copy email', downloadPpt: 'Download PPT',
    suggest: 'Suggested updates', dialogTitle: 'Suggested update', dialogBody: 'Tech company · Stage → Contract review', skip: 'Skip', confirm: 'Confirm', applied: 'Updates applied',
    updTitle: 'Ready to update', updCount: '3', updRows: [['Tech company', 'Stage → Contract review'], ['Biotech company', 'Meeting update'], ['Logistics company', 'New order delivery update']], applyAll: 'Apply all', pickTitle: 'Choose updates to apply', selectAll: 'Select all', pickCount: (n) => n + ' of 3 selected', applySome: (n) => 'Apply ' + n, appliedSub: '3 deals updated',
    invoice: 'Invoice tracking', month: 'December', week: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    inst: [
      { pill: 'Issued', date: '12/08', line: 'Logistics company · Instalment 3', day: 8, tone: 'mint' },
      { pill: 'Requested', date: '12/16', line: 'Biotech company · Instalment 1', day: 16, tone: 'blue' },
      { pill: 'To issue', date: '12/22', line: 'Tech company · Instalment 2', day: 22, tone: 'amber' },
    ],
    warnPill: 'Won, no schedule', warnCo: 'Manufacturing company', warnLine: 'Won 12/18, no schedule yet', tileDay: '18', tileCo: ['Manufacturing', 'company'],
    paid: 'Tech company · Instalment 1 · Paid', issued: 'Logistics company · Instalment 1 · Issued',
    processing: 'Preparing…', reports: 'Weekly · Monthly', funnelTitle: 'Sales funnel', prioLegend: ['High', 'Mid', 'Low'], funnelStages: ['Leads', 'Needs', 'Proposal', 'Negotiate', 'Contract', 'Sealing'], dealsUnit: 'deals', genWeekly: 'Generate weekly', genMonthly: 'Generate monthly', slideTitle: 'APAC Pipeline Review · December', downloadDeck: 'Download deck', dlDone: 'Download complete', checklist: ['Weekly summary', 'Monthly: 4 groups', 'Ready to export'],
    deals: ['Tech company', 'Biotech company', 'Logistics company'],
    appliedLine: 'Deals updated', warnSub: 'No instalment schedule yet', wonUnit: 'won', catUnit: '', dealUnit: '',
    legend: [['Open opportunities', 23], ['Contract review', 4], ['Awaiting seal', 2], ['Invoice to issue', 3]],
    readoutNote: 'Illustrative scenario', emailCopied: 'Email copied',
  },
};

// Camera shot per scenario: position → target. Each one frames the room differently.
const SHOTS = [
  { p: [6.89, 5.37, 10.12], t: [0.3, 1.1, -0.8] },   // 01 wide establishing (storyboard framing), board + pie
  { p: [4.4, 3.1, 8.0], t: [0.95, 1.45, -1.3] },   // 02 low and frontal on the bar chart
  { p: [7.3, 3.5, 4.9], t: [1.25, 1.45, -1.35] },   // 03 swung right, along the envelope arc
  { p: [5.0, 7.4, 6.9], t: [0.85, 0.95, -0.95] },   // 04 high angle over calendar and cards
  { p: [3.0, 2.9, 7.2], t: [0.9, 1.6, -1.6] },    // 05 close push on the report board
];
const FRAME = { zoom: .68, x: .2914, y: 0 }; // desktop zoom and view offset. 2026-12-16: whole Sales scene moved ~70 px left (x .34 → .2914); earlier pulled back so the bigger board and cabinets fit (was .8 / .39)
const FIXED = { p: [.75, 5.2, 9.5], t: [.4, 1.5, -1.8] }; // review 2: one fixed camera for all five scenarios — higher and more frontal, HR-style diorama (was p [3.6, 3.3, 7.4] t [1.0, 1.6, -1.9])
const CATS = ['High Probability', 'Opportunities to Act', 'Opportunities to Pursue', 'Closed Won']; // 05: product category names (English as written)
const CAT_COUNTS = [3, 2, 2, 1];
const MOVE = 2.2;
const ZOOM0 = { p: [2.82, 3.61, 3.25], t: [-0.35, 1.55, -2.0] }; // 01 close-up on the board
const ZOOM_PIE = { p: [5.3, 3.0, 2.9], t: [2.3, 1.15, -2.2] }; // 01 close-up on the pie + legend
// Scenario 01 beats, in seconds (whole scenario is 8 s).
const B0 = { // review 2: number lands by 0.95 s, KPI readout at 1.1 s, result held from ~1.4 s to 12 s
  toBoard: [.1, .6], count: .15, landed: .95, nod: [1.0, 1.6], pointBoard: [.5, 1.7],
  toPie: [1.8, 2.6], pie: 99, legend: 99, cards: [1.1, 1.1, 1.1, 1.1], pointPie: [2.3, 3.3], nod2: [2.6, 3.2],
  toWide: [3.5, 4.5], hop: 4.5,
};
// Scenario 02 beats, in seconds (whole scenario is 8 s).
const B1 = { // review 2: bars grow 0.1–0.9 s, follow-up readout at 1.1 s
  toLow: [.1, .6],
  grow: [.1, .9],
  dolly: [3.4, 4.6],   // unused (fixed camera)
  card: 1.1,
  nod1: [1.2, 1.8], nod2: [2.6, 3.2],
  point: [1.5, 2.9],
  toEnd: [3.4, 4.4],
  hop: 4.2,
};
// 02 camera poses: position → target.
const C2 = {
  start: { p: [6.9, 2.05, 6.9], t: [1.0, 1.55, -1.6] },    // low, right-side three-quarter, closer (opposite side from 01's push-in)
  low: { p: [1.3, 1.7, 7.0], t: [-.15, 1.6, -2.25] },    // low, near the robot, looking at the board from the left
  dolly: { p: [3.4, 2.35, 5.9], t: [.55, 1.75, -2.25] }, // moved right along the bars
  end: { p: [4.3, 2.3, 6.9], t: [.95, 1.65, -1.6] },    // medium, eye-level end framing: board + flag + right card + robot
};
// Scenario 03 beats, in seconds (whole scenario is 8 s).
const B2 = { // review 2: all envelopes fly in together (0–0.9 s), dialog at 1.3 s, applied at 3.8 s
  fly: [0.0, .7], flyStep: .03,  // envelope i flies fly[0] + i*flyStep → fly[1] + i*flyStep
  glow: [.85, 1.2], glowStep: .08, // 3 envelopes turn amber
  dialog: 1.3,
  cursor: [1.7, 1.9, 2.5],
  click: 2.7,
  dialogOut: [3.1, 3.4],
  done: [3.3, 3.9],
  applied: 3.8,
  pick: [1.62, 2.0, 2.38], pickTick: .22, // 2026-12-17 03 dialog motion: row 1 is ticked from the start; rows 2 and 3 tick at pick[1] and pick[2]
  descend: [.3, 1.8], toDialog: [1.0, 1.6], toEnd: [4.6, 5.8],
  look: [.1, .6], nod1: [1.0, 1.6], point: [1.8, 3.1], nod2: [3.9, 4.5], hop: 5.0,
};
const C3 = {
  start: { p: [-.6, 6.3, 7.4], t: [.5, 1.2, -1.3] },   // high, three-quarter from the left
  mid: { p: [2.2, 4.3, 7.6], t: [.8, 1.5, -1.8] },    // descended, facing the board, wide enough for envelopes flying in
  dialog: { p: [4.4, 3.1, 6.6], t: [1.2, 1.45, -2.1] }, // closer, toward the dialog on the right, dialog fully in frame
  end: { p: [5.9, 3.9, 8.3], t: [1.0, 1.35, -1.3] },   // pulled back and up, from the right
};
// Scenario 04 beats, in seconds (whole scenario is 8 s).
const B3 = { // review 2: instalment readout at 0.3 s (calendar days colour by 0.8 s), warning at 3.6 s
  pull: [.6, 2.4],       // unused (fixed camera)
  cards: [.3, .3, .3],
  cardsOut: [3.0, 3.3],
  tile: [3.3, 4.0],
  bell: 3.55,
  ring: [3.7, 4.9],
  startle: [3.75, 4.15],
  warn: 3.6,
  toEnd: [6.3, 7.6],
  look: [.1, .6], nod1: [1.0, 1.6], point: [3.5, 4.9], nod2: [4.1, 4.7], back: [4.9, 5.7], hop: 5.4,
};
const C4 = {
  start: { p: [2.6, 3.4, 2.0], t: [.15, 1.8, -2.3] },  // close on the calendar, slightly high, from the right
  room: { p: [4.0, 4.7, 5.9], t: [1.2, 1.75, -1.9] },    // pulled back and up: board + robot + right wall
  end: { p: [3.8, 4.4, 6.3], t: [1.2, 1.7, -1.9] },    // high three-quarter, eased back slightly
};
// Scenario 05 beats, in seconds (whole scenario is 16 s; hold from 11.4 s to 16 s).
const B4 = { // review 2 (17 s): bars grow together 0.1–0.9 s; colour groups by ~3.9 s; download done 9.95 s, held to 17 s
  title: .1,
  grow: .1, growStep: 0, growDur: .8, // all six funnel bars grow at the same time
  morph: [2.0, 2.7],
  colour: 2.8,             // cards coloured by priority (amber / blue / lavender) — colour is the only priority cue on the board
  btns: 3.9,
  cur1: [3.9, 4.0, 4.45, 4.8, 5.1], click1: 4.5,
  toSlide: [4.7, 5.2],
  slideIn: [4.9, 5.4],
  fly: 5.4, flyStep: .07, flyDur: .75,
  mint: 6.1,
  lostGrey: 7.1, lostX: 7.2, lostDrop: [7.5, 8.0],
  scroll: [8.2, 9.2],
  cur2: [9.2, 9.3, 9.5], click2: 9.5,
  done: 9.95,
  look: [.1, .6], nod1: [1.0, 1.6], point: [5.3, 7.7], nod2: [8.1, 8.6], back: [9.5, 10.3], hop: 10.1,
};
const smoother = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * x * (x * (x * 6 - 15) + 10));
const swin = (t, [a, b]) => smoother((t - a) / (b - a)); // seconds the camera takes to glide to a new shot

const ease = (x) => (x <= 0 ? 0 : x >= 1 ? 1 : x * x * (3 - 2 * x));
const win = (t, a, b) => ease((t - a) / (b - a));
const mix = (a, b, k) => a + (b - a) * k;
const pop = (t, a, d = .45) => { // 0→1 with a little overshoot
  const k = Math.min(1, Math.max(0, (t - a) / d));
  return k <= 0 ? 0 : 1 + Math.sin(k * Math.PI) * .12 * (1 - k * .3) - (1 - k) ** 3;
};
const lerpColor = (a, b, k) => `#${new THREE.Color(a).lerp(new THREE.Color(b), k).getHexString()}`;

const Clock = createContext(null);
const useClock = () => useContext(Clock);

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
function text(ctx, s, x, y, size, color, { weight = 500, align = 'left', alpha = 1 } = {}) {
  ctx.save(); ctx.globalAlpha *= alpha; ctx.fillStyle = color; ctx.textAlign = align; ctx.textBaseline = 'alphabetic';
  ctx.font = `${weight} ${size}px ${FONT}`; ctx.fillText(s, x, y); ctx.restore();
}
function fit(ctx, s, w, h, max, color, weight = 700) {
  // Centre one line in a pill, shrinking the type until it fits.
  let size = max; ctx.font = `${weight} ${size}px ${FONT}`;
  while (size > 18 && ctx.measureText(s).width > w - 110) { size -= 2; ctx.font = `${weight} ${size}px ${FONT}`; }
  text(ctx, s, w / 2, h / 2 + size * .3 - 6, size, color, { weight, align: 'center' });
}
function btnLabel(ctx, s, cx, cy, size, color, maxW) {
  // Button label: one line when it fits, otherwise two balanced lines (English).
  ctx.font = '700 ' + size + 'px ' + FONT;
  if (ctx.measureText(s).width <= maxW) { text(ctx, s, cx, cy + size * .34, size, color, { weight: 700, align: 'center' }); return; }
  const ws = s.split(' '); let best = 1, bd = Infinity;
  for (let k = 1; k < ws.length; k++) { const d = Math.abs(ctx.measureText(ws.slice(0, k).join(' ')).width - ctx.measureText(ws.slice(k).join(' ')).width); if (d < bd) { bd = d; best = k; } }
  text(ctx, ws.slice(0, best).join(' '), cx, cy - size * .12, size, color, { weight: 700, align: 'center' });
  text(ctx, ws.slice(best).join(' '), cx, cy + size * .98, size, color, { weight: 700, align: 'center' });
}
function check(ctx, cx, cy, s, color, width) {
  ctx.save(); ctx.strokeStyle = color; ctx.lineWidth = width; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(cx - s * .5, cy); ctx.lineTo(cx - s * .12, cy + s * .38); ctx.lineTo(cx + s * .55, cy - s * .38); ctx.stroke(); ctx.restore();
}
function envelope(ctx, cx, cy, w, h, alpha = 1, color = C.blue) {
  ctx.save(); ctx.globalAlpha *= alpha;
  rr(ctx, cx - w / 2, cy - h / 2, w, h, 18); ctx.fillStyle = color; ctx.fill();
  ctx.strokeStyle = '#dbe5f1'; ctx.lineWidth = 7; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(cx - w / 2 + 16, cy - h / 2 + 16); ctx.lineTo(cx, cy + h * .08); ctx.lineTo(cx + w / 2 - 16, cy - h / 2 + 16); ctx.stroke();
  ctx.restore();
}

function useCanvas(w, h) {
  const made = useMemo(() => {
    const canvas = document.createElement('canvas'); canvas.width = w; canvas.height = h;
    // review v2: draw at 2x resolution and keep mipmaps + anisotropy so text edges stay crisp
    const SS = 2; canvas.width = w * SS; canvas.height = h * SS;
    const ctx = canvas.getContext('2d'); ctx.scale(SS, SS);
    const texture = new THREE.CanvasTexture(canvas);
    texture.colorSpace = THREE.SRGBColorSpace; texture.anisotropy = 16;
    texture.generateMipmaps = true; texture.minFilter = THREE.LinearMipmapLinearFilter; texture.magFilter = THREE.LinearFilter;
    return { canvas, ctx, texture };
  }, [w, h]);
  useEffect(() => () => made.texture.dispose(), [made]);
  return made;
}

// ---------- board (dark slate screen, redrawn while it animates) ----------
const BW = 1600, BH = 920;
function drawBoard(ctx, scenario, t, L) {
  ctx.clearRect(0, 0, BW, BH);
  ctx.fillStyle = C.slate; ctx.fillRect(0, 0, BW, BH);
  const title = (s) => text(ctx, s, 90, 125, 58, '#d4dce6', { weight: 700 });
  if (scenario === 0) {
    // review v2 01: the board holds only the big number NT$48.6M (no title, no charts). The other four homepage
    // numbers are on front-facing white cards on the right wall.
    const slot = 1 - win(t, B0.count - .25, B0.count + .2);
    if (slot > 0) {
      ctx.save(); ctx.globalAlpha = slot;
      ctx.fillStyle = '#6b7686'; rr(ctx, 300, 370, 1000, 180, 44); ctx.fill();
      ctx.fillStyle = '#e8edf2'; rr(ctx, 750, 452, 100, 16, 8); ctx.fill();
      ctx.restore();
    }
    const k = win(t, B0.count, B0.landed);
    if (k > 0) {
      const glow = win(t, B0.landed - .1, B0.landed + .25) * (1 - win(t, B0.landed + .5, B0.landed + 1.4));
      ctx.save(); ctx.shadowColor = 'rgba(227,165,96,.85)'; ctx.shadowBlur = 60 * glow;
      text(ctx, 'NT$' + (48.6 * k).toFixed(1) + 'M', BW / 2, 590, 300, C.amber, { weight: 700, align: 'center', alpha: Math.min(1, k * 4) });
      ctx.restore();
    }
  } else if (scenario === 1) {
    // 02 (product spec): four 成交機率 bars sorted high → low, heights proportional to the probability:
    // 待用印 90% / 合約審閱 75% / 議價協商 60% / 提案報價 40%. Labels are two lines (stage / percent) so they never overlap;
    // English stage names wider than a slot are wrapped onto two lines.
    const deals = [[L.stages[0], 90, C.amber], [L.stages[1], 75, C.lavender], [L.stages[2], 60, C.blue], [L.stages[3], 40, C.mint]];
    const slots = [260, 620, 980, 1340];
    const grow = win(t, B1.grow[0], B1.grow[1]);
    const glow = win(t, B1.card, B1.card + .3) * (1 - .55 * win(t, B1.card + .9, B1.card + 1.8));
    ctx.fillStyle = '#4b5767'; ctx.fillRect(140, 800, 1320, 6);
    const FS = 72, MAXW = 340;
    deals.forEach(([stage, p, color], i) => {
      const x = slots[i];
      const full = 480 * p / 100, h = full * grow;
      if (h > 1) {
        ctx.save(); rr(ctx, x - 100, 800 - full, 200, full, 22); ctx.clip();
        ctx.fillStyle = lerpColor(C.blue, color, grow);
        ctx.fillRect(x - 100, 800 - h, 200, h); ctx.restore();
      }
      if (i === 0 && glow > 0) {
        ctx.save(); ctx.globalAlpha = glow; ctx.shadowColor = 'rgba(227,165,96,.9)'; ctx.shadowBlur = 50 * glow;
        ctx.strokeStyle = '#ffe2bd'; ctx.lineWidth = 8; rr(ctx, x - 110, 790 - h, 220, h + 10, 26); ctx.stroke(); ctx.restore();
      }
      ctx.font = `700 ${FS}px ${FONT}`;
      let lines = [stage];
      if (ctx.measureText(stage).width > MAXW && stage.includes(' ')) {
        const ws = stage.split(' '); let best = 0, bd = Infinity;
        for (let k = 1; k < ws.length; k++) { const d = Math.abs(ctx.measureText(ws.slice(0, k).join(' ')).width - ctx.measureText(ws.slice(k).join(' ')).width); if (d < bd) { bd = d; best = k; } }
        lines = [ws.slice(0, best).join(' '), ws.slice(best).join(' ')];
      }
      lines.push(Math.round(p * grow) + '%');
      const a = Math.min(1, .35 + grow);
      lines.forEach((ln, j) => text(ctx, ln, x, 770 - h - (lines.length - 1 - j) * 78, FS, '#f2f5f8', { weight: 700, align: 'center', alpha: a }));
    });
  } else if (scenario === 2) {
    // 03 storyboard: k1 envelopes fly in → k2 eight envelopes, three glowing amber → k3 big mint check.
    const cols = [290, 630, 970, 1310], rows = [300, 620], ew = 250, eh = 172;
    const hot = new Set([1, 4, 7]);
    const done = win(t, B2.done[0], B2.done[1]);
    if (done < 1) {
      let n = 0;
      rows.forEach((cy, r) => cols.forEach((cx, c) => {
        const i = n++;
        const k = win(t, B2.fly[0] + i * B2.flyStep, B2.fly[1] + i * B2.flyStep);
        if (k <= 0) return;
        const x = mix(1780, cx, k), y = mix(cy + (r ? 160 : -160), cy, k);
        const g = hot.has(i) ? win(t, B2.glow[0] + (i % 3) * B2.glowStep, B2.glow[1] + (i % 3) * B2.glowStep) : 0;
        ctx.save(); ctx.globalAlpha = Math.min(1, k * 2) * (1 - done);
        if (g > 0) { ctx.shadowColor = 'rgba(227,165,96,.95)'; ctx.shadowBlur = 46 * g; }
        envelope(ctx, x, y, ew, eh, 1, lerpColor(C.blue, C.amber, g));
        ctx.restore();
      }));
    }
    if (done > 0) {
      const k = pop(t, B2.done[0] + .1, .55);
      ctx.save(); ctx.globalAlpha = Math.min(1, done * 1.5);
      ctx.translate(BW / 2, BH / 2 + 10); ctx.scale(Math.max(.001, k), Math.max(.001, k));
      ctx.shadowColor = 'rgba(143,207,174,.8)'; ctx.shadowBlur = 50;
      ctx.fillStyle = C.mint; ctx.beginPath(); ctx.arc(0, 0, 210, 0, Math.PI * 2); ctx.fill();
      ctx.shadowBlur = 0;
      check(ctx, 0, 6, 210, '#ffffff', 34);
      ctx.restore();
    }
  } else if (scenario === 3) {
    // review v2 04: calendar without date digits or weekday labels; the card days 8/16/22 are marked by colour only;
    // k3: cell 18 grows into a glowing tile 「18 / 製造公司」 (key day, big).
    const cols = 7, x0 = 110, y0 = 120, cw = 186, ch = 136, gx = 14, gy = 14;
    const cell = (day) => { const i = day + 1; return [x0 + (i % cols) * (cw + gx), y0 + Math.floor(i / cols) * (ch + gy)]; };
    const marks = { 8: C.mint, 16: C.blue, 22: C.amber };
    const tile = win(t, B3.tile[0], B3.tile[1]);
    for (let day = 1; day <= 31; day++) {
      const [x, y] = cell(day);
      const ci = L.inst.findIndex((c) => c.day === day);
      const mk = ci >= 0 ? win(t, B3.cards[ci] + .1, B3.cards[ci] + .5) : 0;
      ctx.fillStyle = mk > 0 ? lerpColor(C.slateCell, marks[day], mk * .9) : C.slateCell;
      rr(ctx, x, y, cw, ch, 16); ctx.fill();
    }
    if (tile > 0) {
      const [x, y] = cell(18);
      const k = pop(t, B3.tile[0], .7);
      // review 3 item 2: a company name on two lines (EN) gets a wider, taller tile that grows left and down,
      // so its top-right corner (and the bell on it) stays where the one-line (zh) tile has it.
      const coLines = Array.isArray(L.tileCo) ? L.tileCo : [L.tileCo], coSize = coLines.length > 1 ? 64 : 76;
      ctx.font = '700 ' + coSize + 'px ' + FONT;
      const coW = Math.max(...coLines.map((s) => ctx.measureText(s).width));
      const W = coLines.length > 1 ? Math.max(330, coW + 80) : 330, H = 290 + (coLines.length - 1) * 70;
      const w = mix(cw, W, k), h = mix(ch, H, k), w0 = mix(cw, 330, k), h0 = mix(ch, 290, k);
      const cx = x + cw / 2 + (w0 - w) / 2, cy = y + ch / 2 + (h - h0) / 2, top = cy - h / 2;
      ctx.save(); ctx.globalAlpha = Math.min(1, tile * 2);
      ctx.shadowColor = 'rgba(232,120,104,.85)'; ctx.shadowBlur = 60 * tile;
      rr(ctx, cx - w / 2, cy - h / 2, w, h, 34); ctx.fillStyle = '#fdf3f0'; ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 8; ctx.strokeStyle = CORAL; ctx.stroke();
      ctx.restore();
      if (k > .35) {
        const a2 = Math.min(1, (k - .35) / .4);
        text(ctx, L.tileDay, cx, top + h0 / 2 + 8, 120, CORAL_INK, { weight: 700, align: 'center', alpha: a2 });
        coLines.forEach((s, j) => text(ctx, s, cx, top + h0 / 2 + (coLines.length > 1 ? 82 : 96) + j * 70, coSize, C.ink, { weight: 700, align: 'center', alpha: a2 }));
      }
    }
  } else {
    // 05 (priority revision, 16 s): 銷售漏斗 amount bars (big amount on top, stage name below; no small count)
    // → new screen: bars morph into stacks of deal cards (one card per deal, big 「N 筆」), cards coloured by priority
    //   (高 amber / 中 blue / 低 lavender) with a legend → bottom buttons 「產生週報」/「產生月報」 (月報 clicked)
    // → slide 「APAC Pipeline Review・12 月」: cards fly into the column of their colour, one mint card into Closed Won,
    //   one 流失 card turns grey with an X and drops out. No count numbers on the slide.
    const amounts = [8.2, 12.6, 10.4, 7.8, 5.6, 4.0], counts = [6, 5, 4, 3, 3, 2]; // sum 48.6M / 23 deals
    const prio = [2, 2, 1, 0, 0, 0]; // per stage: 0 高 → High Probability, 1 中 → Opportunities to Act, 2 低 → Opportunities to Pursue
    const n6 = 6, bw = 160, bgap = 96, bx0 = (BW - (n6 * bw + (n6 - 1) * bgap)) / 2, base = 610, unit = 330 / 12.6;
    const cols = [C.amber, C.blue, C.lavender, C.mint];
    const PC = [C.amber, C.blue, C.lavender];
    const toSlide = win(t, B4.toSlide[0], B4.toSlide[1]);
    const stackBottom = 596, ch = 54, cp = 58, cardW = 210;
    const cardRect = (i, j) => [bx0 + i * (bw + bgap) + (bw - cardW) / 2, stackBottom - (j + 1) * cp + (cp - ch), cardW, ch];
    const drawDeal = (x, y, w, h, fill, tint, alpha, dots = 0, dotA = 1, dotCol = '#303945') => {
      if (alpha <= 0) return;
      const s = h / 92;
      ctx.save(); ctx.globalAlpha *= alpha;
      ctx.fillStyle = fill; rr(ctx, x, y, w, h, 16 * s + 4); ctx.fill();
      {
        ctx.fillStyle = tint; rr(ctx, x + 16 * s, y + h * .25, h * .5, h * .5, 10 * s); ctx.fill();
        ctx.fillStyle = lerpColor(tint, '#ffffff', .35); rr(ctx, x + h * .5 + 30 * s, y + h * .30, Math.max(10, w - h * .5 - 60 * s), Math.max(6, h * .15), 6); ctx.fill();
        ctx.fillStyle = '#ffffff'; rr(ctx, x + h * .5 + 30 * s, y + h * .58, Math.max(8, (w - h * .5 - 60 * s) * .6), Math.max(5, h * .12), 5); ctx.fill();
      }
      ctx.restore();
    };
    const neutralFill = lerpColor(C.blue, '#ffffff', .55);
    if (toSlide < 1) {
      ctx.save(); ctx.globalAlpha = 1 - toSlide;
      const ta = win(t, B4.title, B4.title + .4);
      text(ctx, L.funnelTitle, L.dealsUnit === 'deals' ? 70 : BW / 2, 92, 76, '#f2f5f8', { weight: 700, align: L.dealsUnit === 'deals' ? 'left' : 'center', alpha: ta });
      const barsA = 1 - win(t, B4.morph[0], B4.morph[0] + .35);
      if (barsA > 0) { ctx.save(); ctx.globalAlpha *= barsA; ctx.fillStyle = '#4b5767'; ctx.fillRect(bx0 - 30, base, n6 * bw + (n6 - 1) * bgap + 60, 6); ctx.restore(); }
      for (let i = 0; i < n6; i++) {
        const g = win(t, B4.grow + i * B4.growStep, B4.grow + i * B4.growStep + B4.growDur);
        const x = bx0 + i * (bw + bgap), cx = x + bw / 2, full = amounts[i] * unit, h = full * g;
        if (h > 1 && barsA > 0) { ctx.save(); ctx.globalAlpha *= barsA; ctx.fillStyle = C.blue; rr(ctx, x, base - h, bw, h, 18); ctx.fill(); ctx.restore(); }
        const na = Math.min(1, Math.max(0, (g - .6) * 2.5)) * (1 - win(t, B4.morph[0], B4.morph[0] + .3));
        if (na > 0) text(ctx, amounts[i].toFixed(1) + 'M', cx, base - full - 26, 76, '#f2f5f8', { weight: 700, align: 'center', alpha: na });
        const st = L.funnelStages[i], lines = Array.isArray(st) ? st : [st];
        lines.forEach((ln, j) => text(ctx, ln, cx, base + 88 + j * 64, L.dealsUnit === 'deals' ? 54 : 58, '#d4dce6', { weight: 500, align: 'center', alpha: ta })); // review 3: one row, one height
      }
      if (t >= B4.morph[0]) {
        for (let i = 0; i < n6; i++) {
          const x = bx0 + i * (bw + bgap), cx = x + bw / 2, full = amounts[i] * unit;
          const col = win(t, B4.colour + i * .12, B4.colour + i * .12 + .45);
          for (let j = 0; j < counts[i]; j++) {
            const m = win(t, B4.morph[0] + i * .06 + j * .05, B4.morph[1] + i * .06 + j * .05);
            if (m <= 0) continue;
            const [tx, ty, w, hh] = cardRect(i, j);
            const sy = base - full + (counts[i] - 1 - j) * (full / counts[i]);
            const px = mix(x, tx, m), py = mix(sy, ty, m), pw = mix(bw, w, m), ph = mix(Math.max(8, full / counts[i] - 6), hh, m);
            const fill = lerpColor(neutralFill, lerpColor(PC[prio[i]], '#ffffff', .55), col);
            const tint = lerpColor(C.blue, PC[prio[i]], col);
            drawDeal(px, py, pw, ph, fill, tint, Math.min(1, m * 3));
          }
        }
      }
      const ba = win(t, B4.btns, B4.btns + .35);
      if (ba > 0) {
        const pressed = t >= B4.click1 && t < B4.click1 + .35;
        const by = 806, bh = 100, w1 = 520, w2 = 560, gp = 56, x1 = BW / 2 - (w1 + w2 + gp) / 2, x2 = x1 + w1 + gp;
        const btn = (x, w, label, primary) => {
          const dy = primary && pressed ? 12 : 0;
          ctx.save(); ctx.globalAlpha *= ba;
          if (!(primary && pressed)) { ctx.save(); ctx.translate(0, 5); ctx.fillStyle = primary ? '#0f151d' : '#111820'; rr(ctx, x, by + 8, w, bh, 34); ctx.fill(); ctx.restore(); }
          ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = primary && pressed ? 6 : 30; ctx.shadowOffsetY = primary && pressed ? 2 : 14;
          rr(ctx, x, by + dy, w, bh, 34);
          if (primary) { ctx.fillStyle = pressed ? '#33415a' : '#1b2430'; ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.lineWidth = 4; ctx.strokeStyle = pressed ? C.mint : '#8d9bb0'; ctx.stroke(); }
          if (primary && pressed) { ctx.shadowBlur = 0; ctx.lineWidth = 6; ctx.strokeStyle = C.mint; ctx.stroke(); }
          else if (!primary) { ctx.fillStyle = '#3a4655'; ctx.fill(); ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.lineWidth = 6; ctx.strokeStyle = '#d4dce6'; ctx.stroke(); }
          ctx.restore();
          ctx.save(); ctx.globalAlpha *= ba;
          text(ctx, label, x + w / 2, by + dy + 72, 64, '#f2f5f8', { weight: 700, align: 'center' }); // review 2: 56 → 64
          ctx.restore();
        };
        btn(x1, w1, L.genWeekly, false);
        btn(x2, w2, L.genMonthly, true);
        if (t >= B4.click1 && t < B4.click1 + .6) {
          const r = win(t, B4.click1, B4.click1 + .6);
          ctx.save(); ctx.globalAlpha *= ba * (1 - r); ctx.strokeStyle = C.mint; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.arc(x2 + w2 / 2 + 60, by + bh / 2 + 20, 30 + r * 90, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        }
      }
      ctx.restore();
    }
    const cw = 384, gap = 12, cx0 = (BW - (4 * cw + 3 * gap)) / 2, top = 190, hdrB = 392;
    // review 4 (2026-12-21): with the Priority label + dots gone, the cards move up by HDR_GAP so they sit ~40 px under
    // the colour bars; the later scroll (and the 「下載簡報」 button) shift by the same amount, so the scrolled end frame is unchanged.
    const HDR_GAP = 150;
    const slideIn = win(t, B4.slideIn[0], B4.slideIn[1]);
    const scr = swin(t, B4.scroll), SD = 320 - HDR_GAP; // content scrolls up by SD (review 4: less scroll, the header gap is gone)
    const clipTop = 160;
    if (slideIn > 0) {
      ctx.save(); ctx.globalAlpha = slideIn;
      ctx.beginPath(); ctx.rect(0, clipTop, BW, mix(BH, 734, scr) - clipTop); ctx.clip();
      // columns + headers scroll with the content
      cols.forEach((col, i) => {
        const x = cx0 + i * (cw + gap), ty = top - SD * scr;
        ctx.fillStyle = '#46525f'; rr(ctx, x, ty, cw, 2400, 28); ctx.fill();
        ctx.fillStyle = col; rr(ctx, x + 24, ty, cw - 48, 14, 7); ctx.fill();
        // column header text removed (2026-12-15 user request); review 4 (2026-12-21): the "Priority" label and the
        // 1–3 priority dots are removed too — the column colour alone shows priority (no repeated cue)
      });
      ctx.restore();
    }
    // title stays pinned; repaint the strip above the clip so scrolled content never shows behind it
    if (slideIn > 0) {
      ctx.save(); ctx.globalAlpha = slideIn; ctx.fillStyle = C.slate; ctx.fillRect(0, 0, BW, clipTop); ctx.restore();
      text(ctx, L.slideTitle, BW / 2, 120, 84, '#f2f5f8', { weight: 700, align: 'center', alpha: slideIn });
    }
    if (t >= B4.fly) {
      const cgap = 14, chh = 88, pitch = chh + cgap;
      const layout = (col, slot) => {
        const x = cx0 + col * (cw + gap);
        return [x + 40, hdrB + 10 - HDR_GAP + slot * pitch, cw - 80, chh];
      };
      const deals = [];
      for (let i = 0; i < n6; i++) for (let j = 0; j < counts[i]; j++) deals.push([i, j]);
      const slotOf = {}, used = [0, 0, 0];
      deals.forEach(([i, j]) => { slotOf[i + ':' + j] = used[prio[i]]++; });
      const lostKey = '4:' + (counts[4] - 1), lostSlot = slotOf[lostKey];
      const dropK = win(t, B4.lostDrop[0], B4.lostDrop[1]);
      const colCount = [used[0], used[1], used[2]];
      ctx.save();
      ctx.beginPath(); ctx.rect(0, clipTop, BW, mix(BH, 734, scr) - clipTop); ctx.clip();
      let n = 0;
      deals.forEach(([i, j]) => {
        const col = prio[i], lost = i === 4 && j === counts[4] - 1;
        const st = B4.fly + n * B4.flyStep; n++;
        const k = win(t, st, st + B4.flyDur);
        if (k <= 0) return;
        const [sx, sy, sw, sh] = cardRect(i, j);
        let slot = slotOf[i + ':' + j];
        if (!lost && col === 0 && slot > lostSlot) slot -= dropK; // close the gap left by the 流失 card
        const [tx, ty, tw, th] = layout(col, slot);
        let px = mix(sx, tx, k), py = mix(sy, ty, k);
        const pw = mix(sw, tw, k), ph = mix(sh, th, k);
        let alpha = 1, grey = 0, x1 = 0, x2 = 0;
        if (lost) {
          grey = win(t, B4.lostGrey, B4.lostGrey + .25);
          const d = dropK;
          px -= 200 * win(d, 0, .5); py += 520 * d * d; alpha *= 1 - win(d, .4, 1);
          x1 = win(t, B4.lostX, B4.lostX + .2); x2 = win(t, B4.lostX + .2, B4.lostX + .4);
        }
        py -= SD * scr;
        if (alpha <= 0 || py > BH) return;
        drawDeal(px, py, pw, ph, lerpColor(lerpColor(PC[col], '#ffffff', .55), '#d5d9df', grey), lerpColor(PC[col], '#aab3bf', grey), alpha);
        if (x1 > 0) {
          const mx = px + pw / 2, my = py + ph / 2, hw = Math.min(30, ph * .34);
          ctx.save(); ctx.globalAlpha *= alpha;
          ctx.strokeStyle = '#4b5767'; ctx.lineWidth = 12; ctx.lineCap = 'round';
          ctx.beginPath(); ctx.moveTo(mx - hw, my - hw); ctx.lineTo(mx - hw + 2 * hw * x1, my - hw + 2 * hw * x1); ctx.stroke();
          if (x2 > 0) { ctx.beginPath(); ctx.moveTo(mx + hw, my - hw); ctx.lineTo(mx + hw - 2 * hw * x2, my - hw + 2 * hw * x2); ctx.stroke(); }
          ctx.restore();
        }
      });
      // review 3: no filler cards — the slide holds exactly the funnel's deals (22 after the lost one drops out, plus 1 Closed Won)
      const km = win(t, B4.mint, B4.mint + .8);
      if (km > 0) {
        const [tx, ty, tw, th] = layout(3, 0);
        const px = mix(tx + 520, tx, km), py = mix(ty + 60, ty, km) - SD * scr;
        drawDeal(px, py, tw, th, lerpColor(C.mint, '#ffffff', .55), C.mint, Math.min(1, km * 3) * slideIn);
      }
      ctx.restore();
      // 「下載簡報」 button at the bottom of the slide content, revealed by the scroll
      if (scr > 0) {
        const pressed = t >= B4.click2 && t < B4.click2 + .35;
        const bw2 = 560, bh2 = 104, bx = BW / 2 - bw2 / 2, byy = 1070 - HDR_GAP - SD * scr, dy = pressed ? 10 : 0;
        ctx.save();
        if (!pressed) { ctx.save(); ctx.fillStyle = '#0f151d'; rr(ctx, bx, byy + 8, bw2, bh2, 36); ctx.fill(); ctx.restore(); }
        ctx.shadowColor = 'rgba(0,0,0,.55)'; ctx.shadowBlur = pressed ? 6 : 30; ctx.shadowOffsetY = pressed ? 2 : 14;
        rr(ctx, bx, byy + dy, bw2, bh2, 36); ctx.fillStyle = pressed ? '#33415a' : '#1b2430'; ctx.fill();
        const doneBtn = t >= B4.done - .1;
        ctx.shadowBlur = 0; ctx.shadowOffsetY = 0; ctx.lineWidth = pressed || doneBtn ? 6 : 4; ctx.strokeStyle = pressed || doneBtn ? C.mint : '#8d9bb0'; ctx.stroke();
        const label = L.downloadDeck, size = 60;
        ctx.font = '700 ' + size + 'px ' + FONT; const tw = ctx.measureText(label).width, icon = 56, gapI = 24;
        const x0 = BW / 2 - (icon + gapI + tw) / 2, cy = byy + dy + bh2 / 2, ix = x0 + icon / 2;
        // presentation icon: a small slide with a mini bar chart (drawn, replaces the download arrow)
        ctx.strokeStyle = '#ffffff'; ctx.fillStyle = '#ffffff'; ctx.lineWidth = 6; ctx.lineJoin = 'round';
        rr(ctx, ix - 28, cy - 22, 56, 40, 6); ctx.stroke();
        ctx.fillRect(ix - 18, cy + 4, 8, 9); ctx.fillRect(ix - 5, cy - 4, 8, 17); ctx.fillRect(ix + 8, cy - 12, 8, 25);
        ctx.lineWidth = 5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ix - 14, cy + 27); ctx.lineTo(ix + 14, cy + 27); ctx.stroke();
        text(ctx, label, x0 + icon + gapI, cy + size * .34, size, '#ffffff', { weight: 700 });
        if (t >= B4.click2 && t < B4.click2 + .6) {
          const r = win(t, B4.click2, B4.click2 + .6);
          ctx.globalAlpha = 1 - r; ctx.strokeStyle = C.mint; ctx.lineWidth = 8;
          ctx.beginPath(); ctx.arc(bx + bw2 - 40, cy + 16, 30 + r * 90, 0, Math.PI * 2); ctx.stroke();
        }
        ctx.restore();
      }
    }
  }
}
// Board screen mapping: canvas (BW×BH) → world. Board group at [0.15, 0, -2.3], screen plane 2.76 wide at local [0, 1.88, .064].
const BOARD_S = 1.38; // 2026-12-16 cabinets: board enlarged again (was 1.1). Earlier: review 2: board 10% larger (scaled from its feet), so it reads as the focus and board text stays ≥ 12 px at 1440
const boardWorld = (cx, cy, z = -2.3 + .064 * BOARD_S) => [.15 + BOARD_S * (cx / BW - .5) * 2.76, BOARD_S * (1.88 - (cy / BH - .5) * 2.76 * BH / BW), z];
const CELL18 = (() => { const i = 19; return [110 + (i % 7) * 200 + 93, 215 + Math.floor(i / 7) * 132 + 59]; })();
const bellRing = (t) => { // radians of side-to-side swing
  const [a, b] = B3.ring;
  if (t < a) return 0;
  const u = t - a;
  if (t < b) { const k = (t - a) / (b - a); return Math.sin(u * Math.PI * 2 * 3.2) * .42 * (1 - .55 * k); }
  const v = t - b; return Math.sin(v * Math.PI * 2 * 2.2) * .12 * Math.exp(-v * 2.2);
};
function AlarmBell() {
  // 04 k3: chunky matte-clay alarm bell on the upper-right corner of the enlarged 「18 / 製造公司」 tile; swings side to side, flat front-facing ring arcs pulse beside it.
  const clock = useClock();
  const { camera } = useThree();
  const root = useRef(), swing = useRef(), arcs = useRef();
  const arcTex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 256; c.height = 256;
    const g = c.getContext('2d');
    g.strokeStyle = '#f2a08c'; g.lineCap = 'round';
    [[52, 13], [84, 11], [114, 9]].forEach(([r, lw]) => { g.lineWidth = lw; g.beginPath(); g.arc(8, 128, r, -Math.PI * .32, Math.PI * .32); g.stroke(); });
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }, []);
  const pivot = boardWorld(CELL18[0] + 165 + 62, CELL18[1] - 145 - 92, -2.3 + .2);
  useFrame(() => {
    const on = clock.scenario === 3;
    const t = clock.t;
    const k = on ? pop(t, B3.bell, .5) : 0;
    root.current.visible = on && t > B3.bell && k > .01;
    root.current.scale.setScalar(Math.max(.001, k));
    swing.current.rotation.z = clock.reduced ? 0 : bellRing(t);
    arcs.current.quaternion.copy(camera.quaternion);
    const ringing = on && !clock.reduced && t > B3.ring[0] - .05;
    const pulse = ringing ? .55 + .45 * Math.abs(Math.sin((t - B3.ring[0]) * Math.PI * 3.2)) : (on ? .8 : 0);
    const fade = on ? win(t, B3.bell + .1, B3.bell + .35) : 0;
    arcs.current.children.forEach((m, i) => {
      m.material.opacity = fade * (clock.reduced ? .85 : pulse);
      const sc = clock.reduced ? 1 : .9 + .12 * pulse;
      m.scale.set(i === 0 ? -sc : sc, sc, 1);
    });
  });
  return <group ref={root} position={pivot}>
    <group ref={swing} position={[0, .2, 0]}>
      <group position={[0, -.2, 0]}>
        <mesh position={[0, .215, -.05]} castShadow><sphereGeometry args={[.035, 20, 14]} /><meshStandardMaterial color={C.leg} roughness={.55} /></mesh>
        <mesh position={[0, .185, 0]} castShadow><torusGeometry args={[.032, .012, 10, 24]} /><meshStandardMaterial color={C.amber} roughness={.6} /></mesh>
        {/* dome + flared skirt (sphere/cylinder primitives: reliable chunky bell silhouette) */}
        <mesh position={[0, .03, 0]} scale={[1, .92, 1]} castShadow><sphereGeometry args={[.17, 36, 24]} /><meshStandardMaterial color={CORAL} roughness={.62} /></mesh>
        <mesh position={[0, -.06, 0]} castShadow><cylinderGeometry args={[.168, .215, .17, 40]} /><meshStandardMaterial color={CORAL} roughness={.62} /></mesh>
        <mesh position={[0, .168, 0]} castShadow><sphereGeometry args={[.04, 18, 12]} /><meshStandardMaterial color={C.amber} roughness={.6} /></mesh>
        <mesh position={[0, -.14, 0]} rotation={[Math.PI / 2, 0, 0]} castShadow><torusGeometry args={[.228, .022, 12, 40]} /><meshStandardMaterial color={C.amber} roughness={.6} /></mesh>
        <mesh position={[0, -.19, 0]} castShadow><sphereGeometry args={[.042, 18, 12]} /><meshStandardMaterial color="#c9822f" roughness={.6} /></mesh>
      </group>
    </group>
    <group ref={arcs} position={[0, 0, .06]}>
      {[0, 1].map((i) => <mesh key={i} position={[i === 0 ? -.27 : .27, -.02, 0]} renderOrder={6}>
        <planeGeometry args={[.3, .3]} />
        <meshBasicMaterial map={arcTex} transparent depthWrite={false} depthTest={false} toneMapped={false} />
      </mesh>)}
    </group>
  </group>;
}

function Board({ L }) {
  const clock = useClock();
  const { ctx, texture } = useCanvas(BW, BH);
  const last = useRef('');
  useFrame(() => {
    const key = `${clock.scenario}:${Math.round(clock.t * 30)}:${clock.fonts}`;
    if (key === last.current) return;
    last.current = key; drawBoard(ctx, clock.scenario, clock.t, L); texture.needsUpdate = true;
  });
  return <group position={[0.15, 0, -2.3]} scale={BOARD_S}>
    {[-1.3, 1.3].map((x) => <group key={x}>
      <mesh position={[x, .62, 0]} castShadow><cylinderGeometry args={[.045, .05, 1.24, 20]} /><meshStandardMaterial color={C.leg} roughness={.5} metalness={.25} /></mesh>
      <RoundedBox position={[x, .04, .08]} args={[.16, .07, .55]} radius={.03} castShadow><meshStandardMaterial color={C.leg} roughness={.5} /></RoundedBox>
    </group>)}
    <RoundedBox position={[0, 1.88, 0]} args={[2.98, 1.78, .12]} radius={.05} smoothness={4} castShadow receiveShadow><meshStandardMaterial color={C.frame} roughness={.55} metalness={.15} /></RoundedBox>
    <mesh position={[0, 1.88, .064]}><planeGeometry args={[2.76, 2.76 * BH / BW]} /><meshBasicMaterial map={texture} toneMapped={false} /></mesh>
  </group>;
}

// ---------- in-room cards (rounded white texture planes) ----------
function useCard(w, h, draw, deps, { plate = true } = {}) {
  const made = useCanvas(w, h);
  useEffect(() => {
    const { ctx, texture } = made;
    const paint = () => {
      ctx.clearRect(0, 0, w, h);
      if (plate) { // tags/pills on the board pass plate:false — no white backing plate behind them
        ctx.save(); ctx.shadowColor = 'rgba(48,57,69,.18)'; ctx.shadowBlur = 22; ctx.shadowOffsetY = 6;
        rr(ctx, 16, 12, w - 32, h - 36, Math.min(40, (h - 36) / 2)); ctx.fillStyle = '#ffffff'; ctx.fill(); ctx.restore();
      }
      draw(ctx, w, h); texture.needsUpdate = true;
    };
    paint(); document.fonts?.ready.then(paint);
  }, deps); // eslint-disable-line react-hooks/exhaustive-deps
  return made.texture;
}
function Card({ at, size, texture, show }) {
  // Text cards are always flat to the viewer: they copy the camera's rotation.
  const clock = useClock();
  const { camera } = useThree();
  const ref = useRef(), mat = useRef();
  useFrame(() => {
    ref.current.quaternion.copy(camera.quaternion);
    const [o, s] = show(clock.t, clock.scenario);
    ref.current.visible = o > .003;
    mat.current.opacity = Math.min(1, o);
    ref.current.scale.setScalar(Math.max(.001, s));
  });
  return <mesh ref={ref} position={at} renderOrder={5}>
    <planeGeometry args={size} />
    <meshBasicMaterial ref={mat} map={texture} transparent depthWrite={false} depthTest={false} toneMapped={false} />
  </mesh>;
}
const press05 = (t, c) => (t >= c && t < c + .3 ? 1 : 0); // 05: button press-down window
const only = (n, fn) => (t, s) => (s === n ? fn(t) : [0, 1]);
const fadeWindow = (a, b, d = .35) => (t) => { const o = win(t, a, a + d) * (1 - win(t, b - d, b)); return [o, mix(.9, 1, win(t, a, a + d))]; };
const popIn = (a) => (t) => [win(t, a, a + .25), pop(t, a)];

function Badge({ at, color, start, size = .16 }) {
  const clock = useClock();
  const ref = useRef();
  const tex = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    check(g, 128, 128, 120, '#ffffff', 26);
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }, []);
  useFrame(() => { const s = start(clock); ref.current.visible = s > .001; ref.current.scale.setScalar(Math.max(.001, s)); });
  return <group ref={ref} position={at}>
    <mesh rotation={[Math.PI / 2, 0, 0]} castShadow><cylinderGeometry args={[size, size, .06, 40]} /><meshStandardMaterial color={color} roughness={.45} /></mesh>
    <mesh position={[0, 0, .032]}><planeGeometry args={[size * 1.5, size * 1.5]} /><meshBasicMaterial map={tex} transparent toneMapped={false} /></mesh>
  </group>;
}

// ---------- room furniture ----------
function Box({ at, size, color, radius = .04, ...props }) {
  return <RoundedBox position={at} args={size} radius={Math.min(radius, ...size.map((v) => v * .45))} smoothness={3} castShadow receiveShadow {...props}>
    <meshStandardMaterial color={color} roughness={.85} metalness={0} />
  </RoundedBox>;
}
function WallClock() {
  const clock = useClock();
  const minute = useRef(), hour = useRef(); // hands are fixed: the clock is set dressing and does not move
  return <group position={[-3.0, 2.2, .85]}>
    <mesh rotation={[0, 0, Math.PI / 2]} castShadow><cylinderGeometry args={[.36, .36, .07, 48]} /><meshStandardMaterial color="#c9cfd8" roughness={.5} /></mesh>
    <mesh position={[.04, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.32, .32, .02, 48]} /><meshStandardMaterial color="#fbfbfc" roughness={.6} /></mesh>
    {Array.from({ length: 12 }, (_, i) => <mesh key={i} position={[.055, Math.cos(i * Math.PI / 6) * .26, Math.sin(i * Math.PI / 6) * .26]} rotation={[i * Math.PI / 6, 0, 0]}><boxGeometry args={[.01, i % 3 ? .03 : .055, .012]} /><meshBasicMaterial color="#8a94a3" /></mesh>)}
    <group ref={minute} position={[.065, 0, 0]} rotation={[-.9, 0, 0]}><mesh position={[0, .11, 0]}><boxGeometry args={[.012, .22, .018]} /><meshBasicMaterial color={C.ink} /></mesh></group>
    <group ref={hour} position={[.07, 0, 0]} rotation={[-1.9, 0, 0]}><mesh position={[0, .075, 0]}><boxGeometry args={[.014, .15, .024]} /><meshBasicMaterial color={C.ink} /></mesh></group>
    <mesh position={[.08, 0, 0]} rotation={[0, 0, Math.PI / 2]}><cylinderGeometry args={[.022, .022, .02, 16]} /><meshBasicMaterial color={C.ink} /></mesh>
  </group>;
}
function Window() {
  return <group position={[-3.02, 1.75, -1.05]}>
    <Box at={[0, 0, 0]} size={[.08, 1.25, 1.15]} color="#fafbfc" radius={.03} />
    <mesh position={[.045, 0, 0]} rotation={[0, Math.PI / 2, 0]}><planeGeometry args={[.98, 1.08]} /><meshStandardMaterial color="#cfe0f1" roughness={.95} emissive="#dbe9f7" emissiveIntensity={.35} /></mesh>
    <Box at={[.05, 0, 0]} size={[.03, 1.08, .045]} color="#fafbfc" radius={.01} />
    <Box at={[.05, 0, 0]} size={[.03, .045, .98]} color="#fafbfc" radius={.01} />
  </group>;
}
const PLANT_Z = 1.0; // review 2: was 1.75; moved back with the shorter floor, still the left-front corner pot
function Plant() {
  const leaves = [[0, .2, 0], [.9, .25, .2], [1.8, .22, -.15], [2.7, .3, .1], [3.6, .2, .25], [4.5, .26, -.1], [5.4, .23, .05]];
  return <group position={[-2.55, 0, PLANT_Z]}>
    <mesh position={[0, .2, 0]} castShadow><cylinderGeometry args={[.2, .16, .4, 32]} /><meshStandardMaterial color="#f6f7f8" roughness={.6} /></mesh>
    <mesh position={[0, .37, 0]}><cylinderGeometry args={[.18, .18, .02, 32]} /><meshStandardMaterial color="#9a8a79" roughness={1} /></mesh>
    {leaves.map(([a, tilt, dz], i) => <group key={i} position={[0, .42, 0]} rotation={[0, a, 0]}>
      <mesh position={[0, .3 + dz * .3, .16]} rotation={[tilt + .25, 0, 0]} scale={[.075, .3, .03]} castShadow><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color={i % 2 ? '#86ad92' : '#9cbf9f'} roughness={.8} /></mesh>
    </group>)}
  </group>;
}

// HR Pack floor plant (HR scene "pe", big instance at [2.2, 0, 1.6] scale 1.2), moved into the Sales room front-right. Static prop.
function HrFloorPlant({ at = [2.55, .002, .75], scale = 1.0 }) {
  return <group position={at} scale={scale}>
    <mesh position={[0, .22, 0]} castShadow><cylinderGeometry args={[.25, .19, .44, 24]} /><meshStandardMaterial color="#d4c6b5" roughness={.8} /></mesh>
    {[0, 1, 2, 3, 4].map((r) => <group key={r} rotation={[0, r * 1.25, 0]}>
      <mesh position={[0, .65, 0]}><boxGeometry args={[.025, .85, .025]} /><meshStandardMaterial color="#869283" roughness={.8} /></mesh>
      <mesh position={[.15, .65 + r * .09, 0]} rotation={[0, 0, -.65]} scale={[.14, .33, .06]} castShadow><sphereGeometry args={[1, 16, 12]} /><meshStandardMaterial color={r % 2 ? '#99aa95' : '#7f947d'} roughness={.8} /></mesh>
    </group>)}
  </group>;
}

// The same agent robot as the HR scenes, standing on a hover pad.
function Robot() {
  const clock = useClock();
  const parts = useMemo(createRobotShell, []);
  useEffect(() => () => Object.values(parts).forEach((g) => g.dispose()), [parts]);
  const body = useRef(), head = useRef(), arm = useRef(), eyes = useRef([]), ring = useRef();
  useFrame(() => {
    const g = clock.global, t = clock.t, s = clock.scenario;
    const hop = s === 0 && !clock.reduced ? Math.sin(Math.min(1, Math.max(0, (t - B0.hop) / .5)) * Math.PI) * .045 : 0;
    body.current.position.y = .32 + (clock.reduced ? 0 : Math.sin(g * 1.8) * .025) + hop;
    const blinkTime = g % 4.2; const blink = clock.reduced ? 1 : blinkTime < .16 ? Math.max(.08, Math.abs(blinkTime - .08) / .08) : 1;
    eyes.current.forEach((e) => { e.scale.y = blink; });
    if (s === 0 && !clock.reduced) {
      // 01: look at the board, then the pie, nod on each result, then turn back to the viewer.
      const toBoard = swin(t, B0.toBoard), toPie = swin(t, B0.toPie), back = swin(t, B0.toWide);
      const aim = (1 - back);
      const bodyY = mix(mix(.5, 1.0, toBoard), .92, toPie);
      body.current.rotation.y = mix(.5, bodyY, aim);
      head.current.rotation.y = mix(.4, .5, toPie) * toBoard * aim;
      const dip = (r) => { const k = Math.min(1, Math.max(0, (t - r[0]) / (r[1] - r[0]))); return Math.sin(k * Math.PI * 2) ** 2 * .16; };
      head.current.rotation.x = -.12 * toBoard * aim + dip(B0.nod) + dip(B0.nod2);
      const raise = (r) => win(t, r[0], r[0] + .35) * (1 - win(t, r[1] - .45, r[1]));
      const w = Math.max(raise(B0.pointBoard), raise(B0.pointPie));
      arm.current.rotation.z = mix(.18, 2.2 + Math.sin(g * 9) * .2, w);
      arm.current.rotation.x = mix(-.5, 0, w);
    } else if (s === 2 && !clock.reduced) {
      // 03: look at the envelopes as they fly in, nod when three light up, point at the dialog while the cursor clicks, nod on completion, small hop.
      const look = swin(t, B2.look), back = swin(t, B2.toEnd);
      const aim = 1 - back;
      const toDialog = swin(t, B2.toDialog);
      body.current.rotation.y = mix(.5, mix(.95, .8, toDialog), look * aim);
      head.current.rotation.y = mix(.45, .3, toDialog) * look * aim;
      const dip = (r) => { const k = Math.min(1, Math.max(0, (t - r[0]) / (r[1] - r[0]))); return Math.sin(k * Math.PI * 2) ** 2 * .16; };
      head.current.rotation.x = -.1 * look * aim * (1 - toDialog) + dip(B2.nod1) + dip(B2.nod2);
      const w = win(t, B2.point[0], B2.point[0] + .35) * (1 - win(t, B2.point[1] - .45, B2.point[1]));
      arm.current.rotation.z = mix(.18, 2.2, w);
      arm.current.rotation.x = mix(-.5, 0, w);
      body.current.position.y += Math.sin(Math.min(1, Math.max(0, (t - B2.hop) / .5)) * Math.PI) * .045;
    } else if (s === 3 && !clock.reduced) {
      // 04: look at the calendar, nod as the instalment cards appear, point at cell 18 when its tile appears, nod, turn back to the viewer, small hop.
      const look = swin(t, B3.look), back = swin(t, B3.back);
      const aim = 1 - back;
      body.current.rotation.y = mix(.5, 1.0, look * aim);
      head.current.rotation.y = .45 * look * aim;
      const dip = (r) => { const k = Math.min(1, Math.max(0, (t - r[0]) / (r[1] - r[0]))); return Math.sin(k * Math.PI * 2) ** 2 * .16; };
      head.current.rotation.x = -.06 * look * aim + dip(B3.nod1) + dip(B3.nod2);
      const w = win(t, B3.point[0], B3.point[0] + .35) * (1 - win(t, B3.point[1] - .45, B3.point[1]));
      arm.current.rotation.z = mix(.18, 2.2, w);
      arm.current.rotation.x = mix(-.5, 0, w);
      body.current.position.y += Math.sin(Math.min(1, Math.max(0, (t - B3.hop) / .5)) * Math.PI) * .045;
      body.current.position.y += Math.sin(Math.min(1, Math.max(0, (t - B3.startle[0]) / (B3.startle[1] - B3.startle[0]))) * Math.PI) * .06; // startled hop as the bell rings
    } else if (s === 4 && !clock.reduced) {
      // 05: watch the progress bar, nod when the report appears, point at the checklist while it ticks, glance at the magnifier, nod, turn back, small hop.
      const look = swin(t, B4.look), back = swin(t, B4.back);
      const aim = 1 - back;
      body.current.rotation.y = mix(.5, 1.0, look * aim);
      head.current.rotation.y = .45 * look * aim;
      const dip = (r) => { const k = Math.min(1, Math.max(0, (t - r[0]) / (r[1] - r[0]))); return Math.sin(k * Math.PI * 2) ** 2 * .16; };
      head.current.rotation.x = -.04 * look * aim + dip(B4.nod1) + dip(B4.nod2);
      const w = win(t, B4.point[0], B4.point[0] + .35) * (1 - win(t, B4.point[1] - .45, B4.point[1]));
      arm.current.rotation.z = mix(.18, 2.2, w);
      arm.current.rotation.x = mix(-.5, 0, w);
      body.current.position.y += Math.sin(Math.min(1, Math.max(0, (t - B4.hop) / .5)) * Math.PI) * .045;
    } else if (s === 1 && !clock.reduced) {
      // 02: look at the bars while they grow, nod when they settle, point at the 90% bar when the flag lands, nod, small hop.
      const look = swin(t, B1.toLow), back = swin(t, B1.toEnd);
      const aim = 1 - back;
      body.current.rotation.y = mix(.5, 1.0, look * aim);
      head.current.rotation.y = .45 * look * aim;
      const dip = (r) => { const k = Math.min(1, Math.max(0, (t - r[0]) / (r[1] - r[0]))); return Math.sin(k * Math.PI * 2) ** 2 * .16; };
      head.current.rotation.x = -.06 * look * aim + dip(B1.nod1) + dip(B1.nod2);
      const w = win(t, B1.point[0], B1.point[0] + .35) * (1 - win(t, B1.point[1] - .45, B1.point[1]));
      arm.current.rotation.z = mix(.18, 2.2, w);
      arm.current.rotation.x = mix(-.5, 0, w);
      body.current.position.y += Math.sin(Math.min(1, Math.max(0, (t - B1.hop) / .5)) * Math.PI) * .045;
    } else {
      // A small wave toward the board when each scenario's result lands.
      const cue = [1.0, 1.2, 3.8, 3.6, 10.0][s];
      const w = win(t, cue, cue + .3) * (1 - win(t, cue + 1.4, cue + 1.8));
      arm.current.rotation.z = mix(.18, 2.2 + Math.sin(g * 9) * .25, w);
      arm.current.rotation.x = mix(-.5, 0, w);
      body.current.rotation.y = mix(.5, .35, w);
      head.current.rotation.set(0, 0, 0);
    }
    if (ring.current) ring.current.material.opacity = .45 + Math.sin(g * 2.4) * .15;
  });
  return <group position={[-1.95, 0, -1.45]}>
    <mesh position={[0, .07, 0]} castShadow receiveShadow><cylinderGeometry args={[.5, .56, .14, 48]} /><meshStandardMaterial color="#e9edf2" roughness={.5} /></mesh>
    <mesh ref={ring} position={[0, .145, 0]} rotation={[-Math.PI / 2, 0, 0]}><ringGeometry args={[.36, .46, 48]} /><meshBasicMaterial color="#a9c8ec" transparent opacity={.5} toneMapped={false} /></mesh>
    <group ref={body} position={[0, .32, 0]} rotation={[0, .5, 0]} scale={.6}>
      <group position={[0, .73, 0]}>
        <mesh geometry={parts.torso} castShadow receiveShadow><meshStandardMaterial color="#f1f2f3" roughness={.48} metalness={.12} /></mesh>
        <mesh geometry={parts.insetTorso}><meshStandardMaterial color="#bcc1c7" roughness={.65} metalness={.08} /></mesh>
      </group>
      <group ref={head} position={[0, .77, 0]}>
        <group position={[0, -.04, 0]}>
          <mesh geometry={parts.head} castShadow receiveShadow><meshStandardMaterial color="#f1f2f3" roughness={.48} metalness={.12} /></mesh>
          <mesh geometry={parts.insetHead}><meshStandardMaterial color="#bcc1c7" roughness={.65} metalness={.08} /></mesh>
        </group>
      <RoundedBox position={[0, .2, .335]} args={[.79, .76, .22]} radius={.24} smoothness={6} castShadow><meshPhysicalMaterial color="#101116" roughness={.16} metalness={.2} clearcoat={1} clearcoatRoughness={.08} /></RoundedBox>
      {[-.115, .115].map((x, i) => <mesh key={x} ref={(el) => { eyes.current[i] = el; }} position={[x, .13, .465]} scale={[1, 1, .22]}><capsuleGeometry args={[.056, .135, 6, 16]} /><meshBasicMaterial color="#f7f7fa" /></mesh>)}
      {[-1, 1].map((side) => <group key={side} position={[side * .36, .56, 0]} rotation={[0, 0, side * -.4]}>
        <mesh position={[0, .055, 0]}><cylinderGeometry args={[.14, .15, .1, 32]} /><meshStandardMaterial color="#e5e7e9" roughness={.35} /></mesh>
        <mesh position={[0, .13, 0]}><cylinderGeometry args={[.1, .1, .05, 32]} /><meshStandardMaterial color="#777d84" metalness={.8} roughness={.25} /></mesh>
        <mesh position={[0, .27, 0]} castShadow><cylinderGeometry args={[.13, .13, .24, 32]} /><meshStandardMaterial color="#f0f1f3" roughness={.35} /></mesh>
      </group>)}
      </group>

      {[-.29, .29].map((x) => <RoundedBox key={x} position={[x, .16, .015]} args={[.46, .32, .66]} radius={.13} smoothness={3} castShadow><meshStandardMaterial color="#f1f2f3" roughness={.48} /></RoundedBox>)}
      <RoundedBox position={[0, .41, .36]} args={[.35, .115, .019]} radius={.05} smoothness={3}><meshStandardMaterial color="#9ca3aa" /></RoundedBox>
      <RoundedBox position={[0, .41, .371]} args={[.326, .096, .016]} radius={.045} smoothness={3}><meshStandardMaterial color="#e2e5e8" /></RoundedBox>
      {[-1, 1].map((side) => <mesh key={side} position={[side * .48, .64, 0]} scale={[.11, .115, .13]}><sphereGeometry args={[1, 20, 12]} /><meshStandardMaterial color="#d4dbe3" roughness={.45} metalness={.3} /></mesh>)}
      <group ref={arm} position={[.48, .64, 0]}><mesh position={[.055, -.14, .015]} scale={[.135, .235, .15]} castShadow><sphereGeometry args={[1, 20, 12]} /><meshStandardMaterial color="#eef0f2" roughness={.45} /></mesh></group>
      <group position={[-.48, .64, 0]} rotation={[-.5, 0, -.18]}><mesh position={[-.055, -.14, .015]} scale={[.135, .235, .15]} castShadow><sphereGeometry args={[1, 20, 12]} /><meshStandardMaterial color="#eef0f2" roughness={.45} /></mesh></group>
    </group>
  </group>;
}

const ROOM_FRONT = 1.7; // floor front edge (z)
const RUG = { z: .05, d: 1.9 };
// Filing cabinets (資料櫃), 2026-12-16: one on each side of the whiteboard, standing on the floor against the back wall.
// Matte clay, existing palette only: cool grey body (board-leg grey), lighter drawer fronts, dusty-blue handles. Static props.
const CAB = { w: .62, h: 1.12, d: .52, z: -2.21, left: -2.52, leftZ: -0.6, lw: .52, right: 2.3 };
function FilingCabinet({ x, z = CAB.z, w = CAB.w, ry = 0 }) {
  const drawers = 3, dh = (CAB.h - .1) / drawers;
  return <group position={[x, 0, z]} rotation={[0, ry, 0]}>
    <RoundedBox position={[0, CAB.h / 2 + .002, 0]} args={[w, CAB.h, CAB.d]} radius={.035} smoothness={3} castShadow receiveShadow><meshStandardMaterial color={C.leg} roughness={.85} /></RoundedBox>
    {Array.from({ length: drawers }, (_, i) => <group key={i} position={[0, .05 + dh * (i + .5), CAB.d / 2]}>
      <RoundedBox position={[0, 0, .012]} args={[w - .1, dh - .05, .03]} radius={.012} smoothness={3} castShadow><meshStandardMaterial color="#c9cfd8" roughness={.85} /></RoundedBox>
      <RoundedBox position={[0, dh * .18, .034]} args={[.2, .035, .025]} radius={.012} smoothness={3}><meshStandardMaterial color={C.blue} roughness={.8} /></RoundedBox>
    </group>)}
  </group>;
}

function Room() {
  return <group>
    {/* review 2: meeting table + 4 chairs removed; the floor and left wall end at ROOM_FRONT (was 2.7) so the room reads at the HR room's size. */}
    <Box at={[0, -.1, (ROOM_FRONT - 2.7) / 2]} size={[6.4, .2, ROOM_FRONT + 2.7]} color={C.floor} radius={.06} />
    <Box at={[-3.1, 1.55, (ROOM_FRONT - 2.8) / 2]} size={[.2, 3.3, ROOM_FRONT + 2.6]} color={C.wall} radius={.05} />
    <Box at={[.05, 1.55, -2.62]} size={[6.5, 3.3, .2]} color={C.wall} radius={.05} />
    <Box at={[.3, .012, RUG.z]} size={[3.3, .025, RUG.d]} color={C.rug} radius={.012} />
    {/* 2026-12-16: left filing cabinet removed (user markup); right cabinet kept */}<FilingCabinet x={CAB.right} />
    <WallClock /><Window />{/* 2026-12-16 t355u: left floor plant removed (user markup) */}<HrFloorPlant /><Robot />
  </group>;
}

// ---------- scenario props ----------
const RIGHT = [2.42, 1.72, -2.47]; // the open stretch of back wall right of the board

function Pie() {
  // Hidden until the camera has focused on the board; then the slices sweep in one after another.
  const clock = useClock();
  const parts = useRef([]); const group = useRef(); const done = useRef([]);
  const slices = [[.35, C.blue], [.25, C.amber], [.2, C.lavender], [.2, C.mint]];
  let start = 0;
  const defs = slices.map(([f, color]) => { const d = { start, len: f * Math.PI * 2, color }; start += d.len; return d; });
  useEffect(() => () => parts.current.forEach((m) => m?.geometry.dispose()), []);
  useFrame(() => {
    const { t, scenario } = clock;
    const on = scenario === 0 && t >= B0.pie;
    group.current.visible = on;
    if (!on) return;
    group.current.scale.setScalar(mix(.7, 1, win(t, B0.pie, B0.pie + .6)));
    parts.current.forEach((m, i) => {
      const k = win(t, B0.pie + i * .22, B0.pie + .5 + i * .22); const d = defs[i]; const mid = d.start + d.len / 2;
      m.visible = k > .004;
      if (done.current[i] !== k) {
        m.geometry.dispose();
        m.geometry = new THREE.CylinderGeometry(.5, .5, .12, 48, 1, false, d.start, Math.max(.001, d.len * k));
        done.current[i] = k;
      }
      m.position.set(Math.sin(mid) * .06 * k, -Math.cos(mid) * .06 * k, .06 * k);
    });
  });
  return <group ref={group} position={[RIGHT[0], RIGHT[1] + .15, RIGHT[2] + .1]} visible={false}>
    {defs.map((d, i) => <mesh key={i} ref={(el) => { parts.current[i] = el; }} rotation={[Math.PI / 2, 0, 0]} castShadow>
      <cylinderGeometry args={[.5, .5, .12, 48, 1, false, d.start, .001]} />
      <meshStandardMaterial color={d.color} roughness={.7} />
    </mesh>)}
  </group>;
}

const ENV_FROM = new THREE.Vector3(.15, 1.95, -2.2), ENV_TO = new THREE.Vector3(1.75, 1.5, -0.9);
const ENV_CURVE = new THREE.QuadraticBezierCurve3(ENV_FROM, new THREE.Vector3(-0.35, 3.0, -1.25), ENV_TO);
function FlyingEnvelope() {
  const clock = useClock();
  const ref = useRef(), trail = useRef(), trailMat = useRef();
  const tube = useMemo(() => new THREE.TubeGeometry(ENV_CURVE, 90, .024, 10, false), []);
  const face = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 348; const g = c.getContext('2d');
    envelope(g, 256, 174, 500, 336); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }, []);
  useEffect(() => () => tube.dispose(), [tube]);
  useFrame(() => {
    const { t, scenario } = clock;
    const on = false; // old 03 flying envelope, replaced by the final 03 storyboard
    ref.current.visible = on; trail.current.visible = on && t < 6.2;
    if (!on) return;
    const k = win(t, 2.6, 4.9);
    ref.current.position.copy(ENV_CURVE.getPoint(k));
    ref.current.position.y += t > 5 ? Math.sin((t - 5) * 2.4) * .02 : 0;
    ref.current.rotation.set(0, mix(0, -.35, k), Math.sin(k * Math.PI) * -.25);
    ref.current.scale.setScalar(mix(.55, 1, win(t, 2.5, 3.2)));
    tube.setDrawRange(0, Math.floor(tube.index.count * k / 6) * 6);
    trailMat.current.opacity = .9 * (1 - win(t, 5.4, 6.2));
  });
  return <>
    <mesh ref={trail} geometry={tube}><meshBasicMaterial ref={trailMat} color={C.amber} transparent toneMapped={false} /></mesh>
    <group ref={ref}>
      <RoundedBox args={[.62, .42, .05]} radius={.03} smoothness={3} castShadow><meshStandardMaterial color={C.blue} roughness={.6} /></RoundedBox>
      <mesh position={[0, 0, .027]}><planeGeometry args={[.62, .42]} /><meshBasicMaterial map={face} transparent toneMapped={false} /></mesh>
      <Badge at={[.3, .2, .06]} color={C.mint} size={.12} start={(c) => (c.scenario === 2 ? pop(c.t, 5.3) : 0)} />
    </group>
  </>;
}

function Doc({ at, kind, scenario, appear, lightUp }) {
  // A white rounded document with a printed face: invoice ($) or chart report.
  const clock = useClock();
  const ref = useRef(), glow = useRef();
  const face = useMemo(() => {
    const c = document.createElement('canvas'); c.width = 512; c.height = 640; const g = c.getContext('2d');
    g.fillStyle = '#ffffff'; g.fillRect(0, 0, 512, 640);
    if (kind === 'invoice') {
      g.fillStyle = C.mint; g.beginPath(); g.arc(256, 190, 110, 0, Math.PI * 2); g.fill();
      text(g, '$', 256, 250, 170, '#ffffff', { weight: 700, align: 'center' });
    } else {
      g.fillStyle = '#eef1f5'; rr(g, 50, 60, 412, 230, 24); g.fill();
      [.5, .75, .6, .9].forEach((h, i) => { g.fillStyle = i === 3 ? C.amber : C.blue; rr(g, 90 + i * 90, 260 - 170 * h, 56, 170 * h, 10); g.fill(); });
      let a = -Math.PI / 2; [[.4, C.blue], [.25, C.amber], [.35, C.mint]].forEach(([f, col]) => { g.fillStyle = col; g.beginPath(); g.moveTo(150, 420); g.arc(150, 420, 80, a, a + f * Math.PI * 2); g.closePath(); g.fill(); a += f * Math.PI * 2; });
    }
    const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx;
  }, [kind]);
  const halo = useMemo(() => {
    const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
    const grd = g.createRadialGradient(128, 128, 20, 128, 128, 128); grd.addColorStop(0, 'rgba(143,207,174,.9)'); grd.addColorStop(.55, 'rgba(143,207,174,.45)'); grd.addColorStop(1, 'rgba(143,207,174,0)');
    g.fillStyle = grd; g.fillRect(0, 0, 256, 256); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx;
  }, []);
  const lines = kind === 'invoice' ? [[0, -.12, .5], [-.05, -.24, .4], [0, -.36, .5]] : [[.13, -.03, .26], [.13, -.11, .26], [.1, -.19, .2]];
  useFrame(() => {
    const on = clock.scenario === scenario; ref.current.visible = on; if (!on) return;
    const s = appear(clock.t); ref.current.scale.setScalar(Math.max(.001, s));
    const l = lightUp ? lightUp(clock.t) : 0;
    glow.current.material.opacity = l * .8; glow.current.scale.setScalar(1 + l * .08);
  });
  return <group ref={ref} position={at}>
    <mesh ref={glow} position={[0, 0, -.03]}><planeGeometry args={[1.5, 1.7]} /><meshBasicMaterial map={halo} transparent opacity={0} depthWrite={false} toneMapped={false} /></mesh>
    <RoundedBox args={[.78, .98, .08]} radius={.06} smoothness={4} castShadow><meshStandardMaterial color="#fafbfc" roughness={.55} /></RoundedBox>
    <mesh position={[0, 0, .041]}><planeGeometry args={[.68, .85]} /><meshBasicMaterial map={face} toneMapped={false} /></mesh>
    {lines.map(([x, y, w], i) => <RoundedBox key={i} position={[x, y, .055]} args={[w, .045, .03]} radius={.015} smoothness={2}><meshStandardMaterial color="#c9d1db" roughness={.6} /></RoundedBox>)}
  </group>;
}

function Magnifier() {
  // 05 k3: clay magnifier slides in from the lower right and stops over the board's lower-right corner, in front of the pie chart.
  const clock = useClock();
  const { camera } = useThree();
  const ref = useRef();
  const end = boardWorld(1300, 610, -2.3 + .42);
  useFrame(() => {
    const { t, scenario } = clock; const on = scenario === 4 && t > B4.lens[0] - .05; ref.current.visible = on; if (!on) return;
    const k = win(t, B4.lens[0], B4.lens[1]);
    ref.current.position.set(mix(end[0] + 1.1, end[0], k), mix(end[1] - .9, end[1], k), end[2]);
    ref.current.quaternion.copy(camera.quaternion);
    ref.current.rotateZ(-.7);
    ref.current.scale.setScalar(mix(.7, 1, pop(t, B4.lens[0], .6)));
  });
  return <group ref={ref}>
    <mesh castShadow><torusGeometry args={[.24, .05, 16, 48]} /><meshStandardMaterial color="#f1f2f4" roughness={.6} /></mesh>
    <mesh><circleGeometry args={[.21, 40]} /><meshPhysicalMaterial color="#c9d8ea" transparent opacity={.38} roughness={.08} /></mesh>
    <mesh position={[0, -.42, 0]} castShadow><cylinderGeometry args={[.045, .055, .36, 18]} /><meshStandardMaterial color={C.lavender} roughness={.7} /></mesh>
  </group>;
}

const ACT = { at: [RIGHT[0] + .06, RIGHT[1] - .02, RIGHT[2] + .26] }; // 05 download card centre; P = 630 canvas px per world unit
const TIP1 = boardWorld(1124, 884, -2.3 + .2); // board-space tip target on 「產生月報」 (button centre ≈ 1034, 830)
const TIP2 = boardWorld(880, 830, -2.3 + .2); // board-space tip target on 「下載簡報」 (button centre 800, 802)
function ReportCursor() {
  // 05: billboarded like the cards; rendered above them (renderOrder higher, depthTest off) so the tip is never covered.
  const clock = useClock();
  const { camera } = useThree();
  const ref = useRef(), ripple = useRef();
  const off = useMemo(() => new THREE.Vector3(), []);
  const shape = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, -.2); s.lineTo(.05, -.15); s.lineTo(.09, -.24); s.lineTo(.12, -.225); s.lineTo(.08, -.14); s.lineTo(.145, -.14); s.closePath(); return s; }, []);
  useFrame(() => {
    const { t, scenario } = clock;
    const second = t >= B4.scroll[0];
    const on = scenario === 4 && (second ? t > B4.cur2[0] : t > B4.cur1[0] && t < B4.cur1[4]);
    ref.current.visible = on; if (!on) return;
    const c = second ? B4.cur2 : B4.cur1, click = second ? B4.click2 : B4.click1;
    const k = win(t, c[1], c[2]);
    if (second) {
      ref.current.position.set(mix(TIP2[0] + .55, TIP2[0], k), mix(TIP2[1] - .5, TIP2[1], k), TIP2[2]);
    } else {
      ref.current.position.set(mix(TIP1[0] + .55, TIP1[0], k), mix(TIP1[1] - .5, TIP1[1], k), TIP1[2]);
    }
    ref.current.quaternion.copy(camera.quaternion);
    const press = t > click && t < click + .3 ? .8 : 1;
    const vis = win(t, c[0], c[0] + .3) * (second ? 1 : 1 - win(t, B4.cur1[3], B4.cur1[4]));
    ref.current.scale.setScalar(press * Math.max(.001, vis));
    const r = win(t, click, click + .55); ripple.current.visible = t > click && t < click + .6;
    ripple.current.scale.setScalar(.4 + r * 1.4); ripple.current.material.opacity = .8 * (1 - r);
  });
  return <group ref={ref} renderOrder={20}>
    <mesh renderOrder={21}><extrudeGeometry args={[shape, { depth: .015, bevelEnabled: false }]} /><meshBasicMaterial color={C.ink} transparent depthTest={false} /></mesh>
    <mesh renderOrder={20} position={[0, 0, -.004]} scale={1.18}><shapeGeometry args={[shape]} /><meshBasicMaterial color="#ffffff" transparent depthTest={false} /></mesh>
    <mesh ref={ripple} renderOrder={20} position={[0, 0, -.01]}><ringGeometry args={[.06, .085, 40]} /><meshBasicMaterial color={C.mint} transparent depthTest={false} toneMapped={false} /></mesh>
  </group>;
}

function ScenarioProps() {
  // review 2: all result cards and the 03 dialog left the room. They are DOM cards in the HR readout style (SalesReadout, bottom right);
  // the 03 cursor is a DOM cursor on that card. The 05 cursor still clicks the board buttons in the room.
  return <>
    <FlyingEnvelope />
    <ReportCursor />
  </>;
}

// ---------- HR-style result readout (DOM overlay, same base style as the HR Pack's .case-readout) ----------
const ICON = {
  check: <svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true"><circle cx="8" cy="8" r="8" fill="#8fcfae" /><path d="M4.4 8.3l2.3 2.3 4.9-5" fill="none" stroke="#fff" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" /></svg>,
  bell: <svg viewBox="0 0 16 16" width="12" height="12" aria-hidden="true"><path d="M8 2a4 4 0 0 0-4 4v3L2.6 11.2h10.8L12 9V6a4 4 0 0 0-4-4z" fill="currentColor" /><path d="M6.4 12.6a1.7 1.7 0 0 0 3.2 0z" fill="currentColor" /></svg>,
};
const TAG = { amber: 'is-amber', mint: 'is-mint', blue: 'is-blue', coral: 'is-coral' };
function readoutAt(scenario, t) {
  // which readout is showing at scenario time t, and how far it has faded in (0..1)
  const fade = (a, b = 99) => win(t, a, a + .3) * (1 - win(t, b, b + .3));
  if (scenario === 0) return [['kpi', fade(B0.cards[0])]];
  if (scenario === 1) return [['follow', fade(B1.card)]];
  if (scenario === 2) return [['dialog', fade(B2.dialog, B2.dialogOut[0])], ['applied', fade(B2.applied)]];
  if (scenario === 3) return [['inst', fade(B3.cards[0], B3.cardsOut[0])], ['warn', fade(B3.warn)]];
  if (scenario === 4) return [['done', fade(B4.done)]];
  return [];
}
function ReadoutBody({ id, L, t }) {
  // review 4 (2026-12-21) N2: every Sales result card (01 KPI, 02, 03 done, 04 warning, 05 done) carries the HR readout's 「情境示意」 note (same <small> line as HR).
  const note = <small className="sales-readout-note">{L.readoutNote}</small>;
  const KT = { blue: C.blue, amber: C.amber, lavender: C.lavender, mint: C.mint };
  // 2026-12-16 user markup: one KPI per row; t352u: colour swatch + label first, number on the right of the text
  if (id === 'kpi') return <div className="sales-readout-kpis">
    {L.kpiCards.map(([label, value, tone]) => <div key={label}>
      <span><i style={{ background: KT[tone] }} />{label}</span>
      <strong>{value}</strong>
    </div>)}
    {note}
  </div>;
  // 2026-12-16 t351u: two lines of plain explanatory text — no tag pill, no bold, no big number; 90% moves into line 2.
  // 2026-12-16 t353u: big 90% back on the left (same design as before t351u); the two plain text lines stay on its right, inline 90% removed.
  if (id === 'follow') return <>
    <strong>90<small>%</small></strong>
    <div className="sales-readout-text">
      <p>{L.followUp}・{L.deals[0]}</p>
      <p>{L.cardStage}</p>
      {note}
    </div>
  </>;
  if (id === 'dialog') {
    // review 3 item 3: a checklist dialog — one checkbox per suggested update plus 「全選」, then 「略過」 / 「套用」.
    // 2026-12-17 (t362u): animated on the capture clock — the rows tick one by one, the counter, 「全選」 and the button label
    // follow the ticks, then the cursor presses 「全部套用」. Capture override (static): window.__opSuggestState = 'some' | 'all'.
    const k = win(t, B2.cursor[1], B2.cursor[2]), vis = win(t, B2.cursor[0], B2.cursor[1]);
    const pressed = t >= B2.click && t < B2.click + .25;
    const state = typeof window !== 'undefined' && window.__opSuggestState;
    const prog = B2.pick.map((a) => state ? (state === 'some' ? 0 : 1) : win(t, a, a + B2.pickTick));
    if (state === 'some') { prog[0] = 1; prog[1] = 1; }
    else if (!state) prog[0] = 1; // row 1 is already ticked when the dialog appears (已選 1 / 3)
    const ticked = prog.map((p) => p >= .5);
    const n = ticked.filter(Boolean).length, all = n === ticked.length;
    const allP = Math.min(...prog), partP = n > 0 && !all ? 1 : 0;
    const pop = (p) => ({ opacity: p, transform: 'scale(' + (.6 + .4 * p).toFixed(3) + ')' });
    const Box = ({ on, part, p = 1, q = 1 }) => <i className={'sales-check' + (on ? ' is-on' : '') + (part ? ' is-part' : '')} aria-hidden="true">
      {on && <svg viewBox="0 0 12 12" width="10" height="10" style={pop(p)}><path d="M2.4 6.2l2.3 2.3 4.9-5" fill="none" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" /></svg>}
      {part && <svg viewBox="0 0 12 12" width="10" height="10" style={pop(q)}><path d="M3 6h6" stroke="#fff" strokeWidth="1.9" strokeLinecap="round" /></svg>}
    </i>;
    // 「全選」: empty → dash while some rows are ticked → check when every row is ticked.
    const allOn = allP > 0, allPart = !allOn && partP > 0;
    return <div className="sales-pick" role="dialog" aria-label={L.pickTitle}>
      <b className="sales-pick-title">{L.pickTitle}</b>
      <div className="sales-pick-all"><Box on={allOn} part={allPart} p={allP} /><span>{L.selectAll}</span><small>{L.pickCount(n)}</small></div>
      <ul className="sales-pick-rows">
        {L.updRows.map(([co, what], i) => <li key={co} className={ticked[i] ? 'is-on' : undefined}><Box on={ticked[i]} p={Math.min(1, prog[i] * 2)} /><b>{co}</b><span>{what}</span></li>)}
      </ul>
      <div className="sales-pick-actions">
        <span className="sales-skip">{L.skip}</span>
        <span className={'sales-apply' + (pressed ? ' is-pressed' : '')}>{all ? L.applyAll : n > 0 ? L.applySome(n) : L.applySome(1)}
          <svg className="sales-cursor" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"
            style={{ opacity: vis, transform: 'translate(' + ((1 - k) * 70).toFixed(1) + 'px,' + ((1 - k) * 46).toFixed(1) + 'px) scale(' + (pressed ? .86 : 1) + ')' }}>
            <path d="M3 2l15 9.5-6.6 1.3 3.9 7.4-2.6 1.4-3.9-7.5L4 18.6z" fill="#303945" stroke="#fff" strokeWidth="1.6" strokeLinejoin="round" />
          </svg>
        </span>
      </div>
    </div>;
  }
  if (id === 'applied') return <>
    <strong>3<small>{L.dealUnit}</small></strong>
    <span><b className="sales-line">{ICON.check}{L.applied}</b><small>{L.appliedLine}</small>{note}</span>
  </>;
  if (id === 'inst') return <div className="sales-readout-rows">
    {L.inst.map((c) => <div key={c.date}>
      <strong>{c.date}</strong>
      <span><em className={'sales-tag ' + TAG[c.tone]}>{c.pill}</em>{c.line}</span>
    </div>)}
  </div>;
  if (id === 'warn') return <>
    <strong>{L.tileDay === '18' ? '12/18' : L.tileDay}<small>{L.wonUnit}</small></strong>
    <span><em className={'sales-tag ' + TAG.coral}>{ICON.bell}{L.warnPill}</em>{L.warnCo}<small>{L.warnSub}</small>{note}</span>
  </>;
  if (id === 'done') return <>
    <strong>4<small>{L.catUnit}</small></strong>
    <span><b className="sales-line">{ICON.check}{L.dlDone}</b><small>{L.slideTitle}</small><small className="sales-readout-email">{L.emailCopied}</small>{note}</span>
  </>;
  return null;
}
// Mobile layout branch (max-width 650px), used only for the mobile 03 dialog exit.
function useMobileLayout() {
  const query = '(max-width: 650px)';
  const [mobile, setMobile] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches);
  useEffect(() => {
    const mq = window.matchMedia(query);
    const change = () => setMobile(mq.matches);
    change();
    mq.addEventListener('change', change);
    return () => mq.removeEventListener('change', change);
  }, []);
  return mobile;
}
function SalesReadout({ clock, L }) {
  // Polls the shared clock (written by Rig each frame) and re-renders only when the visible readout changes.
  const [shown, setShown] = useState([]);
  const last = useRef('');
  useEffect(() => {
    let raf;
    const tick = () => {
      const list = readoutAt(clock.scenario, clock.t).filter(([, o]) => o > .01).map(([id, o]) => [id, Math.round(o * 20) / 20]);
      const live = clock.scenario === 2 && clock.t > B2.dialog - .05 && clock.t < B2.dialogOut[1] + .05 ? Math.round(clock.t * 30) : 0; // 03 cursor + checklist tick frames (2026-12-17)
      const key = clock.scenario + '|' + live + '|' + list.map((x) => x.join(':')).join(',') + '|' + (window.__opSuggestState || ''); // review 3: capture override for the 03 checklist
      if (key !== last.current) { last.current = key; setShown(list); }
      raf = requestAnimationFrame(tick);
    };
    tick();
    return () => cancelAnimationFrame(raf);
  }, [clock]);
  // 2026-12-17 mobile round 2: on phones the 03 dialog shrinks away (scale) as it leaves, instead of only fading. Desktop unchanged.
  const mobile = useMobileLayout();
  return <>{shown.map(([id, o]) => <div key={id} className={'case-readout sales-readout sales-readout--' + id}
    style={mobile && id === 'dialog' ? { opacity: o, transform: 'scale(' + (.6 + .4 * o).toFixed(3) + ')', transformOrigin: '50% 100%' } : { opacity: o, transform: 'translateY(' + ((1 - o) * 8).toFixed(1) + 'px)' }}>
    <ReadoutBody id={id} L={L} t={clock.t} />
  </div>)}</>;
}

// ---------- clock + camera ----------
function Rig({ kind, reduced, onReadyChange }) {
  const clock = useClock();
  const { camera, size } = useThree();
  const scenarioTime = useScenarioTime();
  const scenario = Math.max(0, VISUALS.indexOf(kind));
  const sync = useRef({ base: 0, at: 0, last: -1 });
  const from = useRef(null);
  const target = useMemo(() => new THREE.Vector3(), []);
  useEffect(() => { onReadyChange?.(true); return () => onReadyChange?.(false); }, [onReadyChange]);
  useEffect(() => { document.fonts?.ready.then(() => { clock.fonts += 1; }); }, [clock]);
  useFrame(({ clock: c }) => {
    const now = c.elapsedTime;
    clock.global = typeof window.__opCaptureGlobal === 'number' ? window.__opCaptureGlobal : now; clock.reduced = reduced;
    const duration = salesScenarioDurations[scenario];
    if (scenario !== clock.scenario) {
      // Start the glide from wherever the camera is now.
      from.current = clock.scenario < 0 ? null : { p: camera.position.clone(), t: target.clone() };
      clock.scenario = scenario; sync.current.last = -1;
    }
    let t;
    if (reduced) t = duration - .05;
    else if (typeof window.__opCaptureTime === 'number') t = window.__opCaptureTime;
    else {
      if (scenarioTime.time !== sync.current.last) { sync.current = { base: scenarioTime.time, at: now, last: scenarioTime.time }; }
      t = sync.current.base + Math.min(.15, now - sync.current.at);
    }
    clock.t = Math.min(duration, t);
    // review v2: camera is fixed during playback (HR Pack style). The only camera motion is the slow opening
    // transition when the scenario changes (MOVE seconds, below). No push-in, no sway.
    let shot = FIXED, p = FIXED.p;
    const k = reduced || !from.current ? 1 : win(clock.t, 0, MOVE);
    if (k < 1) {
      camera.position.set(...p.map((v, i) => mix(from.current.p.getComponent(i), v, k)));
      target.set(...shot.t.map((v, i) => mix(from.current.t.getComponent(i), v, k)));
      // review 2: 05's two camera moves removed — the result readout is a DOM card now, so the camera stays fixed in all five.
    } else { camera.position.set(...p); target.set(...shot.t); }
    camera.lookAt(target);
    const mobile = size.width <= 650, aspect = size.width / size.height;
    // review 2: no table, room framed smaller (about the HR Pack room's size) and pushed right, clear of the copy column.
    camera.zoom = mobile ? (aspect / 1.22) * Math.min(.9, Math.max(.55, (size.height - 420) / 430)) : FRAME.zoom * Math.min(1, aspect / 1.6);
    camera.setViewOffset(size.width, size.height, -size.width * (mobile ? 0 : FRAME.x), -size.height * (mobile ? .27 : FRAME.y), size.width, size.height);
    camera.updateProjectionMatrix();
  }, -1);
  return null;
}

function World({ clock, kind, reduced, lang, onReadyChange }) {
  const L = TEXT[lang] || TEXT.zh;
  return <Clock.Provider value={clock}>
    <Rig kind={kind} reduced={reduced} onReadyChange={onReadyChange} />
    <color attach="background" args={[C.bg]} />
    {/* Same light rig as the HR Pack scenes (OfficeScene.jsx Lights): soft key from upper front-left, cool fill from the right. */}
    <ambientLight intensity={.65} />
    <hemisphereLight args={['#e9eff8', '#a7aab3', 1]} />
    <directionalLight position={[-3, 9, 6]} intensity={2.4} castShadow shadow-mapSize={[1024, 1024]} shadow-camera-left={-12} shadow-camera-right={12} shadow-camera-top={12} shadow-camera-bottom={-12} shadow-normalBias={.03} />
    <directionalLight position={[8, 4, -6]} color="#d5e3fa" intensity={1.4} />
    <Room />
    <Board L={L} />
    <AlarmBell />
    <ScenarioProps />
    {/* Ground is the page colour exactly (unlit, no tone mapping) so the canvas has no seam; a transparent plane catches the room's soft shadow. */}
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.21, 0]}>
      <planeGeometry args={[200, 200]} /><meshBasicMaterial color={C.bg} toneMapped={false} />
    </mesh>
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -.205, 0]} receiveShadow>
      <planeGeometry args={[200, 200]} /><shadowMaterial transparent opacity={.12} />
    </mesh>
  </Clock.Provider>;
}

export default function SalesScene({ kind, reduced, lang = 'zh', onReadyChange }) {
  const clock = useMemo(() => ({ t: 0, scenario: -1, global: 0, fonts: 0, reduced }), []); // eslint-disable-line react-hooks/exhaustive-deps
  return <>
    <Canvas shadows dpr={[1, 2]} camera={{ position: SHOTS[0].p, fov: 30 }} gl={{ antialias: true, preserveDrawingBuffer: false }}>
      <World clock={clock} kind={kind} reduced={reduced} lang={lang} onReadyChange={onReadyChange} />
    </Canvas>
    <SalesReadout clock={clock} L={TEXT[lang] || TEXT.zh} />
  </>;
}
