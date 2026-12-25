// 画面の採点（手順34、game-ui の U2〜U7）で測る物の一覧。測るのは npm run ui。結果は docs/plan.md の「画面の採点」に書かれる。
// 場所の書き方：CSS のセレクタ、または canvas の中の物は '@名前'（下の spots が返す）。
export const SAMPLE = false;
// 回数は、やり直しながら遊ぶ人の一夜（12回の踊り）の見積もり：むかえる 12〜14、席をかえる 30、お面をかえる 30、打つ 12
export const OPS = [
  { name: 'お面をかえる', scene: 'play', times: 30, steps: ['@手前の神さま', '[data-act="mask:kit"]'], look: ['#panel .fc', '#panel [data-when]'] },
  { name: '席をかえる', scene: 'play', times: 30, steps: [{ from: '@手前の神さま', to: '@空いた席' }], look: ['@手元のみこみ'] },
  { name: '神さまを むかえる', scene: 'first', times: 13, steps: [{ from: '@列の神さま', to: '@空いた席' }], look: ['@手元のみこみ'] },
  { name: '太鼓を打つ', scene: 'play', times: 12, steps: ['#drum'], look: ['@みこみ', '@のこりの回数'] },
  { name: '1つ戻す', scene: 'moved', times: 8, steps: ['#undo'], look: ['@みこみ'] },
  { name: '絵馬を読む', scene: 'play', times: 3, steps: ['[data-act="rope:3"]'], look: ['#panel'] },
];
// 自分の状態。何も押さずに見えるはずの物
export const STATE = [
  { name: 'みこみの さわぎ', scene: 'full', at: '@みこみ' }, { name: 'のこりの回数', scene: 'full', at: '@のこりの回数' }, { name: '今やること', scene: 'full', at: '#bubble' }, { name: '注文と、どこまで とどくか', scene: 'full', at: '[data-act="rope:7"]' }, { name: '列の神さま', scene: 'full', at: '@列の神さま' }, { name: '神さまのお面と元気', scene: 'full', at: '@手前の神さま' },
];
export const DRAG = [{ name: '席をかえる', scene: 'play', from: '@手前の神さま', to: '@空いた席' }, { name: '列から むかえる', scene: 'first', from: '@列の神さま', to: '@空いた席' }];
// canvas の中の物の場所（画面の px、x・y は真ん中）。ページの中で走る
export const spots = () => {
  const g = window.__game, { L, st, s, pos } = g, k = st.s, at = (x, y, w = 40, h = 50) => (st.rot ? { x: innerWidth - y * k, y: x * k, w: h * k, h: w * k } : { x: x * k, y: y * k, w: w * k, h: h * k }), o = {};
  const put = (n, id) => { const p = pos.get(id); if (p) o[n] = at(p.x, p.y - 28, 44, 52); }; const e = [10, 11, 9, 2, 5].find((i) => !s.ring[i]); put('手前の神さま', (s.ring[2] ?? s.ring[0])?.id); put('列の神さま', s.line[0].id);
  if (e !== undefined) { const q = L.seats[e]; o['空いた席'] = at(q.x, q.y - 28, 60, 60); o['手元のみこみ'] = at(q.x, q.y - 70, 60, 16); }
  o['みこみ'] = at(L.roll.x + L.roll.w - 40, L.roll.y + 15, 60, 16); o['のこりの回数'] = at(L.drum.x + 46, L.drum.y + 40, 40, 30); return o;
};
