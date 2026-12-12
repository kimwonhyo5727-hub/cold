// Service Worker Registration for PWA
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch((err) => {
      console.warn('SW registration failed:', err);
    });
  });
}

// PWA Install Prompt
let deferredPrompt;
const installBtn = document.getElementById('installBtn');
window.addEventListener('beforeinstallprompt', (e) => {
  e.preventDefault();
  deferredPrompt = e;
  installBtn.classList.remove('hidden');
});

installBtn.addEventListener('click', async () => {
  if (!deferredPrompt) return;
  deferredPrompt.prompt();
  await deferredPrompt.userChoice;
  deferredPrompt = null;
  installBtn.classList.add('hidden');
});

// State Management
const STORAGE_KEY = 'daangn_coldcall_leads_v1';
const TIMER_KEY = 'daangn_coldcall_timer_v1';
const DEFAULT_SECONDS = 6 * 3600; // 6 Hours (21,600s)

let currentTargetType = 'local'; // 'local' | 'b2b'
let leads = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
let remainingSeconds = parseInt(localStorage.getItem(TIMER_KEY) || DEFAULT_SECONDS, 10);
let timerInterval = null;
let activeLeadId = null;
let selectedOutcome = 'INTERESTED';

// DOM Elements
const regionInput = document.getElementById('regionInput');
const categoryInput = document.getElementById('categoryInput');
const researchHub = document.getElementById('researchHub');
const leadListEl = document.getElementById('leadList');
const filterStatusEl = document.getElementById('filterStatus');

// Tab Switching
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    currentTargetType = btn.dataset.type;
    if (currentTargetType === 'b2b' && categoryInput.value === '필라테스') {
      regionInput.value = '경기 성남시 판교';
      categoryInput.value = 'D2C 뷰티 브랜드';
    } else if (currentTargetType === 'local' && categoryInput.value === 'D2C 뷰티 브랜드') {
      regionInput.value = '성남시 분당구 정자동';
      categoryInput.value = '필라테스';
    }
    renderResearchHub();
  });
});

// Preset Chips
document.querySelectorAll('.chip').forEach((chip) => {
  chip.addEventListener('click', () => {
    regionInput.value = chip.dataset.region;
    categoryInput.value = chip.dataset.cat;
    if (chip.dataset.cat.includes('스타트업')) {
      document.querySelector('.tab-btn[data-type="b2b"]').click();
    } else {
      document.querySelector('.tab-btn[data-type="local"]').click();
    }
    renderResearchHub();
  });
});

document.getElementById('recommendBtn').addEventListener('click', renderResearchHub);

// Core Recommendation & Deep-link Engine
function renderResearchHub() {
  const region = regionInput.value.trim() || '성남시 분당구';
  const cat = categoryInput.value.trim() || '필라테스';
  const q = encodeURIComponent(`${region} ${cat}`);
  const catOnly = encodeURIComponent(cat);

  if (currentTargetType === 'local') {
    researchHub.innerHTML = `
      <div class="hub-box">
        <h3>🎯 [${region}] 당근 지역광고 고효율 추천 타겟군</h3>
        <ul class="niche-list">
          <li class="niche-item">
            <strong>1순위: 체험·정기권 업종 (${cat} / PT / 학원 / 미용실)</strong>
            반경 2~3km 내 주민 전환율이 가장 높음. '첫 방문 1회 체험권' 쿠폰 소구 시 콜드콜 반응률 최상.
          </li>
          <li class="niche-item">
            <strong>2순위: 신규 오픈 6개월 이내 매장</strong>
            플레이스 리뷰 30개 미만 매장은 초기 단골 확보 니즈가 강해 당근 비즈프로필 세팅 제안이 즉시 먹힘.
          </li>
          <li class="niche-item">
            <strong>3순위: 골든 통화 시간대 공략 (오후 2시~4시 30분)</strong>
            점심 피크 종료 후 브레이크 타임에 사장님 직접 통화 연결률이 가장 높습니다.
          </li>
        </ul>
      </div>
      <div class="hub-box">
        <h3>🔎 1클릭 매장 발굴 &amp; 3분 기업분석 사이트</h3>
        <div class="link-grid">
          <a class="ext-link-btn" href="https://map.naver.com/p/search/${q}" target="_blank" rel="noopener">
            <span>네이버 플레이스 (${region} ${cat})</span>
            <span class="ext-link-sub">번호·리뷰 공백·쿠폰 유무 확인 ↗</span>
          </a>
          <a class="ext-link-btn" href="https://map.kakao.com/?q=${q}" target="_blank" rel="noopener">
            <span>카카오맵 (${region} ${cat})</span>
            <span class="ext-link-sub">상권 내 경쟁점 밀집도·로드뷰 확인 ↗</span>
          </a>
          <a class="ext-link-btn" href="https://www.daangn.com/search/${q}" target="_blank" rel="noopener">
            <span>당근 동네업체 기존 입점 현황 조회</span>
            <span class="ext-link-sub">경쟁사 당근 광고 집행 여부 체크 ↗</span>
          </a>
          <a class="ext-link-btn" href="https://soomgo.com/search?q=${catOnly}" target="_blank" rel="noopener">
            <span>숨고 (인테리어·시공·생활서비스 타겟)</span>
            <span class="ext-link-sub">지역 시공/전문업체 리스트 확보 ↗</span>
          </a>
        </div>
      </div>
    `;
  } else {
    researchHub.innerHTML = `
      <div class="hub-box">
        <h3>🏢 [${region} · ${cat}] B2B 브랜드 광고 추천 타겟군</h3>
        <ul class="niche-list">
          <li class="niche-item">
            <strong>1순위: 최근 1년 내 투자 유치 스타트업 (Pre-A ~ Series B)</strong>
            신규 고객 확보(CAC) 예산이 집행되는 시기로, 3040 구매력 타겟 매체(당근) 테스트 니즈가 큼.
          </li>
          <li class="niche-item">
            <strong>2순위: 다점포 프랜차이즈 본사 (가맹점 30개 이상)</strong>
            전국 가맹점 반경별 로컬 타겟 광고를 본사 마케팅팀이 일괄 집행할 수 있는 당근 브랜드 프로필 제안.
          </li>
          <li class="niche-item">
            <strong>3순위: 3050 주부·직장인 타겟 D2C 커머스 / 핀테크 / 인테리어</strong>
            자사몰 MAU가 정체된 브랜드에 당근 홈피드·동네생활 네이티브 광고 전환 사례 제시.
          </li>
        </ul>
      </div>
      <div class="hub-box">
        <h3>📊 1클릭 기업 재무·성장성 분석 DB</h3>
        <div class="link-grid">
          <a class="ext-link-btn" href="https://www.innoforest.co.kr/search?q=${catOnly}" target="_blank" rel="noopener">
            <span>혁신의숲 (${cat} 트래픽·고용·매출)</span>
            <span class="ext-link-sub">MAU 추이 및 3050 소비자 비중 분석 ↗</span>
          </a>
          <a class="ext-link-btn" href="https://thevc.kr/search?q=${catOnly}" target="_blank" rel="noopener">
            <span>더브이씨 THE VC (투자 유치 이력)</span>
            <span class="ext-link-sub">최근 투자 라운드·마케팅 예산 여력 ↗</span>
          </a>
          <a class="ext-link-btn" href="https://dart.fss.or.kr/" target="_blank" rel="noopener">
            <span>DART 전자공시시스템</span>
            <span class="ext-link-sub">외감법인·프랜차이즈 광고선전비 조회 ↗</span>
          </a>
          <a class="ext-link-btn" href="https://www.cretop.com/" target="_blank" rel="noopener">
            <span>크레탑 CRETOP (B2B 기업 DB)</span>
            <span class="ext-link-sub">표준산업분류·지역·매출별 콜리스트 추출 ↗</span>
          </a>
        </div>
      </div>
    `;
  }
}

// 6-Hour Sprint Timer
function formatTime(sec) {
  const h = String(Math.floor(sec / 3600)).padStart(2, '0');
  const m = String(Math.floor((sec % 3600) / 60)).padStart(2, '0');
  const s = String(sec % 60).padStart(2, '0');
  return `${h}:${m}:${s}`;
}

const timerDisplay = document.getElementById('timerDisplay');
const timerToggleBtn = document.getElementById('timerToggleBtn');
timerDisplay.textContent = formatTime(remainingSeconds);

timerToggleBtn.addEventListener('click', () => {
  if (timerInterval) {
    clearInterval(timerInterval);
    timerInterval = null;
    timerToggleBtn.textContent = '▶ 재개';
  } else {
    timerInterval = setInterval(() => {
      if (remainingSeconds > 0) {
        remainingSeconds--;
        localStorage.setItem(TIMER_KEY, remainingSeconds);
        timerDisplay.textContent = formatTime(remainingSeconds);
      } else {
        clearInterval(timerInterval);
        timerInterval = null;
        alert('🎉 오늘의 6시간 콜드콜 세션이 완료되었습니다!');
      }
    }, 1000);
    timerToggleBtn.textContent = '⏸ 일시정지';
  }
});

document.getElementById('timerResetBtn').addEventListener('click', () => {
  if (confirm('6시간 타이머를 초기 상태(06:00:00)로 되돌릴까요?')) {
    clearInterval(timerInterval);
    timerInterval = null;
    remainingSeconds = DEFAULT_SECONDS;
    localStorage.setItem(TIMER_KEY, remainingSeconds);
    timerDisplay.textContent = formatTime(remainingSeconds);
    timerToggleBtn.textContent = '▶ 시작';
  }
});

// Lead CRUD & Script Generator
function generateScript(lead) {
  if (lead.segment === '소상공인') {
    return `안녕하세요, ${lead.name} 사장님 되실까요?
저는 당근비즈니스 지역광고 컨설팅팀 담당자입니다.

바쁘실 텐데 30초만 핵심만 말씀드리겠습니다.
방금 네이버 플레이스에서 ${lead.name} 매장 정보를 확인해 보니 평점과 리뷰가 탄탄한데, 정작 매장 반경 2km 내 당근 이웃들에게 직접 쿠폰과 소식을 노출하는 채널이 비어 있어 연락드렸습니다.

[${lead.painPoint || '반경 2km 동네 주민 첫 방문 체험권 노출'}] 형태로 당근 지역광고를 세팅하시면, 네이버 검색 전 단계의 동네 주민들을 단골로 바로 유입시킬 수 있습니다.

혹시 오늘 오후에 카톡으로 같은 업종 실제 전환 사례와 무료 세팅 가이드를 1장만 보내드려도 될까요?`;
  } else {
    return `안녕하세요, ${lead.name} 마케팅팀 담당자님 자리에 계실까요?
저는 당근비즈니스 브랜드 광고 파트너십팀 담당자입니다.

다름이 아니라 최근 ${lead.name}의 성장 지표와 [${lead.painPoint || '3040 핵심 타겟층 확장 및 자사몰 신규 유입'}] 흐름을 보고 연락드렸습니다.

현재 동종 업계 브랜드들이 기존 메타·검색광고 외에 구매력이 높은 3050 당근 유저를 대상으로 홈피드·브랜드 프로필 캠페인을 집행해 CPA를 평균 20~30% 절감하고 있습니다.

담당자님 이메일 주소를 알려주시면 ${lead.name} 업종에 맞춘 당근 타겟팅 제안서와 레퍼런스 리포트를 전달드리고자 합니다. 어떤 메일로 보내드리면 될까요?`;
  }
}

function saveLeads() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(leads));
  renderLeads();
}

function renderLeads() {
  const filter = filterStatusEl.value;
  const filtered = filter === 'ALL' ? leads : leads.filter((l) => l.status === filter);

  // Update KPIs
  const total = leads.length;
  const called = leads.filter((l) => l.status !== 'PENDING').length;
  const interested = leads.filter((l) => l.status === 'INTERESTED').length;
  const goalRate = Math.min(100, Math.round((called / 40) * 100));

  document.getElementById('kpiTotal').textContent = total;
  document.getElementById('kpiCalled').textContent = called;
  document.getElementById('kpiInterested').textContent = interested;
  document.getElementById('kpiGoalRate').textContent = `${goalRate}%`;

  if (filtered.length === 0) {
    leadListEl.innerHTML = `<p style="color:#68707A; text-align:center; padding:24px;">등록된 업체가 없습니다. 위에서 업체를 추가하거나 '+ 샘플 리스트 채우기'를 눌러보세요.</p>`;
    return;
  }

  const statusLabels = {
    PENDING: '⏳ 대기중',
    INTERESTED: '✅ 관심/미팅성사',
    CALLBACK: '🔄 재통화예약',
    REJECTED: '❌ 거절/종료'
  };

  leadListEl.innerHTML = filtered
    .map(
      (lead) => `
    <div class="lead-card status-${lead.status}">
      <div class="lead-main">
        <div class="lead-title-row">
          <span class="badge-seg ${lead.segment === '소상공인' ? 'local' : ''}">${lead.segment}</span>
          <strong>${lead.name}</strong>
          <span class="badge-status">${statusLabels[lead.status]}</span>
        </div>
        <div class="lead-meta">📞 ${lead.phone} · ⏰ 추천 콜타임: ${lead.bestTime}</div>
        ${lead.painPoint ? `<div class="lead-hook">💡 <strong>분석 훅:</strong> ${lead.painPoint}</div>` : ''}
        ${lead.note ? `<div class="lead-hook" style="background:#ECFDF5; color:#065F46;">📝 <strong>통화 결과:</strong> ${lead.note}</div>` : ''}
      </div>
      <div class="lead-btns">
        <button class="btn-primary-sm" onclick="openCallModal('${lead.id}')">📞 콜 &amp; 스크립트</button>
        <button class="btn-ghost-sm" onclick="deleteLead('${lead.id}')">삭제</button>
      </div>
    </div>
  `
    )
    .join('');
}

document.getElementById('leadForm').addEventListener('submit', (e) => {
  e.preventDefault();
  const newLead = {
    id: Date.now().toString(),
    name: document.getElementById('bizName').value.trim(),
    phone: document.getElementById('bizPhone').value.trim(),
    segment: document.getElementById('bizSegment').value,
    painPoint: document.getElementById('bizPainPoint').value.trim(),
    bestTime: document.getElementById('bestTimeSlot').value,
    status: 'PENDING',
    note: ''
  };
  leads.unshift(newLead);
  saveLeads();
  e.target.reset();
});

filterStatusEl.addEventListener('change', renderLeads);

window.deleteLead = function (id) {
  leads = leads.filter((l) => l.id !== id);
  saveLeads();
};

// Sample Data Loader
document.getElementById('loadSampleBtn').addEventListener('click', () => {
  const samples = [
    {
      id: 's1_' + Date.now(),
      name: '정자 바른체형 필라테스',
      phone: '031-712-8840',
      segment: '소상공인',
      painPoint: '플레이스 평점 4.9점이나 최근 2개월 신규 리뷰 감소, 체험권 쿠폰 미등록',
      bestTime: '14:00~16:30 (브레이크타임/한가한 시간)',
      status: 'PENDING',
      note: ''
    },
    {
      id: 's2_' + Date.now(),
      name: '어반그린 D2C 홈리빙',
      phone: '02-554-1920',
      segment: '프랜차이즈/기업',
      painPoint: '혁신의숲 기준 3040 여성 방문자 68%, 최근 프리A 투자 유치 후 신규 매체 테스트 중',
      bestTime: '10:00~11:30 (오전 오픈 직후)',
      status: 'PENDING',
      note: ''
    },
    {
      id: 's3_' + Date.now(),
      name: '분당 로스터리 카페 오크',
      phone: '031-708-3310',
      segment: '소상공인',
      painPoint: '오전 아메리카노 할인 이벤트 진행 중이나 반경 1km 직장인 홍보 채널 부재',
      bestTime: '14:00~16:30 (브레이크타임/한가한 시간)',
      status: 'PENDING',
      note: ''
    }
  ];
  leads = [...samples, ...leads];
  saveLeads();
});

// Call Modal Logic
const callModal = document.getElementById('callModal');

window.openCallModal = function (id) {
  const lead = leads.find((l) => l.id === id);
  if (!lead) return;
  activeLeadId = id;
  selectedOutcome = lead.status === 'PENDING' ? 'INTERESTED' : lead.status;

  document.getElementById('modalBadge').textContent = lead.segment;
  document.getElementById('modalBizName').textContent = lead.name;
  document.getElementById('modalPhone').textContent = lead.phone;
  document.getElementById('modalPainPoint').textContent = lead.painPoint || '등록된 사전 분석 메모가 없습니다.';
  document.getElementById('modalScript').textContent = generateScript(lead);
  document.getElementById('directDialLink').href = `tel:${lead.phone.replace(/[^0-9+]/g, '')}`;
  document.getElementById('modalNote').value = lead.note || '';

  updateOutcomeButtons();
  callModal.classList.remove('hidden');
};

function updateOutcomeButtons() {
  document.querySelectorAll('.outcome-btn').forEach((btn) => {
    btn.classList.toggle('selected', btn.dataset.status === selectedOutcome);
  });
}

document.querySelectorAll('.outcome-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    selectedOutcome = btn.dataset.status;
    updateOutcomeButtons();
  });
});

document.getElementById('copyScriptBtn').addEventListener('click', () => {
  const text = document.getElementById('modalScript').textContent;
  navigator.clipboard.writeText(text).then(() => {
    alert('콜드콜 스크립트가 클립보드에 복사되었습니다.');
  });
});

document.getElementById('closeModalBtn').addEventListener('click', () => {
  callModal.classList.add('hidden');
});

document.getElementById('saveOutcomeBtn').addEventListener('click', () => {
  const idx = leads.findIndex((l) => l.id === activeLeadId);
  if (idx !== -1) {
    leads[idx].status = selectedOutcome;
    leads[idx].note = document.getElementById('modalNote').value.trim();
    saveLeads();
  }
  callModal.classList.add('hidden');

  // Auto-advance to next PENDING lead for smooth 6-hour sprint
  const nextPending = leads.find((l) => l.status === 'PENDING');
  if (nextPending) {
    setTimeout(() => openCallModal(nextPending.id), 250);
  }
});

// CSV Export
document.getElementById('exportCsvBtn').addEventListener('click', () => {
  if (leads.length === 0) {
    alert('내보낼 데이터가 없습니다.');
    return;
  }
  const headers = ['구분', '업체명', '전화번호', '추천콜타임', '사전분석메모', '통화상태', '통화결과메모'];
  const rows = leads.map((l) => [
    l.segment,
    l.name,
    l.phone,
    l.bestTime,
    `"${(l.painPoint || '').replace(/"/g, '""')}"`,
    l.status,
    `"${(l.note || '').replace(/"/g, '""')}"`
  ]);
  const csvContent = '﻿' + [headers.join(','), ...rows.map((r) => r.join(','))].join('
');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `daangn_coldcall_report_${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(url);
});

// Initial Render
renderResearchHub();
renderLeads();
