/* ====================================================
   TRIPPICK — APP UI CONTROLLER
   상태바·하단네비 초기 숨김 → CTA 클릭 시 Fade-in 노출
   탭 전환 · 마이페이지 폼 · 토스트
   ==================================================== */

(function initAppUI() {
  'use strict';

  /* ─────────────────────────────────────────────────
     요소 참조
     ───────────────────────────────────────────────── */
  const statusbar  = document.getElementById('appStatusbar');
  const bottomNav  = document.getElementById('appBottomNav');
  const heroCta    = document.getElementById('heroCta');
  const sbTime     = document.getElementById('sbTime');
  const body       = document.body;

  /* ─────────────────────────────────────────────────
     1. 상태바 시간 실시간 업데이트
     ───────────────────────────────────────────────── */
  function updateTime() {
    if (!sbTime) return;
    const now = new Date();
    sbTime.textContent =
      String(now.getHours()).padStart(2,'0') + ':' +
      String(now.getMinutes()).padStart(2,'0');
  }
  updateTime();
  setInterval(updateTime, 10000);

  /* ─────────────────────────────────────────────────
     2. 상태바 테마 토글 (나이트모드 버튼 제거됨)
     ───────────────────────────────────────────────── */

  /* ─────────────────────────────────────────────────
     3. UI 노출 (reveal) — CTA 클릭 시 단 한 번 실행
        ① 상단바 위에서 슬라이드 다운 (Fade-in)
        ② 하단바 아래서 슬라이드 업  (Fade-in)
        ③ body 패딩 복원 (콘텐츠 밀림 방지)
        ④ 이후로는 항상 고정 유지
     ───────────────────────────────────────────────── */
  let uiRevealed = false;

  function revealUI() {
    if (uiRevealed) return;
    uiRevealed = true;

    // body 패딩 추가 (애니메이션 중에 추가해도 레이아웃 흔들림 없음)
    body.classList.add('ui-revealed');

    // 상단바·하단바 페이드인 (약간의 딜레이 차이로 자연스럽게)
    requestAnimationFrame(() => {
      if (statusbar) statusbar.classList.add('ui-visible');
      setTimeout(() => {
        if (bottomNav) bottomNav.classList.add('ui-visible');
      }, 80); // 80ms 차이로 순차 등장
    });
  }

  /* ─────────────────────────────────────────────────
     4. 탭 전환 코어
     ───────────────────────────────────────────────── */
  const navBtns = document.querySelectorAll('.bnav-btn');
  let   current = 'home';
  const ORDER   = ['home', 'search', 'plan', 'heart', 'mypage'];

  function switchTab(targetId) {
    if (targetId === current) return;

    const prevTab = document.getElementById('tab-' + current);
    const nextTab = document.getElementById('tab-' + targetId);
    if (!nextTab) return;

    const goRight = ORDER.indexOf(targetId) > ORDER.indexOf(current);

    // 이전 탭 퇴장
    if (prevTab) {
      prevTab.classList.remove('tab-active');
      prevTab.classList.add(goRight ? 'tab-exit-left' : 'tab-enter-right');
      setTimeout(() => prevTab.classList.remove('tab-exit-left','tab-enter-right'), 380);
    }

    // 다음 탭 진입
    nextTab.style.transform = `translateX(${goRight ? 30 : -30}px)`;
    nextTab.style.opacity   = '0';
    requestAnimationFrame(() => requestAnimationFrame(() => {
      nextTab.classList.add('tab-active');
      nextTab.style.transform = '';
      nextTab.style.opacity   = '';
    }));

    // 하단 네비 활성화
    navBtns.forEach(b => b.classList.toggle('active', b.dataset.target === targetId));

    // 플래닝 탭 진입 시 데모 섹션 이식
    if (targetId === 'plan') embedDemoSection();

    current = targetId;

    if (targetId === 'home') {
      const ht = document.getElementById('tab-home');
      if (ht) ht.scrollTop = 0;
    }
  }

  // 하단 네비 클릭
  navBtns.forEach(btn => {
    btn.addEventListener('click', () => {
      const target = btn.dataset.target;
      if (!target) return;
      btn.style.transform = 'scale(0.92)';
      setTimeout(() => { btn.style.transform = ''; }, 150);
      switchTab(target);
    });
  });

  // 초기 활성 탭
  const firstTab = document.getElementById('tab-home');
  if (firstTab) firstTab.classList.add('tab-active');

  /* ─────────────────────────────────────────────────
     5. 데모 섹션 → 플래닝 탭 이식
     ───────────────────────────────────────────────── */
  let demoEmbedded = false;

  function embedDemoSection() {
    if (demoEmbedded) return;
    const embed  = document.getElementById('demo-embed');
    const source = document.getElementById('demo');
    if (!embed || !source) return;
    embed.appendChild(source);
    source.style.display = '';
    demoEmbedded = true;
    setTimeout(() => {
      if (window._tripMap) { try { window._tripMap.invalidateSize(); } catch(e){} }
    }, 400);
  }

  /* ─────────────────────────────────────────────────
     6. 히어로 CTA → UI 노출 + 플래닝 탭 전환
        순서: hero 슬라이드업 → UI reveal → 탭 전환
     ───────────────────────────────────────────────── */
  if (heroCta) {
    heroCta.addEventListener('click', (e) => {
      e.preventDefault();
      e.stopImmediatePropagation(); // main.js unlock과 충돌 방지

      // ★ 비로그인 플래닝 3회 제한 체크
      if (typeof window.asCheckPlanLimit === 'function') {
        if (!window.asCheckPlanLimit()) return; // 차단 시 중단 (모달 팝업)
      }

      // main.js의 공개 unlock 함수 호출
      if (window._heroUnlock) {
        window._heroUnlock(() => {
          // 히어로 퇴장 완료 후 UI 노출 + 탭 전환
          revealUI();
          setTimeout(() => switchTab('plan'), 60);
        });
      } else {
        // fallback (main.js 로드 전)
        revealUI();
        switchTab('plan');
      }
    });
  }

  // ★ auth-system.js 탭 전환용 공개 함수
  window._appSwitchTab = switchTab;

  /* ─────────────────────────────────────────────────
     7. 앵커 링크 처리 (#demo → plan 탭)
     ───────────────────────────────────────────────── */
  document.addEventListener('click', (e) => {
    const link = e.target.closest('a[href^="#"]');
    if (!link) return;
    const href = link.getAttribute('href');
    if (href === '#') return;

    if (href === '#demo') {
      e.preventDefault();
      if (!uiRevealed) revealUI();
      switchTab('plan');
      return;
    }
    // 히어로 잠금 중 다른 앵커 차단
    if (body.classList.contains('hero-locked')) e.preventDefault();
  }, true);

  /* ─────────────────────────────────────────────────
     8. 마이페이지 — 로그인 / 회원가입 탭 전환
     ───────────────────────────────────────────────── */
  const authLoginTab  = document.getElementById('authLoginTab');
  const authSignupTab = document.getElementById('authSignupTab');
  const loginForm     = document.getElementById('loginForm');
  const signupForm    = document.getElementById('signupForm');

  function switchAuthTab(showLogin) {
    if (!loginForm || !signupForm) return;
    loginForm.classList.toggle('hidden', !showLogin);
    signupForm.classList.toggle('hidden',  showLogin);
    authLoginTab  && authLoginTab.classList.toggle('active',  showLogin);
    authSignupTab && authSignupTab.classList.toggle('active', !showLogin);
  }

  authLoginTab  && authLoginTab.addEventListener('click',  () => switchAuthTab(true));
  authSignupTab && authSignupTab.addEventListener('click',  () => switchAuthTab(false));

  loginForm  && loginForm.addEventListener('submit',  (e) => { e.preventDefault(); showToast('✅ 로그인 기능은 준비 중이에요!'); });
  signupForm && signupForm.addEventListener('submit', (e) => { e.preventDefault(); showToast('✅ 회원가입 기능은 준비 중이에요!'); });

  document.querySelectorAll('.social-btn').forEach(btn =>
    btn.addEventListener('click', () => showToast('소셜 로그인은 준비 중이에요 🔜'))
  );

  /* ─────────────────────────────────────────────────
     9. 알림 버튼
     ───────────────────────────────────────────────── */
  const sbNotif = document.getElementById('sbNotif');
  sbNotif && sbNotif.addEventListener('click', () => showToast('🔔 알림 기능은 준비 중이에요!'));

  /* ─────────────────────────────────────────────────
     10. 상태바 로고 → 최초 홈(히어로) 화면으로 완전 복귀
     ───────────────────────────────────────────────── */
  const sbLogoBtn = document.getElementById('sbLogoBtn');
  sbLogoBtn && sbLogoBtn.addEventListener('click', (e) => {
    e.preventDefault();
    resetToHome();
  });

  function resetToHome() {
    /* ─ 로고 pulse 피드백 ─ */
    if (sbLogoBtn) {
      sbLogoBtn.classList.add('sb-logo--returning');
      setTimeout(() => sbLogoBtn.classList.remove('sb-logo--returning'), 460);
    }

    /* ① 웰니스 검색 상태 초기화 */
    const wsInput       = document.getElementById('ws-search-input');
    const wsResultArea  = document.getElementById('ws-result-area');
    const wsNoResult    = document.getElementById('ws-no-result');
    const wsPlaceholder = document.getElementById('ws-placeholder');
    const wsChips       = document.querySelectorAll('.ws-quick-chip');

    if (wsInput) wsInput.value = '';
    if (wsResultArea) {
      wsResultArea.style.display  = 'none';
      wsResultArea.style.opacity  = '0';
      wsResultArea.innerHTML      = '';
    }
    if (wsNoResult)    wsNoResult.style.display    = 'none';
    if (wsPlaceholder) wsPlaceholder.style.display = '';
    wsChips.forEach(c => c.classList.remove('ws-quick-chip--active'));

    /* ② 모든 폼 입력 초기화 (플래너 인풋 등) */
    document.querySelectorAll('.app-tab input, .app-tab select, .app-tab textarea')
      .forEach(el => {
        if (el.type === 'checkbox' || el.type === 'radio') { el.checked = false; }
        else { el.value = ''; }
      });

    /* ③ 하단 네비 홈 버튼 활성화 */
    navBtns.forEach(b => b.classList.toggle('active', b.dataset.target === 'home'));

    /* ④ 모든 탭 비활성화 → home 탭 활성화 */
    document.querySelectorAll('.app-tab').forEach(t => {
      t.classList.remove('tab-active', 'tab-exit-left', 'tab-enter-right');
      t.style.transform = '';
      t.style.opacity   = '';
    });
    const homeTab = document.getElementById('tab-home');
    if (homeTab) {
      homeTab.classList.add('tab-active');
      homeTab.scrollTop = 0;
    }
    current = 'home';

    /* ⑤ 상태바 & 하단바 숨김 → 히어로 전체 화면으로 복귀 */
    if (statusbar) statusbar.classList.remove('ui-visible');
    if (bottomNav) bottomNav.classList.remove('ui-visible');
    body.classList.remove('ui-revealed');
    uiRevealed = false;

    /* ⑥ _heroUnlock 재사용 가능하도록 해제 상태 초기화 */
    //   → _heroRestore가 hero를 다시 보여주고 스크롤을 재잠금
    if (window._heroRestore) {
      window._heroRestore();
    } else {
      /* fallback: main.js 로드 전이면 직접 처리 */
      const hero = document.getElementById('hero');
      if (hero) {
        hero.style.display    = '';
        hero.style.transform  = 'translateY(0)';
        hero.style.opacity    = '1';
      }
      document.body.style.overflow = 'hidden';
    }
  }

  /* 외부 접근용 공개 (wellness-search.js 등에서 필요 시 사용 가능) */
  window._resetToHome = resetToHome;

  // ★ revealUI 외부 공개 (auth-system.js 로그인 후 탭 전환 시 UI 보장)
  window._revealUI = revealUI;

  /* ─────────────────────────────────────────────────
     11. 토스트 알림
     ───────────────────────────────────────────────── */
  let toastTimer = null;

  function showToast(msg) {
    let toast = document.querySelector('.app-toast');
    if (!toast) {
      toast = document.createElement('div');
      toast.className = 'app-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('show'), 2400);
  }

})();
