/* ================================================================
   TRIPPICK — BOOKMARK (찜하기) 컨트롤러  v1.0
   ================================================================
   ✅ 기존 main.js / app-ui.js / travelData.js 등 일절 수정 없음
   ✅ MutationObserver 로 .tl-card 요소 감지 → 하트 버튼 오버레이 삽입
   ✅ localStorage('trippick-bookmarks') 에 찜 목록 영구 저장
   ✅ #tab-heart 탭 콘텐츠를 완전히 교체(Coming Soon → 실제 찜 목록)
   ✅ 하단 네비 하트 버튼에 배지 카운터 자동 업데이트
   ================================================================ */

(function initBookmark() {
  'use strict';

  /* ──────────────────────────────────────────
     ① 스토리지 키 & 유틸
  ────────────────────────────────────────── */
  const STORAGE_KEY = 'trippick-bookmarks';

  /** localStorage에서 찜 목록 배열 반환 */
  function loadBookmarks() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    } catch (e) {
      return [];
    }
  }

  /** localStorage에 찜 목록 저장 */
  function saveBookmarks(list) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
    } catch (e) {}
  }

  /** 고유 ID 생성 — 장소이름+설명 해시 */
  function makeId(name, desc) {
    const raw = (name || '') + '||' + (desc || '');
    let h = 0;
    for (let i = 0; i < raw.length; i++) {
      h = Math.imul(31, h) + raw.charCodeAt(i) | 0;
    }
    return 'bm_' + Math.abs(h).toString(36);
  }

  /** 해당 ID가 찜 목록에 있는지 확인 */
  function isBookmarked(id) {
    return loadBookmarks().some(b => b.id === id);
  }

  /** 찜 추가 */
  function addBookmark(item) {
    const list = loadBookmarks();
    if (!list.some(b => b.id === item.id)) {
      list.unshift({ ...item, savedAt: Date.now() });
      saveBookmarks(list);
    }
  }

  /** 찜 제거 */
  function removeBookmark(id) {
    saveBookmarks(loadBookmarks().filter(b => b.id !== id));
  }

  /* ──────────────────────────────────────────
     ② 토스트
  ────────────────────────────────────────── */
  let _toastEl = null;
  let _toastTimer = null;

  function showBmToast(msg) {
    if (!_toastEl) {
      _toastEl = document.createElement('div');
      _toastEl.className = 'bm-toast';
      document.body.appendChild(_toastEl);
    }
    _toastEl.textContent = msg;
    _toastEl.classList.add('bm-toast-show');
    clearTimeout(_toastTimer);
    _toastTimer = setTimeout(() => {
      _toastEl && _toastEl.classList.remove('bm-toast-show');
    }, 2000);
  }

  /* ──────────────────────────────────────────
     ③ 하단 네비 배지
  ────────────────────────────────────────── */
  function updateNavBadge() {
    const heartNavBtn = document.querySelector('.bnav-btn[data-target="heart"]');
    if (!heartNavBtn) return;

    // relative 포지셔닝 확보
    if (getComputedStyle(heartNavBtn).position === 'static') {
      heartNavBtn.style.position = 'relative';
    }

    let badge = heartNavBtn.querySelector('.bm-nav-badge');
    const count = loadBookmarks().length;

    if (count === 0) {
      if (badge) badge.remove();
      return;
    }

    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'bm-nav-badge';
      heartNavBtn.appendChild(badge);
    }

    badge.textContent = count > 99 ? '99+' : String(count);

    // 팝 애니메이션
    badge.classList.remove('bm-badge-pop');
    void badge.offsetWidth; // reflow
    badge.classList.add('bm-badge-pop');
  }

  /* ──────────────────────────────────────────
     ④ 하트 버튼 생성 & 삽입
  ────────────────────────────────────────── */

  /**
   * tl-card DOM에서 장소 정보 추출
   */
  function extractSpotData(cardEl) {
    // tl-name에서 배지 텍스트(FREE, 추천) 제거 후 장소명만 추출
    const nameEl = cardEl.querySelector('.tl-name');
    let name = '';
    if (nameEl) {
      const clone = nameEl.cloneNode(true);
      clone.querySelectorAll('.tl-badge').forEach(b => b.remove());
      name = clone.textContent.trim().replace(/\s+/g, ' ');
    }
    const desc  = (cardEl.querySelector('.tl-desc')?.textContent || '').trim();
    const emoji = (cardEl.querySelector('.tl-emoji')?.textContent || '').trim();
    const vibe  = (cardEl.querySelector('.tl-vibe')?.textContent || '').trim();

    // 비용 파싱 — "₩ 12,000" 형태 또는 "FREE"
    const costEl = cardEl.querySelector('.tl-cost');
    let cost = 0;
    if (costEl && !costEl.classList.contains('tl-free')) {
      const txt = costEl.textContent.replace(/[₩,\s]/g, '');
      cost = parseInt(txt) || 0;
    }

    // 목적지 추출 — result-title 또는 plan-title 에서
    const dest = (
      document.getElementById('result-title')?.textContent ||
      document.querySelector('.result-plan .plan-title')?.textContent ||
      ''
    ).replace(/^(🎲\s*미스터리\s*트립!?\s*)/i, '').trim();

    return { name, desc, emoji, vibe, cost, dest };
  }

  /**
   * 카드에 하트 버튼 삽입 (중복 방지)
   */
  function injectHeartBtn(cardEl) {
    if (cardEl.querySelector('.bm-heart-btn')) return; // 이미 삽입됨

    // position: relative 확보
    cardEl.classList.add('bm-card-wrap');

    const spot = extractSpotData(cardEl);
    const bmId = makeId(spot.name, spot.desc);
    const active = isBookmarked(bmId);

    const btn = document.createElement('button');
    btn.className = 'bm-heart-btn' + (active ? ' bm-active' : '');
    btn.setAttribute('aria-label', active ? '찜 해제' : '찜하기');
    btn.setAttribute('title',      active ? '찜 해제' : '찜하기');
    btn.dataset.bmId = bmId;

    // SVG 하트
    btn.innerHTML = `<svg class="bm-heart-icon" viewBox="0 0 24 24" fill="${active ? '#fff' : 'none'}"
      stroke="${active ? '#fff' : '#ff4d6d'}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round">
      <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z"/>
    </svg>`;

    btn.addEventListener('click', (e) => {
      e.stopPropagation();

      const currently = isBookmarked(bmId);

      if (currently) {
        removeBookmark(bmId);
        btn.classList.remove('bm-active');
        btn.setAttribute('aria-label', '찜하기');
        btn.setAttribute('title', '찜하기');
        btn.querySelector('.bm-heart-icon').setAttribute('fill', 'none');
        btn.querySelector('.bm-heart-icon').setAttribute('stroke', '#ff4d6d');
        showBmToast('💔 찜 목록에서 제거했어요');
      } else {
        addBookmark({ id: bmId, ...spot });
        btn.classList.add('bm-active');
        btn.setAttribute('aria-label', '찜 해제');
        btn.setAttribute('title', '찜 해제');
        btn.querySelector('.bm-heart-icon').setAttribute('fill', '#fff');
        btn.querySelector('.bm-heart-icon').setAttribute('stroke', '#fff');
        showBmToast('❤️ ' + (spot.name || '장소') + ' 찜 완료!');
      }

      // 팝 애니메이션
      btn.classList.remove('bm-pop');
      void btn.offsetWidth;
      btn.classList.add('bm-pop');

      // 배지 & 탭 갱신
      updateNavBadge();
      renderHeartTab();
    });

    cardEl.appendChild(btn);
  }

  /* ──────────────────────────────────────────
     ⑤ MutationObserver — tl-card 감지
  ────────────────────────────────────────── */
  const observer = new MutationObserver((mutations) => {
    mutations.forEach(mut => {
      mut.addedNodes.forEach(node => {
        if (!(node instanceof Element)) return;

        // 직접 tl-card인 경우
        if (node.classList.contains('tl-card')) {
          injectHeartBtn(node);
          return;
        }
        // 하위에 tl-card가 있는 경우
        node.querySelectorAll('.tl-card').forEach(injectHeartBtn);
      });
    });
  });

  // result-content가 생기면 그 안을 관찰
  function startObserving() {
    const resultContent = document.getElementById('result-content');
    if (resultContent) {
      observer.observe(resultContent, { childList: true, subtree: true });

      // 이미 존재하는 tl-card에도 적용
      resultContent.querySelectorAll('.tl-card').forEach(injectHeartBtn);
    } else {
      // result-content가 아직 없으면 appMain을 관찰
      const appMain = document.getElementById('appMain');
      if (appMain) {
        const waitObserver = new MutationObserver(() => {
          const rc = document.getElementById('result-content');
          if (rc) {
            waitObserver.disconnect();
            observer.observe(rc, { childList: true, subtree: true });
            rc.querySelectorAll('.tl-card').forEach(injectHeartBtn);
          }
        });
        waitObserver.observe(appMain, { childList: true, subtree: true });
      }
    }
  }

  /* ──────────────────────────────────────────
     ⑥ #tab-heart 탭 콘텐츠 교체 & 렌더링
  ────────────────────────────────────────── */

  let heartTabInitialized = false;

  function buildHeartTabShell() {
    if (heartTabInitialized) return;
    heartTabInitialized = true;

    const tab = document.getElementById('tab-heart');
    if (!tab) return;

    // Coming Soon 내용 제거 후 찜 탭 UI 삽입
    tab.innerHTML = `
      <div class="bm-tab-wrap" id="bmTabWrap">
        <!-- 헤더 -->
        <div class="bm-tab-header">
          <div class="bm-tab-title">
            <span class="bm-tab-title-icon">❤️</span>
            <span>내 찜 목록</span>
            <span class="bm-tab-count" id="bmTabCount">0</span>
          </div>
          <button class="bm-tab-clear-btn" id="bmClearAll">전체 삭제</button>
        </div>
        <!-- 목록 영역 -->
        <div id="bmListArea"></div>
      </div>
    `;

    // 전체 삭제 버튼
    document.getElementById('bmClearAll').addEventListener('click', () => {
      if (loadBookmarks().length === 0) return;
      if (confirm('찜 목록을 모두 삭제할까요?')) {
        saveBookmarks([]);
        updateNavBadge();
        renderHeartTab();
        // 모든 하트 버튼 비활성화
        document.querySelectorAll('.bm-heart-btn.bm-active').forEach(btn => {
          btn.classList.remove('bm-active');
          btn.setAttribute('aria-label', '찜하기');
          btn.setAttribute('title', '찜하기');
          const svg = btn.querySelector('.bm-heart-icon');
          if (svg) {
            svg.setAttribute('fill', 'none');
            svg.setAttribute('stroke', '#ff4d6d');
          }
        });
        showBmToast('🗑️ 전체 찜 목록을 삭제했어요');
      }
    });
  }

  function renderHeartTab() {
    const listArea = document.getElementById('bmListArea');
    const countEl  = document.getElementById('bmTabCount');
    if (!listArea) return;

    const list = loadBookmarks();

    // 카운트 배지
    if (countEl) countEl.textContent = list.length;

    if (list.length === 0) {
      listArea.innerHTML = `
        <div class="bm-empty">
          <div class="bm-empty-icon">🤍</div>
          <div class="bm-empty-title">아직 찜한 장소가 없어요</div>
          <div class="bm-empty-sub">여행 플랜을 생성하고<br>마음에 드는 장소에 ❤️를 눌러보세요!</div>
          <div class="bm-empty-hint">
            <span>💡</span>
            <span>플래닝 탭 → 플랜 생성 후 각 장소 우측 상단 ♡ 클릭</span>
          </div>
        </div>
      `;
      return;
    }

    // 날짜 포맷
    function fmtDate(ms) {
      const d = new Date(ms);
      return `${d.getMonth()+1}/${d.getDate()} ${String(d.getHours()).padStart(2,'0')}:${String(d.getMinutes()).padStart(2,'0')}`;
    }

    listArea.innerHTML = `
      <div class="bm-list">
        ${list.map(item => {
          const isFree = !item.cost || item.cost === 0;
          const costStr = isFree
            ? '<span class="bm-card-cost bm-free">FREE</span>'
            : `<span class="bm-card-cost">₩${(item.cost || 0).toLocaleString('ko-KR')}</span>`;

          return `
            <div class="bm-card" data-bm-id="${item.id}">
              <div class="bm-card-top">
                <div class="bm-card-emoji">${item.emoji || '📍'}</div>
                <div class="bm-card-info">
                  <div class="bm-card-name">${item.name || '장소'}</div>
                  ${item.desc ? `<div class="bm-card-desc">${item.desc}</div>` : ''}
                </div>
                <button class="bm-card-remove" data-bm-id="${item.id}" aria-label="찜 제거">
                  <i class="fas fa-times"></i>
                </button>
              </div>
              <div class="bm-card-bottom">
                ${item.vibe ? `<span class="bm-card-vibe">${item.vibe}</span>` : '<span></span>'}
                ${costStr}
              </div>
              <div class="bm-card-meta">
                ${item.dest ? `<span class="bm-card-dest-chip">📍 ${item.dest}</span>` : ''}
                <span>저장 ${fmtDate(item.savedAt)}</span>
              </div>
            </div>
          `;
        }).join('')}
      </div>
    `;

    // 개별 제거 버튼 이벤트
    listArea.querySelectorAll('.bm-card-remove').forEach(btn => {
      btn.addEventListener('click', () => {
        const bmId = btn.dataset.bmId;
        removeBookmark(bmId);

        // 카드 제거 애니메이션
        const card = btn.closest('.bm-card');
        if (card) {
          card.style.transition = 'opacity 0.22s, transform 0.22s';
          card.style.opacity = '0';
          card.style.transform = 'translateX(20px)';
          setTimeout(() => {
            updateNavBadge();
            renderHeartTab();

            // 대응하는 하트 버튼도 비활성화
            const heartBtn = document.querySelector(`.bm-heart-btn[data-bm-id="${bmId}"]`);
            if (heartBtn) {
              heartBtn.classList.remove('bm-active');
              heartBtn.setAttribute('aria-label', '찜하기');
              heartBtn.setAttribute('title', '찜하기');
              const svg = heartBtn.querySelector('.bm-heart-icon');
              if (svg) {
                svg.setAttribute('fill', 'none');
                svg.setAttribute('stroke', '#ff4d6d');
              }
            }
          }, 220);
        }

        showBmToast('💔 찜 목록에서 제거했어요');
      });
    });
  }

  /* ──────────────────────────────────────────
     ⑦ 탭 전환 시 찜 탭 감지 → 렌더링
  ────────────────────────────────────────── */
  function watchTabSwitch() {
    // app-ui.js 의 탭 전환은 .tab-active 클래스로 관리됨
    // MutationObserver로 tab-heart의 tab-active 클래스 변화 감지
    const heartTab = document.getElementById('tab-heart');
    if (!heartTab) return;

    const tabObserver = new MutationObserver(() => {
      if (heartTab.classList.contains('tab-active')) {
        buildHeartTabShell();
        renderHeartTab();
      }
    });
    tabObserver.observe(heartTab, { attributes: true, attributeFilter: ['class'] });

    // 하단 네비 버튼 클릭으로도 트리거
    const heartNavBtn = document.querySelector('.bnav-btn[data-target="heart"]');
    if (heartNavBtn) {
      heartNavBtn.addEventListener('click', () => {
        setTimeout(() => {
          buildHeartTabShell();
          renderHeartTab();
        }, 50);
      });
    }
  }

  /* ──────────────────────────────────────────
     ⑧ 초기화
  ────────────────────────────────────────── */
  function init() {
    startObserving();
    watchTabSwitch();
    updateNavBadge();

    // 페이지 로드 시 이미 heart 탭이 활성이면 즉시 렌더
    const heartTab = document.getElementById('tab-heart');
    if (heartTab && heartTab.classList.contains('tab-active')) {
      buildHeartTabShell();
      renderHeartTab();
    }
  }

  // DOMContentLoaded 이후 실행
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
