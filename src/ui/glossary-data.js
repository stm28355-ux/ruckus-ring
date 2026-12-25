// どんちき帖の中身。文は3行まで、数は心臓部の表から作る。図は本物のドット絵（book.js が描く）。
import { GODS, MASKS } from '../core/cast.js';
import { ASKS, GIFTS, NIGHTS, TURNS, EXTRA, GOLD } from '../core/nights.js';
import { REST, SONG } from '../core/show.js';
export const RULES = [
  { id: 'cycle', name: '1. むかえる', text: ['鳥居の列から 1人、', 'ひっぱって 席へ'] },
  { id: 'mask', name: '2. ならべる', text: ['お面が「いつ鳴るか」を決める。', '席とお面は、何度でも かえられる'] },
  { id: 'drum', name: '3. 太鼓を打つ', text: ['赤い席から 音がつながる。', '光った絵馬の しめ縄が切れる'] },
];
export const NOTES = [`1度鳴ると ${REST}拍 休む。鳴るたびに元気（足もとの赤い灯）が減り、なくなると鳴れない。「ただで」なら減らない。`, `踊れるのは 一夜に ${TURNS}回。たりなければ 1度だけ、あと${EXTRA}回 のばせる。${GOLD}回までに明ければ 金の日の出。`, `1曲は ${SONG}拍まで。だれも鳴らない拍は 数えない。赤い線の付いた ♪ は、いまの並びでは 鳴らない神さま。`];
const n = (v) => v.toLocaleString('ja-JP');
export const GLOSSARY = [
  { cat: 'あそび方', items: RULES },
  { cat: '神さま', items: Object.entries(GODS).map(([id, g]) => ({ id, name: g.name, snd: g.snd, gen: g.gen, text: [g.does] })) },
  { cat: 'お面', items: Object.entries(MASKS).map(([id, m]) => ({ id, name: m.name, text: [m.when] })) },
  { cat: 'しめ縄', items: [...Object.entries(ASKS).map(([id, a]) => ({ id, name: a.name, text: [a.text('□')] })), ...Object.entries(GIFTS).map(([id, g]) => ({ id, name: g.name, text: [g.does] }))] },
  { cat: '夜', items: NIGHTS.map((x) => ({ id: x.id, name: x.name, text: [x.note, `さいごの しめ縄：さわぎ ${n(x.ropes[7][1])}`] })) },
];
