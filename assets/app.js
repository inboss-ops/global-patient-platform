/* 퍼스타 글로벌케어(가칭) — 데모 로직
 * 모든 의사·숙소·식당·요금 데이터는 설명용 예시입니다.
 */
(() => {
  'use strict';

  // ---------- helpers ----------
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];
  const won = n => '₩' + Math.round(n).toLocaleString('ko-KR');
  const man = n => (Math.round(n / 1000) / 10).toLocaleString('ko-KR') + '만 원';
  const esc = s => String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const FX = { USD: 1400, MNT_PER_KRW: 2.5 }; // 참고 환율(데모)
  const FEE = 0.07;

  function toast(msg) {
    const t = $('#toast'); t.textContent = msg; t.classList.add('on');
    clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove('on'), 2200);
  }
  function segInit(id, cb) {
    const seg = $(id);
    seg.addEventListener('click', e => {
      const b = e.target.closest('button'); if (!b) return;
      $$('button', seg).forEach(x => x.classList.toggle('on', x === b));
      cb(b.dataset.v);
    });
  }

  // ---------- data ----------
  const CITY = { seoul: '서울', cheonan: '천안', cheongju: '청주', jeju: '제주' };
  const INST = {
    khs: { name: '한국건강관리협회 서울 검진센터', type: 'checkup', city: 'seoul' },
    khc: { name: '한국건강관리협회 충북 검진센터', type: 'checkup', city: 'cheongju' },
    khj: { name: '한국건강관리협회 제주 검진센터', type: 'checkup', city: 'jeju' },
    kmi: { name: '한국의학연구소(KMI) 서울센터', type: 'checkup', city: 'seoul' },
    sch: { name: '순천향대학교 천안병원', type: 'treat', city: 'cheonan' },
    cbn: { name: '충북대학교병원', type: 'treat', city: 'cheongju' },
    jnu: { name: '제주대학교병원', type: 'treat', city: 'jeju' }
  };
  const DEPT = {
    checkup: '건강검진', gi: '소화기내과', cardio: '심장내과', ortho: '정형외과',
    neuro: '신경과', onco: '종양내과', endo: '내분비내과'
  };
  const KW = {
    gi: ['위·', '위 ', '위암', '위염', '위궤양', '속쓰림', '소화', '내시경', '대장', '간암', '간 수치', '간질환', '지방간','ходоод', 'гэдэс', 'элэг', 'stomach', 'colon', 'endoscop', 'liver', 'желуд', 'кишеч', 'печен'],
    cardio: ['심장', '가슴', '흉통', '혈압', 'зүрх', 'даралт', 'heart', 'chest', 'blood pressure', 'сердц', 'давлен'],
    ortho: ['무릎', '관절', '허리', '척추', '고관절', 'өвдөг', 'нуруу', 'үе мөч', 'knee', 'spine', 'back', 'joint', 'колен', 'спин', 'сустав'],
    neuro: ['두통', '뇌', '어지럼', 'толгой', 'тархи', 'headache', 'brain', 'dizz', 'голов', 'мозг'],
    onco: ['암', '종양', 'хавдар', 'cancer', 'tumor', 'рак', 'опухол'],
    endo: ['갑상선', '당뇨', 'бамбай', 'чихрийн шижин', 'thyroid', 'diabetes', 'щитовид', 'диабет']
  };
  const DOCS = [
    { id: 'c1', inst: 'khs', dept: 'checkup', name: '이○○ 센터장', role: '가정의학과 전문의', spec: ['종합검진 총괄', '소화기 내시경 1만 건+'], langs: ['한국어', 'English'], rating: 4.8, cases: 12400, focus: ['gi'] },
    { id: 'c2', inst: 'kmi', dept: 'checkup', name: '박○○ 원장', role: '내과 전문의', spec: ['위·대장 내시경', '검진 판독'], langs: ['한국어', 'Русский'], rating: 4.7, cases: 9800, focus: ['gi', 'cardio'] },
    { id: 'c3', inst: 'khc', dept: 'checkup', name: '정○○ 과장', role: '내과 전문의', spec: ['심혈관 정밀검진', '복부 초음파'], langs: ['한국어'], rating: 4.6, cases: 6100, focus: ['cardio'] },
    { id: 'c4', inst: 'khj', dept: 'checkup', name: '김○○ 과장', role: '영상의학과 전문의', spec: ['갑상선·유방 초음파', '저선량 폐 CT 판독'], langs: ['한국어', 'English'], rating: 4.7, cases: 5400, focus: ['endo', 'onco'] },
    { id: 't1', inst: 'sch', dept: 'ortho', name: '최○○ 교수', role: '정형외과', spec: ['무릎·고관절 인공관절', '관절경 수술'], langs: ['한국어', 'English'], rating: 4.9, cases: 3200 },
    { id: 't2', inst: 'sch', dept: 'gi', name: '한○○ 교수', role: '소화기내과', spec: ['조기 위암 내시경 절제(ESD)', '간 질환'], langs: ['한국어'], rating: 4.8, cases: 2700 },
    { id: 't3', inst: 'cbn', dept: 'cardio', name: '윤○○ 교수', role: '심장내과', spec: ['관상동맥 중재시술', '부정맥'], langs: ['한국어', 'English'], rating: 4.8, cases: 2100 },
    { id: 't4', inst: 'cbn', dept: 'neuro', name: '강○○ 교수', role: '신경과', spec: ['두통·어지럼', '뇌졸중 예방'], langs: ['한국어'], rating: 4.6, cases: 1800 },
    { id: 't5', inst: 'cbn', dept: 'ortho', name: '조○○ 교수', role: '정형외과(척추)', spec: ['척추 내시경 수술', '디스크'], langs: ['한국어', 'Русский'], rating: 4.7, cases: 1900 },
    { id: 't6', inst: 'jnu', dept: 'onco', name: '오○○ 교수', role: '종양내과', spec: ['위암·대장암 항암', '다학제 진료'], langs: ['한국어', 'English'], rating: 4.8, cases: 1500 },
    { id: 't7', inst: 'jnu', dept: 'endo', name: '서○○ 교수', role: '내분비내과', spec: ['갑상선 결절 고주파 절제', '당뇨'], langs: ['한국어'], rating: 4.7, cases: 1600 },
    { id: 't8', inst: 'sch', dept: 'cardio', name: '임○○ 교수', role: '심장내과', spec: ['심부전', '심장 초음파'], langs: ['한국어'], rating: 4.6, cases: 1300 }
  ];
  const PKGS = [
    { id: 'p1', t: '기본 검진', d: '신체계측·혈액·소변·흉부 X-ray·위 내시경(비수면)', p: 350000 },
    { id: 'p2', t: '종합 검진', d: '기본 + 복부 초음파·갑상선 기능·종양표지자·심전도', p: 850000 },
    { id: 'p3', t: '프리미엄 검진', d: '종합 + 수면 위·대장 내시경·저선량 폐 CT·심장 초음파', p: 1800000 }
  ];
  const OPTS = [
    { id: 'o1', t: '수면 위 내시경 업그레이드', p: 100000, k: 'gi' },
    { id: 'o2', t: '수면 대장 내시경', p: 250000, k: 'gi' },
    { id: 'o3', t: '뇌 MRI·MRA', p: 550000, k: 'neuro' },
    { id: 'o4', t: '저선량 폐 CT', p: 150000, k: 'onco' },
    { id: 'o5', t: '관상동맥 석회화 CT', p: 200000, k: 'cardio' },
    { id: 'o6', t: '갑상선 초음파', p: 80000, k: 'endo' },
    { id: 'o7', t: '정밀 종양표지자 패널', p: 90000, k: 'onco' }
  ];
  const TREAT = {
    common: [
      { id: 'tc1', t: '전문의 외래 진료 (통역 연계)', p: 150000 },
      { id: 'tc2', t: '가져온 영상CD 2차 판독 소견', p: 200000 }
    ],
    gi: [{ id: 'g1', t: '정밀 위·대장 내시경', p: 400000 }, { id: 'g2', t: '내시경 점막하 박리술(ESD)', p: 4500000, est: true }, { id: 'g3', t: '입원 3일 (1인실)', p: 900000 }],
    cardio: [{ id: 'h1', t: '심장 초음파 + 운동부하 검사', p: 450000 }, { id: 'h2', t: '관상동맥 CT', p: 350000 }, { id: 'h3', t: '관상동맥 스텐트 시술', p: 12000000, est: true }],
    ortho: [{ id: 'r1', t: '관절·척추 MRI', p: 600000 }, { id: 'r2', t: '관절경 수술', p: 7000000, est: true }, { id: 'r3', t: '인공관절 치환술 (한쪽)', p: 18000000, est: true }, { id: 'r4', t: '재활 치료 5회', p: 500000 }],
    neuro: [{ id: 'n1', t: '뇌 MRI·MRA', p: 700000 }, { id: 'n2', t: '신경전도·뇌파 검사', p: 250000 }],
    onco: [{ id: 'k1', t: 'PET-CT', p: 1500000 }, { id: 'k2', t: '조직검사', p: 500000 }, { id: 'k3', t: '다학제 통합 진료', p: 300000 }, { id: 'k4', t: '항암 치료 1주기', p: 3500000, est: true }],
    endo: [{ id: 'e1', t: '갑상선 초음파 + 세침검사', p: 300000 }, { id: 'e2', t: '갑상선 결절 고주파 절제술', p: 4000000, est: true }]
  };
  const INTERP = [
    { id: 'i1', t: '전담 의료통역사 (몽골어·러시아어)', d: '진료일 2일 기준 · 1일 15만 원', p: 300000 },
    { id: 'i2', t: '병원 내 AI 실시간 통역', d: '2027 하반기 도입 예정 — 통역사 없이 진료', p: 0, disabled: true },
    { id: 'i0', t: '통역 불필요', d: '한국어 가능 또는 동반 통역 직접 준비', p: 0 }
  ];
  const HOTELS = {
    seoul: [
      ['시티 비즈니스호텔 (종로)', 89000, 4.4, 0.6], ['서비스드 레지던스 A (가족형·취사)', 132000, 4.6, 1.2],
      ['프리미엄 호텔 B', 240000, 4.8, 0.9], ['게스트하우스 C', 52000, 4.1, 1.6], ['메디컬 스테이 D (환자 특화)', 115000, 4.7, 0.3]
    ],
    cheonan: [
      ['천안 비즈니스호텔 A', 72000, 4.3, 1.1], ['신부동 레지던스 B (취사)', 95000, 4.5, 2.0],
      ['천안 프리미엄 호텔 C', 160000, 4.7, 3.2], ['병원 앞 메디컬 스테이 D', 82000, 4.5, 0.4]
    ],
    cheongju: [
      ['청주 비즈니스호텔 A', 68000, 4.3, 1.4], ['오창 레지던스 B (취사)', 90000, 4.4, 6.5],
      ['청주 프리미엄 호텔 C', 150000, 4.7, 2.3], ['병원 인근 메디컬 스테이 D', 78000, 4.6, 0.5]
    ],
    jeju: [
      ['제주시 비즈니스호텔 A', 79000, 4.4, 2.4], ['오션뷰 레지던스 B (취사)', 128000, 4.7, 5.8],
      ['제주 리조트 C', 210000, 4.8, 9.5], ['아라동 게스트하우스 D', 55000, 4.2, 1.0]
    ]
  };
  const FOOD = {
    seoul: [
      ['종로 설렁탕 노포', '한식 · 국물', ['국밥', '탕', '소고기', 'meat', 'мах', 'soup'], 13000, true],
      ['한우 숯불구이 전문점', '고기 · 구이', ['고기', '소고기', '한우', 'bbq', 'meat', 'мах', 'мясо'], 55000, false],
      ['할랄 인증 한식당 (이태원)', '할랄 · 한식', ['할랄', 'halal', 'халал', '닭', '불고기'], 22000, false],
      ['양꼬치·양갈비 거리 식당', '양고기', ['양고기', '양', 'lamb', 'хонины мах', 'баранина', 'meat', 'мах'], 30000, true],
      ['사찰음식 채식 레스토랑', '채식 · 건강식', ['채식', 'vegetarian', 'vegan', 'ногоон', 'веган', '죽'], 35000, false],
      ['시장 빈대떡·전 골목', '분식 · 시장', ['전', '분식', '시장', 'street food'], 15000, true]
    ],
    cheonan: [
      ['병천 순대국 거리', '한식 · 국물', ['순대', '국밥', '탕', 'soup', 'meat', 'мах'], 11000, true],
      ['천안 한우 정육식당', '고기 · 구이', ['고기', '소고기', 'meat', 'мах', 'мясо', 'bbq'], 45000, false],
      ['호두과자 본점 & 카페', '디저트', ['디저트', '간식', '호두', 'dessert'], 8000, true],
      ['샤브샤브 건강식당', '건강식', ['샤브', '채식', '건강', 'vegetarian'], 18000, false]
    ],
    cheongju: [
      ['서문시장 삼겹살 거리', '고기 · 구이', ['삼겹살', '고기', '돼지', 'meat', 'мах', 'bbq'], 18000, true],
      ['올갱이 해장국 노포', '한식 · 국물', ['국밥', '해장국', '탕', 'soup'], 10000, true],
      ['청주 한정식', '한정식', ['한정식', '한식', '채식'], 35000, false],
      ['할랄 친화 케밥·한식 퓨전', '할랄', ['할랄', 'halal', 'халал', 'lamb', '양고기'], 15000, false]
    ],
    jeju: [
      ['흑돼지 구이 거리', '고기 · 구이', ['흑돼지', '고기', '돼지', 'meat', 'мах', 'bbq'], 30000, true],
      ['고기국수 골목', '면 · 국물', ['국수', '고기', '면', 'noodle', 'гоймон'], 10000, true],
      ['해녀의 집 해산물', '해산물', ['해산물', '회', '전복', 'seafood', 'далайн', 'морепродукт'], 35000, true],
      ['갈치조림 전문점', '해산물', ['갈치', '해산물', 'seafood', 'fish', 'загас', 'рыба'], 40000, false]
    ]
  };
  const TOURS = {
    seoul: [
      ['경복궁 · 북촌한옥마을 (한복 체험 포함)', 'famous', 45000], ['N서울타워 야경', 'famous', 30000],
      ['익선동 한옥 골목 산책', 'local', 15000], ['한강공원 피크닉 · 치맥', 'local', 25000], ['동대문 DDP · 쇼핑', 'famous', 20000]
    ],
    cheonan: [['독립기념관', 'famous', 15000], ['각원사 산책', 'local', 10000], ['아라리오 조각광장 · 미술관', 'local', 15000]],
    cheongju: [['청남대 (옛 대통령 별장)', 'famous', 25000], ['수암골 벽화마을', 'local', 10000], ['상당산성 둘레길', 'local', 10000]],
    jeju: [['성산일출봉', 'famous', 25000], ['우도 자전거 투어', 'famous', 45000], ['사려니숲길 힐링 산책', 'local', 15000], ['동문시장 야시장', 'local', 20000]]
  };
  const FLIGHTS = {
    ULN: [['직항 FSC', '약 3시간 30분 · 위탁 23kg', 750000], ['직항 LCC', '약 3시간 30분 · 위탁 15kg', 480000], ['1회 경유', '약 7시간', 380000]],
    ALA: [['직항 FSC', '약 6시간 · 위탁 23kg', 950000], ['직항 LCC', '약 6시간 · 위탁 15kg', 650000], ['1회 경유', '약 11시간', 560000]],
    TAS: [['직항 FSC', '약 6시간 30분 · 위탁 23kg', 900000], ['직항 LCC', '약 6시간 30분 · 위탁 15kg', 600000], ['1회 경유', '약 12시간', 520000]]
  };
  const LANG = {
    ko: { ph: '예) 최근 속쓰림이 잦고 가족력이 있어 위·대장 내시경을 포함한 종합검진을 받고 싶습니다.', chips: ['종합검진 + 위·대장 내시경', '무릎 통증으로 걷기 힘들어요', '가슴 통증과 고혈압', '갑상선 결절 진단', '두통이 잦아요'], label: '한국어' },
    mn: { ph: 'Жишээ: Ходоод гэдэсний дуран шинжилгээтэй иж бүрэн үзлэг хийлгэмээр байна.', chips: ['Ходоод гэдэсний дуран шинжилгээ', 'Өвдөг өвдөж байна', 'Зүрх өвдөх, даралт ихсэх', 'Бамбай булчирхайн зангилаа'], label: '몽골어' },
    en: { ph: 'e.g. I would like a full health checkup including gastroscopy and colonoscopy.', chips: ['Full checkup with endoscopy', 'Knee pain when walking', 'Chest pain and high blood pressure', 'Thyroid nodule'], label: '영어' },
    ru: { ph: 'Например: хочу пройти комплексное обследование с гастроскопией и колоноскопией.', chips: ['Обследование желудка и кишечника', 'Боль в колене', 'Боль в сердце и давление', 'Узел щитовидной железы'], label: '러시아어' }
  };

  // ---------- state ----------
  const S = {
    step: 0, track: 'checkup', lang: 'ko', region: 'any', dept: null, files: [], analyzed: false,
    docMode: 'rec', deptFilter: 'all', docId: null,
    pkg: 'p2', opts: new Set(), titems: new Set(['tc1']), interp: 'i1',
    hotelSort: 'value', hotelIdx: null, nights: 5,
    foods: new Set(), foodQ: '', tourMode: 'all', tours: new Set(),
    from: 'ULN', pax: 2, flight: 0, pickup: true, paid: false
  };
  const STEPS = ['상담 입력', '기관·의사', '진료 항목', '숙박', '맛집·관광', '항공', '결제'];
  const doc = () => DOCS.find(d => d.id === S.docId);
  const city = () => (doc() ? INST[doc().inst].city : 'seoul');
  const rooms = () => Math.ceil(S.pax / 2);

  // ---------- stepper ----------
  const stepper = $('#stepper');
  stepper.innerHTML = STEPS.map((s, i) => `<button data-i="${i}"><span class="i">STEP ${i + 1}</span>${s}</button>`).join('');
  stepper.addEventListener('click', e => { const b = e.target.closest('button'); if (b) go(+b.dataset.i); });
  $$('[data-next]').forEach(b => b.addEventListener('click', () => go(S.step + 1)));
  $$('[data-prev]').forEach(b => b.addEventListener('click', () => go(S.step - 1)));

  function go(i) {
    i = Math.max(0, Math.min(STEPS.length - 1, i));
    if (i >= 1 && !S.analyzed) analyze(true);
    if (i >= 2 && !S.docId) {
      const top = ranked()[0]; S.docId = top.id;
      toast(`AI 추천 1순위 ${top.name}(${INST[top.inst].name})이 자동 선택되었습니다`);
    }
    if (i >= 3 && S.hotelIdx === null) S.hotelIdx = sortedHotels()[0].i;
    S.step = i;
    $$('.pane').forEach(p => p.classList.toggle('on', +p.dataset.step === i));
    $$('button', stepper).forEach((b, k) => { b.classList.toggle('on', k === i); b.classList.toggle('done', k < i); });
    renderAll();
    const top = $('#demo').getBoundingClientRect().top + window.scrollY - 70;
    if (window.scrollY > top + 200) window.scrollTo({ top, behavior: 'smooth' });
  }

  // ---------- step 1: intake ----------
  segInit('#trackSeg', v => { S.track = v; S.docId = null; S.analyzed = false; $('#analysis').classList.remove('on'); renderCart(); });
  segInit('#langSeg', v => { S.lang = v; renderLang(); });
  function renderLang() {
    const L = LANG[S.lang];
    $('#symptom').placeholder = L.ph;
    $('#symChips').innerHTML = L.chips.map(c => `<button type="button" class="chip">${esc(c)}</button>`).join('');
  }
  $('#symChips').addEventListener('click', e => {
    const c = e.target.closest('.chip'); if (!c) return;
    const ta = $('#symptom'); ta.value = (ta.value ? ta.value + ' / ' : '') + c.textContent;
    S.analyzed = false;
  });
  $('#symptom').addEventListener('input', () => { S.analyzed = false; });

  // region select injected into step 1
  const regionField = document.createElement('div');
  regionField.className = 'field';
  regionField.innerHTML = `<label>희망 지역</label><div class="seg" id="regionSeg">
    <button data-v="any" class="on">상관없음</button><button data-v="seoul">서울</button>
    <button data-v="cc">충청 (천안·청주)</button><button data-v="jeju">제주</button></div>`;
  $('#langSeg').closest('.field').after(regionField);
  segInit('#regionSeg', v => { S.region = v; S.docId = null; S.analyzed = false; });

  const drop = $('#drop'), fileIn = $('#fileIn');
  ['dragenter', 'dragover'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.add('over'); }));
  ['dragleave', 'drop'].forEach(ev => drop.addEventListener(ev, e => { e.preventDefault(); drop.classList.remove('over'); }));
  drop.addEventListener('drop', e => addFiles(e.dataTransfer.files));
  fileIn.addEventListener('change', () => addFiles(fileIn.files));
  function addFiles(list) {
    [...list].forEach(f => S.files.push({ name: f.name, size: f.size }));
    S.analyzed = false; renderFiles();
  }
  function renderFiles() {
    $('#fileList').innerHTML = S.files.map((f, i) => {
      const kind = /\.(dcm|iso|zip)$/i.test(f.name) ? '의료영상' : /\.pdf$/i.test(f.name) ? '검사 문서' : '이미지';
      return `<li><span>📎 ${esc(f.name)} <span class="muted small">· ${kind} · ${(f.size / 1024 / 1024).toFixed(1)}MB</span></span><button class="chip" data-rm="${i}">삭제</button></li>`;
    }).join('');
  }
  $('#fileList').addEventListener('click', e => {
    const b = e.target.closest('[data-rm]'); if (!b) return;
    S.files.splice(+b.dataset.rm, 1); S.analyzed = false; renderFiles();
  });

  function detectDept(text) {
    const t = text.toLowerCase(); let best = null, bestN = 0;
    for (const [d, words] of Object.entries(KW)) {
      const n = words.filter(w => t.includes(w.toLowerCase())).length;
      if (n > bestN) { best = d; bestN = n; }
    }
    return best;
  }
  function detectLang(text) {
    if (/[өүӨҮ]/.test(text)) return 'mn';
    if (/[а-яё]/i.test(text)) return S.lang === 'mn' ? 'mn' : 'ru';
    if (/[a-z]/i.test(text) && !/[가-힣]/.test(text)) return 'en';
    return 'ko';
  }

  $('#analyzeBtn').addEventListener('click', () => analyze(false));
  function analyze(silent) {
    const text = $('#symptom').value.trim();
    S.dept = detectDept(text);
    S.analyzed = true; S.docId = null;
    if (S.track === 'checkup') {
      S.opts = new Set(OPTS.filter(o => o.k === S.dept).map(o => o.id));
    } else {
      S.deptFilter = S.dept || 'all';
      S.titems = new Set(['tc1']); if (S.files.length) S.titems.add('tc2');
    }
    const lang = text ? detectLang(text) : S.lang;
    const imgs = S.files.filter(f => /\.(dcm|iso|zip)$/i.test(f.name)).length;
    const top = ranked()[0];
    const lines = [];
    lines.push(`입력 언어: <b>${LANG[lang].label}</b>${lang !== 'ko' ? ' → 한국어 자동 번역 후 분석' : ''}`);
    lines.push(`방문 목적: <b>${S.track === 'checkup' ? '건강검진 (TRACK A)' : '치료 (TRACK B)'}</b>`);
    lines.push(`추정 진료 분야: <b>${S.dept ? DEPT[S.dept] : (text ? '판단 보류 — 코디네이터 확인' : '입력 없음 — 기본 검진 기준')}</b>`);
    if (S.track === 'checkup' && S.opts.size) lines.push(`권장 추가 검사: <b>${OPTS.filter(o => S.opts.has(o.id)).map(o => o.t).join(', ')}</b> (자동 선택됨)`);
    if (S.files.length) lines.push(`업로드 자료 ${S.files.length}건 (의료영상 ${imgs}건) → <b>DICOM 표준화·개인정보 익명화 완료</b>, 담당의 사전 검토 대기`);
    lines.push(`추천 1순위: <b>${top.name}</b> · ${INST[top.inst].name}`);
    if (S.track === 'checkup' && S.dept) {
      const link = DOCS.find(d => d.dept === S.dept && INST[d.inst].type === 'treat');
      if (link) lines.push(`이상소견 시 치료 연계 병원: <b>${INST[link.inst].name} ${DEPT[S.dept]}</b>`);
    }
    $('#analysis').innerHTML = '🤖 <b>AI 분석 결과</b><br>' + lines.join('<br>');
    $('#analysis').classList.add('on');
    if (!silent) toast('분석 완료 — 다음 단계에서 추천 기관·의사를 확인하세요');
    renderCart();
  }

  // ---------- step 2: matching ----------
  function score(d) {
    let s = 50 + (d.rating - 4.5) * 40 + Math.min(d.cases / 1000, 10);
    if (S.track === 'checkup') {
      if (d.dept !== 'checkup') return -1;
      if (S.dept && d.focus.includes(S.dept)) s += 18;
    } else {
      if (d.dept === 'checkup') return -1;
      if (S.dept) s += d.dept === S.dept ? 30 : -25;
    }
    const c = INST[d.inst].city;
    if (S.region === 'seoul' && c === 'seoul') s += 12;
    if (S.region === 'cc' && (c === 'cheonan' || c === 'cheongju')) s += 12;
    if (S.region === 'jeju' && c === 'jeju') s += 12;
    if (S.lang !== 'ko' && d.langs.some(l => (S.lang === 'en' && l === 'English') || (S.lang === 'ru' && l === 'Русский'))) s += 4;
    if (S.files.length) s += 3;
    return Math.max(1, Math.min(99, Math.round(s)));
  }
  function ranked() {
    return DOCS.map(d => ({ ...d, sc: score(d) })).filter(d => d.sc > 0).sort((a, b) => b.sc - a.sc);
  }
  function reasonFor(d) {
    const r = [];
    if (S.track === 'checkup' && S.dept && d.focus.includes(S.dept)) r.push(`${DEPT[S.dept]} 관련 검진 특화`);
    if (S.track === 'treat' && S.dept === d.dept) r.push(`${DEPT[d.dept]} 질환 일치`);
    if (d.rating >= 4.8) r.push('환자 만족도 상위');
    if (S.region !== 'any') {
      const c = INST[d.inst].city;
      if ((S.region === 'seoul' && c === 'seoul') || (S.region === 'cc' && (c === 'cheonan' || c === 'cheongju')) || (S.region === 'jeju' && c === 'jeju')) r.push('희망 지역');
    }
    if (S.files.length) r.push('업로드 영상 사전 검토 가능');
    return r.join(' · ') || '경력·만족도 기준';
  }
  segInit('#docMode', v => { S.docMode = v; renderDocs(); });
  $('#deptFilter').addEventListener('change', e => { S.deptFilter = e.target.value; renderDocs(); });
  function renderDocs() {
    const sel = $('#deptFilter');
    const depts = S.track === 'checkup' ? ['checkup'] : ['gi', 'cardio', 'ortho', 'neuro', 'onco', 'endo'];
    sel.innerHTML = `<option value="all">전체 진료과</option>` + depts.map(d => `<option value="${d}">${DEPT[d]}</option>`).join('');
    sel.value = depts.includes(S.deptFilter) ? S.deptFilter : 'all';
    sel.style.display = S.docMode === 'all' && S.track === 'treat' ? '' : 'none';
    let list = ranked();
    if (S.docMode === 'rec') list = list.slice(0, 3);
    else {
      list = DOCS.filter(d => (S.track === 'checkup') === (d.dept === 'checkup')).map(d => ({ ...d, sc: score(d) }));
      if (sel.value !== 'all') list = list.filter(d => d.dept === sel.value);
    }
    $('#docList').innerHTML = list.map((d, i) => `
      <div class="doc ${S.docId === d.id ? 'sel' : ''}" data-doc="${d.id}" role="button" tabindex="0">
        <div class="avatar">${d.dept === 'checkup' ? '🩺' : '👨‍⚕️'}</div>
        <div>
          ${S.docMode === 'rec' && i === 0 ? '<span class="tag orange">AI 추천 1순위</span> ' : ''}<span class="tag">${CITY[INST[d.inst].city]}</span>
          <h4 style="margin-top:6px">${d.name} <span class="muted small">${d.role}</span></h4>
          <div class="small"><b>${INST[d.inst].name}</b></div>
          <ul><li>${d.spec.join('</li><li>')}</li><li>진료 언어: ${d.langs.join(', ')} · 누적 ${d.cases.toLocaleString()}건 · 만족도 ★${d.rating}</li></ul>
          <div class="reason">추천 이유: ${reasonFor(d)}</div>
        </div>
        <div class="score"><b>${d.sc}</b><span>매칭 점수</span></div>
      </div>`).join('') || '<p class="muted">해당 진료과 의사가 없습니다.</p>';
  }
  $('#docList').addEventListener('click', e => {
    const c = e.target.closest('[data-doc]'); if (!c) return;
    S.docId = c.dataset.doc; S.hotelIdx = null; S.foods.clear(); S.tours.clear();
    const d = doc();
    if (S.track === 'treat') S.titems = new Set([...S.titems].filter(id => id.startsWith('tc')));
    renderDocs(); renderCart(); toast(`${d.name} 선택 — ${INST[d.inst].name}`);
  });

  // ---------- step 3: items ----------
  function treatList() { const d = doc(); return d ? TREAT.common.concat(TREAT[d.dept] || []) : TREAT.common; }
  function renderItems() {
    const d = doc();
    $('#itemsIntro').textContent = d
      ? `${INST[d.inst].name} · ${d.name}. 항목을 선택하면 금액이 즉시 반영됩니다.`
      : '기관·의사를 먼저 선택해 주세요.';
    let html = '';
    if (S.track === 'checkup') {
      html += '<h4 style="margin:4px 0 4px">검진 패키지</h4>';
      html += PKGS.map(p => `<label class="opt ${S.pkg === p.id ? 'sel' : ''}"><input type="radio" name="pkg" value="${p.id}" ${S.pkg === p.id ? 'checked' : ''}><div><div class="t">${p.t}</div><div class="d">${p.d}</div></div><div class="p">${won(p.p)}</div></label>`).join('');
      html += '<h4 style="margin:18px 0 4px">추가 검사 옵션</h4>';
      html += OPTS.map(o => `<label class="opt ${S.opts.has(o.id) ? 'sel' : ''}"><input type="checkbox" data-opt="${o.id}" ${S.opts.has(o.id) ? 'checked' : ''}><div><div class="t">${o.t}${S.dept === o.k ? ' <span class="tag orange">AI 권장</span>' : ''}</div></div><div class="p">+ ${won(o.p)}</div></label>`).join('');
      html += `<label class="opt sel disabled"><input type="checkbox" checked disabled><div><div class="t">다국어 결과지 + 의료영상CD·클라우드 발급</div><div class="d">퍼스타 영상 엔진 — 귀국 후 현지 의사와 공유</div></div><div class="p">기본 포함</div></label>`;
    } else {
      html += treatList().map(o => `<label class="opt ${S.titems.has(o.id) ? 'sel' : ''}"><input type="checkbox" data-ti="${o.id}" ${S.titems.has(o.id) ? 'checked' : ''}><div><div class="t">${o.t} ${o.est ? '<span class="tag orange">예상 견적 · 의사 확정</span>' : ''}</div>${o.est ? '<div class="d">업로드 영상 검토 후 담당의가 최종 금액 확정 (차액은 사전 고지 후 정산)</div>' : ''}</div><div class="p">${won(o.p)}</div></label>`).join('');
    }
    $('#itemList').innerHTML = html;
    $('#interpList').innerHTML = INTERP.map(o => `<label class="opt ${S.interp === o.id ? 'sel' : ''} ${o.disabled ? 'disabled' : ''}"><input type="radio" name="interp" value="${o.id}" ${S.interp === o.id ? 'checked' : ''} ${o.disabled ? 'disabled' : ''}><div><div class="t">${o.t}</div><div class="d">${o.d}</div></div><div class="p">${o.disabled ? '예정' : won(o.p)}</div></label>`).join('');
  }
  $('#itemList').addEventListener('change', e => {
    const t = e.target;
    if (t.name === 'pkg') S.pkg = t.value;
    if (t.dataset.opt) t.checked ? S.opts.add(t.dataset.opt) : S.opts.delete(t.dataset.opt);
    if (t.dataset.ti) t.checked ? S.titems.add(t.dataset.ti) : S.titems.delete(t.dataset.ti);
    renderItems(); renderCart();
  });
  $('#interpList').addEventListener('change', e => { S.interp = e.target.value; renderItems(); renderCart(); });

  // ---------- step 4: hotels ----------
  function sortedHotels() {
    const list = HOTELS[city()].map(([n, p, r, km], i) => ({ i, n, p, r, km, v: (r - 3.5) * 40 + (200000 - p) / 6000 - km * 4 }));
    const key = { value: (a, b) => b.v - a.v, price: (a, b) => a.p - b.p, dist: (a, b) => a.km - b.km }[S.hotelSort];
    return list.sort(key);
  }
  segInit('#hotelSort', v => { S.hotelSort = v; renderHotels(); });
  $('#nights').addEventListener('change', e => { S.nights = +e.target.value; renderHotels(); renderCart(); });
  function renderHotels() {
    const best = [...sortedHotels()].sort((a, b) => b.v - a.v)[0].i;
    const d = doc();
    $('#hotelList').innerHTML = sortedHotels().map(h => `
      <label class="opt ${S.hotelIdx === h.i ? 'sel' : ''}"><input type="radio" name="hotel" value="${h.i}" ${S.hotelIdx === h.i ? 'checked' : ''}>
        <div><div class="t">${h.n} ${h.i === best ? '<span class="tag orange">가성비 1위</span>' : ''}</div>
        <div class="d">★${h.r} · ${d ? INST[d.inst].name : '기관'}까지 ${h.km}km · 객실 ${rooms()}개 × ${S.nights}박</div></div>
        <div class="p">${won(h.p)}<div class="d" style="font-weight:400">1박</div></div></label>`).join('')
      + `<label class="opt ${S.hotelIdx === -1 ? 'sel' : ''}"><input type="radio" name="hotel" value="-1" ${S.hotelIdx === -1 ? 'checked' : ''}><div><div class="t">숙박 직접 해결</div><div class="d">지인 숙소 등</div></div><div class="p">₩0</div></label>`;
  }
  $('#hotelList').addEventListener('change', e => { S.hotelIdx = +e.target.value; renderHotels(); renderCart(); });

  // ---------- step 5: food & tour ----------
  $('#foodQ').addEventListener('input', e => { S.foodQ = e.target.value.trim().toLowerCase(); renderFood(); });
  function renderFood() {
    const all = FOOD[city()].map(([n, c, tags, p, local], i) => ({ i, n, c, tags, p, local }));
    const q = S.foodQ;
    const list = q ? all.filter(f => (f.n + f.c + f.tags.join(' ')).toLowerCase().includes(q)) : all;
    $('#foodList').innerHTML = (q ? `<p class="small muted" style="margin:0">‘${esc(q)}’ 관련 식당 ${list.length}곳 · ${CITY[city()]}</p>` : `<p class="small muted" style="margin:0">${CITY[city()]} 지역 자동 추천</p>`)
      + (list.map(f => `<label class="opt ${S.foods.has(f.i) ? 'sel' : ''}"><input type="checkbox" data-food="${f.i}" ${S.foods.has(f.i) ? 'checked' : ''}>
        <div><div class="t">${f.n} ${f.local ? '<span class="tag">현지인 추천</span>' : ''}</div><div class="d">${f.c} · 1인 평균 ${won(f.p)} · ${S.pax}명</div></div>
        <div class="p">${won(f.p * S.pax)}</div></label>`).join('') || '<p class="muted">검색 결과가 없습니다. 코디네이터가 맞춤 식당을 찾아드립니다.</p>');
    $('#tourList').innerHTML = TOURS[city()].map(([n, kind, p], i) => ({ i, n, kind, p }))
      .filter(t => S.tourMode === 'all' || t.kind === S.tourMode)
      .map(t => `<label class="opt ${S.tours.has(t.i) ? 'sel' : ''}"><input type="checkbox" data-tour="${t.i}" ${S.tours.has(t.i) ? 'checked' : ''}>
        <div><div class="t">${t.n} <span class="tag ${t.kind === 'local' ? '' : 'dark'}">${t.kind === 'local' ? '현지인 추천' : '유명 관광지'}</span></div><div class="d">입장·이동·가이드 포함 1인 ${won(t.p)} · 진료 없는 날 자동 배치</div></div>
        <div class="p">${won(t.p * S.pax)}</div></label>`).join('');
  }
  segInit('#tourMode', v => { S.tourMode = v; renderFood(); });
  $('#foodList').addEventListener('change', e => { const i = +e.target.dataset.food; e.target.checked ? S.foods.add(i) : S.foods.delete(i); renderFood(); renderCart(); });
  $('#tourList').addEventListener('change', e => { const i = +e.target.dataset.tour; e.target.checked ? S.tours.add(i) : S.tours.delete(i); renderFood(); renderCart(); });

  // ---------- step 6: flights ----------
  $('#fromCity').addEventListener('change', e => { S.from = e.target.value; renderFlights(); renderCart(); });
  $('#pax').addEventListener('change', e => { S.pax = +e.target.value; renderAll(); });
  function jejuExtra() { return city() === 'jeju' ? 120000 : 0; }
  function renderFlights() {
    const arr = city() === 'jeju' ? '인천 → 제주 국내선 연결 포함' : '인천국제공항 도착';
    $('#flightList').innerHTML = FLIGHTS[S.from].map(([t, d, p], i) => `
      <label class="opt ${S.flight === i ? 'sel' : ''}"><input type="radio" name="fl" value="${i}" ${S.flight === i ? 'checked' : ''}>
        <div><div class="t">${t} 왕복 ${i === 0 ? '<span class="tag">진료 일정 최적</span>' : ''}</div><div class="d">${d} · ${arr} · 1인 ${won(p + jejuExtra())} × ${S.pax}명</div></div>
        <div class="p">${won((p + jejuExtra()) * S.pax)}</div></label>`).join('')
      + `<label class="opt ${S.flight === -1 ? 'sel' : ''}"><input type="radio" name="fl" value="-1" ${S.flight === -1 ? 'checked' : ''}><div><div class="t">항공권 직접 구매</div><div class="d">이미 보유한 항공권 사용</div></div><div class="p">₩0</div></label>`
      + `<label class="opt ${S.pickup ? 'sel' : ''}"><input type="checkbox" id="pickup" ${S.pickup ? 'checked' : ''}><div><div class="t">공항 픽업·샌딩 + 기관 이동 차량</div><div class="d">입국·출국일 전용 차량, 통역사 동승</div></div><div class="p">${won(120000)}</div></label>`;
  }
  $('#flightList').addEventListener('change', e => {
    if (e.target.id === 'pickup') S.pickup = e.target.checked; else S.flight = +e.target.value;
    renderFlights(); renderCart();
  });

  // ---------- cart ----------
  function lines() {
    const L = []; const d = doc();
    if (d) {
      const inst = INST[d.inst].name;
      if (S.track === 'checkup') {
        const p = PKGS.find(x => x.id === S.pkg);
        const opt = OPTS.filter(o => S.opts.has(o.id));
        L.push({ g: 'med', vendor: inst, label: `${p.t}${opt.length ? ` + 옵션 ${opt.length}` : ''}`, amt: p.p + opt.reduce((a, o) => a + o.p, 0) });
      } else {
        const its = treatList().filter(o => S.titems.has(o.id));
        if (its.length) L.push({ g: 'med', vendor: inst, label: `${DEPT[d.dept]} ${its.length}개 항목`, amt: its.reduce((a, o) => a + o.p, 0), est: its.some(o => o.est) });
      }
    }
    const it = INTERP.find(o => o.id === S.interp);
    if (d && it && it.p) L.push({ g: 'svc', vendor: '의료통역 파트너', label: '의료통역사', amt: it.p });
    if (S.hotelIdx !== null && S.hotelIdx >= 0) {
      const [n, p] = HOTELS[city()][S.hotelIdx];
      L.push({ g: 'stay', vendor: n, label: `숙박 ${S.nights}박 × ${rooms()}실`, amt: p * S.nights * rooms() });
    }
    if (S.foods.size) {
      const f = FOOD[city()].filter((_, i) => S.foods.has(i));
      L.push({ g: 'food', vendor: '제휴 식당', label: `맛집 ${f.length}곳 × ${S.pax}명`, amt: f.reduce((a, x) => a + x[3], 0) * S.pax });
    }
    if (S.tours.size) {
      const t = TOURS[city()].filter((_, i) => S.tours.has(i));
      L.push({ g: 'tour', vendor: '제휴 여행사', label: `관광 ${t.length}곳 × ${S.pax}명`, amt: t.reduce((a, x) => a + x[2], 0) * S.pax });
    }
    if (S.step >= 5 || S.paid) {
      if (S.flight >= 0) {
        const [t, , p] = FLIGHTS[S.from][S.flight];
        L.push({ g: 'air', vendor: '항공사 (GDS)', label: `항공 ${t} × ${S.pax}명`, amt: (p + jejuExtra()) * S.pax });
      }
      if (S.pickup) L.push({ g: 'svc', vendor: '제휴 운송사', label: '공항 픽업·샌딩', amt: 120000 });
    }
    return L;
  }
  function renderCart() {
    const L = lines(); const total = L.reduce((a, l) => a + l.amt, 0);
    $('#cartList').innerHTML = L.length
      ? L.map(l => `<li><span>${esc(l.label)}${l.est ? ' *' : ''}</span><span>${won(l.amt)}</span></li>`).join('')
      : '<li class="empty">상담을 입력하고 기관·의사를 선택하면 견적이 쌓입니다.</li>';
    $('#cartTotal').textContent = won(total);
    $('#cartFx').innerHTML = total ? `≈ $${Math.round(total / FX.USD).toLocaleString()} · ≈ ₮${Math.round(total * FX.MNT_PER_KRW).toLocaleString()}` : '';
    return { L, total };
  }

  // ---------- step 7: checkout ----------
  function renderSummary() {
    const { L, total } = renderCart();
    $('#sumTable').innerHTML = `<thead><tr><th>항목</th><th>제공</th><th class="r">금액</th></tr></thead><tbody>`
      + L.map(l => `<tr><td>${esc(l.label)}${l.est ? ' <span class="tag orange">의사 확정</span>' : ''}</td><td class="small muted">${esc(l.vendor)}</td><td class="r">${won(l.amt)}</td></tr>`).join('')
      + `</tbody><tfoot><tr><td colspan="2">환자 결제 총액 (1회)</td><td class="r">${won(total)}</td></tr></tfoot>`;
    const fee = total * FEE;
    $('#settle').innerHTML = `<div class="tbl-wrap"><table class="sum-table"><thead><tr><th>정산 대상</th><th class="r">결제액</th><th class="r">수수료 7%</th><th class="r">정산액</th></tr></thead><tbody>`
      + L.map(l => `<tr><td>${esc(l.vendor)}</td><td class="r">${won(l.amt)}</td><td class="r fee">−${won(l.amt * FEE)}</td><td class="r">${won(l.amt * (1 - FEE))}</td></tr>`).join('')
      + `</tbody><tfoot><tr><td>합계</td><td class="r">${won(total)}</td><td class="r fee">${won(fee)}</td><td class="r">${won(total - fee)}</td></tr></tfoot></table></div>
      <p class="small muted">퍼스타 수익 = 총액의 7% (${won(fee)}). 항공권 등 일부 항목은 제휴 조건에 따라 별도 수수료 구조가 적용될 수 있습니다.</p>`;
    $('#payBtn').disabled = !L.length || S.paid;
  }
  $('#showSettle').addEventListener('change', e => { $('#settle').style.display = e.target.checked ? '' : 'none'; });

  $('#payBtn').addEventListener('click', () => {
    const d = doc(); if (!d) return;
    S.paid = true; renderSummary();
    $('#bookingSim').style.display = '';
    const isCheck = S.track === 'checkup';
    const slotOk = isCheck && slotCount() > 0;
    const steps = [
      ['결제 완료 · 에스크로 보관', '0분'],
      [`서류·영상 자동 검증${S.files.length ? ` (자료 ${S.files.length}건 익명화)` : ''} · 다국어 문진 변환`, '+1분'],
      [`${INST[d.inst].name} 파트너 콘솔로 예약요청 전송 · 알림톡 발송 (SLA ${isCheck ? '4시간' : '24시간'})`, '+2분'],
      slotOk ? ['외국인 전용 배정 슬롯으로 자동 확정 ✓', '+2분'] : [isCheck ? '기관 담당자 1클릭 확정 ✓' : `${d.name} 영상 검토 → 견적·일정 확정 ✓`, isCheck ? '+40분' : '+6시간'],
      ['숙박 예약 확정 · 항공권 발권', '+3시간'],
      ['의료비자(C-3-3)용 진료예약확인서 발급 · 출국 전 안내 발송', '+1일'],
      ['방한 진료 → 귀국 후 다국어 결과지·영상 클라우드 링크 제공 → 정산(수수료 7% 공제)', '진료 후']
    ];
    const tl = $('#timeline');
    tl.innerHTML = steps.map(s => `<li>${s[0]}<time>${s[1]}</time></li>`).join('');
    const items = $$('li', tl);
    items.forEach((li, i) => setTimeout(() => {
      items.forEach((x, k) => { x.classList.toggle('ok', k < i || (k === i && i === items.length - 1)); x.classList.toggle('wait', k === i && i < items.length - 1); });
      if (i === items.length - 1) items[i].classList.add('ok');
    }, 700 * i));
    // push request to partner console demo
    REQS.unshift({ p: '데모 환자 (MN)', prod: isCheck ? PKGS.find(x => x.id === S.pkg).t : DEPT[d.dept] + ' 진료', date: '2027-05-10', st: slotOk ? 'ok' : 'wait', mine: true });
    renderReqs();
    toast('결제 완료 (데모) — 아래 기관 콘솔에도 예약요청이 도착했습니다');
  });

  function renderAll() {
    renderDocs(); renderItems(); renderHotels();
    renderFood(); renderFlights(); renderSummary();
  }

  // ---------- partner console ----------
  const REQS = [
    { p: 'B. Enkh*** (MN, 52세)', prod: '종합 검진 + 대장 내시경', date: '2027-04-12', st: 'wait', sla: '남은 2시간 40분' },
    { p: 'O. Saran*** (MN, 38세)', prod: '프리미엄 검진', date: '2027-04-13', st: 'wait', sla: '남은 3시간 10분' },
    { p: 'A. Nurla*** (KZ, 61세)', prod: '종합 검진 + 뇌 MRI', date: '2027-04-15', st: 'ok' },
    { p: 'G. Bat*** (MN, 45세)', prod: '기본 검진', date: '2027-04-16', st: 'chg' }
  ];
  const ST = { wait: ['wait', '확정 대기'], ok: ['ok', '확정'], chg: ['chg', '일정 변경 제안'] };
  function renderReqs() {
    $('#reqBody').innerHTML = REQS.map((r, i) => `<tr${r.mine ? ' style="background:#fffaf6"' : ''}>
      <td>${esc(r.p)}${r.sla && r.st === 'wait' ? `<div class="small" style="color:var(--orange)">${r.sla}</div>` : ''}</td>
      <td>${esc(r.prod)}</td><td>${r.date}</td><td><span class="st ${ST[r.st][0]}">${ST[r.st][1]}</span></td>
      <td style="white-space:nowrap">${r.st === 'wait' ? `<button class="btn btn-primary btn-sm" data-ok="${i}">확정</button> <button class="btn btn-outline btn-sm" data-chg="${i}">변경 제안</button>` : ''}</td></tr>`).join('');
    const n = REQS.filter(r => r.st === 'wait').length;
    $('#pendingCnt').textContent = n ? `확정 대기 ${n}건` : '대기 없음';
  }
  $('#reqBody').addEventListener('click', e => {
    const ok = e.target.closest('[data-ok]'), chg = e.target.closest('[data-chg]');
    if (ok) { REQS[+ok.dataset.ok].st = 'ok'; toast('예약 확정 — 환자 앱·알림톡으로 즉시 통지되었습니다'); }
    if (chg) { REQS[+chg.dataset.chg].st = 'chg'; toast('대체 일정이 환자에게 제안되었습니다 (환자 수락 시 자동 확정)'); }
    renderReqs();
  });

  const SLOT = (() => {
    const s = {}; const pre = { 2: 'on', 3: 'on', 5: 'full', 9: 'on', 10: 'full', 12: 'on' };
    for (let i = 0; i < 14; i++) s[i] = pre[i] || '';
    return s;
  })();
  function slotCount() { return Object.values(SLOT).filter(v => v === 'on').length; }
  function renderSlots() {
    const days = ['월', '화', '수', '목', '금', '토', '일'];
    $('#slots').innerHTML = days.map(d => `<div class="h">${d}</div>`).join('')
      + Object.keys(SLOT).map(i => `<div class="slot ${SLOT[i]}" data-slot="${i}">4/${12 + +i}<br>${SLOT[i] === 'full' ? '예약' : SLOT[i] === 'on' ? '4석' : '-'}</div>`).join('');
    $('#slotCnt').textContent = slotCount();
  }
  $('#slots').addEventListener('click', e => {
    const c = e.target.closest('[data-slot]'); if (!c) return;
    const i = c.dataset.slot; if (SLOT[i] === 'full') return;
    SLOT[i] = SLOT[i] === 'on' ? '' : 'on'; renderSlots();
  });

  // ---------- simulator ----------
  const R = ['Pat', 'Chk', 'Trip', 'Conv', 'Treat'];
  const fmtBig = v => v >= 10000 ? (v / 10000).toFixed(1) + '억 원' : Math.round(v).toLocaleString() + '만 원';
  function sim() {
    const v = Object.fromEntries(R.map(k => [k, +$('#r' + k).value]));
    $('#vPat').textContent = v.Pat + '명'; $('#vChk').textContent = v.Chk + '만 원'; $('#vTrip').textContent = v.Trip + '만 원';
    $('#vConv').textContent = v.Conv + '%'; $('#vTreat').textContent = v.Treat.toLocaleString() + '만 원';
    const yearPat = v.Pat * 12;
    const gross = yearPat * v.Chk;
    const treat = yearPat * v.Conv / 100 * v.Treat;
    const fee = FEE * (gross + yearPat * v.Trip + treat);
    $('#kGross').textContent = fmtBig(gross);
    $('#kNet').textContent = fmtBig(gross * (1 - FEE));
    $('#kTreat').textContent = fmtBig(treat);
    $('#kFee').textContent = fmtBig(fee);
  }
  R.forEach(k => $('#r' + k).addEventListener('input', sim));

  // ---------- init ----------
  renderLang(); renderFiles(); renderReqs(); renderSlots(); sim();
  go(0);
})();
