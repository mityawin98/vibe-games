// Обучение собственной маленькой нейросети для игры «Слово-Катастрофа».
// Модель: хешированные триграммы букв -> скрытый слой (ReLU) -> классы (softmax).
// Никаких внешних библиотек и сервисов: всё считается здесь и кладётся в assets/word_disaster/model.json.
// Запуск: node tools/train-word-disaster-model.js
'use strict';

const fs = require('fs');
const path = require('path');

// ---------- словарь корней ----------
const CREATURES = {
  robot: ['робот', 'терминатор', 'киборг', 'андроид', 'дроид', 'механоид', 'экзоскелет', 'дрон', 'автоматон', 'трансформер', 'железяка'],
  zombie: ['зомби', 'мертвяк', 'ходячий', 'мутант', 'инфицированный', 'гнилой', 'восставший', 'упырь'],
  dragon: ['дракон', 'змей', 'ящер', 'виверна', 'василиск', 'рептилия', 'гадюка'],
  spider: ['паук', 'тарантул', 'скорпион', 'каракурт', 'членистоног', 'паучиха'],
  dino: ['динозавр', 'тираннозавр', 'раптор', 'велоцираптор', 'стегозавр', 'трицератопс', 'птеродактиль'],
  alien: ['пришелец', 'инопланетянин', 'чужой', 'ксеноморф', 'марсианин', 'гуманоид'],
  skeleton: ['скелет', 'костяк', 'костлявый', 'лич', 'мертвец'],
  clown: ['клоун', 'шут', 'джокер', 'паяц', 'скоморох'],
  ghost: ['призрак', 'фантом', 'приведение', 'полтергейст', 'дух'],
  shark: ['акула', 'кракен', 'осьминог', 'спрут', 'мегалодон', 'пиранья', 'кальмар'],
  beast: ['волк', 'пёс', 'собака', 'медведь', 'тигр', 'лев', 'зверь', 'оборотень', 'рысь', 'пантера', 'гепард'],
  swarm: ['пчела', 'оса', 'рой', 'шершень', 'муха', 'саранча', 'комар', 'насекомое'],
  vehicle: ['танк', 'бтр', 'машина', 'грузовик', 'камаз', 'броневик', 'трактор', 'локомотив'],
  witch: ['ведьма', 'колдун', 'чародей', 'колдунья', 'шаман', 'некромант'],
  weapon: ['лазер', 'пушка', 'ружьё', 'ракета', 'бластер', 'гранатомёт', 'оружие', 'меч'],
  virus: ['вирус', 'бактерия', 'инфекция', 'чума', 'зараза', 'паразит', 'грибок'],
  cube: ['кубик', 'блок', 'куб', 'гексаэдр', 'призма'],
  doll: ['кукла', 'игрушка', 'плюш', 'марионетка', 'пупс'],
  statue: ['статуя', 'идол', 'тотем', 'монумент', 'изваяние', 'сфинкс'],
  guard: ['страж', 'охранник', 'полицейский', 'робокоп', 'патруль', 'конвой']
};

const DISASTERS = {
  tornado: ['торнадо', 'смерч', 'вихрь', 'ураган', 'циклон', 'буря', 'шторм', 'смерчик'],
  nuke: ['ядерный', 'атомный', 'бомба', 'взрыв', 'реактор', 'радиация', 'мегатонна', 'чернобыль'],
  meteor: ['метеорит', 'астероид', 'комета', 'болид', 'метеор'],
  tsunami: ['цунами', 'прилив', 'волна'],
  flood: ['наводнение', 'потоп', 'затопление', 'паводок', 'разлив', 'вода'],
  quake: ['землетрясение', 'тряска', 'сейсм', 'колебание', 'разлом', 'толчок'],
  fire: ['пожар', 'огонь', 'пламя', 'лава', 'возгорание', 'костёр', 'жар'],
  blizzard: ['метель', 'вьюга', 'буран', 'снег', 'мороз', 'лёд', 'пурга', 'зима'],
  acid: ['кислота', 'токсичность', 'химия', 'отрава', 'реактив'],
  blackhole: ['сингулярность', 'гравитация', 'бездна', 'коллапс', 'дыра']
};

const MODS = {
  fire: ['огненный', 'горящий', 'пламенный', 'пылающий', 'раскалённый', 'жгучий'],
  ice: ['ледяной', 'морозный', 'снежный', 'холодный', 'студёный', 'замороженный'],
  giant: ['гигантский', 'огромный', 'исполинский', 'колоссальный', 'громадный'],
  tiny: ['маленький', 'крошечный', 'миниатюрный', 'малый', 'микроскопический'],
  fast: ['быстрый', 'скоростной', 'стремительный', 'шустрый', 'резвый'],
  slow: ['медленный', 'вязкий', 'неуклюжий', 'неповоротливый', 'тяжёлый'],
  toxic: ['токсичный', 'ядовитый', 'радиоактивный', 'мутагенный', 'едкий'],
  gold: ['золотой', 'богатый', 'драгоценный', 'блестящий'],
  dark: ['тёмный', 'чёрный', 'мрачный', 'ночной', 'теневой'],
  glow: ['светящийся', 'сияющий', 'неоновый', 'яркий', 'люминесцентный'],
  angry: ['злой', 'безумный', 'агрессивный', 'яростный', 'свирепый', 'кровожадный']
};

const OTHER = ['стол', 'окно', 'книга', 'работа', 'время', 'музыка', 'телефон', 'школа',
  'город', 'дерево', 'дорога', 'небо', 'солнце', 'хлеб', 'молоко', 'кот', 'мышь', 'дом',
  'и', 'в', 'на', 'с', 'по', 'что', 'это', 'просто', 'очень', 'слово', 'игра'];

// слова, которых не будет в обучении — на них смотрим обобщение
const HOLDOUT = ['терминатор', 'торнадо', 'кракен', 'огненный', 'тираннозавр', 'сингулярность', 'паучиха', 'джокер'];
const TEST_ENDINGS = new Set(['ами', 'ями', 'ах', 'ях', 'ище', 'ики']);
// что должно получиться на этих словах (для отчёта)
const HOLDOUT_EXPECT = {
  'терминатор': 'creature:robot',
  'торнадо': 'disaster:tornado',
  'кракен': 'creature:shark',
  'огненный': 'mod:fire',
  'тираннозавр': 'creature:dino',
  'сингулярность': 'disaster:blackhole',
  'паучиха': 'creature:spider',
  'джокер': 'creature:clown'
};

const ENDINGS = ['', 'а', 'я', 'ы', 'и', 'у', 'ю', 'ом', 'ем', 'е', 'ой', 'ей', 'ов', 'ев', 'ам', 'ям', 'ами', 'ями', 'ах', 'ях', 'ик', 'ики', 'ище'];

function forms(stem) {
  const out = new Set();
  for (const e of ENDINGS) out.add(stem + e);
  return [...out];
}

const testSamples = [];
function buildData() {
  const samples = [];
  const add = (word, label, stem) => {
    const suffix = stem ? word.slice(stem.length) : '';
    if (TEST_ENDINGS.has(suffix)) testSamples.push({ word, label });
    else samples.push({ word, label });
  };

  const hold = new Set(HOLDOUT);
  const groups = [['creature', CREATURES], ['disaster', DISASTERS], ['mod', MODS]];
  for (const [prefix, group] of groups) {
    for (const [id, stems] of Object.entries(group)) {
      for (const s of stems) {
        if (hold.has(s)) continue;
        for (const w of forms(s)) add(w, prefix + ':' + id, s);
      }
    }
  }
  for (const w of OTHER) for (const f of forms(w)) add(f, 'other', w);
  return samples;
}

// ---------- признаки: хешированные триграммы ----------
const BUCKETS = 256;
const HID = 40;

function features(word) {
  const v = new Float32Array(BUCKETS);
  const w = '^' + word + '$';
  for (let i = 0; i + 3 <= w.length; i++) {
    const tri = w.slice(i, i + 3);
    let h = 2166136261;
    for (let k = 0; k < tri.length; k++) {
      h ^= tri.charCodeAt(k);
      h = Math.imul(h, 16777619);
    }
    v[(h >>> 0) % BUCKETS] += 1;
  }
  // нормализация, чтобы длина слова не влияла на масштаб
  let norm = 0;
  for (let i = 0; i < BUCKETS; i++) norm += v[i] * v[i];
  norm = Math.sqrt(norm) || 1;
  for (let i = 0; i < BUCKETS; i++) v[i] /= norm;
  return v;
}

const samples = buildData();
const classes = [...new Set(samples.map((s) => s.label))].sort();
const classIdx = new Map(classes.map((c, i) => [c, i]));
console.log('примеров:', samples.length, '| классов:', classes.length, '| признаков:', BUCKETS);

const rndn = (s) => (Math.random() * 2 - 1) * s;
const W1 = Array.from({ length: HID }, () => Array.from({ length: BUCKETS }, () => rndn(0.05)));
const b1 = new Array(HID).fill(0);
const W2 = Array.from({ length: classes.length }, () => Array.from({ length: HID }, () => rndn(0.1)));
const b2 = new Array(classes.length).fill(0);

function forward(x) {
  const h = new Array(HID).fill(0);
  for (let j = 0; j < HID; j++) {
    let s = b1[j];
    const w = W1[j];
    for (let k = 0; k < BUCKETS; k++) if (x[k]) s += w[k] * x[k];
    h[j] = s > 0 ? s : 0;
  }
  const logits = new Array(classes.length).fill(0);
  for (let c = 0; c < classes.length; c++) {
    let s = b2[c];
    const w = W2[c];
    for (let j = 0; j < HID; j++) s += w[j] * h[j];
    logits[c] = s;
  }
  let max = -Infinity;
  for (const v of logits) if (v > max) max = v;
  let sum = 0;
  const p = logits.map((v) => Math.exp(v - max));
  for (const v of p) sum += v;
  for (let i = 0; i < p.length; i++) p[i] /= sum;
  return { p, h };
}

function argmax(a) {
  let bi = 0;
  for (let i = 1; i < a.length; i++) if (a[i] > a[bi]) bi = i;
  return bi;
}

function corrupt(w) {
  if (w.length < 4) return w;
  const i = 1 + Math.floor(Math.random() * (w.length - 2));
  const op = Math.floor(Math.random() * 3);
  if (op === 0) return w.slice(0, i) + w.slice(i + 1);
  if (op === 1) return w.slice(0, i) + w[i] + w.slice(i);
  return w.slice(0, i - 1) + w[i] + w[i - 1] + w.slice(i + 1);
}

// ---------- обучение (Adam + L2) ----------
const LR = 0.02;
const BATCH = 64;
const EPOCHS = 22;
const L2 = 0.00002;

const mW1 = W1.map((r) => r.map(() => 0)), vW1 = W1.map((r) => r.map(() => 0));
const mb1 = b1.map(() => 0), vb1 = b1.map(() => 0);
const mW2 = W2.map((r) => r.map(() => 0)), vW2 = W2.map((r) => r.map(() => 0));
const mb2 = b2.map(() => 0), vb2 = b2.map(() => 0);

let step = 0;
const B1 = 0.9, B2 = 0.999, EPS = 1e-8;

function adam(param, grad, m, v, lr) {
  m = B1 * m + (1 - B1) * grad;
  v = B2 * v + (1 - B2) * grad * grad;
  const mh = m / (1 - Math.pow(B1, step));
  const vh = v / (1 - Math.pow(B2, step));
  return [m, v, param - lr * mh / (Math.sqrt(vh) + EPS)];
}

const order = samples.map((_, i) => i);

for (let ep = 0; ep < EPOCHS; ep++) {
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [order[i], order[j]] = [order[j], order[i]];
  }

  let loss = 0, correct = 0;
  for (let b = 0; b < order.length; b += BATCH) {
    step++;
    const batch = order.slice(b, b + BATCH);
    const gW1 = W1.map((r) => r.map(() => 0));
    const gb1 = b1.map(() => 0);
    const gW2 = W2.map((r) => r.map(() => 0));
    const gb2 = b2.map(() => 0);

    for (const si of batch) {
      const s = samples[si];
      const word = Math.random() < 0.12 ? corrupt(s.word) : s.word;
      const x = features(word);
      const f = forward(x);
      const target = classIdx.get(s.label);

      const dlog = f.p.slice();
      dlog[target] -= 1;
      loss += -Math.log(Math.max(1e-9, f.p[target]));
      if (argmax(f.p) === target) correct++;

      for (let c = 0; c < classes.length; c++) {
        const g = dlog[c] / batch.length;
        gb2[c] += g;
        for (let j = 0; j < HID; j++) gW2[c][j] += g * f.h[j];
      }
      const dh = new Array(HID).fill(0);
      for (let c = 0; c < classes.length; c++) {
        const g = dlog[c] / batch.length;
        for (let j = 0; j < HID; j++) dh[j] += g * W2[c][j];
      }
      for (let j = 0; j < HID; j++) {
        if (f.h[j] <= 0) { dh[j] = 0; continue; }
        gb1[j] += dh[j];
        for (let k = 0; k < BUCKETS; k++) if (x[k]) gW1[j][k] += dh[j] * x[k];
      }
    }

    for (let j = 0; j < HID; j++) {
      for (let k = 0; k < BUCKETS; k++) {
        const r = adam(W1[j][k], gW1[j][k], mW1[j][k], vW1[j][k], LR);
        mW1[j][k] = r[0]; vW1[j][k] = r[1]; W1[j][k] = r[2] * (1 - L2);
      }
      const rb = adam(b1[j], gb1[j], mb1[j], vb1[j], LR);
      mb1[j] = rb[0]; vb1[j] = rb[1]; b1[j] = rb[2];
    }
    for (let c = 0; c < classes.length; c++) {
      for (let j = 0; j < HID; j++) {
        const r = adam(W2[c][j], gW2[c][j], mW2[c][j], vW2[c][j], LR);
        mW2[c][j] = r[0]; vW2[c][j] = r[1]; W2[c][j] = r[2] * (1 - L2);
      }
      const rb = adam(b2[c], gb2[c], mb2[c], vb2[c], LR);
      mb2[c] = rb[0]; vb2[c] = rb[1]; b2[c] = rb[2];
    }
  }

  console.log(`эпоха ${ep + 1}/${EPOCHS}: loss ${(loss / samples.length).toFixed(3)}, точность ${(100 * correct / samples.length).toFixed(1)}%`);
}

// ---------- метрики ----------
let okForms = 0;
for (const s of testSamples) {
  const f = forward(features(s.word));
  if (argmax(f.p) === classIdx.get(s.label)) okForms++;
}
console.log('\nотложенные формы:', okForms + '/' + testSamples.length,
  (100 * okForms / Math.max(1, testSamples.length)).toFixed(1) + '%');

console.log('\nнезнакомые корни (в обучении их не было):');
let broadOk = 0;
for (const w of HOLDOUT) {
  const f = forward(features(w));
  const i = argmax(f.p);
  const label = classes[i];
  const broad = label.split(':')[0];
  const expected = HOLDOUT_EXPECT[w];
  if (broad === expected.split(':')[0]) broadOk++;
  console.log('  ' + w.padEnd(16), '→', label.padEnd(18), (f.p[i] * 100).toFixed(0) + '%',
    expected ? '(ожидалось ' + expected + ')' : '');
}
console.log('совпало по крупной категории:', broadOk + '/' + HOLDOUT.length);

// ---------- сохранение ----------
const round = (x) => Math.round(x * 1000) / 1000;
const out = {
  version: 1,
  buckets: BUCKETS,
  hidden: HID,
  classes,
  W1: W1.map((r) => Array.from(r, round)),
  b1: b1.map(round),
  W2: W2.map((r) => Array.from(r, round)),
  b2: b2.map(round)
};

const dir = path.resolve(__dirname, '..', 'assets', 'word_disaster');
fs.mkdirSync(dir, { recursive: true });
const file = path.join(dir, 'model.json');
fs.writeFileSync(file, JSON.stringify(out));
console.log('\nсохранено:', file, (fs.statSync(file).size / 1024).toFixed(0) + ' КБ');
