// しめ縄の注文と、夜の表。数はここに1回だけ書く。
// of：ひと踊りの結果（show.js の perform）から、くらべる数を取り出す
export const ASKS = {
  sum: { name: 'さわぎ', unit: '', text: (n) => `ひと踊りの さわぎを ${n} いじょうにする`, of: (r) => r.total },
  len: { name: 'ながさ', unit: '拍', text: (n) => `${n}拍 いじょう つづける`, of: (r) => r.groove },
  peak: { name: 'いちどに', unit: '人', text: (n) => `同じ拍に ${n}人 いじょう 鳴る`, of: (r) => r.peak },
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
export const SHOWN = 5;  // 列で見える人数
// rule：gen 元気の足し引き／rest 休む拍／song 1曲の拍／starts 始まりの席／rocks 立てない席
export const NIGHTS = [
  { id: 'first', name: 'はじめの夜', note: 'とくべつな決まりは ない。', pool: EASY, start: ['taiko', 'kappa', 'fue'], masks: ['hyo'], rule: {},
    ropes: [['sum', 150, 'kit'], ['len', 8, 'ten'], ['peak', 3, 'sar'], ['sum', 1200, 'shi'], ['len', 16, 'oka'], ['peak', 6, 'oki'], ['sum', 8000, 'oni'], ['sum', 30000, null]] },
  { id: 'rocks', name: '岩の夜', note: '輪に岩が2つ。その席には立てない。', pool: [...EASY, 'yama', 'fuku', 'tanu', 'oni'], start: ['fue', 'ino', 'usa'], masks: ['hyo', 'ten'], rule: { rocks: [3, 9] },
    ropes: [['sum', 200, 'kit'], ['most', 4, 'sar'], ['cast', 6, 'shi'], ['last', 3, 'oka'], ['sum', 3000, 'guest'], ['len', 18, 'oki'], ['hit', 2000, 'oni'], ['sum', 25000, null]] },
  { id: 'twin', name: 'ふたつ太鼓の夜', note: '手前と奥の、2つの席から はじまる。', pool: [...EASY, 'yama', 'fuku', 'neko', 'yuki', 'binbo'], start: ['taiko', 'mai', 'neko'], masks: ['kit'], rule: { starts: [0, 6] },
    ropes: [['sum', 300, 'hyo'], ['peak', 4, 'ten'], ['len', 12, 'oka'], ['hush', 2, 'shi'], ['cast', 9, 'sar'], ['sum', 6000, 'oki'], ['peak', 7, 'oni'], ['sum', 40000, null]] },
  { id: 'snow', name: '雪の夜', note: 'さむくて、鳴ったあと 3拍 休む。', pool: [...EASY, 'yuki', 'kaze', 'tanu', 'ryu', 'tori'], start: ['yuki', 'jizo', 'kami'], masks: ['hyo', 'sar'], rule: { rest: 3 },
    ropes: [['len', 7, 'kit'], ['sum', 500, 'ten'], ['peak', 4, 'shi'], ['most', 5, 'feast'], ['last', 4, 'oka'], ['sum', 6000, 'oki'], ['len', 22, 'oni'], ['sum', 30000, null]] },
  { id: 'sleepy', name: 'ねむい夜', note: 'みんなの元気が 1つ少ない。', pool: [...EASY, 'yama', 'neko', 'fuku', 'yuki', 'tori', 'binbo'], start: ['jizo', 'fue', 'mai'], masks: ['hyo'], rule: { gen: -1 },
    ropes: [['sum', 150, 'sar'], ['cast', 5, 'kit'], ['len', 10, 'feast'], ['hit', 600, 'ten'], ['hush', 3, 'shi'], ['peak', 6, 'oka'], ['sum', 7000, 'oki'], ['sum', 22000, null]] },
  { id: 'rain', name: 'にわか雨の夜', note: '1曲が 20拍で おわる。', pool: [...EASY, 'ryu', 'binbo', 'fuku', 'oni', 'tori', 'shishi'], start: ['kappa', 'shishi', 'taiko'], masks: ['hyo', 'shi'], rule: { song: 20 },
    ropes: [['peak', 3, 'sar'], ['sum', 800, 'kit'], ['hit', 500, 'ten'], ['cast', 9, 'oni'], ['peak', 7, 'guest'], ['last', 6, 'oki'], ['hit', 6000, 'oka'], ['sum', 25000, null]] },
  { id: 'omisoka', name: '大みそか', note: '1曲が 108拍。開けば 初日の出。', pool: ALL, start: ['taiko', 'fue', 'usa'], masks: ['hyo', 'kit'], rule: { song: 108 },
    ropes: [['sum', 400, 'ten'], ['peak', 5, 'sar'], ['len', 20, 'oka'], ['most', 8, 'shi'], ['sum', 12000, 'feast'], ['last', 6, 'oki'], ['hit', 8000, 'oni'], ['sum', 108000, null]] },
];
export { EASY, ALL };
