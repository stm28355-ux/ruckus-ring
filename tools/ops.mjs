// 画面の採点（手順34、game-ui の U2〜U7）で測る物の一覧。中身に合わせて書き換え、SAMPLE を false にする（見本のまま 0.2.0 に上げるとテストが止める）。
// 測るのは npm run ui。結果は docs/plan.md の「画面の採点」に書かれる。
// 場所の書き方：CSS のセレクタ、または canvas の中の物は '@名前'（下の spots が返す）。
export const SAMPLE = true;

// よくやる操作（3つ以上。1回遊ぶ間に多い順。回数はボットか、人の操作の記録から）
// steps：押す順。引っぱる手は { from, to }（1手と数える）。look：決める時に見る物。払う操作には、必ず元手（お金）と、変わる強さを入れる
export const OPS = [
  { name: '押す', scene: 'play', times: 20, steps: ['[data-act="act:push"]'], look: ['#app p:nth-of-type(3)'] },
  { name: '振る', scene: 'play', times: 10, steps: ['[data-act="act:shake"]'], look: ['#app p:nth-of-type(3)'] },
  { name: '遊び方を開く', scene: 'play', times: 2, steps: ['[data-act="help"]'], look: ['#app p:nth-of-type(2)'] },
];

// 自分の状態（お金・強さ・残りの数など）。何も押さずに見えるはずの物を、全部書く
export const STATE = [
  { name: '点', scene: 'play', at: '#app p:nth-of-type(3)' },
];

// つまんで運ぶ操作（動きは src/ui/place.js を使う）。item：運ばれる絵（なければ from と同じ）。例：{ name: '団員を動かす', scene: 'build', from: '@くま', to: '@空き' }
export const DRAG = [];

// canvas の中の物の場所（画面の px、x・y は真ん中）。ページの中で走る。例：() => ({ くま: { x: 100, y: 200, w: 60, h: 80 } })
export const spots = () => ({});
