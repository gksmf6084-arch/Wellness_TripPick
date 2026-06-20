/* ================================================================
   TRIPPICK — PREMIUM WELLNESS ONBOARDING  v1.0
   5단계 모바일 최적화 온보딩 모달
   로드 순서: auth-system.js 이후
   ================================================================ */
'use strict';

(function TripPickOnboarding() {

  /* ──────────────────────────────────────────────────────────────
     0. 상수 & 상태
     ────────────────────────────────────────────────────────────── */
  const TOTAL_STEPS = 4;   /* STEP 4(이동성향) 제거 → 4단계로 축소 */

  const STEP_META = [
    {
      step:     1,
      badge:    'STEP 1 / 4 · Welcome',
      icon:     '🎂',
      title:    '생년월일을 알려주세요',
      subtitle: '맞춤 웰니스 여행을 위한 기본 정보예요',
      progress: 25,
    },
    {
      step:     2,
      badge:    'STEP 2 / 4 · Care',
      icon:     '🏥',
      title:    '건강 상태를 선택해주세요',
      subtitle: '해당되는 항목을 모두 선택하거나 직접 입력해주세요',
      progress: 50,
    },
    {
      step:     3,
      badge:    'STEP 3 / 4 · Condition',
      icon:     '⚡',
      title:    '지금 컨디션이 어때요?',
      subtitle: '현재 피로도와 스트레스를 드래그로 설정해주세요',
      progress: 75,
    },
    {
      step:     5,           /* DOM id는 ob-s5 유지 (로딩 패널) */
      badge:    'STEP 4 / 4 · Loading',
      icon:     '🔬',
      title:    '맞춤 플랜 분석 중',
      subtitle: '잠시만 기다려주세요...',
      progress: 100,
    },
  ];

  /* 수집 데이터 초안 */
  let _draft = {
    birthYear: 1995, birthMonth: 1, birthDay: 1,
    diseases: [], diseaseOther: '',
    fatigue: 50, stress: 50,
    themes: [],
    mobilityStyle: '',   /* 'car' | 'transit' — 이동 성향 */
  };
  let _isEditMode   = false;
  let _pendingUser  = null;   // auth-system.js 에서 전달받음
  let _currentStep  = 1;
  let _injected     = false;
  let _goingBack    = false;  // 애니메이션 방향 플래그

  /* ──────────────────────────────────────────────────────────────
     1. HTML 주입
     ────────────────────────────────────────────────────────────── */
  function inject() {
    if (_injected) return;
    _injected = true;

    const now = new Date();
    const curY = now.getFullYear();
    const years  = Array.from({ length: 80  }, (_, i) => curY - i);
    const months = Array.from({ length: 12  }, (_, i) => i + 1);
    const days   = Array.from({ length: 31  }, (_, i) => i + 1);

    const html = `
    <div id="ob-overlay" role="dialog" aria-modal="true" aria-label="웰니스 온보딩">
      <div id="ob-panel">

        <!-- 드래그 핸들 (모바일) -->
        <div id="ob-handle" aria-hidden="true"></div>

        <!-- ── 헤더 ── -->
        <header id="ob-header">
          <div class="ob-header-top">
            <span class="ob-step-badge" id="ob-step-badge">STEP 1 / 5 · Welcome</span>
            <button class="ob-skip-btn" id="ob-skip-btn" type="button">건너뛰기</button>
          </div>
          <div class="ob-progress-track">
            <div class="ob-progress-fill" id="ob-progress-fill" style="width:20%;"></div>
          </div>
          <div class="ob-title-row">
            <span class="ob-step-icon" id="ob-step-icon">🎂</span>
            <h2 class="ob-title" id="ob-title">생년월일을 알려주세요</h2>
            <p class="ob-subtitle" id="ob-subtitle">맞춤 웰니스 여행을 위한 기본 정보예요</p>
          </div>
        </header>

        <!-- ── 바디 (스크롤 영역) ── -->
        <div id="ob-body">

          <!-- STEP 1: 생년월일 휠 피커 -->
          <div class="ob-step ob-active" id="ob-s1">
            <!-- 실시간 선택 미리보기 -->
            <div class="ob-birth-preview" id="ob-birth-preview">
              <span class="ob-birth-preview-val" id="ob-birth-preview-val">1995년 01월 01일</span>
              <span class="ob-birth-preview-age" id="ob-birth-preview-age"></span>
            </div>
            <div class="ob-picker-wrap">
              <!-- 년 -->
              <div class="ob-picker-col">
                <span class="ob-picker-label">년</span>
                <div class="ob-picker-drum" id="ob-drum-year" data-type="year">
                  <div class="ob-picker-selector" aria-hidden="true"></div>
                  <div class="ob-picker-list" id="ob-list-year">
                    ${years.map((y, i) =>
                      `<div class="ob-picker-item" data-val="${y}">${y}</div>`
                    ).join('')}
                  </div>
                </div>
              </div>
              <span class="ob-picker-sep">·</span>
              <!-- 월 -->
              <div class="ob-picker-col">
                <span class="ob-picker-label">월</span>
                <div class="ob-picker-drum" id="ob-drum-month" data-type="month">
                  <div class="ob-picker-selector" aria-hidden="true"></div>
                  <div class="ob-picker-list" id="ob-list-month">
                    ${months.map(m =>
                      `<div class="ob-picker-item" data-val="${m}">${String(m).padStart(2,'0')}</div>`
                    ).join('')}
                  </div>
                </div>
              </div>
              <span class="ob-picker-sep">·</span>
              <!-- 일 -->
              <div class="ob-picker-col">
                <span class="ob-picker-label">일</span>
                <div class="ob-picker-drum" id="ob-drum-day" data-type="day">
                  <div class="ob-picker-selector" aria-hidden="true"></div>
                  <div class="ob-picker-list" id="ob-list-day">
                    ${days.map(d =>
                      `<div class="ob-picker-item" data-val="${d}">${String(d).padStart(2,'0')}</div>`
                    ).join('')}
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- STEP 2: 질병 칩 + 직접 입력 -->
          <div class="ob-step" id="ob-s2">
            <div class="ob-chip-grid">
              <div class="ob-chip" data-disease="당뇨"><span class="ob-chip-emoji">🩺</span>당뇨</div>
              <div class="ob-chip" data-disease="고혈압"><span class="ob-chip-emoji">❤️</span>고혈압</div>
              <div class="ob-chip" data-disease="고지혈증"><span class="ob-chip-emoji">🩸</span>고지혈증</div>
              <div class="ob-chip" data-disease="관절염"><span class="ob-chip-emoji">🦴</span>관절염</div>
              <div class="ob-chip" data-disease="알레르기"><span class="ob-chip-emoji">🤧</span>알레르기</div>
              <div class="ob-chip" data-disease="갑상선 질환"><span class="ob-chip-emoji">🦋</span>갑상선 질환</div>
              <div class="ob-chip" data-disease="소화기 질환"><span class="ob-chip-emoji">🫁</span>소화기 질환</div>
              <div class="ob-chip" data-disease="없음"><span class="ob-chip-emoji">✅</span>해당 없음</div>
            </div>
            <span class="ob-other-label">기타 질병 직접 입력</span>
            <input
              type="text"
              class="ob-other-input"
              id="ob-disease-other"
              placeholder="예: 갑상선 기능 저하, 루푸스..."
              autocomplete="off"
              enterkeyhint="done"
            />
            <div style="height:16px;"></div>
          </div>

          <!-- STEP 3: 피로도 / 스트레스 슬라이더 -->
          <div class="ob-step" id="ob-s3">
            <!-- 피로도 -->
            <div class="ob-slider-section">
              <div class="ob-slider-header">
                <span class="ob-slider-title">⚡ 현재 피로도</span>
                <span class="ob-slider-badge" id="ob-fatigue-badge">50</span>
              </div>
              <div class="ob-slider-track-wrap">
                <input type="range" class="ob-range" id="ob-fatigue-range"
                  min="1" max="100" value="50" />
              </div>
              <div class="ob-slider-info">
                <span class="ob-slider-emoji" id="ob-fatigue-emoji">😐</span>
                <div class="ob-slider-desc">
                  <div class="ob-slider-level" id="ob-fatigue-level">보통</div>
                  <div class="ob-slider-hint">숫자가 높을수록 더 피로한 상태예요</div>
                </div>
              </div>
            </div>
            <!-- 스트레스 -->
            <div class="ob-slider-section">
              <div class="ob-slider-header">
                <span class="ob-slider-title">🧠 현재 스트레스</span>
                <span class="ob-slider-badge" id="ob-stress-badge">50</span>
              </div>
              <div class="ob-slider-track-wrap">
                <input type="range" class="ob-range" id="ob-stress-range"
                  min="1" max="100" value="50" />
              </div>
              <div class="ob-slider-info">
                <span class="ob-slider-emoji" id="ob-stress-emoji">😐</span>
                <div class="ob-slider-desc">
                  <div class="ob-slider-level" id="ob-stress-level">보통</div>
                  <div class="ob-slider-hint">숫자가 높을수록 더 스트레스가 높아요</div>
                </div>
              </div>
            </div>
            <div style="height:16px;"></div>
          </div>

          <!-- STEP 4: 이동 성향 토글 (2버튼) -->
          <div class="ob-step" id="ob-s4">
            <p class="ob-mobility-hint">당신의 여행 스타일은 어느 쪽에 가까운가요?</p>
            <div class="ob-mobility-toggle">
              <button class="ob-mob-btn ob-mob-car" id="ob-mob-car" type="button"
                aria-pressed="false" data-style="car">
                <span class="ob-mob-icon">🚗</span>
                <span class="ob-mob-title">자차 · 렌트카</span>
                <span class="ob-mob-desc">주차 편한 드라이브 코스</span>
              </button>
              <button class="ob-mob-btn ob-mob-transit" id="ob-mob-transit" type="button"
                aria-pressed="false" data-style="transit">
                <span class="ob-mob-icon">🏃‍♂️</span>
                <span class="ob-mob-title">대중교통 · 뚜벅이</span>
                <span class="ob-mob-desc">도보·버스·지하철 동선</span>
              </button>
            </div>
            <p class="ob-mobility-notice" id="ob-mobility-notice"></p>
          </div>

          <!-- STEP 5: 로딩 -->
          <div class="ob-step" id="ob-s5">
            <div class="ob-loading-wrap">
              <div class="ob-spinner-wrap">
                <div class="ob-spinner-ring"></div>
                <div class="ob-spinner-ring"></div>
                <div class="ob-spinner-core">✈</div>
              </div>
              <h3 class="ob-loading-title">
                TripPick이 맞춤형<br>웰니스 여행지를 분석 중입니다...
              </h3>
              <p class="ob-loading-sub">
                입력하신 건강 데이터를 바탕으로<br>최적의 힐링 코스를 큐레이션하고 있어요
              </p>
              <div class="ob-loading-dots">
                <div class="ob-dot"></div>
                <div class="ob-dot"></div>
                <div class="ob-dot"></div>
              </div>
              <div class="ob-analysis-tags" id="ob-analysis-tags"></div>
            </div>
          </div>

        </div><!-- /#ob-body -->

        <!-- ── 푸터 버튼 ── -->
        <footer id="ob-footer">
          <button id="ob-btn-back" class="ob-hidden" type="button" aria-label="이전">
            <i class="fas fa-arrow-left"></i>
          </button>
          <button id="ob-btn-next" type="button">
            다음 단계 <i class="fas fa-arrow-right"></i>
          </button>
        </footer>

      </div><!-- /#ob-panel -->
    </div><!-- /#ob-overlay -->
    `;

    const div = document.createElement('div');
    div.innerHTML = html.trim();
    while (div.firstChild) document.body.appendChild(div.firstChild);

    /* DOM 완전 렌더 후 피커/슬라이더 초기화 (즉시 호출 시 null 반환 방지) */
    requestAnimationFrame(() => requestAnimationFrame(() => _bindEvents()));
  }

  /* ──────────────────────────────────────────────────────────────
     2. 휠 피커 (터치 + 마우스 드래그)
     ────────────────────────────────────────────────────────────── */
  function createPicker(drumEl, listEl, items, defaultVal, onChange) {
    if (!drumEl || !listEl) return { getValue: () => defaultVal, snapTo: () => {} };
    const ITEM_H   = 44; // px — ob-picker-item 높이와 일치 (CSS와 동기화)
    const DRUM_H   = 180; // px — ob-picker-drum 높이와 일치
    const PADDING  = (DRUM_H - ITEM_H) / 2;

    /* 상단/하단 패딩 아이템 추가 (선택 영역이 중앙에 오도록) */
    const pad = Math.floor(PADDING / ITEM_H); // ≈ 1

    /* 실제 아이템 인덱스 (패딩 제외) */
    let currentIdx = items.indexOf(defaultVal);
    if (currentIdx < 0) currentIdx = 0;

    /* 패딩 아이템 삽입 */
    const blankHTML = `<div class="ob-picker-item" style="pointer-events:none;" aria-hidden="true"></div>`;
    for (let i = 0; i < pad; i++) {
      listEl.insertAdjacentHTML('afterbegin', blankHTML);
      listEl.insertAdjacentHTML('beforeend',  blankHTML);
    }

    const allItems = listEl.querySelectorAll('.ob-picker-item');
    // 실제 아이템의 시작 인덱스 = pad
    let selectedRealIdx = currentIdx; // 0-based real index

    function getY(idx) {
      // idx = real item index (0-based)
      // 리스트 top offset to center item[idx]
      const totalIdx = idx + pad; // 패딩 포함 인덱스
      return -(totalIdx * ITEM_H) + (DRUM_H / 2 - ITEM_H / 2);
    }

    let curY = getY(currentIdx);
    listEl.style.transform = `translateY(${curY}px)`;
    listEl.style.transition = 'none';

    function updateSelected(idx) {
      allItems.forEach((el, i) => {
        el.classList.toggle('ob-selected', i === idx + pad);
      });
    }
    updateSelected(currentIdx);

    function snapTo(idx, silent = false) {
      const clamped = Math.max(0, Math.min(items.length - 1, idx));
      selectedRealIdx = clamped;
      curY = getY(clamped);
      listEl.style.transition = 'transform 0.22s cubic-bezier(0.22,1,0.36,1)';
      listEl.style.transform  = `translateY(${curY}px)`;
      updateSelected(clamped);
      if (!silent && typeof onChange === 'function') onChange(items[clamped]);
      return clamped;
    }

    /* 현재 선택 값 반환 */
    function getValue() { return items[selectedRealIdx]; }

    /* ── 터치 + 마우스 드래그 (Pointer Events API 통합) ── */
    let startClientY = 0;
    let startTransY  = 0;
    let isDragging   = false;
    let velocity     = 0;
    let lastY        = 0;
    let lastTime     = 0;
    let didDrag      = false;   // 클릭과 드래그 구분

    function onPointerDown(e) {
      isDragging   = true;
      didDrag      = false;
      startClientY = e.clientY;
      startTransY  = curY;
      velocity     = 0;
      lastY        = e.clientY;
      lastTime     = Date.now();
      listEl.style.transition = 'none';
      drumEl.style.cursor     = 'grabbing';
      /* setPointerCapture: 드럼 밖으로 마우스가 나가도 이벤트 계속 수신 */
      try { drumEl.setPointerCapture(e.pointerId); } catch {}
      e.preventDefault();
    }

    function onPointerMove(e) {
      if (!isDragging) return;
      const dy  = e.clientY - startClientY;
      const now = Date.now();
      velocity  = (e.clientY - lastY) / Math.max(now - lastTime, 1);
      lastY     = e.clientY;
      lastTime  = now;
      curY      = startTransY + dy;
      listEl.style.transform = `translateY(${curY}px)`;
      if (Math.abs(dy) > 3) didDrag = true;  // 3px 이상 움직이면 드래그로 간주
      e.preventDefault();
    }

    function onPointerUp(e) {
      if (!isDragging) return;
      isDragging          = false;
      drumEl.style.cursor = 'grab';
      try { drumEl.releasePointerCapture(e.pointerId); } catch {}

      const momentum = velocity * 100;          // 관성 계수
      const finalY   = curY + momentum;
      const centerY  = -(finalY - (DRUM_H / 2 - ITEM_H / 2));
      const nearIdx  = Math.round(centerY / ITEM_H) - pad;
      snapTo(nearIdx);
    }

    /* Pointer Events — 터치·마우스·스타일러스 통합 */
    drumEl.addEventListener('pointerdown', onPointerDown, { passive: false });
    drumEl.addEventListener('pointermove', onPointerMove, { passive: false });
    drumEl.addEventListener('pointerup',   onPointerUp);
    drumEl.addEventListener('pointercancel', onPointerUp);

    /* 터치 fallback (구형 iOS 대비) */
    drumEl.addEventListener('touchstart', e => {
      const t = e.touches[0];
      onPointerDown({ clientY: t.clientY, pointerId: 0, preventDefault: () => e.preventDefault() });
    }, { passive: false });
    drumEl.addEventListener('touchmove', e => {
      const t = e.touches[0];
      onPointerMove({ clientY: t.clientY, preventDefault: () => e.preventDefault() });
    }, { passive: false });
    drumEl.addEventListener('touchend', e => {
      const t = e.changedTouches[0];
      onPointerUp({ clientY: t.clientY, pointerId: 0 });
    });

    /* 마우스 휠로도 선택 가능 */
    drumEl.addEventListener('wheel', e => {
      e.preventDefault();
      const dir = e.deltaY > 0 ? 1 : -1;
      snapTo(selectedRealIdx + dir);
    }, { passive: false });

    /* 클릭으로 선택 (드래그 아닐 때만) */
    allItems.forEach((el, i) => {
      el.addEventListener('click', () => {
        if (didDrag) return;          // 드래그 후 클릭 이벤트는 무시
        const realIdx = i - pad;
        if (realIdx >= 0 && realIdx < items.length) snapTo(realIdx);
      });
    });

    /* 초기값 적용 (silent: onChange 미호출) */
    snapTo(currentIdx, true);

    return { getValue, snapTo };
  }

  /* ──────────────────────────────────────────────────────────────
     3. 슬라이더 유틸
     ────────────────────────────────────────────────────────────── */
  const LEVEL_MAP = [
    { max: 25,  emoji: '😊', level: '매우 양호', color: '#22c55e' },
    { max: 50,  emoji: '😐', level: '보통',      color: '#43CFBB' },
    { max: 75,  emoji: '😓', level: '피로함',    color: '#f59e0b' },
    { max: 100, emoji: '😵', level: '매우 심각', color: '#ef4444' },
  ];

  function bindSlider(rangeId, badgeId, emojiId, levelId, draftKey) {
    const el = document.getElementById(rangeId);
    if (!el) return;

    function update() {
      const v   = +el.value;
      const pct = ((v - 1) / 99 * 100).toFixed(1) + '%';
      el.style.setProperty('--val', pct);

      const lv = LEVEL_MAP.find(l => v <= l.max) || LEVEL_MAP[LEVEL_MAP.length - 1];

      const badge = document.getElementById(badgeId);
      const emoji = document.getElementById(emojiId);
      const level = document.getElementById(levelId);

      if (badge) { badge.textContent = v; badge.style.color = lv.color; badge.style.borderColor = lv.color + '55'; }
      if (emoji) emoji.textContent = lv.emoji;
      if (level) { level.textContent = lv.level; level.style.color = lv.color; }

      _draft[draftKey] = v;
    }
    el.addEventListener('input', update);
    update();
  }

  /* ──────────────────────────────────────────────────────────────
     3-B. 생년월일 미리보기 갱신
     ────────────────────────────────────────────────────────────── */
  function _updateBirthPreview() {
    const y = _draft.birthYear  || 1995;
    const m = _draft.birthMonth || 1;
    const d = _draft.birthDay   || 1;
    const age = new Date().getFullYear() - y;

    const valEl = document.getElementById('ob-birth-preview-val');
    const ageEl = document.getElementById('ob-birth-preview-age');
    if (valEl) valEl.textContent =
      `${y}년 ${String(m).padStart(2,'0')}월 ${String(d).padStart(2,'0')}일`;
    if (ageEl) ageEl.textContent = `만 ${age}세`;
  }

  /* ──────────────────────────────────────────────────────────────
     4. 이벤트 바인딩
     ────────────────────────────────────────────────────────────── */
  let _pickers = {};   // { year, month, day }

  function _bindEvents() {

    /* ── 피커 초기화 ── */
    const now = new Date();
    const YEARS  = Array.from({ length: 80  }, (_, i) => now.getFullYear() - i);
    const MONTHS = Array.from({ length: 12  }, (_, i) => i + 1);
    const DAYS   = Array.from({ length: 31  }, (_, i) => i + 1);

    _pickers.year  = createPicker(
      document.getElementById('ob-drum-year'),
      document.getElementById('ob-list-year'),
      YEARS, _draft.birthYear,
      v => { _draft.birthYear  = v; _updateBirthPreview(); }
    );
    _pickers.month = createPicker(
      document.getElementById('ob-drum-month'),
      document.getElementById('ob-list-month'),
      MONTHS, _draft.birthMonth,
      v => { _draft.birthMonth = v; _updateBirthPreview(); }
    );
    _pickers.day   = createPicker(
      document.getElementById('ob-drum-day'),
      document.getElementById('ob-list-day'),
      DAYS, _draft.birthDay,
      v => { _draft.birthDay   = v; _updateBirthPreview(); }
    );

    /* ── 초기 미리보기 갱신 ── */
    _updateBirthPreview();

    /* ── 슬라이더 ── */
    bindSlider('ob-fatigue-range', 'ob-fatigue-badge', 'ob-fatigue-emoji', 'ob-fatigue-level', 'fatigue');
    bindSlider('ob-stress-range',  'ob-stress-badge',  'ob-stress-emoji',  'ob-stress-level',  'stress');

    /* ── 질병 칩 ── */
    document.querySelectorAll('#ob-s2 .ob-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const d = chip.dataset.disease;
        if (d === '없음') {
          document.querySelectorAll('#ob-s2 .ob-chip').forEach(c => c.classList.remove('ob-selected'));
          chip.classList.add('ob-selected');
          _draft.diseases = ['없음'];
        } else {
          const noneChip = document.querySelector('#ob-s2 .ob-chip[data-disease="없음"]');
          if (noneChip) noneChip.classList.remove('ob-selected');
          _draft.diseases = _draft.diseases.filter(x => x !== '없음');
          if (chip.classList.toggle('ob-selected')) {
            _draft.diseases.push(d);
          } else {
            _draft.diseases = _draft.diseases.filter(x => x !== d);
          }
        }
      });
    });

    /* ── 이동 성향 토글 (STEP 4) ── */
    ['ob-mob-car', 'ob-mob-transit'].forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;
      btn.addEventListener('click', () => {
        /* 시각 활성화 */
        document.querySelectorAll('#ob-s4 .ob-mob-btn').forEach(b => {
          b.classList.remove('ob-mob-active');
          b.setAttribute('aria-pressed', 'false');
        });
        btn.classList.add('ob-mob-active');
        btn.setAttribute('aria-pressed', 'true');

        /* 전역 상태 동기화 */
        const style = btn.dataset.style;
        _draft.mobilityStyle = style;
        window.currentMobilityStyle = style;

        /* 완료 안내 메시지 */
        const noticeEl = document.getElementById('ob-mobility-notice');
        if (noticeEl) {
          noticeEl.textContent = style === 'car'
            ? '🚗 주차 편한 여행지 위주로 플랜을 잡아드릴게요!'
            : '🏃‍♂️ 도보 · 대중교통 동선 위주로 케어해드릴게요!';
          noticeEl.style.opacity = '1';
        }

        /* 팬 애니메이션 흔 후 자동 다음 단계 진행 */
        setTimeout(() => {
          goToStep(5);
          _startLoading();
        }, 520);
      });
    });

    /* ── 건너뛰기 ── */
    document.getElementById('ob-skip-btn')?.addEventListener('click', () => {
      _skipOnboarding();
    });

    /* ── 이전 ── */
    document.getElementById('ob-btn-back')?.addEventListener('click', () => {
      /* STEP_META 순서 기반으로 이전 step 탐색 (4번이 제거되어 3→5 순서이므로 단순 -1 불가) */
      const idx = STEP_META.findIndex(m => m.step === _currentStep);
      if (idx > 0) goToStep(STEP_META[idx - 1].step, true);
    });

    /* ── 다음/완료 ── */
    document.getElementById('ob-btn-next')?.addEventListener('click', () => {
      onNext();
    });
  }

  function showNotice(msg) {
    const el = document.getElementById('ob-theme-notice');
    if (!el) return;
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(() => { el.style.opacity = '0'; }, 2200);
  }

  function updateThemeCount() {
    const cnt   = _draft.themes.length;
    const badge = document.getElementById('ob-theme-count');
    if (badge) {
      badge.textContent = `${cnt} / 3`;
      badge.classList.toggle('ob-full', cnt >= 3);
    }
    document.querySelectorAll('#ob-s4 .ob-theme-chip').forEach(c => {
      const isSelected = c.classList.contains('ob-selected');
      c.classList.toggle('ob-disabled', cnt >= 3 && !isSelected);
    });
  }

  /* ──────────────────────────────────────────────────────────────
     5. 단계 이동
     step: STEP_META의 .step 값 (1, 2, 3, 5)
     STEP 4(이동 성향)는 온보딩에서 완전 제거 → 3 다음은 5로 직행
     ────────────────────────────────────────────────────────────── */
  function goToStep(step, back = false) {
    const prevStep = _currentStep;
    _currentStep   = step;
    _goingBack     = back;

    /* STEP_META에서 현재 step에 해당하는 메타 탐색 */
    const meta = STEP_META.find(m => m.step === step) || STEP_META[STEP_META.length - 1];

    /* 헤더 업데이트 */
    document.getElementById('ob-step-badge').textContent    = meta.badge;
    document.getElementById('ob-step-icon').textContent     = meta.icon;
    document.getElementById('ob-title').textContent         = meta.title;
    document.getElementById('ob-subtitle').textContent      = meta.subtitle;
    document.getElementById('ob-progress-fill').style.width = meta.progress + '%';

    /* 이전 버튼: step 1 또는 로딩(step 5)에서 숨김 */
    const backBtn = document.getElementById('ob-btn-back');
    if (backBtn) backBtn.classList.toggle('ob-hidden', step === 1 || step === 5);

    /* 다음 버튼: 로딩(step 5)에서만 숨김 */
    const nextBtn = document.getElementById('ob-btn-next');
    if (nextBtn) {
      if (step === 5) {
        nextBtn.classList.add('ob-hidden');
      } else {
        nextBtn.innerHTML = '다음 단계 <i class="fas fa-arrow-right"></i>';
        nextBtn.classList.remove('ob-hidden');
      }
    }

    /* skip 버튼: 로딩(step 5)에서 숨김 */
    const skipBtn = document.getElementById('ob-skip-btn');
    if (skipBtn) skipBtn.style.visibility = step === 5 ? 'hidden' : 'visible';

    /* 패널 전환 애니메이션 — DOM id는 ob-s1 / ob-s2 / ob-s3 / ob-s5 */
    const prevEl = document.getElementById(`ob-s${prevStep}`);
    const nextEl = document.getElementById(`ob-s${step}`);

    if (prevEl && nextEl && prevEl !== nextEl) {
      const exitClass  = back ? 'ob-back-exit'  : 'ob-exit';
      const enterClass = back ? 'ob-back-enter' : '';

      prevEl.classList.add(exitClass);
      prevEl.addEventListener('animationend', () => {
        prevEl.classList.remove('ob-active', exitClass);
      }, { once: true });

      nextEl.style.display = 'none';
      requestAnimationFrame(() => {
        nextEl.style.display = '';
        nextEl.classList.add('ob-active');
        if (enterClass) nextEl.classList.add(enterClass);
        nextEl.addEventListener('animationend', () => {
          nextEl.classList.remove(enterClass);
        }, { once: true });
      });
    } else if (nextEl) {
      nextEl.classList.add('ob-active');
    }

    /* 바디 스크롤 리셋 */
    const body = document.getElementById('ob-body');
    if (body) body.scrollTop = 0;
  }

  /* ──────────────────────────────────────────────────────────────
     6. 다음 버튼 로직
     ────────────────────────────────────────────────────────────── */
  function onNext() {
    if (_currentStep === 1) {
      /* 피커에서 값 수집 */
      _draft.birthYear  = _pickers.year?.getValue()  || 1995;
      _draft.birthMonth = _pickers.month?.getValue() || 1;
      _draft.birthDay   = _pickers.day?.getValue()   || 1;
      goToStep(2);

    } else if (_currentStep === 2) {
      _draft.diseaseOther = document.getElementById('ob-disease-other')?.value.trim() || '';
      goToStep(3);

    } else if (_currentStep === 3) {
      /* 슬라이더 값은 input 이벤트에서 이미 _draft에 반영됨 */
      /* STEP 4(이동 성향)는 온보딩에서 제거 → STEP 5(로딩)로 직행 */
      goToStep(5);
      _startLoading();
    }
  }

  /* ──────────────────────────────────────────────────────────────
     7. 로딩 & 완료
     ────────────────────────────────────────────────────────────── */
  const ANALYSIS_TAGS = [
    '🏃 활동 패턴 분석',
    '🥗 영양 매칭',
    '💤 수면 케어 플랜',
    '📍 최적 여행지 탐색',
    '🧘 스트레스 솔루션',
    '🌿 힐링 코스 큐레이션',
  ];

  function _startLoading() {
    const container = document.getElementById('ob-analysis-tags');
    if (container) container.innerHTML = '';

    ANALYSIS_TAGS.forEach((tag, i) => {
      setTimeout(() => {
        const c = document.getElementById('ob-analysis-tags');
        if (!c) return;
        const el = document.createElement('span');
        el.className = 'ob-atag';
        el.textContent = tag;
        el.style.animationDelay = '0s';
        c.appendChild(el);
      }, i * 320);
    });

    /* 분석 태그 모두 표시 후 → 오버레이 먼저 닫고 → 콜백 실행 */
    const CLOSE_DELAY = ANALYSIS_TAGS.length * 320 + 400; // 마지막 태그 + 여유
    setTimeout(() => {
      /* 1) 오버레이를 먼저 닫아 화면을 비움 */
      closeOnboarding();
      /* 2) 페이드아웃 애니메이션(700ms) 완료 후 완료 처리 */
      setTimeout(() => {
        _finishOnboarding();
      }, 750);
    }, CLOSE_DELAY);
  }

  function _finishOnboarding() {
    /* localStorage 저장 */
    const healthData = {
      birthYear:     _draft.birthYear    || 1995,
      birthMonth:    _draft.birthMonth   || 1,
      birthDay:      _draft.birthDay     || 1,
      gender:        _draft.gender       || '',
      age:           new Date().getFullYear() - (_draft.birthYear || 1995),
      diseases:      Array.isArray(_draft.diseases)     ? _draft.diseases     : [],
      diseaseOther:  _draft.diseaseOther  || '',
      fatigue:       typeof _draft.fatigue  === 'number' ? _draft.fatigue  : 50,
      stress:        typeof _draft.stress   === 'number' ? _draft.stress   : 50,
      themes:        Array.isArray(_draft.themes)       ? _draft.themes       : [],
      mobilityStyle: _draft.mobilityStyle  || 'car',
    };

    /* 이동 성향을 전역 + 플래닝 탭 토글에 반영 */
    window.currentMobilityStyle = healthData.mobilityStyle;
    try {
      const isCar = healthData.mobilityStyle === 'car';
      ['mob-car','mob-transit'].forEach((id, i) => {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.classList.toggle('active', i === 0 ? isCar : !isCar);
        btn.setAttribute('aria-pressed', String(i === 0 ? isCar : !isCar));
      });
    } catch (_) {}

    try { localStorage.setItem('tp_health', JSON.stringify(healthData)); } catch {}

    /* ── tp_users 에도 건강 데이터 백업 (로그아웃 후 재로그인 시 복원용) ── */
    try {
      const currentUser = JSON.parse(localStorage.getItem('tp_user'));
      if (currentUser) {
        let users = JSON.parse(localStorage.getItem('tp_users') || '[]');
        const idx = users.findIndex(u => u.id === currentUser.id);
        if (idx !== -1) {
          users[idx].health = healthData;
          localStorage.setItem('tp_users', JSON.stringify(users));
        }
      }
    } catch {}

    /* 완료 콜백 — 오버레이는 _startLoading에서 이미 닫혔으므로 여기서 호출만 */
    if (typeof _onCompleteCallback === 'function') {
      try { _onCompleteCallback(healthData); } catch (e) {
        console.error('[TripPick Onboarding] 완료 콜백 오류:', e);
      }
    }
  }

  function _skipOnboarding() {
    /* 건너뛰기: 최소 데이터로 저장 */
    const healthData = {
      birthYear: _draft.birthYear || 1995, birthMonth: _draft.birthMonth || 1, birthDay: _draft.birthDay || 1,
      gender: '', age: new Date().getFullYear() - (_draft.birthYear || 1995),
      diseases: [], diseaseOther: '', fatigue: 50, stress: 50, themes: [],
      mobilityStyle: 'car', skipped: true,
    };
    try { localStorage.setItem('tp_health', JSON.stringify(healthData)); } catch {}
    /* 오버레이 먼저 닫고 → 콜백 실행 (화면 덮힘 방지) */
    closeOnboarding();
    setTimeout(() => {
      if (typeof _onCompleteCallback === 'function') {
        try { _onCompleteCallback(healthData); } catch (e) {}
      }
    }, 750);
  }

  function closeOnboarding() {
    const overlay = document.getElementById('ob-overlay');
    if (!overlay) return;
    overlay.classList.add('ob-closing');
    overlay.classList.remove('ob-open');
    setTimeout(() => {
      overlay.classList.remove('ob-closing');
      overlay.style.display = 'none';
      document.body.style.overflow = '';
    }, 700);
  }

  /* ──────────────────────────────────────────────────────────────
     8. 에디트 모드 (기존 데이터 복원)
     ────────────────────────────────────────────────────────────── */
  function _restoreEditData(ex) {
    _draft = {
      birthYear:     ex.birthYear    || 1995,
      birthMonth:    ex.birthMonth   || 1,
      birthDay:      ex.birthDay     || 1,
      gender:        ex.gender       || '',
      diseases:      ex.diseases     || [],
      diseaseOther:  ex.diseaseOther || '',
      fatigue:       ex.fatigue      ?? 50,
      stress:        ex.stress       ?? 50,
      themes:        ex.themes       || [],
      mobilityStyle: ex.mobilityStyle || '',
    };

    /* 피커 복원 */
    requestAnimationFrame(() => {
      _pickers.year?.snapTo(Array.from({ length: 80 }, (_, i) => new Date().getFullYear() - i).indexOf(_draft.birthYear));
      _pickers.month?.snapTo(_draft.birthMonth - 1);
      _pickers.day?.snapTo(_draft.birthDay - 1);
    });

    /* 질병 칩 */
    document.querySelectorAll('#ob-s2 .ob-chip').forEach(c => {
      c.classList.toggle('ob-selected', _draft.diseases.includes(c.dataset.disease));
    });
    const oEl = document.getElementById('ob-disease-other');
    if (oEl) oEl.value = _draft.diseaseOther;

    /* 슬라이더 */
    ['ob-fatigue-range', 'ob-stress-range'].forEach((id, i) => {
      const el = document.getElementById(id);
      if (el) { el.value = i === 0 ? _draft.fatigue : _draft.stress; el.dispatchEvent(new Event('input')); }
    });

    /* 이동 성향 버튼 복원 */
    const savedStyle = _draft.mobilityStyle || '';
    ['ob-mob-car', 'ob-mob-transit'].forEach(id => {
      const btn = document.getElementById(id);
      if (!btn) return;
      const isActive = btn.dataset.style === savedStyle;
      btn.classList.toggle('ob-mob-active', isActive);
      btn.setAttribute('aria-pressed', String(isActive));
    });
  }

  /* ──────────────────────────────────────────────────────────────
     9. 공개 API
     ────────────────────────────────────────────────────────────── */
  let _onCompleteCallback = null;

  /**
   * 온보딩 열기
   * @param {boolean} editMode - 수정 모드 여부
   * @param {object|null} pendingUser - 가입 완료 대기 유저 (auth-system에서 전달)
   * @param {function} onComplete - 완료 콜백(healthData)
   */
  window.TripPickOnboardingOpen = function(editMode, pendingUser, onComplete) {
    inject();  // 최초 1회만 DOM 주입

    _isEditMode         = !!editMode;
    _pendingUser        = pendingUser || null;
    _onCompleteCallback = typeof onComplete === 'function' ? onComplete : null;
    _currentStep        = 1;
    _draft = {
      birthYear: 1995, birthMonth: 1, birthDay: 1,
      gender: '', diseases: [], diseaseOther: '',
      fatigue: 50, stress: 50, themes: [],
      mobilityStyle: '',
    };

    /* 에디트 모드면 기존 데이터 복원 */
    if (editMode) {
      try {
        const ex = JSON.parse(localStorage.getItem('tp_health'));
        if (ex) _restoreEditData(ex);
      } catch {}
    }

    /* 오버레이 열기 */
    const overlay = document.getElementById('ob-overlay');
    if (!overlay) return;
    overlay.style.display = '';
    document.body.style.overflow = 'hidden';

    /* 첫 스텝 초기화 */
    goToStep(1);
    requestAnimationFrame(() => {
      overlay.classList.add('ob-open');
    });
  };

  /* 기존 auth-system.js 호환 래퍼 */
  window.TripPickOnboardingClose = closeOnboarding;

})();
