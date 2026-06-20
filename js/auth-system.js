/* ============================================================
   TRIPPICK — AUTH SYSTEM  v2.0
   ★ 수정사항:
   1. 제한 로직: 검색창 → 플래닝(heroCta) 버튼으로 이동
   2. 모든 유효성 검사 제거 — ID: 하늘 / 비밀번호: 1234 으로 즉시 성공
   3. 3단계 건강 온보딩 (성별/나이/질병 → 슬라이더 → 테마)
   4. 로그인 후 대시보드 UI + 실시간 수정
   5. 결과 카드 뱃지/코인 안내 표시 (wellness-search.js와 연동)
   ============================================================ */
'use strict';

/* ────────────────────────────────────────────────────────────
   0. localStorage 키 상수
   ──────────────────────────────────────────────────────────── */
const AS_KEY = {
  USER:        'tp_user',
  HEALTH:      'tp_health',
  PLAN_LOG:    'tp_plan_log',   // ★ 플래닝 버튼 카운트 (검색 아님)
};

/* ────────────────────────────────────────────────────────────
   1. 상태 관리
   ──────────────────────────────────────────────────────────── */
const AuthState = {
  getUser()  { try { return JSON.parse(localStorage.getItem(AS_KEY.USER)); } catch { return null; } },
  setUser(u) { try { localStorage.setItem(AS_KEY.USER, JSON.stringify(u)); } catch {} },
  clearUser(){ try { localStorage.removeItem(AS_KEY.USER); } catch {} },
  isLoggedIn(){ return !!this.getUser(); },

  getHealth()  { try { return JSON.parse(localStorage.getItem(AS_KEY.HEALTH)); } catch { return null; } },
  setHealth(h) { try { localStorage.setItem(AS_KEY.HEALTH, JSON.stringify(h)); } catch {} },

  /* ★ 플래닝 버튼 카운트 (월 기준 리셋) */
  getPlanLog() {
    try {
      const raw = JSON.parse(localStorage.getItem(AS_KEY.PLAN_LOG));
      const month = this._month();
      if (!raw || raw.month !== month) return { count: 0, month };
      return raw;
    } catch { return { count: 0, month: this._month() }; }
  },
  incrementPlan() {
    const log = this.getPlanLog();
    log.count++;
    log.month = this._month();
    try { localStorage.setItem(AS_KEY.PLAN_LOG, JSON.stringify(log)); } catch {}
    return log.count;
  },
  _month() { const d = new Date(); return `${d.getFullYear()}-${d.getMonth()+1}`; },
};

/* ────────────────────────────────────────────────────────────
   2. 모달 헬퍼
   ──────────────────────────────────────────────────────────── */
function openModal(id) {
  const el = document.getElementById(id);
  if (!el) return;
  el.classList.add('as-open');
  document.body.style.overflow = 'hidden';
}
function closeModal(id) {
  const el = document.getElementById(id);
  if (el) el.classList.remove('as-open');
  if (!document.querySelector('.as-overlay.as-open')) {
    document.body.style.overflow = '';
  }
}

/* ────────────────────────────────────────────────────────────
   3. 모달 HTML 주입
   ──────────────────────────────────────────────────────────── */
function injectModals() {
  if (document.getElementById('as-limit-modal')) return;

  const html = `
  <!-- ① 비로그인 플래닝 제한 모달 -->
  <div class="as-overlay" id="as-limit-modal">
    <div class="as-modal">
      <div class="as-limit-body">
        <button class="as-close-btn" data-close="as-limit-modal"><i class="fas fa-times"></i></button>
        <span class="as-limit-icon">🔒</span>
        <p class="as-limit-title">
          원클릭 큐레이션 플래닝은<br/>비로그인 시 <strong>한 달에 총 3번</strong>만<br/>이용 가능합니다.
        </p>
        <p class="as-limit-desc">
          더 많은 맞춤 케어 플랜을 무제한으로 이용하고<br/>
          <strong style="color:#f59e0b;">⭐ 500 코인 리워드</strong>도 받아보시겠습니까?
        </p>
        <span class="as-limit-highlight">로그인 하시겠습니까?</span>
        <div class="as-limit-counter">
          <i class="fas fa-exclamation-triangle"></i>
          이번 달 사용 <span id="as-limit-used">3</span>/3회 소진
        </div>
        <button class="as-btn-primary" id="as-limit-login-btn">
          <i class="fas fa-sign-in-alt"></i> 로그인하러 가기
        </button>
        <button class="as-btn-secondary" data-close="as-limit-modal">다음에 하기</button>
      </div>
    </div>
  </div>

  <!-- ② 로그인 / 가입 모달 -->
  <div class="as-overlay" id="as-auth-modal">
    <div class="as-modal" style="position:relative;">
      <div class="as-auth-header">
        <button class="as-close-btn" data-close="as-auth-modal"><i class="fas fa-times"></i></button>
        <div class="as-auth-logo">✈ Trip<span class="accent">Pick</span></div>
        <p class="as-auth-tagline">건강한 여행의 시작</p>
      </div>
      <div class="as-tab-row">
        <button class="as-tab-btn active" id="as-login-tab-btn">로그인</button>
        <button class="as-tab-btn" id="as-signup-tab-btn">회원가입</button>
      </div>
      <div class="as-auth-body">

        <!-- 로그인 폼 -->
        <form class="as-form" id="as-login-form" autocomplete="off">
          <div class="as-field">
            <i class="fas fa-user"></i>
            <input type="text" id="as-login-id" placeholder="닉네임 — 하늘 또는 비워도 OK" autocomplete="off" />
          </div>
          <div class="as-field">
            <i class="fas fa-lock"></i>
            <input type="password" id="as-login-pw" placeholder="비밀번호: 1234" autocomplete="off" />
          </div>
          <p class="as-pw-hint">💡 비밀번호 <strong>1234</strong> 만 입력하면 즉시 로그인!</p>
          <button type="submit" class="as-btn-primary" style="margin-top:6px;">
            <i class="fas fa-sign-in-alt"></i> 로그인
          </button>
          <div class="as-divider">또는 간편 로그인</div>
          <div class="as-social-row">
            <button type="button" class="as-social-btn"><i class="fas fa-comment" style="color:#FEE500;"></i> 카카오</button>
            <button type="button" class="as-social-btn"><i class="fab fa-google" style="color:#EA4335;"></i> Google</button>
            <button type="button" class="as-social-btn"><i class="fab fa-apple"></i> Apple</button>
          </div>
        </form>

        <!-- 회원가입 폼 -->
        <form class="as-form as-hidden" id="as-signup-form" autocomplete="off">
          <div class="as-field">
            <i class="fas fa-user"></i>
            <input type="text" id="as-signup-nick" placeholder="닉네임 — 하늘 또는 비워도 OK" autocomplete="off" />
          </div>
          <div class="as-field">
            <i class="fas fa-lock"></i>
            <input type="password" id="as-signup-pw" placeholder="비밀번호: 1234" autocomplete="off" />
          </div>
          <p class="as-pw-hint">💡 비밀번호 <strong>1234</strong> 만 입력하면 즉시 가입!</p>
          <button type="submit" class="as-btn-primary" style="margin-top:6px;">
            <i class="fas fa-user-plus"></i> 회원가입
          </button>
          <div class="as-divider">또는 간편 가입</div>
          <div class="as-social-row">
            <button type="button" class="as-social-btn"><i class="fas fa-comment" style="color:#FEE500;"></i> 카카오</button>
            <button type="button" class="as-social-btn"><i class="fab fa-google" style="color:#EA4335;"></i> Google</button>
            <button type="button" class="as-social-btn"><i class="fab fa-apple"></i> Apple</button>
          </div>
        </form>

      </div>
    </div>
  </div>

  <!-- ③ 건강 온보딩 모달 (3단계) -->
  <div class="as-overlay" id="as-health-modal">
    <div class="as-modal">
      <div class="as-health-header">
        <div class="as-health-step-bar">
          <div class="as-step-dot active" id="as-sdot-1"></div>
          <div class="as-step-dot" id="as-sdot-2"></div>
          <div class="as-step-dot" id="as-sdot-3"></div>
        </div>
        <div class="as-health-step-label" id="as-health-step-label">STEP 1 / 3</div>
        <div class="as-health-title" id="as-health-title">기본 바이오 데이터</div>
        <div class="as-health-subtitle" id="as-health-subtitle">성별, 나이, 보유 질환을 입력해주세요</div>
      </div>

      <!-- STEP 1 -->
      <div class="as-health-body" id="as-hstep-1">
        <div class="as-section">
          <span class="as-label">성별</span>
          <div class="as-gender-row">
            <button type="button" class="as-gender-btn" data-gender="male">👨 남성</button>
            <button type="button" class="as-gender-btn" data-gender="female">👩 여성</button>
          </div>
        </div>
        <div class="as-section">
          <span class="as-label">나이</span>
          <input type="number" class="as-age-input" id="as-age-input"
            placeholder="나이를 입력하세요 (예: 28)" min="1" max="120" />
        </div>
        <div class="as-section">
          <span class="as-label">현재 보유 질환 (복수 선택 가능)</span>
          <div class="as-disease-grid">
            <div class="as-disease-chip" data-disease="당뇨">🩺 당뇨</div>
            <div class="as-disease-chip" data-disease="고혈압">❤️ 고혈압</div>
            <div class="as-disease-chip" data-disease="고지혈증">🩸 고지혈증</div>
            <div class="as-disease-chip" data-disease="관절염">🦴 관절염</div>
            <div class="as-disease-chip" data-disease="알레르기">🤧 알레르기</div>
            <div class="as-disease-chip" data-disease="없음">✅ 없음</div>
          </div>
          <input type="text" class="as-disease-other" id="as-disease-other"
            placeholder="기타 질병 직접 입력 (예: 갑상선 기능 저하)" />
        </div>
      </div>

      <!-- STEP 2 -->
      <div class="as-health-body as-hidden" id="as-hstep-2">
        <div class="as-section">
          <div class="as-slider-item-label">
            <span>⚡ 현재 피로도</span>
            <span class="as-slider-val-badge" id="as-fatigue-badge">50</span>
          </div>
          <input type="range" class="as-slider" id="as-fatigue-slider" min="1" max="100" value="50" />
          <div class="as-slider-value-display">
            <span class="as-fatigue-emoji" id="as-fatigue-emoji">😐</span>
            <div>
              <span class="as-slider-num" id="as-fatigue-num">50</span>
              <span class="as-slider-label-txt">/100</span>
            </div>
            <span class="as-slider-label-txt" id="as-fatigue-text">보통</span>
          </div>
        </div>
        <div class="as-section" style="margin-top:24px;">
          <div class="as-slider-item-label">
            <span>🧠 현재 스트레스</span>
            <span class="as-slider-val-badge" id="as-stress-badge">50</span>
          </div>
          <input type="range" class="as-slider" id="as-stress-slider" min="1" max="100" value="50" />
          <div class="as-slider-value-display">
            <span class="as-fatigue-emoji" id="as-stress-emoji">😐</span>
            <div>
              <span class="as-slider-num" id="as-stress-num">50</span>
              <span class="as-slider-label-txt">/100</span>
            </div>
            <span class="as-slider-label-txt" id="as-stress-text">보통</span>
          </div>
        </div>
      </div>

      <!-- STEP 3 -->
      <div class="as-health-body as-hidden" id="as-hstep-3">
        <div class="as-section">
          <span class="as-label">관심 웰니스 테마 (최대 3개 선택)</span>
          <div class="as-theme-grid">
            <div class="as-theme-chip" data-theme="당뇨"><span class="tc-emoji">🩺</span>당뇨 케어</div>
            <div class="as-theme-chip" data-theme="고혈압"><span class="tc-emoji">❤️</span>고혈압 케어</div>
            <div class="as-theme-chip" data-theme="다이어트"><span class="tc-emoji">🏃‍♂️</span>다이어트</div>
            <div class="as-theme-chip" data-theme="건강식"><span class="tc-emoji">🍃</span>건강식/디톡스</div>
            <div class="as-theme-chip" data-theme="번아웃"><span class="tc-emoji">🧘</span>번아웃 케어</div>
            <div class="as-theme-chip" data-theme="피로회복"><span class="tc-emoji">👀</span>피로 회복</div>
            <div class="as-theme-chip" data-theme="머슬업"><span class="tc-emoji">💪</span>머슬 업</div>
            <div class="as-theme-chip" data-theme="슬립케어"><span class="tc-emoji">🌙</span>슬립 케어</div>
          </div>
          <p class="as-theme-limit-notice" id="as-theme-notice">최대 3개까지 선택할 수 있어요</p>
        </div>
      </div>

      <div class="as-health-footer">
        <button type="button" class="as-btn-back as-hidden" id="as-health-back">
          <i class="fas fa-arrow-left"></i>
        </button>
        <button type="button" class="as-btn-primary" id="as-health-next" style="flex:1;">
          다음 단계 <i class="fas fa-arrow-right"></i>
        </button>
      </div>
    </div>
  </div>
  `;

  const wrap = document.createElement('div');
  wrap.innerHTML = html.trim();
  while (wrap.firstChild) document.body.appendChild(wrap.firstChild);
}

/* ────────────────────────────────────────────────────────────
   4. 온보딩 상태
   ──────────────────────────────────────────────────────────── */
let _pendingUser  = null;
let _isEditMode   = false;
let _currentStep  = 1;
let _draft = { gender:'', age:'', diseases:[], diseaseOther:'', fatigue:50, stress:50, themes:[] };

const STEP_META = {
  1: { label:'STEP 1 / 3', title:'기본 바이오 데이터',     sub:'성별, 나이, 보유 질환을 입력해주세요' },
  2: { label:'STEP 2 / 3', title:'정밀 컨디션 입력',        sub:'피로도와 스트레스를 드래그로 설정해주세요' },
  3: { label:'STEP 3 / 3', title:'맞춤 웰니스 테마 선택',  sub:'최대 3개까지 선택할 수 있어요' },
};

function goToStep(step) {
  _currentStep = step;
  const m = STEP_META[step];
  document.getElementById('as-health-step-label').textContent = m.label;
  document.getElementById('as-health-title').textContent      = m.title;
  document.getElementById('as-health-subtitle').textContent   = m.sub;
  [1,2,3].forEach(i => {
    document.getElementById(`as-sdot-${i}`)?.classList.toggle('active', i <= step);
    document.getElementById(`as-hstep-${i}`)?.classList.toggle('as-hidden', i !== step);
  });
  document.getElementById('as-health-back')?.classList.toggle('as-hidden', step === 1);
  const nextBtn = document.getElementById('as-health-next');
  if (nextBtn) {
    nextBtn.innerHTML = step === 3
      ? (_isEditMode ? '<i class="fas fa-save"></i> 저장하기' : '<i class="fas fa-check"></i> 완료하기')
      : '다음 단계 <i class="fas fa-arrow-right"></i>';
  }
}

/* ────────────────────────────────────────────────────────────
   5. 슬라이더 유틸
   ──────────────────────────────────────────────────────────── */
function lvLabel(v) {
  if (v <= 30) return { emoji:'😊', text:'양호' };
  if (v <= 60) return { emoji:'😐', text:'보통' };
  if (v <= 80) return { emoji:'😓', text:'피로' };
  return { emoji:'😵', text:'심각' };
}
function bindSlider(sid, nid, bid, eid, tid) {
  const s = document.getElementById(sid); if (!s) return;
  const update = () => {
    const v   = +s.value;
    const pct = ((v-1)/99*100).toFixed(1)+'%';
    s.style.setProperty('--val', pct);
    const lbl = lvLabel(v);
    if (document.getElementById(nid)) document.getElementById(nid).textContent = v;
    if (document.getElementById(bid)) document.getElementById(bid).textContent = v;
    if (document.getElementById(eid)) document.getElementById(eid).textContent = lbl.emoji;
    if (document.getElementById(tid)) document.getElementById(tid).textContent = lbl.text;
  };
  s.addEventListener('input', update);
  update();
}

/* ────────────────────────────────────────────────────────────
   6. 온보딩 이벤트 바인딩 (주입 후 1회만)
   ──────────────────────────────────────────────────────────── */
function bindHealthModal() {
  /* 성별 */
  document.querySelectorAll('.as-gender-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      document.querySelectorAll('.as-gender-btn').forEach(b => b.classList.remove('selected'));
      btn.classList.add('selected');
      _draft.gender = btn.dataset.gender;
    });
  });

  /* 질병 칩 */
  document.querySelectorAll('.as-disease-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      const d = chip.dataset.disease;
      if (d === '없음') {
        document.querySelectorAll('.as-disease-chip').forEach(c => c.classList.remove('selected'));
        chip.classList.add('selected');
        _draft.diseases = ['없음'];
      } else {
        document.querySelector('.as-disease-chip[data-disease="없음"]')?.classList.remove('selected');
        chip.classList.toggle('selected');
        _draft.diseases = [...document.querySelectorAll('.as-disease-chip.selected')]
          .map(c => c.dataset.disease).filter(x => x !== '없음');
      }
    });
  });

  /* 슬라이더 */
  bindSlider('as-fatigue-slider','as-fatigue-num','as-fatigue-badge','as-fatigue-emoji','as-fatigue-text');
  bindSlider('as-stress-slider', 'as-stress-num', 'as-stress-badge', 'as-stress-emoji', 'as-stress-text');

  /* 테마 칩 (최대 3개) */
  document.querySelectorAll('.as-theme-chip').forEach(chip => {
    chip.addEventListener('click', () => {
      if (chip.classList.contains('disabled')) return;
      const sel = document.querySelectorAll('.as-theme-chip.selected').length;
      if (!chip.classList.contains('selected') && sel >= 3) {
        const n = document.getElementById('as-theme-notice');
        if (n) { n.textContent = '⚠️ 최대 3개까지만 선택 가능해요!'; n.style.color = '#ef4444';
          setTimeout(() => { n.textContent = '최대 3개까지 선택할 수 있어요'; n.style.color = ''; }, 2000); }
        return;
      }
      chip.classList.toggle('selected');
      const newSel = document.querySelectorAll('.as-theme-chip.selected').length;
      document.querySelectorAll('.as-theme-chip:not(.selected)').forEach(c =>
        c.classList.toggle('disabled', newSel >= 3));
      _draft.themes = [...document.querySelectorAll('.as-theme-chip.selected')].map(c => c.dataset.theme);
    });
  });

  /* 뒤로 */
  document.getElementById('as-health-back')?.addEventListener('click', () => {
    if (_currentStep > 1) goToStep(_currentStep - 1);
  });

  /* 다음/완료 */
  document.getElementById('as-health-next')?.addEventListener('click', () => {
    if (_currentStep === 1) {
      _draft.age          = document.getElementById('as-age-input')?.value || '';
      _draft.diseaseOther = document.getElementById('as-disease-other')?.value || '';
      if (!_draft.gender)            { showAsToast('성별을 선택해주세요!'); return; }
      if (!_draft.age || +_draft.age < 1){ showAsToast('나이를 입력해주세요!'); return; }
      goToStep(2);

    } else if (_currentStep === 2) {
      _draft.fatigue = +document.getElementById('as-fatigue-slider')?.value || 50;
      _draft.stress  = +document.getElementById('as-stress-slider')?.value  || 50;
      goToStep(3);

    } else {
      _draft.themes = [...document.querySelectorAll('.as-theme-chip.selected')].map(c => c.dataset.theme);
      if (_draft.themes.length === 0) { showAsToast('최소 1개 테마를 선택해주세요!'); return; }

      AuthState.setHealth({ ..._draft });
      closeModal('as-health-modal');

      if (_isEditMode) {
        renderDashboard();
        showAsToast('✅ 건강 데이터가 업데이트되었습니다!');
      } else {
        if (_pendingUser) { AuthState.setUser(_pendingUser); _pendingUser = null; }
        onLoginSuccess();
      }
    }
  });
}

/* ────────────────────────────────────────────────────────────
   7. 온보딩 열기 ★ → onboarding.js TripPickOnboardingOpen으로 위임
   ──────────────────────────────────────────────────────────── */
function openHealthOnboarding(editMode) {
  /* onboarding.js가 로드됐으면 새 5단계 모달 사용 */
  if (typeof window.TripPickOnboardingOpen === 'function') {
    window.TripPickOnboardingOpen(
      !!editMode,
      _pendingUser,
      function onHealthComplete(healthData) {
        /* 완료 콜백 — auth-system 흐름과 동일하게 처리 */
        AuthState.setHealth(healthData);
        if (editMode) {
          renderDashboard();
          showAsToast('✅ 건강 데이터가 업데이트되었습니다!');
        } else {
          if (_pendingUser) { AuthState.setUser(_pendingUser); _pendingUser = null; }
          onLoginSuccess();
        }
      }
    );
    return;
  }

  /* ── fallback: 구 3단계 모달 ── */
  _isEditMode = !!editMode;
  const ex = AuthState.getHealth();
  if (_isEditMode && ex) {
    _draft = { ...ex };
    document.querySelectorAll('.as-gender-btn').forEach(b =>
      b.classList.toggle('selected', b.dataset.gender === _draft.gender));
    const ageEl = document.getElementById('as-age-input');
    if (ageEl) ageEl.value = _draft.age || '';
    document.querySelectorAll('.as-disease-chip').forEach(c =>
      c.classList.toggle('selected', (_draft.diseases||[]).includes(c.dataset.disease)));
    const oEl = document.getElementById('as-disease-other');
    if (oEl) oEl.value = _draft.diseaseOther || '';
    ['as-fatigue-slider','as-stress-slider'].forEach((id, i) => {
      const el = document.getElementById(id);
      if (el) { el.value = i === 0 ? (_draft.fatigue||50) : (_draft.stress||50); el.dispatchEvent(new Event('input')); }
    });
    document.querySelectorAll('.as-theme-chip').forEach(c => c.classList.remove('selected','disabled'));
    (_draft.themes||[]).forEach(t => {
      document.querySelector(`.as-theme-chip[data-theme="${t}"]`)?.classList.add('selected');
    });
  } else {
    _draft = { gender:'', age:'', diseases:[], diseaseOther:'', fatigue:50, stress:50, themes:[] };
    document.querySelectorAll('.as-gender-btn, .as-disease-chip, .as-theme-chip')
      .forEach(el => el.classList.remove('selected','disabled'));
    const ageEl = document.getElementById('as-age-input'); if (ageEl) ageEl.value = '';
    const oEl   = document.getElementById('as-disease-other'); if (oEl) oEl.value = '';
    ['as-fatigue-slider','as-stress-slider'].forEach(id => {
      const el = document.getElementById(id);
      if (el) { el.value = 50; el.dispatchEvent(new Event('input')); }
    });
  }
  goToStep(1);
  openModal('as-health-modal');
}

/* ────────────────────────────────────────────────────────────
   8. ★ 인증 — ID: 하늘 / 비밀번호: 1234 으로 즉시 성공
   ──────────────────────────────────────────────────────────── */
function handleLogin(idVal, pw) {
  /* ★ 비밀번호 1234 하나만 있으면 즉시 성공 */
  if (pw !== '1234') {
    showAsToast('⚠️ 비밀번호 1234를 입력하면 즉시 로그인!');
    return;
  }

  /* ID가 비어있으면 '하늘' 닉네임으로 고정 */
  const safeId = idVal.trim() || '하늘';

  /* 저장된 유저에서 매칭 (없으면 자동 생성) */
  let users = [];
  try { users = JSON.parse(localStorage.getItem('tp_users') || '[]'); } catch {}
  let user = users.find(u => u.id === safeId || u.email === safeId || u.nickname === safeId);

  if (!user) {
    /* 처음 로그인 시 자동 계정 생성 */
    user = { id: safeId, email: safeId, nickname: safeId, pw:'1234', coin:500, joinedAt:Date.now() };
    users.push(user);
    try { localStorage.setItem('tp_users', JSON.stringify(users)); } catch {}
  }

  /* ── 유저 객체에 저장된 건강 데이터 복원 (로그아웃 후 재로그인 시) ── */
  if (user.health && !AuthState.getHealth()) {
    try { AuthState.setHealth(user.health); } catch {}
  }

  const needOnboarding = !AuthState.getHealth();
  if (needOnboarding) {
    _pendingUser = user;
    closeModal('as-auth-modal');
    openHealthOnboarding(false);
  } else {
    AuthState.setUser(user);
    closeModal('as-auth-modal');
    onLoginSuccess();
  }
}

function handleSignup(nick, idVal, pw) {
  /* ★ 비밀번호 1234 하나만 있으면 닉네임·이메일 모두 비어있어도 즉시 가입 */
  if (pw !== '1234') {
    showAsToast('⚠️ 비밀번호 1234를 입력하면 즉시 가입됩니다!');
    return;
  }
  /* 아무것도 안 입력해도 '하늘' 닉네임으로 고정 */
  const nickname = nick.trim() || idVal.trim() || '하늘';
  const safeId   = idVal.trim() || nickname;

  const user = {
    id: safeId,
    email: safeId,
    nickname,
    pw: '1234',
    coin: 500,
    joinedAt: Date.now(),
  };

  let users = [];
  try { users = JSON.parse(localStorage.getItem('tp_users') || '[]'); } catch {}
  users = users.filter(u => u.email !== idVal);
  users.push(user);
  try { localStorage.setItem('tp_users', JSON.stringify(users)); } catch {}

  _pendingUser = user;
  closeModal('as-auth-modal');
  openHealthOnboarding(false);
}

/* ────────────────────────────────────────────────────────────
   9. 로그인 성공 후 처리
   ──────────────────────────────────────────────────────────── */
/* ────────────────────────────────────────────────────────────
   상태바 코인 뱃지 업데이트
   ──────────────────────────────────────────────────────────── */
function updateSbCoin() {
  const badge  = document.getElementById('sbCoinBadge');
  const numEl  = document.getElementById('sbCoinNum');
  if (!badge || !numEl) return;
  const user = AuthState.getUser();
  if (user) {
    numEl.textContent  = (user.coin || 500).toLocaleString();
    badge.style.display = 'flex';
  } else {
    badge.style.display = 'none';
  }
}

function onLoginSuccess() {
  const user = AuthState.getUser();
  if (!user) return;
  renderDashboard();
  updatePlanBanner();
  updateSbCoin();

  /* ── ① 히어로 잠금 강제 해제 ──────────────────────────────────
     회원가입/로그인은 히어로 화면 위에서도 발생할 수 있으므로
     _heroUnlock → _revealUI 순서로 무조건 실행하여
     앱 메인 UI가 반드시 노출되도록 보장한다.               */
  if (typeof window._heroUnlock === 'function') {
    try { window._heroUnlock(); } catch (e) { /* 이미 해제됐으면 무시 */ }
  }
  if (typeof window._revealUI === 'function') {
    try { window._revealUI(); } catch (e) { /* 이미 노출됐으면 무시 */ }
  }

  /* ── ② 플래닝 탭으로 강제 전환 ────────────────────────────────
     회원가입 완료 후 사용자를 플래닝 탭으로 즉시 이동시킨다.
     switchFn 이 등록되지 않은 극히 드문 타이밍 방어를 위해
     100 ms 후에도 재시도(retry)한다.                       */
  const doSwitch = () => {
    const switchFn = window._appSwitchTab || window._switchTabExternal || null;
    if (typeof switchFn === 'function') {
      switchFn('plan');
      return true;
    }
    return false;
  };

  if (!doSwitch()) {
    /* switchFn 이 아직 등록 안 됐을 경우 최대 10회 재시도 */
    let retries = 0;
    const retry = setInterval(() => {
      if (doSwitch() || ++retries >= 10) clearInterval(retry);
    }, 100);
  }

  showAsToast(`🎉 환영합니다, ${user.nickname}님! ⭐ +500 코인 적립`);
}

/* ────────────────────────────────────────────────────────────
   9-B. 로그아웃 — 완전 초기화 후 페이지 재시작
   ──────────────────────────────────────────────────────────── */
function handleLogout() {

  /* ══════════════════════════════════════════════════════════
     STEP 0 ─ 로그아웃 전, 현재 유저의 건강 데이터를 tp_users에 백업
     tp_health는 삭제되지만 tp_users[].health 로 유지됨
  ══════════════════════════════════════════════════════════ */
  try {
    const currentUser = AuthState.getUser();
    const currentHealth = AuthState.getHealth();
    if (currentUser && currentHealth) {
      let users = JSON.parse(localStorage.getItem('tp_users') || '[]');
      const idx = users.findIndex(u => u.id === currentUser.id);
      if (idx !== -1) {
        users[idx].health = currentHealth;   // 건강 데이터 유저 객체 안에 보존
        users[idx].coin   = currentUser.coin || users[idx].coin || 500;
        localStorage.setItem('tp_users', JSON.stringify(users));
      }
    }
  } catch {}

  /* ══════════════════════════════════════════════════════════
     STEP 1 ─ localStorage 선택 삭제
     보존 목록: 테마 설정 · 회원 DB (tp_users)
  ══════════════════════════════════════════════════════════ */
  const KEEP_KEYS = ['trippick-theme', 'tp_users'];
  const allKeys = [];
  try {
    for (let i = 0; i < localStorage.length; i++) {
      allKeys.push(localStorage.key(i));
    }
    allKeys.forEach(k => {
      if (!KEEP_KEYS.includes(k)) {
        try { localStorage.removeItem(k); } catch {}
      }
    });
  } catch {}

  /* ══════════════════════════════════════════════════════════
     STEP 2 ─ sessionStorage 전체 삭제
  ══════════════════════════════════════════════════════════ */
  try { sessionStorage.clear(); } catch {}

  /* ══════════════════════════════════════════════════════════
     STEP 3 ─ 앱 전역 상태 변수 완전 초기화
     (플래닝 결과·인원수·출발지·목적지·날짜 등)
  ══════════════════════════════════════════════════════════ */
  const GLOBAL_RESET = [
    'currentMembers',        // 인원수 단일 진실 공급원
    'currentDeparture',      // 출발지
    'currentDestination',    // 목적지
    '_ccpCount',             // 휠 피커 내부 인원 카운트
    '_tripDateStart',        // 여행 시작일
    '_tripDateEnd',          // 여행 종료일
    '_selectedTier',         // 예산 등급
    '_tripMap',              // Leaflet 지도 인스턴스
    '_lastPlanData',         // 마지막 생성된 플랜 데이터
  ];
  GLOBAL_RESET.forEach(key => {
    try { window[key] = null; } catch {}
  });

  /* currentCompanionCount는 defineProperty로 감싸져 있으므로 내부값 직접 초기화 */
  try { window._ccpCount = null; } catch {}

  /* ══════════════════════════════════════════════════════════
     STEP 4 ─ 플래닝 결과 DOM 완전 초기화
     (이전 사용자의 일정 카드·대시보드 잔재 제거)
  ══════════════════════════════════════════════════════════ */
  /* 결과 콘텐츠 영역 → 빈 안내 메시지로 복원 */
  const resultContent = document.getElementById('result-content');
  if (resultContent) {
    resultContent.innerHTML = `
      <div class="result-empty">
        <i class="fas fa-map-marked-alt"></i>
        <p>목적지·동행·테마·날짜<br />를 선택하고<br /><strong>플랜 생성하기</strong>를 눌러보세요!</p>
        <div class="result-empty-tips">
          <span>🎲 랜덤 여행은 <b>미스터리 트립</b> 클릭!</span>
        </div>
      </div>`;
  }

  /* 결과 타이틀 · 뱃지 초기화 */
  const resultTitle = document.getElementById('result-title');
  if (resultTitle) resultTitle.textContent = '여행 플랜';
  const resultBadge = document.getElementById('result-badge');
  if (resultBadge) resultBadge.textContent = '';

  /* 결과 액션 버튼 숨김 */
  const resultActions = document.getElementById('result-actions');
  if (resultActions) resultActions.style.display = 'none';

  /* 지도 섹션 숨김 */
  const mapSection = document.getElementById('map-section');
  if (mapSection) mapSection.style.display = 'none';

  /* 플로우 패널 비우기 */
  const flowPanel = document.getElementById('flow-panel');
  if (flowPanel) flowPanel.innerHTML = '';

  /* result-budget-dashboard 숨김 및 초기화 */
  const rbd = document.getElementById('result-budget-dashboard');
  if (rbd) rbd.style.display = 'none';

  /* 폼 상단 preview 대시보드 수치 초기화 */
  ['bd-transport','bd-food','bd-accom','bd-grand'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.textContent = '₩ —';
  });
  ['bd-seg-transport','bd-seg-food','bd-seg-accom'].forEach(id => {
    const el = document.getElementById(id);
    if (el) el.style.width = '0%';
  });

  /* 출발지·목적지 표시 텍스트 초기화 */
  const originDisplay = document.getElementById('plan-origin-display');
  const destDisplay   = document.getElementById('plan-dest-display');
  if (originDisplay) { originDisplay.textContent = '선택'; originDisplay.classList.add('placeholder'); }
  if (destDisplay)   { destDisplay.textContent   = '선택'; destDisplay.classList.add('placeholder'); }

  /* 동행 인원 칩 선택 해제 + 인원 패널 숨김 */
  document.querySelectorAll('#companion-chips .chip').forEach(c => c.classList.remove('selected'));
  const ccPanel = document.getElementById('companion-count-panel');
  if (ccPanel) { ccPanel.classList.remove('open'); ccPanel.setAttribute('aria-hidden','true'); }

  /* 테마 칩 선택 해제 */
  document.querySelectorAll('#theme-chips .chip').forEach(c => c.classList.remove('selected'));

  /* 이동 성향 토글 → 기본값(자차)으로 초기화 */
  window.currentMobilityStyle = 'car';
  const _mobCar = document.getElementById('mob-car');
  const _mobTransit = document.getElementById('mob-transit');
  if (_mobCar)     { _mobCar.classList.add('active');    _mobCar.setAttribute('aria-pressed','true');  }
  if (_mobTransit) { _mobTransit.classList.remove('active'); _mobTransit.setAttribute('aria-pressed','false'); }

  /* 커스텀 테마 칩 제거 */
  const customChips = document.getElementById('theme-custom-chips');
  if (customChips) customChips.innerHTML = '';

  /* 날짜 표시 초기화 */
  const dateStartDisplay = document.getElementById('date-start-display');
  const dateEndDisplay   = document.getElementById('date-end-display');
  if (dateStartDisplay) dateStartDisplay.textContent = '날짜 선택';
  if (dateEndDisplay)   dateEndDisplay.textContent   = '날짜 선택';
  const nightsBadge = document.getElementById('date-nights-badge');
  if (nightsBadge) nightsBadge.style.display = 'none';

  /* ══════════════════════════════════════════════════════════
     STEP 5 ─ 뒤로가기 버튼으로 이전 상태 노출 차단
     history 스택을 현재 위치로 덮어써 뒤로가기 무력화
  ══════════════════════════════════════════════════════════ */
  try {
    history.replaceState(null, '', location.href);
    history.pushState(null, '', location.href);
    window.addEventListener('popstate', function onPopstate() {
      history.pushState(null, '', location.href);
    });
  } catch {}

  /* ══════════════════════════════════════════════════════════
     STEP 6 ─ 페이지 완전 새로고침 (가장 확실한 초기화)
     토스트를 짧게 보여준 후 reload 실행
  ══════════════════════════════════════════════════════════ */
  showAsToast('👋 로그아웃 되었습니다. 안전하게 초기화됩니다…');
  setTimeout(() => {
    window.location.reload();
  }, 900);
}

/* 외부 공개 (다른 모듈에서 강제 로그아웃이 필요한 경우) */
window.tpLogout = handleLogout;

/* ────────────────────────────────────────────────────────────
   10. 대시보드 렌더링
   ──────────────────────────────────────────────────────────── */
function renderDashboard() {
  const user   = AuthState.getUser();
  const health = AuthState.getHealth();
  const wrap   = document.getElementById('mypageWrap');
  if (!wrap) return;

  if (!user) {
    wrap.innerHTML = buildAuthScreenHTML();
    bindAuthForms();
    return;
  }

  const fatigue  = health?.fatigue  ?? 50;
  const stress   = health?.stress   ?? 50;
  const avgLevel = Math.round((fatigue + stress) / 2);
  const gaugeEmoji = avgLevel > 80 ? '❤️' : avgLevel > 60 ? '💛' : '💚';

  const bioChips = [];
  if (health?.gender) bioChips.push(health.gender === 'male' ? '👨 남성' : '👩 여성');
  if (health?.age)    bioChips.push(`🎂 ${health.age}세`);
  (health?.diseases || []).filter(d => d !== '없음').forEach(d => bioChips.push(`🩺 ${d}`));
  if (health?.diseaseOther) bioChips.push(`📝 ${health.diseaseOther}`);

  const themeEmojis = {
    '당뇨':'🩺','고혈압':'❤️','다이어트':'🏃‍♂️','건강식':'🍃',
    '번아웃':'🧘','피로회복':'👀','머슬업':'💪','슬립케어':'🌙',
  };
  const themeBadgesHTML = (health?.themes || [])
    .map(t => `<div class="as-theme-badge-item">${themeEmojis[t]||'✨'} ${t}</div>`)
    .join('');

  const fgClass = fatigue > 80 ? 'level-high' : fatigue > 60 ? 'level-mid' : '';
  const sgClass = stress  > 80 ? 'level-high' : stress  > 60 ? 'level-mid' : '';

  wrap.innerHTML = `
    <div class="as-dashboard">

      <div class="as-dash-header">
        <div class="as-dash-welcome">안녕하세요!</div>
        <div class="as-dash-nickname">
          <span class="nick-accent">${user.nickname}</span>님 환영합니다 🎉
        </div>
        <div class="as-dash-bio-row">
          ${bioChips.map(c => `<div class="as-bio-chip">${c}</div>`).join('') || '<div class="as-bio-chip">프로필 미완성</div>'}
        </div>
      </div>

      <div class="as-fatigue-card">
        <div class="as-fatigue-card-header">
          <div class="as-fatigue-card-title">${gaugeEmoji} 현재 컨디션 게이지</div>
          <span class="as-fatigue-pct">${avgLevel}%</span>
        </div>
        <div style="margin-bottom:6px;font-size:0.72rem;color:var(--as-text-muted);">⚡ 피로도 ${fatigue}</div>
        <div class="as-gauge-track">
          <div class="as-gauge-fill ${fgClass}" style="width:${fatigue}%;"></div>
        </div>
        <div style="margin:10px 0 6px;font-size:0.72rem;color:var(--as-text-muted);">🧠 스트레스 ${stress}</div>
        <div class="as-gauge-track">
          <div class="as-gauge-fill ${sgClass}" style="width:${stress}%;"></div>
        </div>
        <div class="as-gauge-labels" style="margin-top:8px;">
          <span>쾌적 😊</span><span>보통 😐</span><span>피로 😓</span><span>위험 😵</span>
        </div>
      </div>

      <div class="as-theme-badges-card">
        <div class="as-card-title"><i class="fas fa-heartbeat" style="color:#43CFBB;"></i> 나의 핵심 웰니스 테마</div>
        <div class="as-theme-badge-row">
          ${themeBadgesHTML || '<span style="color:var(--as-text-muted);font-size:0.8rem;">아직 설정되지 않았어요</span>'}
        </div>
      </div>

      <div class="as-edit-card">
        <div class="as-edit-card-info">
          <div class="as-edit-card-title">내 건강 상태 수정하기</div>
          <div class="as-edit-card-sub">피로도·테마를 언제든지 변경할 수 있어요</div>
        </div>
        <button class="as-edit-btn" id="as-open-edit-health">
          <i class="fas fa-edit"></i> 수정
        </button>
      </div>

      <button class="as-logout-btn" id="as-logout-btn">
        <i class="fas fa-sign-out-alt"></i> 로그아웃
      </button>

    </div>
  `;

  document.getElementById('as-open-edit-health')?.addEventListener('click', () => openHealthOnboarding(true));
  document.getElementById('as-logout-btn')?.addEventListener('click', () => {
    handleLogout();
  });
}

/* ────────────────────────────────────────────────────────────
   11. 마이페이지 폼 HTML (비로그인)
   ──────────────────────────────────────────────────────────── */
function buildAuthScreenHTML() {
  return `
    <div class="auth-screen" id="authScreen">
      <div class="auth-logo">
        <span class="logo-icon">✈</span>
        <span>Trip<span class="accent">Pick</span></span>
      </div>
      <p class="auth-tagline">더 스마트한 웰니스 여행의 시작</p>
      <div class="auth-tabs">
        <button class="auth-tab-btn active" id="authLoginTab">로그인</button>
        <button class="auth-tab-btn" id="authSignupTab">회원가입</button>
      </div>

      <form class="auth-form" id="loginForm" autocomplete="off">
        <div class="auth-field">
          <i class="fas fa-user"></i>
          <input type="text" id="mp-login-id" placeholder="닉네임 — 하늘 또는 비워도 OK" autocomplete="off" />
        </div>
        <div class="auth-field">
          <i class="fas fa-lock"></i>
          <input type="password" id="mp-login-pw" placeholder="비밀번호: 1234" autocomplete="off" />
        </div>
        <p style="font-size:0.7rem;color:#43CFBB;text-align:center;margin:-2px 0 8px;font-weight:700;">
          💡 비밀번호 <strong>1234</strong> 만 입력하면 즉시 로그인!
        </p>
        <button type="submit" class="btn-auth-primary">로그인</button>
        <p class="auth-divider"><span>또는 간편 로그인</span></p>
        <div class="social-auth">
          <button type="button" class="social-btn kakao"><i class="fas fa-comment"></i> 카카오</button>
          <button type="button" class="social-btn google"><i class="fab fa-google"></i> Google</button>
          <button type="button" class="social-btn apple"><i class="fab fa-apple"></i> Apple</button>
        </div>
      </form>

      <form class="auth-form hidden" id="signupForm" autocomplete="off">
        <div class="auth-field">
          <i class="fas fa-user"></i>
          <input type="text" id="mp-signup-nick" placeholder="닉네임 — 하늘 또는 비워도 OK" autocomplete="off" />
        </div>
        <div class="auth-field">
          <i class="fas fa-lock"></i>
          <input type="password" id="mp-signup-pw" placeholder="비밀번호: 1234" autocomplete="off" />
        </div>
        <p style="font-size:0.7rem;color:#43CFBB;text-align:center;margin:-2px 0 8px;font-weight:700;">
          💡 비밀번호 <strong>1234</strong> 만 입력하면 즉시 가입!
        </p>
        <button type="submit" class="btn-auth-primary">회원가입</button>
        <p class="auth-divider"><span>또는 간편 가입</span></p>
        <div class="social-auth">
          <button type="button" class="social-btn kakao"><i class="fas fa-comment"></i> 카카오</button>
          <button type="button" class="social-btn google"><i class="fab fa-google"></i> Google</button>
          <button type="button" class="social-btn apple"><i class="fab fa-apple"></i> Apple</button>
        </div>
      </form>
    </div>
  `;
}

function bindAuthForms() {
  const lt = document.getElementById('authLoginTab');
  const st = document.getElementById('authSignupTab');
  const lf = document.getElementById('loginForm');
  const sf = document.getElementById('signupForm');

  lt?.addEventListener('click', () => {
    lf?.classList.remove('hidden'); sf?.classList.add('hidden');
    lt.classList.add('active'); st?.classList.remove('active');
  });
  st?.addEventListener('click', () => {
    sf?.classList.remove('hidden'); lf?.classList.add('hidden');
    st.classList.add('active'); lt?.classList.remove('active');
  });
  lf?.addEventListener('submit', e => {
    e.preventDefault();
    handleLogin(
      document.getElementById('mp-login-id')?.value.trim() || '',
      document.getElementById('mp-login-pw')?.value || ''
    );
  });
  sf?.addEventListener('submit', e => {
    e.preventDefault();
    handleSignup(
      document.getElementById('mp-signup-nick')?.value.trim() || '',
      '',   /* 이메일 필드 제거 — 닉네임만 사용 */
      document.getElementById('mp-signup-pw')?.value || ''
    );
  });
  document.querySelectorAll('.social-btn').forEach(b =>
    b.addEventListener('click', () => showAsToast('소셜 로그인은 준비 중이에요 🔜'))
  );
}

/* ────────────────────────────────────────────────────────────
   12. ★ 플래닝 버튼 카운트 체크 (heroCta 클릭 시 호출)
   ──────────────────────────────────────────────────────────── */
window.asCheckPlanLimit = function() {
  if (AuthState.isLoggedIn()) return true;   // 로그인 = 무제한

  const log = AuthState.getPlanLog();
  if (log.count >= 3) {
    const usedEl = document.getElementById('as-limit-used');
    if (usedEl) usedEl.textContent = log.count;
    openModal('as-limit-modal');
    return false;                             // 차단
  }
  AuthState.incrementPlan();                  // 카운트 +1
  updatePlanBanner();
  return true;                               // 허용
};

/* ────────────────────────────────────────────────────────────
   13. 플래닝 탭 상단 배너 업데이트
   ──────────────────────────────────────────────────────────── */
function updatePlanBanner() {
  /* 배너 표시 없음 — 검색창 아래 코인/무제한 안내 제거 */
  document.querySelectorAll('.as-search-limit-banner,.as-search-pro-banner').forEach(e => e.remove());
}

/* ────────────────────────────────────────────────────────────
   14. 토스트
   ──────────────────────────────────────────────────────────── */
function showAsToast(msg) {
  let t = document.getElementById('as-toast');
  if (!t) {
    t = document.createElement('div');
    t.id = 'as-toast';
    Object.assign(t.style, {
      position:'fixed', bottom:'96px', left:'50%',
      transform:'translateX(-50%) translateY(16px)',
      background:'rgba(10,22,40,0.93)', color:'#f0f6ff',
      border:'1px solid rgba(67,207,187,0.3)', borderRadius:'50px',
      padding:'10px 22px', fontSize:'0.8rem', fontWeight:'600',
      zIndex:'9999', opacity:'0', pointerEvents:'none',
      maxWidth:'calc(100vw - 48px)', overflow:'hidden', textOverflow:'ellipsis',
      whiteSpace:'nowrap', boxShadow:'0 4px 24px rgba(0,0,0,0.45)',
      transition:'opacity 0.3s ease, transform 0.3s ease',
    });
    document.body.appendChild(t);
  }
  t.textContent = msg;
  t.style.opacity = '1';
  t.style.transform = 'translateX(-50%) translateY(0)';
  clearTimeout(t._t);
  t._t = setTimeout(() => {
    t.style.opacity = '0';
    t.style.transform = 'translateX(-50%) translateY(12px)';
  }, 3200);
}

/* ────────────────────────────────────────────────────────────
   15. 전역 이벤트 바인딩
   ──────────────────────────────────────────────────────────── */
function bindGlobalEvents() {
  /* 닫기 버튼 & 오버레이 배경 */
  document.addEventListener('click', e => {
    const cb = e.target.closest('[data-close]');
    if (cb) { closeModal(cb.dataset.close); return; }
    if (e.target.classList.contains('as-overlay') && e.target.id !== 'as-health-modal') {
      closeModal(e.target.id);
    }
  });

  /* 제한 모달 → 로그인 버튼 */
  document.addEventListener('click', e => {
    if (e.target.closest('#as-limit-login-btn')) {
      closeModal('as-limit-modal');
      openModal('as-auth-modal');
    }
  });

  /* 모달 내 로그인/가입 폼 */
  document.getElementById('as-login-form')?.addEventListener('submit', e => {
    e.preventDefault();
    handleLogin(
      document.getElementById('as-login-id')?.value.trim() || '',
      document.getElementById('as-login-pw')?.value || ''
    );
  });
  document.getElementById('as-signup-form')?.addEventListener('submit', e => {
    e.preventDefault();
    handleSignup(
      document.getElementById('as-signup-nick')?.value.trim() || '',
      '',   /* 이메일 필드 제거 — 닉네임만 사용 */
      document.getElementById('as-signup-pw')?.value || ''
    );
  });

  /* 모달 탭 전환 */
  document.getElementById('as-login-tab-btn')?.addEventListener('click', () => {
    document.getElementById('as-login-form')?.classList.remove('as-hidden');
    document.getElementById('as-signup-form')?.classList.add('as-hidden');
    document.getElementById('as-login-tab-btn')?.classList.add('active');
    document.getElementById('as-signup-tab-btn')?.classList.remove('active');
  });
  document.getElementById('as-signup-tab-btn')?.addEventListener('click', () => {
    document.getElementById('as-signup-form')?.classList.remove('as-hidden');
    document.getElementById('as-login-form')?.classList.add('as-hidden');
    document.getElementById('as-signup-tab-btn')?.classList.add('active');
    document.getElementById('as-login-tab-btn')?.classList.remove('active');
  });

  /* 소셜 버튼 */
  document.querySelectorAll('.as-social-btn').forEach(b =>
    b.addEventListener('click', () => showAsToast('소셜 로그인은 준비 중이에요 🔜'))
  );
}

/* ────────────────────────────────────────────────────────────
   16. 초기화
   ──────────────────────────────────────────────────────────── */
/* ── 중복 초기화 방지 플래그 ───────────────────────────────────
   heroUnlocked 이벤트 등 여러 경로로 initAuthSystem 이 재호출될 때
   이벤트 리스너 중복 바인딩을 막는다.                         */
let _authInited = false;

function initAuthSystem() {
  /* ── 첫 실행: 모달 삽입 + 이벤트 바인딩 (1회만) ────────────── */
  if (!_authInited) {
    injectModals();
    bindGlobalEvents();
    bindHealthModal();
    _authInited = true;
  }

  /* ── 매 실행: 렌더 + 배너 + 코인 갱신 ───────────────────────
     heroUnlocked 타이밍에도 대시보드·배너를 최신 상태로 갱신한다. */
  if (AuthState.isLoggedIn()) {
    renderDashboard();
  } else {
    /* 마이페이지 영역이 이미 렌더됐을 때만 폼 바인딩 재시도 */
    if (document.getElementById('loginForm') || document.getElementById('signupForm')) {
      bindAuthForms();
    }
  }

  updatePlanBanner();
  updateSbCoin();

  /* 외부 공개 API */
  window.asOpenAuth   = () => openModal('as-auth-modal');
  window.asOpenHealth = edit => openHealthOnboarding(edit);

  /* app-ui.js가 switchTab을 공개했으면 _switchTabExternal에도 저장 (하위 호환) */
  if (typeof window._appSwitchTab === 'function') {
    window._switchTabExternal = window._appSwitchTab;
  }
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', initAuthSystem);
} else {
  initAuthSystem();
}

/* heroUnlocked 시 _switchTabExternal 동기화 + 대시보드 갱신만 수행
   (initAuthSystem 전체 재호출 → 중복 바인딩 방지를 위해 플래그로 통제) */
document.addEventListener('heroUnlocked', () => {
  setTimeout(() => {
    /* switchFn 최신 참조 동기화 */
    if (typeof window._appSwitchTab === 'function') {
      window._switchTabExternal = window._appSwitchTab;
    }
    /* 로그인 상태 재확인 후 대시보드·코인·배너 갱신 */
    initAuthSystem();
  }, 300);
});
