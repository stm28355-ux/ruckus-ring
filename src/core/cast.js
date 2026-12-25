// 神さま（何をするか）とお面（いつ鳴るか）の表。数はここに1回だけ書き、画面・帖・テストはここから作る。
// snd：1回の音　gen：元気（鳴れる回数）　fx：鳴った時にすること（show.js が読む）
export const SEATS = 12;

export const CHEER = 2; // まいひめが元気を配れる回数（1曲に）。上限がないと、3人の輪が最後まで止まらない
export const GODS = {
  taiko: { name: 'たいこ坊', snd: 14, gen: 3, does: '大きな音を出す。' },
  fue: { name: 'ふえ童', snd: 7, gen: 5, does: '元気が多くて、長くつづく。' },
  kappa: { name: 'かっぱ', snd: 7, gen: 3, fx: 'wet', does: '両どなりを、つぎの拍に ただで鳴らす。' },
  kami: { name: 'かみなり', snd: 12, gen: 3, fx: 'bolt', does: 'まむかいを、つぎの拍に ただで鳴らす。' },
  ino: { name: 'いのしし', snd: 13, gen: 3, fx: 'dash', does: '矢印の先の いちばん近い1人を、つぎの拍に ただで鳴らす。' },
  daru: { name: 'だるま', snd: 2, gen: 4, fx: 'grow', does: '鳴るたびに、自分の音が2倍（512まで）。' },
  mai: { name: 'まいひめ', snd: 2, gen: 2, fx: 'cheer', does: '両どなりの元気を 1つ増やす（1曲に2回まで）。' },
  jizo: { name: 'じぞう', snd: 3, gen: 9, does: '音は小さいが、元気がとても多い。' },
  usa: { name: 'うさぎ', snd: 12, gen: 5, fx: 'leap', does: 'はねて、まむかいの席と入れかわる。' },
  yama: { name: 'やまびこ', snd: 0, gen: 4, fx: 'echo', does: 'ひとつ前の拍の音を、まとめて返す。' },
  tanu: { name: 'たぬき', snd: 0, gen: 3, fx: 'copy', does: '矢印の元のとなりに化ける。音も、することも同じ。' },
  shishi: { name: 'ししまい', snd: 5, gen: 3, fx: 'pack', does: '音は、5 × 同じ拍に鳴った人数。' },
  fuku: { name: 'ふくのかみ', snd: 3, gen: 3, fx: 'luck', does: 'つぎの拍の さわぎを2倍にする。' },
  kaze: { name: 'かぜのこ', snd: 13, gen: 4, fx: 'gust', does: 'みんなのお面を、矢印の先へ 1人ずつずらす。' },
  neko: { name: 'ねこまた', snd: 8, gen: 4, fx: 'twice', does: 'つづけて 2回鳴る。2回めは ただ。' },
  binbo: { name: 'びんぼうがみ', snd: 0, gen: 3, fx: 'beat', does: '音はないが、拍を 3つ進める。' },
  yuki: { name: 'ゆきんこ', snd: 7, gen: 4, fx: 'fresh', does: '両どなりは、もう休まずに鳴れる。' },
  oni: { name: 'おにの子', snd: 40, gen: 1, does: '1回きりの、とても大きな音。' },
  tori: { name: 'にわとり', snd: 15, gen: 3, fx: 'wake', does: 'まだ鳴っていない神さまを、ただで ぜんぶ鳴らす。' },
  ryu: { name: 'りゅうの子', snd: 0, gen: 2, fx: 'rise', does: '音は、拍の数の2倍。' },
};

export const MASKS = {
  hyo: { name: 'ひょっとこ', when: 'となりが鳴ると、つぎの拍に鳴る。' },
  kit: { name: 'きつね', when: 'ひとつとばしの席が鳴ると、つぎの拍に鳴る。' },
  ten: { name: 'てんぐ', when: 'まむかいが鳴ると、つぎの拍に鳴る。' },
  sar: { name: 'さる', when: '矢印の元のとなりと、同じ拍に鳴る。' },
  oka: { name: 'おかめ', when: 'だれも鳴らない拍があると、つぎの拍に鳴る。' },
  oni: { name: 'はんにゃ', when: '2人いじょうが同時に鳴ると、つぎの拍に鳴る。' },
  shi: { name: 'とら', when: '4拍めごとに鳴る。' },
  oki: { name: 'おきな', when: 'だれかの元気がなくなると、つぎの拍に鳴る。' },
};
