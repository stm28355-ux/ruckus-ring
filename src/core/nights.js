// しめ縄の注文と、夜の表。数はここに1回だけ書く。
// of：ひと踊りの結果（show.js の perform）から、くらべる数を取り出す
export const ASKS = {
  sum: { name: 'さわぎ', unit: '', text: (n) => `ひと踊りの さわぎを ${n} いじょうにする`, of: (r) => r.total },
  len: { name: 'ながさ', unit: '拍', text: (n) => `音の鳴る拍を ${n}まで のばす`, of: (r) => r.groove },
  peak: { name: 'いちどに', unit: '人', text: (n) => `同じ拍に ${n}人 いじょう 鳴る`, of: (r) => r.peak },
  kind: { name: 'お面いろいろ', unit: '種類', text: (n) => `同じ拍に ちがうお面を ${n}種類 そろえる`, of: (r) => r.kinds },
  hit: { name: 'ひと拍', unit: '', text: (n) => `1つの拍だけで さわぎ ${n} いじょうを出す`, of: (r) => r.best },
  cast: { name: 'みんな', unit: '人', text: (n) => `ひと踊りで ${n}人 いじょうが 鳴る`, of: (r) => r.cast },
  most: { name: 'ひとりで', unit: '回', text: (n) => `だれか1人が ${n}回 いじょう 鳴る`, of: (r) => r.most },
  last: { name: 'しめ', unit: '人', text: (n) => `さいごの拍に ${n}人 いじょう 鳴る`, of: (r) => r.last },
  hush: { name: 'しーん', unit: '回', text: (n) => `だれも鳴らない拍を ${n}回 いじょう はさんで、つづける`, of: (r) => r.silences },
};
// しめ縄のごほうび：お面のほかに
export const GIFTS = { feast: { name: 'ごちそう', does: 'みんなの元気が1つ増える（この夜ずっと）。' }, guest: { name: 'おむかえ', does: 'つぎの番は、2人むかえられる。' } };
const EASY = ['taiko', 'fue', 'kappa', 'kami', 'ino', 'jizo', 'daru', 'mai', 'usa', 'shishi'];
const ALL = [...EASY, 'yama', 'tanu', 'fuku', 'kaze', 'neko', 'binbo', 'yuki', 'oni', 'tori', 'ryu'];
export const TURNS = 12; // 一夜に踊れる回数
export const EXTRA = 3;  // 夜をのばした時に足す回数
export const GOLD = 8;   // この回数までに明ければ、金の日の出
export const SHOWN = 5;  // 列で見える人数
// rule：gen 元気の足し引き／rest 休む拍／song 1曲の拍／starts 始まりの席／rocks 立てない席
export const NIGHTS = [
  { id: 'first', name: 'はじめの夜', note: 'とくべつな決まりは ない。', pool: EASY, start: ['taiko', 'kappa', 'fue'], masks: ['hyo'], rule: {},
    ropes: [['sum', 150, 'kit'], ['len', 8, 'ten'], ['peak', 3, 'sar'], ['sum', 1200, 'shi'], ['len', 18, 'oka'], ['kind', 4, 'oki'], ['sum', 9000, 'oni'], ['sum', 45000, null]] },
  { id: 'rocks', name: '岩の夜', note: '輪に岩が2つ。その席には立てない。', pool: ['ino', 'usa', 'jizo', 'mai', 'shishi', 'fue', 'kappa', 'yama', 'tanu'], start: ['fue', 'ino', 'usa'], masks: ['hyo', 'ten'], rule: { rocks: [3, 9] },
    ropes: [['sum', 300, 'kit'], ['most', 5, 'sar'], ['cast', 6, 'shi'], ['last', 2, 'oka'], ['sum', 4000, 'guest'], ['kind', 4, 'oki'], ['hit', 3000, 'oni'], ['sum', 24000, null]] },
  { id: 'twin', name: 'ふたつ太鼓の夜', note: '手前と奥の、2つの席から はじまる。', pool: ['taiko', 'kami', 'daru', 'mai', 'kappa', 'jizo', 'yama', 'neko', 'binbo'], start: ['taiko', 'mai', 'neko'], masks: ['kit'], rule: { starts: [0, 6] },
    ropes: [['sum', 300, 'hyo'], ['peak', 4, 'ten'], ['len', 12, 'oka'], ['hush', 2, 'shi'], ['cast', 9, 'sar'], ['sum', 9000, 'oki'], ['kind', 5, 'oni'], ['sum', 180000, null]] },
  { id: 'snow', name: '雪の夜', note: 'さむくて、鳴ったあと 3拍 休む。', pool: ['jizo', 'fue', 'kami', 'usa', 'daru', 'tanu', 'yuki', 'kaze', 'tori'], start: ['yuki', 'jizo', 'kami'], masks: ['hyo', 'sar'], rule: { rest: 3 },
    ropes: [['len', 9, 'kit'], ['sum', 1000, 'ten'], ['kind', 3, 'shi'], ['most', 6, 'feast'], ['last', 3, 'oka'], ['sum', 9000, 'oki'], ['hush', 2, 'oni'], ['sum', 100000, null]] },
  { id: 'sleepy', name: 'ねむい夜', note: 'みんなの元気が 1つ少ない。', pool: ['jizo', 'fue', 'mai', 'ino', 'neko', 'yama', 'tori', 'binbo', 'fuku'], start: ['jizo', 'fue', 'mai'], masks: ['hyo'], rule: { gen: -1 },
    ropes: [['sum', 150, 'sar'], ['cast', 5, 'kit'], ['len', 10, 'feast'], ['hit', 600, 'ten'], ['hush', 3, 'shi'], ['kind', 4, 'oka'], ['sum', 12000, 'oki'], ['sum', 60000, null]] },
  { id: 'rain', name: 'にわか雨の夜', note: '1曲が 20拍で おわる。', pool: ['taiko', 'shishi', 'kappa', 'daru', 'kaze', 'usa', 'fuku', 'oni', 'ryu'], start: ['kappa', 'shishi', 'taiko'], masks: ['hyo', 'ten'], rule: { song: 20 },
    ropes: [['peak', 3, 'sar'], ['sum', 1000, 'kit'], ['hit', 700, 'shi'], ['cast', 9, 'oni'], ['kind', 4, 'guest'], ['last', 4, 'oki'], ['hit', 4000, 'oka'], ['sum', 22000, null]] },
  { id: 'omisoka', name: '大みそか', note: '1曲が 108拍。開けば 初日の出。', pool: ALL, start: ['taiko', 'fue', 'usa'], masks: ['hyo', 'kit'], rule: { song: 108 },
    ropes: [['sum', 400, 'ten'], ['kind', 3, 'sar'], ['len', 26, 'oka'], ['most', 7, 'shi'], ['sum', 20000, 'feast'], ['last', 4, 'oki'], ['hit', 20000, 'oni'], ['sum', 140000, null]] },
];
// その夜に はじめて出てくる神さま
export const fresh = (id) => { const i = NIGHTS.findIndex((n) => n.id === id), old = new Set(NIGHTS.slice(0, i).flatMap((n) => [...n.pool, ...n.start])); return i ? [...new Set([...NIGHTS[i].pool, ...NIGHTS[i].start])].filter((g) => !old.has(g)) : []; };
export { EASY, ALL };
