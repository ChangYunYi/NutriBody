// ===== System Metadata =====
const SYSTEMS = {
  all:           { label: '전체 보기',   color: '#4f9cf7', desc: '모든 계통이 표시됩니다. 계통 버튼을 선택하면 해당 장기가 강조됩니다.' },
  skeletal:      { label: '골격계',      color: '#e8d5a3', desc: '뼈, 관절, 연골로 구성. 신체 지지, 장기 보호, 조혈(골수), 칼슘 저장 역할.' },
  muscular:      { label: '근육계',      color: '#e06060', desc: '골격근, 심근, 평활근. 운동, 자세 유지, 열 생산, 에너지 대사 담당.' },
  circulatory:   { label: '순환계',      color: '#ef4444', desc: '심장, 동맥, 정맥, 모세혈관. 산소·영양소 운반, 노폐물 제거, 면역세포 수송.' },
  digestive:     { label: '소화계',      color: '#f59e0b', desc: '구강~항문. 음식의 소화·흡수·배설. 장내미생물과 상호작용하여 면역·대사 조절.' },
  nervous:       { label: '신경계',      color: '#a78bfa', desc: '뇌, 척수, 말초신경. 감각 수용, 정보 처리, 운동 명령, 항상성 조절의 통합 중추.' },
  endocrine:     { label: '내분비계',    color: '#34d399', desc: '호르몬 분비 기관. 성장, 대사, 생식, 스트레스 대응, 혈당·칼슘 항상성 조절.' },
  respiratory:   { label: '호흡계',      color: '#38bdf8', desc: '비강~폐포. 산소 흡입, 이산화탄소 배출, 산-염기 균형, 면역 방어(점액, 섬모).' },
  immune:        { label: '면역/림프계', color: '#4ade80', desc: '림프절, 비장, 흉선, 골수, GALT. 병원균 방어, 면역 감시, 림프액 순환.' },
  integumentary: { label: '외피계',      color: '#f472b6', desc: '피부, 모발, 손톱, 피지선, 땀샘. 보호 장벽, 체온 조절, 감각, 비타민D 합성.' },
};

// ===== Organ → Condition Mapping =====
const organConditionMap = {
  // Skeletal
  skull: 'cognitive_health', ribcage: 'osteoporosis', pelvis: 'osteoporosis',
  femur_l: 'osteoporosis', femur_r: 'osteoporosis', tibia_l: 'osteoporosis', tibia_r: 'osteoporosis',
  knee_l: 'joint_pain', knee_r: 'joint_pain',
  shoulder_l: 'joint_pain', shoulder_r: 'joint_pain',
  spine: 'osteoporosis', humerus_l: 'osteoporosis', humerus_r: 'osteoporosis',
  // Muscular
  pectoral_l: 'fatigue', pectoral_r: 'fatigue',
  deltoid_l: 'fatigue', deltoid_r: 'fatigue',
  biceps_l: 'fatigue', biceps_r: 'fatigue',
  abs: 'fatigue', quad_l: 'fatigue', quad_r: 'fatigue',
  calf_l: 'fatigue', calf_r: 'fatigue', trapezius: 'fatigue',
  // Circulatory
  heart: 'cardiovascular', aorta: 'cardiovascular', vena_cava: 'cardiovascular',
  carotid_l: 'cardiovascular', carotid_r: 'cardiovascular',
  iliac_l: 'cardiovascular', iliac_r: 'cardiovascular',
  femoral_l: 'cardiovascular', femoral_r: 'cardiovascular',
  subclavian_l: 'cardiovascular', subclavian_r: 'cardiovascular',
  // Digestive
  esophagus: 'gut_health', stomach: 'gut_health',
  liver: 'liver_health', gallbladder: 'liver_health',
  pancreas_d: 'diabetes_support',
  small_intestine: 'gut_health', colon: 'gut_health', rectum: 'gut_health',
  // Nervous
  brain: 'cognitive_health', cerebellum: 'cognitive_health',
  spinal_cord: 'cognitive_health', optic_nerve: 'eye_health',
  eye_l: 'eye_health', eye_r: 'eye_health',
  brachial_l: 'fatigue', brachial_r: 'fatigue',
  sciatic_l: 'fatigue', sciatic_r: 'fatigue',
  // Endocrine
  hypothalamus: 'mental_health', pituitary: 'mental_health', pineal: 'insomnia',
  thyroid: 'thyroid', parathyroid_l: 'osteoporosis', parathyroid_r: 'osteoporosis',
  thymus: 'immune_health',
  adrenal_l: 'fatigue', adrenal_r: 'fatigue',
  pancreas_e: 'diabetes_support',
  gonad_l: 'pms', gonad_r: 'pms',
  // Respiratory
  nasal: 'immune_health', pharynx: 'immune_health', larynx: 'immune_health',
  trachea: 'immune_health', bronchus_l: 'immune_health', bronchus_r: 'immune_health',
  lung_l: 'immune_health', lung_r: 'immune_health', diaphragm: 'fatigue',
  // Immune
  tonsil_l: 'immune_health', tonsil_r: 'immune_health',
  thymus_i: 'immune_health', spleen: 'immune_health',
  ln_cervical_l: 'immune_health', ln_cervical_r: 'immune_health',
  ln_axillary_l: 'immune_health', ln_axillary_r: 'immune_health',
  ln_inguinal_l: 'immune_health', ln_inguinal_r: 'immune_health',
  bone_marrow: 'immune_health', galt: 'gut_health',
  // Integumentary
  skin_head: 'skin_health', skin_body: 'skin_health',
  hair: 'hair_loss', nail_l: 'skin_health', nail_r: 'skin_health',
  sebaceous: 'skin_health', sweat: 'skin_health',
};

// ===== Data =====
let DATA = {};
let nutrientIndex = {};

async function loadData() {
  const files = ['vitamins','minerals','amino_acids','popular_supplements','conditions','references','academic_brands'];
  await Promise.all(files.map(async f => {
    try { DATA[f] = await (await fetch(`data/${f}.json`)).json(); }
    catch(e) { console.warn(`Load fail: ${f}`, e); }
  }));
  for (const src of [DATA.vitamins, DATA.minerals, DATA.amino_acids, DATA.popular_supplements]) {
    if (!src?.items) continue;
    for (const item of src.items) nutrientIndex[item.id] = item;
  }
}

// ===== State =====
let currentSystem = 'all';
let currentOrgan = null;

// ===== Tooltip =====
let tooltip = null;

function initTooltip() {
  tooltip = document.createElement('div');
  tooltip.className = 'organ-tooltip';
  document.body.appendChild(tooltip);
}

function showTooltip(e, text) {
  tooltip.textContent = text;
  tooltip.classList.add('show');
  tooltip.style.left = (e.clientX + 14) + 'px';
  tooltip.style.top = (e.clientY - 8) + 'px';
}
function hideTooltip() { tooltip.classList.remove('show'); }

// ===== System Switching =====
function setSystem(sys) {
  currentSystem = sys;

  // Update buttons
  document.querySelectorAll('.sys-btn').forEach(b => b.classList.toggle('active', b.dataset.system === sys));

  // Update info bar
  const info = SYSTEMS[sys];
  const titleEl = document.getElementById('sysInfoTitle');
  const descEl = document.getElementById('sysInfoDesc');
  titleEl.textContent = info.label;
  titleEl.style.color = info.color;
  descEl.textContent = info.desc;

  // Update layers
  document.querySelectorAll('.body-layer').forEach(layer => {
    const lsys = layer.dataset.system;
    layer.classList.remove('visible', 'preview');
    if (sys === 'all') {
      layer.classList.add('preview');
    } else if (lsys === sys) {
      layer.classList.add('visible');
    }
  });

  // Dim base body when a system is selected
  const base = document.getElementById('layer-base');
  base.style.opacity = sys === 'all' ? '1' : '0.35';

  // Clear active organ
  clearActiveOrgan();
  resetPanel();
}

// ===== Organ Click =====
function selectOrgan(organEl) {
  const organId = organEl.dataset.organ;
  const conditionId = organConditionMap[organId];
  if (!conditionId) return;

  clearActiveOrgan();
  organEl.classList.add('active');
  currentOrgan = organId;

  showCondition(conditionId, organEl.dataset.label || organId);
}

function clearActiveOrgan() {
  document.querySelectorAll('.organ.active, .organ-line.active, .vessel.active, .nerve-line.active, .organ-tube.active')
    .forEach(el => el.classList.remove('active'));
  currentOrgan = null;
}

// ===== Panel =====
function showCondition(conditionId, organLabel) {
  const cond = DATA.conditions?.conditions?.find(c => c.id === conditionId);
  if (!cond) return;

  document.getElementById('panelDefault').classList.add('hidden');
  document.getElementById('panelContent').classList.remove('hidden');
  document.getElementById('panelTitle').textContent = cond.name_ko;
  document.getElementById('panelCategory').textContent = `${organLabel} · ${cond.category}`;
  document.getElementById('panelDesc').textContent = cond.description;

  setActiveTab('nutrients');
  renderNutrients(cond);
  renderStudies(conditionId);
  renderLinks(conditionId);
}

function resetPanel() {
  document.getElementById('panelDefault').classList.remove('hidden');
  document.getElementById('panelContent').classList.add('hidden');
}

function setActiveTab(tab) {
  document.querySelectorAll('.tab-btn').forEach(b => b.classList.toggle('active', b.dataset.tab === tab));
  document.querySelectorAll('.tab-content').forEach(c => c.classList.toggle('active', c.id === `tab-${tab}`));
}

// ===== Render Nutrients =====
function renderNutrients(cond) {
  const el = document.getElementById('nutrientsList');
  let h = '';
  if (cond.recommended_nutrients) {
    for (const r of cond.recommended_nutrients) {
      const n = nutrientIndex[r.nutrient_id];
      const name = n?.name_ko || r.nutrient_id;
      const nameEn = n?.name_en || '';
      const p = r.priority || 'medium';
      const pLabel = {high:'핵심',medium:'권장',low:'보조'}[p];
      h += `<div class="nutrient-card" data-nid="${r.nutrient_id}">
        <div class="nutrient-card-header">
          <div><span class="nutrient-name">${name}</span><span class="nutrient-name-en">${nameEn}</span></div>
          <span class="priority-badge priority-${p}">${pLabel}</span>
        </div>
        <div class="nutrient-rationale">${r.rationale}</div>
        ${n ? nutrientDetail(n) : ''}
      </div>`;
    }
  }
  if (cond.additional_supplements?.length) {
    h += '<div class="additional-section"><div class="additional-title">추가 추천 보충제</div>';
    for (const s of cond.additional_supplements) {
      h += `<div class="additional-item"><div><div class="additional-name">${s.name}</div>${s.note?`<div class="additional-note">${s.note}</div>`:''}</div><div class="additional-dose">${s.dose||''}</div></div>`;
    }
    h += '</div>';
  }
  if (cond.check_tests?.length) {
    h += `<div class="check-tests"><div class="check-tests-title">권장 검사 항목</div><div class="check-tests-list">${cond.check_tests.map(t=>`<span class="check-tag">${t}</span>`).join('')}</div></div>`;
  }
  el.innerHTML = h;
  el.querySelectorAll('.nutrient-card').forEach(c => c.addEventListener('click', () => c.classList.toggle('expanded')));
}

function nutrientDetail(n) {
  let h = '<div class="nutrient-detail">';
  if (n.rda) {
    const s = n.rda.adult_male ? `남 ${n.rda.adult_male} / 여 ${n.rda.adult_female||n.rda.adult||''}${n.rda.unit||''}` : n.rda.adult ? `${n.rda.adult}${n.rda.unit||''}` : '';
    if (s) h += `<div class="detail-row"><span class="detail-label">권장량</span><span class="detail-value">${s}</span></div>`;
    if (n.rda.upper_limit) h += `<div class="detail-row"><span class="detail-label">상한량</span><span class="detail-value">${n.rda.upper_limit}${n.rda.unit||''}</span></div>`;
  }
  if (n.typical_dose) h += `<div class="detail-row"><span class="detail-label">일반용량</span><span class="detail-value">${n.typical_dose}</span></div>`;
  if (n.best_time_to_take) h += `<div class="detail-row"><span class="detail-label">복용시간</span><span class="detail-value">${n.best_time_to_take}</span></div>`;
  if (n.main_functions?.length) h += `<div class="detail-row"><span class="detail-label">주요기능</span><span class="detail-value">${n.main_functions.slice(0,3).join(' / ')}</span></div>`;
  if (n.deficiency_symptoms?.length) h += `<div class="detail-row"><span class="detail-label">결핍증상</span><span class="detail-value">${n.deficiency_symptoms.slice(0,3).join(', ')}</span></div>`;
  if (n.interactions) {
    h += '<div class="detail-tags">';
    if (n.interactions.synergy) for (const s of n.interactions.synergy.slice(0,3)) h += `<span class="tag synergy">+ ${s.split('(')[0].trim()}</span>`;
    if (n.interactions.antagonist) for (const a of n.interactions.antagonist.slice(0,2)) h += `<span class="tag antagonist">- ${a.split('(')[0].trim()}</span>`;
    h += '</div>';
  }
  if (n.special_note) h += `<div class="detail-row" style="margin-top:6px"><span class="detail-label">참고</span><span class="detail-value" style="color:#facc15">${n.special_note}</span></div>`;
  h += '</div>';
  return h;
}

// ===== Render Studies =====
function renderStudies(cid) {
  const el = document.getElementById('studiesList');
  const studies = DATA.references?.landmark_studies?.studies?.filter(s => s.related_conditions?.includes(cid)) || [];
  if (!studies.length) { el.innerHTML = '<p style="color:var(--text-dim);text-align:center;padding:20px 0;font-size:0.85rem">외부 자료 탭에서 PubMed 검색을 이용하세요.</p>'; return; }
  el.innerHTML = studies.map(s => `<div class="study-card">
    <div class="study-title">${s.title}</div>
    <div class="study-meta"><span class="study-journal">${s.journal}</span> &middot; ${s.year}</div>
    <div class="study-summary">${s.summary}</div>
    <a class="study-link" href="https://pubmed.ncbi.nlm.nih.gov/${s.pmid}/" target="_blank" rel="noopener">PubMed (PMID: ${s.pmid}) &rarr;</a>
  </div>`).join('');
}

// ===== Render Links =====
function renderLinks(cid) {
  const el = document.getElementById('linksList');
  const cond = DATA.conditions?.conditions?.find(c => c.id === cid);
  const nids = cond?.recommended_nutrients?.map(r => r.nutrient_id) || [];
  let h = '';

  // 약학정보원
  const hkLinks = [];
  for (const nid of nids) {
    const kws = DATA.references?.search_queries?.nutrients?.[nid]?.health_kr_keywords;
    if (kws) hkLinks.push(...kws.slice(0,2).map(kw => ({ label: kw, url: `https://www.health.kr/searchDrug/search_drug.asp?drug_name=${encodeURIComponent(kw)}` })));
  }
  if (hkLinks.length) {
    h += '<div class="link-group"><div class="link-group-title">약학정보원 (health.kr)</div>';
    for (const l of hkLinks) h += `<a class="ext-link" href="${l.url}" target="_blank" rel="noopener"><div class="ext-link-icon icon-healthkr">약</div><span class="ext-link-label">${l.label}</span><span class="ext-link-arrow">&rarr;</span></a>`;
    h += '<a class="ext-link" href="https://www.health.kr/interaction/" target="_blank" rel="noopener"><div class="ext-link-icon icon-healthkr">약</div><span class="ext-link-label">상호작용 체크</span><span class="ext-link-arrow">&rarr;</span></a></div>';
  }

  // PubMed
  const pmq = DATA.conditions?.condition_pubmed_queries?.[cid] || [];
  if (pmq.length) {
    h += '<div class="link-group"><div class="link-group-title">PubMed 논문 검색</div>';
    for (const q of pmq) h += `<a class="ext-link" href="https://pubmed.ncbi.nlm.nih.gov/?term=${encodeURIComponent(q)}" target="_blank" rel="noopener"><div class="ext-link-icon icon-pubmed">PM</div><span class="ext-link-label">${q}</span><span class="ext-link-arrow">&rarr;</span></a>`;
    h += '</div>';
  }

  // NIH ODS
  const nihL = [];
  for (const nid of nids) { const s = DATA.references?.search_queries?.nutrients?.[nid]?.nih_ods_slug; if (s) nihL.push({ label: `NIH: ${s}`, url: `https://ods.od.nih.gov/factsheets/${s}-HealthProfessional/` }); }
  if (nihL.length) {
    h += '<div class="link-group"><div class="link-group-title">NIH Office of Dietary Supplements</div>';
    for (const l of nihL.slice(0,5)) h += `<a class="ext-link" href="${l.url}" target="_blank" rel="noopener"><div class="ext-link-icon icon-nih">NIH</div><span class="ext-link-label">${l.label}</span><span class="ext-link-arrow">&rarr;</span></a>`;
    h += '</div>';
  }

  // Examine
  const exL = [];
  for (const nid of nids) { const s = DATA.references?.search_queries?.nutrients?.[nid]?.examine_slug; if (s) exL.push({ label: `Examine: ${s}`, url: `https://examine.com/supplements/${s}/` }); }
  if (exL.length) {
    h += '<div class="link-group"><div class="link-group-title">Examine.com (연구 리뷰)</div>';
    for (const l of exL.slice(0,5)) h += `<a class="ext-link" href="${l.url}" target="_blank" rel="noopener"><div class="ext-link-icon icon-examine">Ex</div><span class="ext-link-label">${l.label}</span><span class="ext-link-arrow">&rarr;</span></a>`;
    h += '</div>';
  }

  // 기타
  h += `<div class="link-group"><div class="link-group-title">기타 참고 자료</div>
    <a class="ext-link" href="https://www.foodsafetykorea.go.kr/portal/healthyfoodlife/searchHomeHF.do" target="_blank" rel="noopener"><div class="ext-link-icon icon-mfds">식</div><span class="ext-link-label">식약처 건강기능식품 DB</span><span class="ext-link-arrow">&rarr;</span></a>
    <a class="ext-link" href="https://www.cochranelibrary.com/search" target="_blank" rel="noopener"><div class="ext-link-icon icon-cochrane">Co</div><span class="ext-link-label">Cochrane 체계적 문헌고찰</span><span class="ext-link-arrow">&rarr;</span></a></div>`;

  el.innerHTML = h;
}

// ===== Init =====
async function init() {
  await loadData();
  initTooltip();

  // System buttons
  document.querySelectorAll('.sys-btn').forEach(btn => {
    btn.addEventListener('click', () => setSystem(btn.dataset.system));
  });

  // Organ clicks + hover tooltips
  const interactable = '#bodyMap .organ, #bodyMap .organ-line, #bodyMap .vessel, #bodyMap .nerve-line, #bodyMap .organ-tube';
  document.querySelectorAll(interactable).forEach(el => {
    el.addEventListener('click', (e) => { e.stopPropagation(); selectOrgan(el); });
    el.addEventListener('mouseenter', (e) => {
      const label = el.dataset.label;
      if (label) showTooltip(e, label);
    });
    el.addEventListener('mousemove', (e) => {
      if (tooltip.classList.contains('show')) {
        tooltip.style.left = (e.clientX + 14) + 'px';
        tooltip.style.top = (e.clientY - 8) + 'px';
      }
    });
    el.addEventListener('mouseleave', hideTooltip);
  });

  // Tabs
  document.querySelectorAll('.tab-btn').forEach(b => b.addEventListener('click', () => setActiveTab(b.dataset.tab)));

  // Back
  document.getElementById('panelBack').addEventListener('click', () => { clearActiveOrgan(); resetPanel(); });

  // Initial: show all systems in preview
  setSystem('all');
}

init();
