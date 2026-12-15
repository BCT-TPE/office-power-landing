import React, { createContext, useContext, useEffect, useMemo, useRef } from 'react';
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
    updTitle: '可更新', updCount: '3 筆', updRows: [['科技公司', '階段 → 合約審閱'], ['生醫公司', '會議更新'], ['物流公司', '新訂單交付更新']], applyAll: '全部套用', appliedSub: '3 筆商機已更新',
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
    legend: [['進行中商機', 23], ['合約審閱', 4], ['待用印', 2], ['待開票', 3]],
  },
  en: {
    pipeline: 'Pipeline overview', pipelineValue: 'Open pipeline value',
    kpi: ['Open opportunities', 'Contract review', 'Awaiting seal', 'Invoice to issue'],
    pill: 'Open pipeline value  NT$48.6M', statusPill: 'Contract review 4 · Awaiting seal 2 · Invoice to issue 3',
    win: 'Win probability', followUp: 'Needs follow-up', cardStage: 'Awaiting seal · Win probability',
    stages: ['Awaiting seal', 'Contract review', 'Negotiation', 'Proposal'], kpiCards: [['Open opportunities', 23, 'blue'], ['Contract review', 4, 'amber'], ['Awaiting seal', 2, 'lavender'], ['Invoice to issue', 3, 'mint']],
    copyEmail: 'Copy email', downloadPpt: 'Download PPT',
    suggest: 'Suggested updates', dialogTitle: 'Suggested update', dialogBody: 'Tech company · Stage → Contract review', skip: 'Skip', confirm: 'Confirm', applied: 'Updates applied',
    updTitle: 'Ready to update', updCount: '3', updRows: [['Tech company', 'Stage → Contract review'], ['Biotech company', 'Meeting update'], ['Logistics company', 'New order delivery update']], applyAll: 'Apply all', appliedSub: '3 deals updated',
    invoice: 'Invoice tracking', month: 'December', week: ['S', 'M', 'T', 'W', 'T', 'F', 'S'],
    inst: [
      { pill: 'Issued', date: '12/08', line: 'Logistics company · Instalment 3', day: 8, tone: 'mint' },
      { pill: 'Requested', date: '12/16', line: 'Biotech company · Instalment 1', day: 16, tone: 'blue' },
      { pill: 'To issue', date: '12/22', line: 'Tech company · Instalment 2', day: 22, tone: 'amber' },
    ],
    warnPill: 'Won, no schedule', warnCo: 'Manufacturing company', warnLine: 'Won 12/18, no schedule yet', tileDay: '18', tileCo: 'Manufacturing company',
    paid: 'Tech company · Instalment 1 · Paid', issued: 'Logistics company · Instalment 1 · Issued',
    processing: 'Preparing…', reports: 'Weekly · Monthly', funnelTitle: 'Sales funnel', prioLegend: ['High', 'Mid', 'Low'], funnelStages: ['Leads', 'Needs', 'Proposal', 'Negotiation', 'Contract', 'Sealing'], dealsUnit: 'deals', genWeekly: 'Generate weekly', genMonthly: 'Generate monthly', slideTitle: 'APAC Pipeline Review · December', downloadDeck: 'Download deck', dlDone: 'Download complete', checklist: ['Weekly summary', 'Monthly: 4 groups', 'Ready to export'],
    deals: ['Tech company', 'Biotech company', 'Logistics company'],
    legend: [['Open opportunities', 23], ['Contract review', 4], ['Awaiting seal', 2], ['Invoice to issue', 3]],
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
const FIXED = { p: [3.6, 3.3, 7.4], t: [1.0, 1.6, -1.9] }; // review v2: one fixed camera for all five scenarios
const CATS = ['High Probability', 'Opportunities to Act', 'Opportunities to Pursue', 'Closed Won']; // 05: product category names (English as written)
const CAT_COUNTS = [3, 2, 2, 1];
const MOVE = 2.2;
// 05 only: camera moves (seconds). pushed = ~10% closer to the board; final = slightly pulled back and reframed right.
const CAM5 = {
  push: [7.2, 9.0],
  back: [11.5, 13.0],
  pushed: { p: [3.25, 3.15, 6.65], t: [0.95, 1.65, -1.95] },
  final: { p: [3.75, 3.35, 7.75], t: [1.15, 1.6, -1.9] },
}; // review v2: slow opening transition between scenarios (longer than the old 1.5 s)
const ZOOM0 = { p: [2.82, 3.61, 3.25], t: [-0.35, 1.55, -2.0] }; // 01 close-up on the board
const ZOOM_PIE = { p: [5.3, 3.0, 2.9], t: [2.3, 1.15, -2.2] }; // 01 close-up on the pie + legend
// Scenario 01 beats, in seconds (whole scenario is 8 s).
const B0 = {
  toBoard: [.4, 1.5], count: 1.5, landed: 2.6, nod: [2.7, 3.35], pointBoard: [2.0, 3.3],
  toPie: [3.1, 4.4], pie: 3.6, legend: 4.8, cards: [2.6, 3.1, 3.6, 4.1], pointPie: [4.5, 5.8], nod2: [4.9, 5.5],
  toWide: [5.9, 7.2], hop: 7.2,
};
// Scenario 02 beats, in seconds (whole scenario is 8 s).
const B1 = {
  toLow: [.3, 1.3],    // start pose → low three-quarter on the board from the left
  grow: [.4, 2.6],    // bars grow from 0
  dolly: [3.4, 4.6],   // camera dollies right along the bars, rises a little
  card: 3.0,          // right card 「需要跟進」 (after the dolly settles, so the card is never cut by the frame edge)
  nod1: [3.3, 3.95], nod2: [5.1, 5.7],
  point: [4.9, 6.3],
  toEnd: [6.4, 7.6],   // pull back to the 02 end framing (not the 01 wide shot)
  hop: 7.4,
};
// 02 camera poses: position → target.
const C2 = {
  start: { p: [6.9, 2.05, 6.9], t: [1.0, 1.55, -1.6] },    // low, right-side three-quarter, closer (opposite side from 01's push-in)
  low: { p: [1.3, 1.7, 7.0], t: [-.15, 1.6, -2.25] },    // low, near the robot, looking at the board from the left
  dolly: { p: [3.4, 2.35, 5.9], t: [.55, 1.75, -2.25] }, // moved right along the bars
  end: { p: [4.3, 2.3, 6.9], t: [.95, 1.65, -1.6] },    // medium, eye-level end framing: board + flag + right card + robot
};
// Scenario 03 beats, in seconds (whole scenario is 8 s).
const B2 = {
  fly: [0.0, 2.4],       // k1: envelopes fly in and settle into the 8-slot grid
  glow: [2.5, 3.7],      // k2: 3 envelopes turn amber and glow
  dialog: 2.9,           // k2: 「可更新 3 筆」 dialog pops in
  cursor: [3.3, 3.6, 4.4],// cursor fades in 3.3–3.6, moves 3.6–4.4 onto 「全部套用」
  click: 4.6,            // click
  dialogOut: [5.1, 5.4],
  done: [5.3, 5.9],      // k3: envelopes fade, big mint check
  applied: 5.8,          // k3: right card 「更新套用完成」
  descend: [.3, 1.8],    // camera: high left three-quarter → descending toward the board
  toDialog: [2.3, 3.3],  // camera: glide toward the dialog on the right (settled before the dialog pops in)
  toEnd: [6.0, 7.4],     // camera: rise and pull back to the 03 end framing
  look: [.3, 1.4], nod1: [2.5, 3.15], point: [3.7, 5.1], nod2: [5.9, 6.5], hop: 7.4,
};
const C3 = {
  start: { p: [-.6, 6.3, 7.4], t: [.5, 1.2, -1.3] },   // high, three-quarter from the left
  mid: { p: [2.2, 4.3, 7.6], t: [.8, 1.5, -1.8] },    // descended, facing the board, wide enough for envelopes flying in
  dialog: { p: [4.4, 3.1, 6.6], t: [1.2, 1.45, -2.1] }, // closer, toward the dialog on the right, dialog fully in frame
  end: { p: [5.9, 3.9, 8.3], t: [1.0, 1.35, -1.3] },   // pulled back and up, from the right
};
// Scenario 04 beats, in seconds (whole scenario is 8 s).
const B3 = {
  pull: [.6, 2.4],       // camera: close on the calendar → pull back, revealing the room and the right wall
  cards: [2.7, 3.05, 3.4], // k2: three instalment cards pop in one by one (camera already settled)
  cardsOut: [5.0, 5.35],
  tile: [5.3, 6.0],      // k3: cell 18 grows into a glowing flat tile 「18 / 製造公司」
  bell: 5.55,            // k3: clay alarm bell pops in on the tile's upper-right corner and rings
  ring: [5.7, 6.9],      // bell swing: a few quick cycles, then a gentle wobble that settles
  startle: [5.75, 6.15], // robot: small startled hop when the bell starts ringing
  warn: 5.6,             // k3: warning card on the right
  toEnd: [6.3, 7.6],     // camera: ease back a little and lower to the 04 end framing
  look: [.2, 1.2], nod1: [3.8, 4.4], point: [5.5, 6.9], nod2: [6.1, 6.7], back: [6.9, 7.7], hop: 7.4,
};
const C4 = {
  start: { p: [2.6, 3.4, 2.0], t: [.15, 1.8, -2.3] },  // close on the calendar, slightly high, from the right
  room: { p: [4.0, 4.7, 5.9], t: [1.2, 1.75, -1.9] },    // pulled back and up: board + robot + right wall
  end: { p: [3.8, 4.4, 6.3], t: [1.2, 1.7, -1.9] },    // high three-quarter, eased back slightly
};
// Scenario 05 beats, in seconds (whole scenario is 16 s; hold from 11.4 s to 16 s).
const B4 = {
  title: .4,               // board title 「銷售漏斗」
  grow: .6,                // funnel bar i grows from grow + i * .25 (1 s each), left to right
  morph: [3.2, 3.9],       // bars morph into stacks of deal cards (one per deal)
  stackNums: 4.2,          // big 「N 筆」 above each stack
  colour: 4.8,             // cards coloured by priority (高 amber / 中 blue / 低 lavender)
  legend: 5.3,             // legend 高 / 中 / 低
  btns: 6.4,               // two buttons at the bottom of the board: 「產生週報」「產生月報」
  cur1: [6.4, 6.5, 6.95, 7.3, 7.6], click1: 7.0, // cursor in, move, arrive, fade out; click on 「產生月報」
  toSlide: [7.2, 7.7],     // stacks + buttons fade out
  slideIn: [7.4, 7.9],     // slide 「APAC Pipeline Review・12 月」 with four columns appears
  fly: 7.9, flyStep: .07, flyDur: .75, // 23 coloured cards fly into the column of their colour
  mint: 8.6,               // one mint card enters Closed Won
  lostGrey: 9.6, lostX: 9.7, lostDrop: [10.0, 10.5],
  scroll: [10.7, 11.7],    // slide content scrolls up, revealing 「下載簡報」 at the bottom of the board
  cur2: [11.7, 11.8, 12.0], click2: 12.0,
  done: 12.45,             // right wall: white card, presentation icon + drawn check + 「下載完成」 (holds to 17 s)
  look: [.4, 1.2], nod1: [3.0, 3.6], point: [7.8, 10.2], nod2: [10.6, 11.1], back: [12.0, 12.8], hop: 12.6,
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
        const k = win(t, B2.fly[0] + i * .17, B2.fly[0] + 1.1 + i * .17);
        if (k <= 0) return;
        const x = mix(1780, cx, k), y = mix(cy + (r ? 160 : -160), cy, k);
        const g = hot.has(i) ? win(t, B2.glow[0] + (i % 3) * .18, B2.glow[0] + .45 + (i % 3) * .18) : 0;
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
      const w = mix(cw, 330, k), h = mix(ch, 290, k);
      const cx = x + cw / 2, cy = y + ch / 2;
      ctx.save(); ctx.globalAlpha = Math.min(1, tile * 2);
      ctx.shadowColor = 'rgba(232,120,104,.85)'; ctx.shadowBlur = 60 * tile;
      rr(ctx, cx - w / 2, cy - h / 2, w, h, 34); ctx.fillStyle = '#fdf3f0'; ctx.fill();
      ctx.shadowBlur = 0;
      ctx.lineWidth = 8; ctx.strokeStyle = CORAL; ctx.stroke();
      ctx.restore();
      if (k > .35) {
        const a2 = Math.min(1, (k - .35) / .4);
        text(ctx, L.tileDay, cx, cy + 8, 120, CORAL_INK, { weight: 700, align: 'center', alpha: a2 });
        text(ctx, L.tileCo, cx, cy + 96, 76, C.ink, { weight: 700, align: 'center', alpha: a2 });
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
        const g = win(t, B4.grow + i * .25, B4.grow + i * .25 + 1);
        const x = bx0 + i * (bw + bgap), cx = x + bw / 2, full = amounts[i] * unit, h = full * g;
        if (h > 1 && barsA > 0) { ctx.save(); ctx.globalAlpha *= barsA; ctx.fillStyle = C.blue; rr(ctx, x, base - h, bw, h, 18); ctx.fill(); ctx.restore(); }
        const na = Math.min(1, Math.max(0, (g - .6) * 2.5)) * (1 - win(t, B4.morph[0], B4.morph[0] + .3));
        if (na > 0) text(ctx, amounts[i].toFixed(1) + 'M', cx, base - full - 26, 76, '#f2f5f8', { weight: 700, align: 'center', alpha: na });
        const st = L.funnelStages[i], lines = Array.isArray(st) ? st : [st];
        lines.forEach((ln, j) => text(ctx, ln, cx, base + 88 + j * 64 + (L.dealsUnit === 'deals' && i % 2 === 1 ? 56 : 0), 58, '#d4dce6', { weight: 500, align: 'center', alpha: ta }));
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
          const da = win(t, B4.colour + i * .12, B4.colour + i * .12 + .45);
          if (da > 0) {
            // priority dots in the stage column header area: high 3, mid 2, low 1 (drawn circles, column colour)
            const n = 3 - prio[i], dr = 17, dg = 14;
            const tot = n * 2 * dr + (n - 1) * dg;
            ctx.save(); ctx.globalAlpha *= da; ctx.fillStyle = PC[prio[i]];
            for (let d = 0; d < n; d++) { ctx.beginPath(); ctx.arc(cx - tot / 2 + dr + d * (2 * dr + dg), 160, dr, 0, Math.PI * 2); ctx.fill(); }
            ctx.restore();
          }
          const ca = win(t, B4.stackNums + i * .08, B4.stackNums + i * .08 + .35);
          if (ca > 0) {
            const topY = stackBottom - counts[i] * cp;
            const sc = .7 + .3 * ca;
            ctx.save(); ctx.globalAlpha *= ca; ctx.translate(cx, topY - 34); ctx.scale(sc, sc);
            text(ctx, counts[i] + (L.dealsUnit === '筆' ? ' 筆' : ''), 0, 0, 84, '#f2f5f8', { weight: 700, align: 'center' });
            ctx.restore();
          }
        }
        const la = win(t, B4.legend, B4.legend + .4);
        if (la > 0) {
          // dot legend: ●●● 高  ●● 中  ● 低
          const labels = L.prioLegend, size = 58, dr = 13, dg = 9;
          ctx.save(); ctx.font = '700 ' + size + 'px ' + FONT;
          const dotsW = (k) => { const n = 3 - k; return n * 2 * dr + (n - 1) * dg; };
          const items = labels.map((lb, k) => ({ lb, k, w: dotsW(k) + 16 + ctx.measureText(lb).width }));
          const gapL = 56, total = items.reduce((acc, it) => acc + it.w, 0) + gapL * 2;
          let lx = BW - 70 - total; const ly = 92;
          ctx.globalAlpha *= la;
          items.forEach((it) => {
            const n = 3 - it.k;
            ctx.fillStyle = '#f2f5f8';
            for (let d = 0; d < n; d++) { ctx.beginPath(); ctx.arc(lx + dr + d * (2 * dr + dg), ly - 20, dr, 0, Math.PI * 2); ctx.fill(); }
            text(ctx, it.lb, lx + dotsW(it.k) + 16, ly, size, '#f2f5f8', { weight: 700 });
            lx += it.w + gapL;
          });
          ctx.restore();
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
          text(ctx, label, x + w / 2, by + dy + 66, 56, '#f2f5f8', { weight: 700, align: 'center' });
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
    const slideIn = win(t, B4.slideIn[0], B4.slideIn[1]);
    const scr = swin(t, B4.scroll), SD = 320; // content scrolls up by SD
    const clipTop = 160;
    const dotN = [3, 2, 1];
    if (slideIn > 0) {
      ctx.save(); ctx.globalAlpha = slideIn;
      ctx.beginPath(); ctx.rect(0, clipTop, BW, mix(BH, 734, scr) - clipTop); ctx.clip();
      // columns + headers scroll with the content
      cols.forEach((col, i) => {
        const x = cx0 + i * (cw + gap), ty = top - SD * scr;
        ctx.fillStyle = '#46525f'; rr(ctx, x, ty, cw, 2400, 28); ctx.fill();
        ctx.fillStyle = col; rr(ctx, x + 24, ty, cw - 48, 14, 7); ctx.fill();
        // column header text removed (2026-12-15 user request); accent bar, priority dots and spacing kept
        if (i < 3) {
          // priority dots under the column header: High 3, Act 2, Pursue 1; Closed Won none
          const n = 3 - i, dr = 17, dg = 14;
          const tot = n * 2 * dr + (n - 1) * dg;
          ctx.fillStyle = col;
          for (let d = 0; d < n; d++) { ctx.beginPath(); ctx.arc(x + cw / 2 - tot / 2 + dr + d * (2 * dr + dg), ty + 176, dr, 0, Math.PI * 2); ctx.fill(); }
        }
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
        return [x + 40, hdrB + 10 + slot * pitch, cw - 80, chh];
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
      // more cards continue below the visible area (clipped at the board edge) so each column reads as a long list
      const extra = [[0, 9], [1, 9], [2, 9], [3, 8]];
      const landed = win(t, B4.fly + 22 * B4.flyStep + B4.flyDur - .3, B4.fly + 22 * B4.flyStep + B4.flyDur + .2);
      extra.forEach(([col, m]) => {
        const start = col === 3 ? 1 : colCount[col] - (col === 0 ? 1 : 0);
        for (let e = 0; e < m; e++) {
          const [x, y0, w, h] = layout(col, start + e);
          const y = y0 - SD * scr;
          if (y > BH || y + h < clipTop) continue;
          if (col === 3) drawDeal(x, y, w, h, lerpColor(C.mint, '#ffffff', .55), C.mint, landed * slideIn);
          else drawDeal(x, y, w, h, lerpColor(PC[col], '#ffffff', .55), PC[col], landed * slideIn);
        }
      });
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
        const bw2 = 560, bh2 = 104, bx = BW / 2 - bw2 / 2, byy = 1070 - SD * scr, dy = pressed ? 10 : 0;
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
const boardWorld = (cx, cy, z = -2.3 + .064) => [.15 + (cx / BW - .5) * 2.76, 1.88 - (cy / BH - .5) * 2.76 * BH / BW, z];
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
  return <group position={[0.15, 0, -2.3]}>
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
function Chair({ at, facing }) {
  return <group position={at} rotation={[0, facing, 0]}>
    <Box at={[0, .46, 0]} size={[.46, .08, .44]} color={C.chair} radius={.04} />
    <Box at={[0, .76, -.2]} size={[.46, .52, .07]} color={C.chair} radius={.035} />
    {[[-.18, -.17], [.18, -.17], [-.18, .17], [.18, .17]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, .22, z]} castShadow><cylinderGeometry args={[.022, .022, .44, 10]} /><meshStandardMaterial color={C.leg} roughness={.5} /></mesh>)}
  </group>;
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
function Plant() {
  const leaves = [[0, .2, 0], [.9, .25, .2], [1.8, .22, -.15], [2.7, .3, .1], [3.6, .2, .25], [4.5, .26, -.1], [5.4, .23, .05]];
  return <group position={[-2.55, 0, 1.75]}>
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
      const cue = [2.0, 2.6, 2.2, 2.4, 2.9][s];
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

function Room() {
  return <group>
    <Box at={[0, -.1, 0]} size={[6.4, .2, 5.4]} color={C.floor} radius={.06} />
    <Box at={[-3.1, 1.55, -.05]} size={[.2, 3.3, 5.3]} color={C.wall} radius={.05} />
    <Box at={[.05, 1.55, -2.62]} size={[6.5, 3.3, .2]} color={C.wall} radius={.05} />
    <Box at={[.4, .012, .75]} size={[3.5, .025, 2.5]} color={C.rug} radius={.012} />
    <Box at={[.4, .79, .75]} size={[2.3, .1, 1.1]} color={C.table} radius={.05} />
    {[[-.6, .35], [1.4, .35], [-.6, 1.15], [1.4, 1.15]].map(([x, z]) => <mesh key={`${x}${z}`} position={[x, .38, z]} castShadow><cylinderGeometry args={[.04, .04, .76, 14]} /><meshStandardMaterial color={C.leg} roughness={.5} /></mesh>)}
    <Chair at={[-.15, 0, -.05]} facing={0} /><Chair at={[.95, 0, -.05]} facing={0} />
    <Chair at={[-.15, 0, 1.6]} facing={Math.PI} /><Chair at={[.95, 0, 1.6]} facing={Math.PI} />
    <WallClock /><Window /><Plant /><HrFloorPlant /><Robot />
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

// 03 dialog geometry: card size and the 「全部套用」 button centre, in card-local units.
const DLG = { w: 1.62, h: 1.62 * 560 / 900, at: [RIGHT[0] + .02, RIGHT[1] - .02, RIGHT[2] + .26] };
const APPLY_BTN = [(450 / 900 - .5) * DLG.w, (.5 - 355 / 560) * DLG.h];
function Cursor() {
  // Billboarded exactly like the dialog card (same camera quaternion), and placed at a card-local offset,
  // so the tip lands on the 「全部套用」 button from every camera angle (fixes the old cursor offset).
  const clock = useClock();
  const { camera } = useThree();
  const ref = useRef(), ripple = useRef();
  const off = useMemo(() => new THREE.Vector3(), []);
  const shape = useMemo(() => { const s = new THREE.Shape(); s.moveTo(0, 0); s.lineTo(0, -.2); s.lineTo(.05, -.15); s.lineTo(.09, -.24); s.lineTo(.12, -.225); s.lineTo(.08, -.14); s.lineTo(.145, -.14); s.closePath(); return s; }, []);
  useFrame(() => {
    const { t, scenario } = clock;
    const on = scenario === 2 && t > B2.cursor[0] && t < B2.dialogOut[1];
    ref.current.visible = on; if (!on) return;
    const k = win(t, B2.cursor[1], B2.cursor[2]);
    const lx = mix(APPLY_BTN[0] + .34, APPLY_BTN[0] + .035, k), ly = mix(APPLY_BTN[1] - .42, APPLY_BTN[1] - .03, k);
    off.set(lx, ly, .05).applyQuaternion(camera.quaternion);
    ref.current.position.set(DLG.at[0] + off.x, DLG.at[1] + off.y, DLG.at[2] + off.z);
    ref.current.quaternion.copy(camera.quaternion);
    const fade = 1 - win(t, B2.dialogOut[0], B2.dialogOut[1]);
    const click = t > B2.click && t < B2.click + .25 ? .82 : 1;
    ref.current.scale.setScalar(click * Math.max(.001, Math.min(1, win(t, B2.cursor[0], B2.cursor[0] + .3))) * (fade > .5 ? 1 : Math.max(.001, fade * 2)));
    ref.current.children.forEach((m) => { if (m.material && m !== ripple.current) { m.material.transparent = true; m.material.opacity = fade; } });
    const r = win(t, B2.click, B2.click + .55); ripple.current.visible = t > B2.click && t < B2.click + .6;
    ripple.current.scale.setScalar(.4 + r * 1.4); ripple.current.material.opacity = .8 * (1 - r);
  });
  return <group ref={ref} renderOrder={20}>
    <mesh renderOrder={21}><extrudeGeometry args={[shape, { depth: .015, bevelEnabled: false }]} /><meshBasicMaterial color={C.ink} depthTest={false} /></mesh>
    <mesh renderOrder={20} position={[0, 0, -.004]} scale={1.18}><shapeGeometry args={[shape]} /><meshBasicMaterial color="#ffffff" depthTest={false} /></mesh>
    <mesh ref={ripple} renderOrder={20} position={[0, 0, -.01]}><ringGeometry args={[.06, .085, 40]} /><meshBasicMaterial color={C.mint} transparent depthTest={false} toneMapped={false} /></mesh>
  </group>;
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

function ScenarioProps({ L }) {
  const KT = { blue: C.blue, amber: C.amber, lavender: C.lavender, mint: C.mint };
  const kpiCards = L.kpiCards.map(([label, value, tone]) => useCard(900, 300, (g, w) => {
    g.fillStyle = KT[tone]; rr(g, 64, 96, 92, 92, 22); g.fill();
    text(g, label, 196, 172, 78, C.ink, { weight: 500 });
    text(g, String(value), w - 70, 184, 120, C.ink, { weight: 700, align: 'right' });
  }, [L]));
  const legend = useCard(640, 440, (g, w) => {
    const sw = [C.blue, C.amber, C.lavender, C.mint];
    const size = L === TEXT.en ? 42 : 52;
    L.legend.forEach(([label, value], i) => {
      const y = 98 + i * 90;
      g.fillStyle = sw[i]; rr(g, 58, y - 42, 48, 48, 12); g.fill();
      text(g, label, 128, y, size, C.ink, { weight: 500 });
      text(g, String(value), w - 62, y, 56, C.ink, { weight: 700, align: 'right' });
    });
  }, [L]);
  // 02 right card: amber pill 「需要跟進」 (dark text, card's own white plate only), company, 90%, and 「待用印・成交機率」.
  const best = useCard(700, 840, (g, w) => {
    g.font = `700 70px ${FONT}`; const pw = Math.max(340, g.measureText(L.followUp).width + 100);
    g.fillStyle = C.amber; rr(g, w / 2 - pw / 2, 80, pw, 116, 58); g.fill();
    text(g, L.followUp, w / 2, 162, 70, C.ink, { weight: 700, align: 'center' });
    fit(g, L.deals[0], w, 600, 80, C.ink, 700);
    text(g, '90%', w / 2, 590, 210, C.amber, { weight: 700, align: 'center' });
    g.font = `500 72px ${FONT}`;
    if (g.measureText(L.cardStage).width <= w - 60) text(g, L.cardStage, w / 2, 740, 72, '#56657a', { weight: 500, align: 'center' });
    else { // English is too long for one line: stage / win probability on two lines
      const [a1, a2] = L.cardStage.split(' · ');
      text(g, a1, w / 2, 712, 72, '#56657a', { weight: 500, align: 'center' });
      text(g, a2, w / 2, 786, 72, '#56657a', { weight: 500, align: 'center' });
    }
  }, [L]);
  // 03 k2 dialog: only the essential summary 「可更新 3 筆」 + a single 「全部套用」 button.
  const dialog = useCard(900, 560, (g, w) => {
    g.font = '700 84px ' + FONT;
    const t1 = L.updTitle, t2 = L.updCount, gap = 28;
    const w1 = g.measureText(t1).width, w2 = g.measureText(t2).width;
    const x0 = (w - (w1 + gap + w2)) / 2;
    text(g, t1, x0, 170, 84, C.ink, { weight: 700 });
    text(g, t2, x0 + w1 + gap, 170, 84, '#8a5a1c', { weight: 700 });
    g.fillStyle = C.mint; rr(g, 200, 280, 500, 150, 36); g.fill();
    text(g, L.applyAll, w / 2, 378, 70, C.ink, { weight: 700, align: 'center' });
  }, [L]);
  // 03 k3 card: mint check, 更新套用完成, 3 筆商機已更新.
  const applied = useCard(900, 560, (g, w) => {
    g.fillStyle = C.mint; g.beginPath(); g.arc(w / 2, 170, 92, 0, Math.PI * 2); g.fill();
    check(g, w / 2, 172, 92, '#ffffff', 18);
    text(g, L.applied, w / 2, 380, 84, C.ink, { weight: 700, align: 'center' });
    text(g, L.appliedSub, w / 2, 478, 78, '#56657a', { align: 'center' });
  }, [L]);
  // 04 k2: three flat instalment cards — coloured pill + date, company + instalment. No connector lines, no colour bar.
  const TONE = { mint: ['#dff1e7', '#2f6b4f'], blue: ['#e1e9f4', '#3d5a80'], amber: ['#fbeeda', '#8a5a1c'] };
  const instCards = L.inst.map((c) => useCard(900, 400, (g, w) => {
    const [bg, fg] = TONE[c.tone];
    g.font = '700 58px ' + FONT; const pw = g.measureText(c.pill).width + 80;
    g.fillStyle = bg; rr(g, 64, 58, pw, 96, 48); g.fill();
    text(g, c.pill, 64 + pw / 2, 124, 62, fg, { weight: 700, align: 'center' });
    text(g, c.date, 64 + pw + 40, 126, 66, '#56657a', { weight: 500 });
    text(g, c.line, 64, 300, 80, C.ink, { weight: 700 });
  }, [L]));
  // 04 k3: warning card — coral pill with a warning icon, company, date line. No button.
  const warnCard = useCard(900, 520, (g, w) => {
    g.font = '700 54px ' + FONT; const pw = g.measureText(L.warnPill).width + 80 + 64;
    g.fillStyle = CORAL_BG; rr(g, 64, 56, pw, 92, 46); g.fill();
    const ix = 64 + 50, iy = 102;
    // small bell icon merged into the pill, before the text
    g.fillStyle = CORAL_INK;
    g.beginPath(); g.moveTo(ix - 20, iy + 8); g.bezierCurveTo(ix - 20, iy - 22, ix - 12, iy - 28, ix, iy - 28); g.bezierCurveTo(ix + 12, iy - 28, ix + 20, iy - 22, ix + 20, iy + 8);
    g.lineTo(ix + 28, iy + 15); g.lineTo(ix - 28, iy + 15); g.closePath(); g.fill();
    g.beginPath(); g.arc(ix, iy - 28, 6, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.arc(ix, iy + 24, 8, 0, Math.PI); g.fill();
    text(g, L.warnPill, 64 + 92, 120, 54, CORAL_INK, { weight: 700 });
    text(g, L.warnCo, 64, 310, 86, C.ink, { weight: 700 });
    text(g, L.warnLine, 64, 420, 60, '#56657a', { weight: 500 });
  }, [L]);
  const paid = useCard(1000, 180, (g, w, h) => fit(g, L.paid, w, h, 60, C.ink), [L]);
  const issued = useCard(1000, 180, (g, w, h) => fit(g, L.issued, w, h, 60, C.ink), [L]);
  // 05: the right wall stays empty until the 「下載簡報」 click; then a white card shows the presentation icon, a drawn check and 「下載完成」.
  const doneCard = useCard(900, 520, (g, w) => {
    // presentation file icon: slide with mini bars, on a small stand line
    const sx = 250, sy = 120;
    g.fillStyle = '#e1e9f4'; rr(g, sx, sy, 300, 190, 18); g.fill();
    g.strokeStyle = C.blue; g.lineWidth = 10; rr(g, sx, sy, 300, 190, 18); g.stroke();
    g.fillStyle = C.blue; rr(g, sx + 50, sy + 110, 44, 54, 8); g.fill();
    g.fillStyle = C.amber; rr(g, sx + 128, sy + 70, 44, 94, 8); g.fill();
    g.fillStyle = C.lavender; rr(g, sx + 206, sy + 36, 44, 128, 8); g.fill();
    g.strokeStyle = '#8d9bb0'; g.lineWidth = 10; g.lineCap = 'round';
    g.beginPath(); g.moveTo(sx + 110, sy + 222); g.lineTo(sx + 190, sy + 222); g.stroke();
    // mint check badge overlapping the slide corner
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(sx + 300, sy + 180, 66, 0, Math.PI * 2); g.fill();
    g.fillStyle = C.mint; g.beginPath(); g.arc(sx + 300, sy + 180, 54, 0, Math.PI * 2); g.fill();
    check(g, sx + 300, sy + 182, 64, '#ffffff', 13);
    text(g, L.dlDone, w / 2, 440, 80, C.ink, { weight: 700, align: 'center' });
  }, [L]);
  const z = RIGHT[2] + .24, face = [0, -.24, 0];
  return <>
    {kpiCards.map((tex, i) => <Card key={'kpi' + i} texture={tex} at={[RIGHT[0] + .08, 2.42 - i * .6, z]} size={[1.5, 1.5 * 300 / 900]} show={only(0, popIn(B0.cards[i]))} />)}
    <Card texture={best} at={[RIGHT[0], RIGHT[1], z]} size={[1.15, 1.15 * 840 / 700]} show={only(1, popIn(B1.card))} />
    <Card texture={dialog} at={DLG.at} size={[DLG.w, DLG.h]} show={only(2, (t) => [win(t, B2.dialog, B2.dialog + .25) * (1 - win(t, B2.dialogOut[0], B2.dialogOut[1])), pop(t, B2.dialog) * (t > B2.click && t < B2.click + .25 ? .985 : 1)])} />
    <Card texture={applied} at={[RIGHT[0], RIGHT[1] - .02, z]} size={[1.7, 1.7 * 560 / 900]} show={only(2, popIn(B2.applied))} />
    <Cursor />
    <FlyingEnvelope />
    {instCards.map((tex, i) => <Card key={i} texture={tex} at={[RIGHT[0] + .08, 2.3 - i * .76, z]} size={[1.6, 1.6 * 400 / 900]} show={only(3, (t) => { const [o, sc] = popIn(B3.cards[i])(t); return [o * (1 - win(t, B3.cardsOut[0], B3.cardsOut[1])), sc]; })} />)}
    <Card texture={warnCard} at={[RIGHT[0] + .08, RIGHT[1] - .02, z]} size={[1.62, 1.62 * 520 / 900]} show={only(3, popIn(B3.warn))} />
    <Card texture={doneCard} at={[RIGHT[0] + .06, RIGHT[1] - .02, RIGHT[2] + .26]} size={[1.5, 1.5 * 520 / 900]} show={only(4, popIn(B4.done))} />
    <ReportCursor />
  </>;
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
    } else if (scenario === 4) {
      // 05 exception: two slow, small camera moves. 1) gentle push-in toward the board as it turns into the slide;
      // 2) gentle pull-back/reframe around download-complete so the right-wall 「下載完成」 card is clearly in frame.
      // Still otherwise; reduced motion shows the final framing, still.
      const push = reduced ? 1 : swin(clock.t, CAM5.push), back = reduced ? 1 : swin(clock.t, CAM5.back);
      const A = CAM5.pushed, B = CAM5.final;
      const pp = FIXED.p.map((v, i) => mix(v, A.p[i], push)), pt = FIXED.t.map((v, i) => mix(v, A.t[i], push));
      camera.position.set(...pp.map((v, i) => mix(v, B.p[i], back)));
      target.set(...pt.map((v, i) => mix(v, B.t[i], back)));
    } else { camera.position.set(...p); target.set(...shot.t); }
    camera.lookAt(target);
    const mobile = size.width <= 650, aspect = size.width / size.height;
    camera.zoom = mobile ? (aspect / 1.22) * Math.min(.9, Math.max(.55, (size.height - 420) / 430)) : .92 * Math.min(1, aspect / 1.6);
    camera.setViewOffset(size.width, size.height, -size.width * (mobile ? 0 : .22), -size.height * (mobile ? .27 : 0), size.width, size.height);
    camera.updateProjectionMatrix();
  }, -1);
  return null;
}

function World({ kind, reduced, lang, onReadyChange }) {
  const clock = useMemo(() => ({ t: 0, scenario: -1, global: 0, fonts: 0, reduced }), []); // eslint-disable-line react-hooks/exhaustive-deps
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
    <ScenarioProps L={L} />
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
  return <Canvas shadows dpr={[1, 2]} camera={{ position: SHOTS[0].p, fov: 30 }} gl={{ antialias: true, preserveDrawingBuffer: false }}>
    <World kind={kind} reduced={reduced} lang={lang} onReadyChange={onReadyChange} />
  </Canvas>;
}
