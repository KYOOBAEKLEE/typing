// 타자연습 타수 계산 — 확인일 2026-12-08. 연도별로 바뀌는 기준 없음.
// 한글 음절 분해: 유니코드 표준 3.12절(SBase 0xAC00, 초성 19·중성 21·종성 28). 키 수: 두벌식(KS X 5002) 기준.
// 이 사이트 규칙: 겹모음(ㅘ 등)·겹받침(ㄳ 등)은 두 키, 쌍자음·ㅒ·ㅖ는 Shift+한 키라 1타(Shift는 세지 않음), 띄어쓰기·문장부호·영문은 1타.
var CHO = 'ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
var JUNG = ['ㅏ','ㅐ','ㅑ','ㅒ','ㅓ','ㅔ','ㅕ','ㅖ','ㅗ','ㅗㅏ','ㅗㅐ','ㅗㅣ','ㅛ','ㅜ','ㅜㅓ','ㅜㅔ','ㅜㅣ','ㅠ','ㅡ','ㅡㅣ','ㅣ'];
var JONG = ['','ㄱ','ㄲ','ㄱㅅ','ㄴ','ㄴㅈ','ㄴㅎ','ㄷ','ㄹ','ㄹㄱ','ㄹㅁ','ㄹㅂ','ㄹㅅ','ㄹㅌ','ㄹㅍ','ㄹㅎ','ㅁ','ㅂ','ㅂㅅ','ㅅ','ㅆ','ㅇ','ㅈ','ㅊ','ㅋ','ㅌ','ㅍ','ㅎ'];
// 낱자(호환 자모)로 친 겹글자도 키 단위로 푼다
var SPLIT = { 'ㅘ':'ㅗㅏ','ㅙ':'ㅗㅐ','ㅚ':'ㅗㅣ','ㅝ':'ㅜㅓ','ㅞ':'ㅜㅔ','ㅟ':'ㅜㅣ','ㅢ':'ㅡㅣ','ㄳ':'ㄱㅅ','ㄵ':'ㄴㅈ','ㄶ':'ㄴㅎ','ㄺ':'ㄹㄱ','ㄻ':'ㄹㅁ','ㄼ':'ㄹㅂ','ㄽ':'ㄹㅅ','ㄾ':'ㄹㅌ','ㄿ':'ㄹㅍ','ㅀ':'ㄹㅎ','ㅄ':'ㅂㅅ' };

function seq(ch) { // 글자 하나 → 두벌식으로 누르는 키 순서(문자열, 한 글자 = 한 키)
  var c = ch.charCodeAt(0) - 0xAC00;
  if (c >= 0 && c < 11172) return CHO[Math.floor(c / 588)] + JUNG[Math.floor(c % 588 / 28)] + JONG[c % 28];
  return SPLIT[ch] || ch;
}
function keys(str) { var n = 0; for (var i = 0; i < str.length; i++) n += seq(str[i]).length; return n; }

// 입력기가 글자를 조합하는 중이면 마지막 글자가 '하'(목표 '한')나 '한'(목표 '하나')처럼 잠깐 다르게 보인다.
// 마지막 글자의 키 순서가 목표 i, i+1번째 글자 키 순서의 앞부분이면 오타가 아니라 '조합 중'.
function pending(ch, target, i) {
  var s = seq(ch), t = seq(target[i] || '') + seq(target[i + 1] || '');
  return s.length > 0 && t.indexOf(s) === 0 && ch !== target[i];
}

// 입력 vs 목표 → 글자별 상태('ok' 맞음, 'bad' 틀림, 'pend' 조합 중, '' 아직)와 집계
function grade(typed, target) {
  var st = [], ok = 0, okKeys = 0, bad = 0;
  for (var i = 0; i < target.length; i++) {
    if (i >= typed.length) { st.push(''); continue; }
    if (typed[i] === target[i]) { st.push('ok'); ok++; okKeys += seq(target[i]).length; }
    else if (i === typed.length - 1 && pending(typed[i], target, i)) st.push('pend');
    else { st.push('bad'); bad++; }
  }
  bad += Math.max(0, typed.length - target.length); // 목표보다 더 친 글자
  return { st: st, ok: ok, okKeys: okKeys, bad: bad };
}

// 연습 글. 속담·직접 쓴 문장, 저작권이 끝난 시(윤동주 1945·김소월 1934·한용운 1944 사망), 링컨 연설(1863)
var TEXTS = {
  ko: { name: '한글 짧은 글', lines: [
    '가는 말이 고와야 오는 말이 곱다', '낮말은 새가 듣고 밤말은 쥐가 듣는다', '천 리 길도 한 걸음부터', '티끌 모아 태산',
    '세 살 버릇 여든까지 간다', '원숭이도 나무에서 떨어질 때가 있다', '백지장도 맞들면 낫다', '돌다리도 두들겨 보고 건너라',
    '고래 싸움에 새우 등 터진다', '빈 수레가 요란하다', '배보다 배꼽이 더 크다', '우물 안 개구리',
    '등잔 밑이 어둡다', '소 잃고 외양간 고친다', '발 없는 말이 천 리 간다', '꿩 먹고 알 먹는다',
    '오늘 할 일을 내일로 미루지 말자', '아침 일찍 일어나 따뜻한 물을 한 잔 마셨다', '창밖으로 첫눈이 소복이 쌓이고 있었다',
    '회의 자료는 오후 세 시까지 공유해 주세요', '주말에는 가족과 함께 공원을 산책했다', '새해에는 매일 삼십 분씩 책을 읽겠다',
    '버스를 놓쳐서 다음 차를 기다렸다', '괜찮아요, 천천히 다시 해 보면 됩니다', '닭갈비와 볶음밥을 맛있게 먹었습니다',
    '읽고 싶은 책을 몇 권 골라 두었다', '햇볕이 잘 드는 창가에 화분을 옮겼다', '꽃잎이 바람에 흩날리는 봄날이었다',
    '외국어 공부는 꾸준함이 가장 중요하다', '퇴근길 지하철은 언제나 붐빈다', '편의점에서 우유와 빵을 샀다',
    '손을 깨끗이 씻고 밥을 먹읍시다', '좋은 습관은 작은 반복에서 생긴다', '여름 방학에 바닷가로 여행을 갔다',
    '선생님께 감사의 편지를 썼습니다', '맑은 하늘에 뭉게구름이 떠 있다', '첫 월급으로 부모님께 선물을 드렸다',
    '얇은 이불을 덮고 일찍 잠들었다', '귀여운 강아지가 꼬리를 흔들었다', '쉬는 시간에 친구와 떡볶이를 먹었다'] },
  poem: { name: '한글 긴 글(시)', lines: [
    '죽는 날까지 하늘을 우러러', '한 점 부끄럼이 없기를,', '잎새에 이는 바람에도', '나는 괴로워했다.',
    '별을 노래하는 마음으로', '모든 죽어 가는 것을 사랑해야지', '그리고 나한테 주어진 길을', '걸어가야겠다.',
    '오늘 밤에도 별이 바람에 스치운다.',
    '나 보기가 역겨워 가실 때에는', '말없이 고이 보내 드리우리다', '영변에 약산 진달래꽃', '아름 따다 가실 길에 뿌리우리다',
    '가시는 걸음걸음 놓인 그 꽃을', '사뿐히 즈려밟고 가시옵소서', '나 보기가 역겨워 가실 때에는', '죽어도 아니 눈물 흘리우리다',
    '엄마야 누나야 강변 살자', '뜰에는 반짝이는 금모래 빛', '뒷문 밖에는 갈잎의 노래', '엄마야 누나야 강변 살자',
    '님은 갔습니다. 아아 사랑하는 나의 님은 갔습니다.', '푸른 산빛을 깨치고 단풍나무 숲을 향하여 난 작은 길을 걸어서', '차마 떨치고 갔습니다.'],
    credit: '윤동주 「서시」, 김소월 「진달래꽃」·「엄마야 누나야」, 한용운 「님의 침묵」(첫 부분)' },
  en: { name: '영어', lines: [
    'The quick brown fox jumps over the lazy dog.', 'Pack my box with five dozen liquor jugs.', 'How vexingly quick daft zebras jump!',
    'Practice a little every day and your speed will grow.', 'Keep your eyes on the screen, not on the keyboard.',
    'Rest your fingers lightly on the home row keys.', 'A good typist values accuracy before speed.',
    'Please send me the report by Friday afternoon.', 'We will meet at the coffee shop near the station.',
    'Learning to type well saves hours every week.',
    'Four score and seven years ago our fathers brought forth on this continent, a new nation,',
    'conceived in Liberty, and dedicated to the proposition that all men are created equal.',
    'Now we are engaged in a great civil war, testing whether that nation,',
    'or any nation so conceived and so dedicated, can long endure.'] }
};

function perMin(n, ms) { return ms > 0 ? Math.round(n * 60000 / ms) : 0; } // 타수(분당 키 수)
function wpm(okChars, ms) { return ms > 0 ? Math.round(okChars / 5 * 60000 / ms) : 0; } // 영어 관례: 5타 = 1단어
function acc(ok, total) { return total > 0 ? Math.round(ok / total * 1000) / 10 : 0; } // 정확도 %(소수 첫째)

// 여러 줄 합계: 줄별 {okKeys, ok, len, ms} → 평균 타수(전체 키 ÷ 전체 시간, 줄 평균의 평균이 아님)·정확도
function total(rows) {
  var k = 0, ok = 0, len = 0, ms = 0, best = 0;
  rows.forEach(function (r) { k += r.okKeys; ok += r.ok; len += r.len; ms += r.ms; best = Math.max(best, perMin(r.okKeys, r.ms)); });
  return { cpm: perMin(k, ms), wpm: wpm(ok, ms), acc: acc(ok, len), best: best, ms: ms, lines: rows.length };
}

// 내 문장: 줄바꿈·마침표 뒤로 나누고, 한 줄이 너무 길면(80자) 띄어쓰기에서 자른다
function splitText(text) {
  var out = [];
  String(text).replace(/\r/g, '').split(/\n+|(?<=[.!?。])\s+/).forEach(function (s) {
    s = s.replace(/\s+/g, ' ').trim();
    while (s.length > 80) { var cut = s.lastIndexOf(' ', 80); if (cut < 20) cut = 80; out.push(s.slice(0, cut).trim()); s = s.slice(cut).trim(); }
    if (s) out.push(s);
  });
  return out;
}

if (typeof module !== 'undefined' && require.main === module) {
  var a = require('assert');
  // 음절 분해(유니코드 공식)와 두벌식 키 수
  a.strictEqual(seq('한'), 'ㅎㅏㄴ'); a.strictEqual(seq('값'), 'ㄱㅏㅂㅅ'); a.strictEqual(seq('뷁'), 'ㅂㅜㅔㄹㄱ');
  a.strictEqual(seq('가'), 'ㄱㅏ'); a.strictEqual(seq('힣'), 'ㅎㅣㅎ'); a.strictEqual(seq('의'), 'ㅇㅡㅣ'); a.strictEqual(seq('와'), 'ㅇㅗㅏ');
  a.strictEqual(keys('까'), 2); a.strictEqual(keys('얘'), 2); a.strictEqual(keys('ㄲ'), 1); a.strictEqual(keys('ㅘ'), 2); a.strictEqual(keys('ㄳ'), 2);
  a.strictEqual(keys('안녕하세요'), 12); a.strictEqual(keys('닭'), 4); a.strictEqual(keys('A b.'), 4);
  // 본문 예시표와 같은 값
  a.strictEqual(keys('대한민국'), 11); a.strictEqual(keys('읽었습니다'), 14); a.strictEqual(keys('괜찮아'), 10);
  // 조합 중: '하'(목표 '한'), '한'(목표 '하나'의 '하'), '앉'(목표 '안자')는 오타 아님. '핟'(목표 '한')은 오타
  a.ok(pending('하', '한국', 0)); a.ok(pending('한', '하나', 0)); a.ok(pending('앉', '안자', 0)); a.ok(pending('ㅎ', '한', 0));
  a.ok(!pending('핟', '한국', 0)); a.ok(!pending('한', '한', 0)); a.ok(!pending('a', 'ab', 0));
  var g = grade('대한미', '대한민국');
  a.deepStrictEqual(g.st, ['ok', 'ok', 'pend', '']); a.strictEqual(g.ok, 2); a.strictEqual(g.okKeys, 5); a.strictEqual(g.bad, 0);
  g = grade('대환민', '대한민국'); a.deepStrictEqual(g.st, ['ok', 'bad', 'ok', '']); a.strictEqual(g.bad, 1);
  g = grade('대한미국', '대한민국'); a.strictEqual(g.st[2], 'bad'); // 마지막이 아닌 글자는 조합 중일 수 없다
  g = grade('abcde!', 'abcde'); a.strictEqual(g.ok, 5); a.strictEqual(g.bad, 1);
  // 타수: '안녕하세요'(12타)를 3초에 → 분당 240타. 영어 50글자 30초 → 20 WPM
  a.strictEqual(perMin(12, 3000), 240); a.strictEqual(perMin(5, 0), 0); a.strictEqual(wpm(50, 30000), 20);
  a.strictEqual(acc(19, 20), 95); a.strictEqual(acc(2, 3), 66.7); a.strictEqual(acc(0, 0), 0);
  // 합계는 전체 키 ÷ 전체 시간: 120타/30초 + 120타/10초 → 240타/40초 = 360 (줄 평균 240·720의 평균 480이 아님)
  var T = total([{ okKeys: 120, ok: 40, len: 40, ms: 30000 }, { okKeys: 120, ok: 38, len: 40, ms: 10000 }]);
  a.strictEqual(T.cpm, 360); a.strictEqual(T.best, 720); a.strictEqual(T.acc, 97.5); a.strictEqual(T.lines, 2);
  a.deepStrictEqual(splitText('첫 문장입니다. 둘째!\n\n셋째 줄'), ['첫 문장입니다.', '둘째!', '셋째 줄']);
  var long = splitText('가나다 '.repeat(40)); a.ok(long.every(function (s) { return s.length <= 80 && s.length > 0; })); a.strictEqual(long.join(' '), ('가나다 '.repeat(40)).trim());
  // 연습 글 전체가 1타 이상이고 키로 풀리지 않는 이상한 글자(특수 따옴표 등)가 없다
  if (typeof TEXTS !== 'undefined') Object.keys(TEXTS).forEach(function (k) { TEXTS[k].lines.forEach(function (s) { a.ok(/^[가-힣A-Za-z0-9 ,.!?'\-]+$/.test(s), k + ': ' + s); }); });
  // 본문 '타수를 글자 수와 시간으로'(2026-12-27): 한글 연습 글 전체로 글자당 타수를 다시 세어 표와 대조
  if (typeof TEXTS !== 'undefined') {
    var kl = TEXTS.ko.lines.concat(TEXTS.poem.lines), kc = TEXTS.ko.lines.join(' ').length + TEXTS.poem.lines.join(' ').length, kk = keys(TEXTS.ko.lines.join(' ')) + keys(TEXTS.poem.lines.join(' '));
    a.strictEqual(kl.length, 64); a.strictEqual(kc, 1083); a.strictEqual(kk, 2280); a.strictEqual((kk / kc).toFixed(1), '2.1');
    var ns = kl.join('').replace(/ /g, ''); a.strictEqual((keys(ns) / ns.length).toFixed(1), '2.5');
  }
  [[150, 71, '14:00'], [200, 95, '10:30'], [300, 143, '7:00'], [400, 190, '5:15'], [500, 238, '4:12']].forEach(function (t) {
    a.strictEqual(Math.round(t[0] / 2.1), t[1]); var s = Math.round(1000 * 2.1 / t[0] * 60); a.strictEqual(Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2), t[2]); });
  var ag = '동해 물과 백두산이 마르고 닳도록 하느님이 보우하사 우리나라 만세 무궁화 삼천리 화려 강산 대한 사람 대한으로 길이 보전하세';
  a.strictEqual(ag.length, 69); a.strictEqual(keys(ag), 143); a.strictEqual(Math.round(143 / 300 * 60), 29); a.strictEqual(Math.round(143 / 200 * 60), 43);
  a.strictEqual('다람쥐 헌 쳇바퀴에 타고파'.length, 14); a.strictEqual(keys('다람쥐 헌 쳇바퀴에 타고파'), 30); a.strictEqual('가는 말이 고와야 오는 말이 곱다'.length, 18); a.strictEqual(keys('가는 말이 고와야 오는 말이 곱다'), 37);
  a.strictEqual(wpm(200, 60000), 40); a.strictEqual(wpm(300, 60000), 60);
  console.log('ok');
}
