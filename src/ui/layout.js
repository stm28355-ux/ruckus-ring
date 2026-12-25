// 物の置き場（ドット）。画面の大きさ W×H から決める。席 0 は手前の真ん中、番号は時計まわり（＝地面の矢印の向き）。
import { SEATS } from '../core/cast.js';
export function layout(W, H) {
  // lift：低い画面では奥の列を上げ、立て札が手前の神さまの顔とお面を隠さないだけの間を空ける
  const cx = Math.floor(W / 2), lift = Math.max(0, 11 - Math.floor((H - 328) * 0.3)), oy = Math.max(0, Math.min(84, Math.floor((H - 328) * 0.62))) - lift, dx = 80 + Math.min(10, Math.floor((W - 640) / 12)), top = 160 + oy, bot = 268 + oy + lift + Math.max(0, Math.min(24, Math.floor((H - 328) * 0.2)));
  const mid = Math.round((top + bot) / 2), panel = Math.min(mid - 25, bot - 105), seats = [];
  for (let i = 0; i < SEATS; i++) seats.push(i <= 2 ? [cx - dx * i, bot] : i === 3 ? [cx - dx * 2.92, mid] : i <= 8 ? [cx + dx * (i - 6), top] : i === 9 ? [cx + dx * 2.92, mid] : [cx + dx * (12 - i), bot]);
  return { W, H, cx, oy, panel, perch: top - 57, dx, top, bot, mid, seats: seats.map(([x, y]) => ({ x: Math.round(x), y })), cave: { x: cx, y: 86 + oy }, fire: { x: cx, y: mid + 14 },
    line: Array.from({ length: 5 }, (_, i) => ({ x: 36 + (i % 2 ? 9 : -3), y: bot - 6 - i * 33 })), bench: (k, n) => ({ x: 20 + k * Math.min(24, 84 / Math.max(1, n - 1)), y: H - 6 }), mat: { x: 1, y: H - 47 },
    drum: { x: W - 97, y: H - 89, w: 92, h: 86 }, roll: { x: 118, y: H - 53, w: W - 118 - 104, h: 50 }, plate: (i) => ({ x: i < 4 ? cx - 302 + i * 59 : cx + 73 + (i - 4) * 59, y: 6 + [4, 8, 8, 4][i % 4] + Math.floor(oy * 0.25) }), side: (k) => ({ x: W - 27, y: 90 + Math.floor(oy * 0.6) + k * 26 }) };
}
