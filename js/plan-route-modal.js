/* ============================================================
   TRIPPICK — 플래닝 탭 출발지/목적지 선택 모달
   plan-route-modal.js  v1.0
   ──────────────────────────────────────────────────────────
   • 출발지/목적지 필드 클릭 → 바텀시트 모달 오픈
   • 나라 선택 → 해당 나라 도시 패널 전환
   • 도시 칩 선택 → 값 입력창 반영 + 모달 자동 닫힘
   • 모달 열림 동안 body 스크롤 고정 (iOS Safari 포함)
   • 기존 플래닝 폼(country-grid, dest-region-panel) 데이터 무결
   ============================================================ */
'use strict';

(function initPlanRouteModal() {

  /* ──────────────────────────────────────────────────────────
     1. 스크롤 고정 유틸
     ────────────────────────────────────────────────────────── */
  let _scrollY = 0;

  function lockBodyScroll() {
    _scrollY = window.scrollY || window.pageYOffset;
    document.body.style.top = `-${_scrollY}px`;
    document.body.classList.add('prm-lock');
  }

  function unlockBodyScroll() {
    document.body.classList.remove('prm-lock');
    document.body.style.top = '';
    window.scrollTo({ top: _scrollY, behavior: 'instant' });
  }

  /* ──────────────────────────────────────────────────────────
     2. 모달 열기 / 닫기
     ────────────────────────────────────────────────────────── */
  function openModal(modalId) {
    const overlay = document.getElementById(modalId);
    if (!overlay) return;

    /* 다른 모달 먼저 닫기 */
    document.querySelectorAll('.prm-overlay.prm-open').forEach(el => {
      if (el !== overlay) closeModalEl(el);
    });

    overlay.classList.add('prm-open');
    lockBodyScroll();

    /* 트리거 필드 active 상태 */
    const triggerField = document.querySelector(`[data-modal="${modalId}"]`);
    if (triggerField) triggerField.classList.add('active');
  }

  function closeModal(modalId) {
    const overlay = document.getElementById(modalId);
    if (overlay) closeModalEl(overlay);
  }

  function closeModalEl(overlay) {
    overlay.classList.remove('prm-open');
    unlockBodyScroll();

    /* 트리거 필드 active 해제 */
    const mid = overlay.id;
    const triggerField = document.querySelector(`[data-modal="${mid}"]`);
    if (triggerField) triggerField.classList.remove('active');
  }

  function closeAllModals() {
    const openModals = document.querySelectorAll('.prm-overlay.prm-open');
    openModals.forEach(el => closeModalEl(el));
  }

  /* ──────────────────────────────────────────────────────────
     3. 출발지 표시값 업데이트
        → plan-origin-display (모달 필드)
        → ws-origin-display (검색탭 라우트 필드)
        → window.currentDeparture 전역 동기화
     ────────────────────────────────────────────────────────── */
  function setOriginValue(val, countryName) {
    /* 표시 텍스트: 해외면 "나라 · 도시", 한국이면 도시만 */
    const displayText = (countryName && countryName !== '한국')
      ? `${countryName} · ${val}`
      : val;

    /* 플래닝 필드 */
    const dispEl = document.getElementById('plan-origin-display');
    if (dispEl) {
      dispEl.textContent = displayText;
      dispEl.classList.remove('placeholder');
    }

    /* 검색탭 라우트 필드 동기화 */
    const wsDisp = document.getElementById('ws-origin-display');
    if (wsDisp) wsDisp.textContent = val;

    /* 전역 상태 + localStorage */
    window.currentDeparture = val;
    try { localStorage.setItem('tp_departure', val); } catch {}

    /* 교통정보 뱃지 갱신 (wellness-search.js 함수가 있으면 호출) */
    if (typeof window._refreshTransportBadges === 'function') {
      window._refreshTransportBadges();
    }
  }

  /* ──────────────────────────────────────────────────────────
     4. 목적지 표시값 업데이트
        → plan-dest-display (모달 필드)
        → ws-dest-display (검색탭 라우트 필드)
        → 기존 플래닝 폼 chip 선택 상태도 동기화
     ────────────────────────────────────────────────────────── */
  function setDestValue(val, countryName) {
    /* 플래닝 필드 버튼 표시 */
    const dispEl = document.getElementById('plan-dest-display');
    if (dispEl) {
      dispEl.textContent = countryName ? `${countryName} · ${val}` : val;
      dispEl.classList.remove('placeholder');
    }

    /* 검색탭 라우트 필드 동기화 */
    const wsDisp = document.getElementById('ws-dest-display');
    if (wsDisp) wsDisp.textContent = val;

    /* 전역 상태 + localStorage */
    window.currentDestination = val;
    try { localStorage.setItem('tp_destination', val); } catch {}

    /* ── 기존 플래닝 폼 chip 동기화 ──
       country-grid에서 해당 나라 선택,
       dest-region-panel에서 해당 도시 chip 활성화 */
    if (countryName) {
      /* 나라 버튼 */
      document.querySelectorAll('#country-grid .country-btn').forEach(btn => {
        const isTarget = btn.dataset.country === countryName;
        btn.classList.toggle('active', isTarget);
      });

      /* region-block 표시 전환 */
      document.querySelectorAll('#dest-region-panel .region-block').forEach(block => {
        block.classList.toggle('active', block.dataset.country === countryName);
      });
    }

    /* 도시 chip active */
    document.querySelectorAll(
      '#destination-chips .chip, #destination-chips-2 .chip, .dest-overseas-chips .chip'
    ).forEach(chip => {
      chip.classList.toggle('selected', chip.dataset.val === val);
    });
  }

  /* ──────────────────────────────────────────────────────────
     5. 출발지 모달 초기화
     ────────────────────────────────────────────────────────── */
  function initOriginModal() {
    const overlay   = document.getElementById('plan-origin-modal');
    const closeBtn  = overlay?.querySelector('.prm-close');
    if (!overlay) return;

    /* ── 닫기 버튼 ── */
    closeBtn?.addEventListener('click', e => {
      e.stopPropagation();
      closeModal('plan-origin-modal');
    });

    /* ── 오버레이 배경 클릭 닫기 ── */
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeModal('plan-origin-modal');
    });

    /* ── 나라 버튼 → 해당 도시 패널 전환 ── */
    overlay.querySelectorAll('.prm-country-btn[data-country-origin]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const country = btn.dataset.countryOrigin;

        /* 나라 버튼 active */
        overlay.querySelectorAll('.prm-country-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        /* 도시 패널 전환 */
        overlay.querySelectorAll('.prm-city-panel').forEach(panel => {
          panel.classList.toggle('active', panel.dataset.originPanel === country);
        });

        /* prm-body 상단으로 스크롤 */
        const body = overlay.querySelector('.prm-body');
        if (body) body.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    /* ── 도시 칩 선택 ── */
    overlay.querySelectorAll('.prm-chip').forEach(chip => {
      chip.addEventListener('click', e => {
        e.stopPropagation();
        const val = chip.dataset.val;
        if (!val) return;

        /* 현재 활성 나라 파악 */
        const activePanel = overlay.querySelector('.prm-city-panel.active');
        const countryName = activePanel?.dataset.originPanel || '';

        /* 칩 active */
        overlay.querySelectorAll('.prm-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        /* 값 반영 (나라명도 함께 표시) */
        setOriginValue(val, countryName);

        /* 150ms 후 부드럽게 닫힘 */
        setTimeout(() => closeModal('plan-origin-modal'), 150);
      });
    });

    /* ── 초기 선택값 복원 ── */
    const saved = window.currentDeparture || localStorage.getItem('tp_departure') || '';
    if (saved) {
      overlay.querySelectorAll('.prm-chip').forEach(c => {
        c.classList.toggle('active', c.dataset.val === saved);
      });
    }

    /* ── 스와이프로 닫기 (터치) ── */
    attachSwipeDown(overlay.querySelector('.prm-sheet'), () => closeModal('plan-origin-modal'));
  }

  /* ──────────────────────────────────────────────────────────
     6. 목적지 모달 초기화
     ────────────────────────────────────────────────────────── */
  function initDestModal() {
    const overlay  = document.getElementById('plan-dest-modal');
    const closeBtn = overlay?.querySelector('.prm-close');
    if (!overlay) return;

    /* ── 닫기 버튼 ── */
    closeBtn?.addEventListener('click', e => {
      e.stopPropagation();
      closeModal('plan-dest-modal');
    });

    /* ── 오버레이 배경 클릭 닫기 ── */
    overlay.addEventListener('click', e => {
      if (e.target === overlay) closeModal('plan-dest-modal');
    });

    /* ── 나라 버튼 → 해당 도시 패널 전환 ── */
    overlay.querySelectorAll('.prm-country-btn[data-country-dest]').forEach(btn => {
      btn.addEventListener('click', e => {
        e.stopPropagation();
        const country = btn.dataset.countryDest;

        /* 나라 버튼 active */
        overlay.querySelectorAll('.prm-country-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        /* 도시 패널 전환 */
        overlay.querySelectorAll('.prm-city-panel').forEach(panel => {
          panel.classList.toggle('active', panel.dataset.countryPanel === country);
        });

        /* prm-body 상단으로 스크롤 */
        const body = overlay.querySelector('.prm-body');
        if (body) body.scrollTo({ top: 0, behavior: 'smooth' });
      });
    });

    /* ── 도시 칩 선택 ── */
    overlay.querySelectorAll('.prm-chip').forEach(chip => {
      chip.addEventListener('click', e => {
        e.stopPropagation();
        const val = chip.dataset.val;
        if (!val) return;

        /* 현재 활성 나라 파악 */
        const activePanel = overlay.querySelector('.prm-city-panel.active');
        const countryName = activePanel?.dataset.countryPanel || '';

        /* 칩 active */
        overlay.querySelectorAll('.prm-chip').forEach(c => c.classList.remove('active'));
        chip.classList.add('active');

        /* 값 반영 */
        setDestValue(val, countryName);

        /* 150ms 후 닫힘 */
        setTimeout(() => closeModal('plan-dest-modal'), 150);
      });
    });

    /* ── 초기 선택값 복원 ── */
    const savedDest = window.currentDestination || localStorage.getItem('tp_destination') || '';
    if (savedDest) {
      overlay.querySelectorAll('.prm-chip').forEach(c => {
        c.classList.toggle('active', c.dataset.val === savedDest);
      });
    }

    /* ── 스와이프로 닫기 ── */
    attachSwipeDown(overlay.querySelector('.prm-sheet'), () => closeModal('plan-dest-modal'));
  }

  /* ──────────────────────────────────────────────────────────
     7. 트리거 필드 클릭 바인딩
     ────────────────────────────────────────────────────────── */
  function bindTriggerFields() {
    document.querySelectorAll('.plan-route-field[data-modal]').forEach(field => {
      /* 이미 바인딩된 경우 중복 방지 */
      if (field._prmBound) return;
      field._prmBound = true;

      /* ── 클릭 ── */
      field.addEventListener('click', e => {
        e.preventDefault();
        e.stopPropagation();
        const modalId = field.dataset.modal;
        const overlay = document.getElementById(modalId);
        if (!overlay) return;

        if (overlay.classList.contains('prm-open')) {
          closeModal(modalId);
        } else {
          openModal(modalId);
        }
      });

      /* ── 키보드 접근성 (Enter/Space) ── */
      field.addEventListener('keydown', e => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          field.click();
        }
      });

      /* ── 입력 키보드 억제 (input 있을 경우) ── */
      field.querySelectorAll('input').forEach(inp => {
        inp.addEventListener('focus', e => {
          inp.blur();
          e.preventDefault();
        });
        inp.setAttribute('readonly', 'readonly');
      });
    });
  }

  /* ──────────────────────────────────────────────────────────
     8. 스와이프 다운 닫기 (터치 제스처)
     ────────────────────────────────────────────────────────── */
  function attachSwipeDown(sheet, closeFn) {
    if (!sheet) return;
    let startY = 0;
    let startScrollTop = 0;
    let isDragging = false;

    sheet.addEventListener('touchstart', e => {
      startY = e.touches[0].clientY;
      startScrollTop = sheet.querySelector('.prm-body')?.scrollTop || 0;
      isDragging = true;
    }, { passive: true });

    sheet.addEventListener('touchmove', e => {
      if (!isDragging) return;
      const deltaY = e.touches[0].clientY - startY;
      const body = sheet.querySelector('.prm-body');
      const bodyScrollTop = body?.scrollTop || 0;

      /* 본문이 최상단이고 아래로 당길 때만 시트 드래그 */
      if (deltaY > 0 && bodyScrollTop <= 0) {
        sheet.style.transform = `translateY(${Math.min(deltaY * 0.6, 120)}px)`;
        sheet.style.transition = 'none';
      }
    }, { passive: true });

    sheet.addEventListener('touchend', e => {
      if (!isDragging) return;
      isDragging = false;
      const deltaY = e.changedTouches[0].clientY - startY;
      sheet.style.transform = '';
      sheet.style.transition = '';

      /* 80px 이상 아래로 당기면 닫힘 */
      if (deltaY > 80) closeFn();
    }, { passive: true });
  }

  /* ──────────────────────────────────────────────────────────
     9. ESC 키로 닫기
     ────────────────────────────────────────────────────────── */
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeAllModals();
  });

  /* ──────────────────────────────────────────────────────────
     10. 공개 API (wellness-search.js 에서 refreshTransportBadges 호출)
     ────────────────────────────────────────────────────────── */
  window._refreshTransportBadges = function () {
    if (typeof refreshTransportBadges === 'function') {
      refreshTransportBadges();
    }
  };

  /* ──────────────────────────────────────────────────────────
     11. 초기화 실행
     ────────────────────────────────────────────────────────── */
  /* ──────────────────────────────────────────────────────────
     12. 스왑 버튼 — 출발지 ↔ 목적지 텍스트/상태 교환
     ────────────────────────────────────────────────────────── */
  function bindSwapButton() {
    const swapBtn   = document.getElementById('plan-swap-btn');
    const originEl  = document.getElementById('plan-origin-display');
    const destEl    = document.getElementById('plan-dest-display');
    if (!swapBtn || !originEl || !destEl) return;

    /* 중복 바인딩 방지 */
    if (swapBtn._prmSwapBound) return;
    swapBtn._prmSwapBound = true;

    swapBtn.addEventListener('click', e => {
      e.stopPropagation();

      /* ① 표시 텍스트 교환 */
      const tmpText = originEl.textContent;
      originEl.textContent = destEl.textContent;
      destEl.textContent   = tmpText;

      /* ② placeholder 클래스 교환
            — "선택" 상태(placeholder) 여부를 서로 바꿈 */
      const originIsPlaceholder = originEl.classList.contains('placeholder');
      const destIsPlaceholder   = destEl.classList.contains('placeholder');
      originEl.classList.toggle('placeholder', destIsPlaceholder);
      destEl.classList.toggle('placeholder',   originIsPlaceholder);

      /* ③ 전역 상태(window) + localStorage 교환 */
      const tmpDep          = window.currentDeparture  || '';
      window.currentDeparture   = window.currentDestination || '';
      window.currentDestination = tmpDep;
      try {
        localStorage.setItem('tp_departure',   window.currentDeparture);
        localStorage.setItem('tp_destination', window.currentDestination);
      } catch (_) {}

      /* ④ 검색탭 동기화 (존재 시) */
      const wsOriginDisp = document.getElementById('ws-origin-display');
      const wsDestDisp   = document.getElementById('ws-dest-display');
      if (wsOriginDisp) wsOriginDisp.textContent = window.currentDeparture;
      if (wsDestDisp)   wsDestDisp.textContent   = window.currentDestination;

      /* ⑤ 교통정보 뱃지 갱신 */
      if (typeof window._refreshTransportBadges === 'function') {
        window._refreshTransportBadges();
      }

      /* ⑥ 스왑 시각 피드백 — 버튼 회전 애니메이션 */
      swapBtn.classList.remove('prm-swap-spin');   /* 연속 클릭 리셋 */
      void swapBtn.offsetWidth;                     /* reflow 강제 */
      swapBtn.classList.add('prm-swap-spin');
      setTimeout(() => swapBtn.classList.remove('prm-swap-spin'), 400);
    });
  }

  function init() {
    initOriginModal();
    initDestModal();
    bindTriggerFields();
    bindSwapButton();

    /* 초기 표시값 복원 */
    const savedOrigin = window.currentDeparture || localStorage.getItem('tp_departure') || '';
    if (savedOrigin) {
      const el = document.getElementById('plan-origin-display');
      if (el) { el.textContent = savedOrigin; el.classList.remove('placeholder'); }
    }

    const savedDest = window.currentDestination || localStorage.getItem('tp_destination') || '';
    if (savedDest) {
      const el = document.getElementById('plan-dest-display');
      if (el) { el.textContent = savedDest; el.classList.remove('placeholder'); }
    }
  }

  /* DOM 준비 완료 후 실행 */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

  /* heroUnlocked / tabChanged 이벤트 대응 (늦게 DOM 삽입될 경우) */
  document.addEventListener('heroUnlocked', () => setTimeout(() => { bindTriggerFields(); }, 350));
  document.addEventListener('tabChanged', e => {
    if (e.detail?.tab === 'plan') setTimeout(() => { bindTriggerFields(); }, 120);
  });

})();
