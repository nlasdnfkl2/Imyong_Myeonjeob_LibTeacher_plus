(function () {
  const SECTIONS = ['sec-1', 'sec-2', 'sec-3', 'sec-4', 'sec-5', 'sec-6', 'sec-7'];
  const STORAGE_PREFIX = 'busan_lib_2026_recipe_v2_';
  const STEP_SECONDS = 600;
  const PDF_FILE_NAME = '2026_sichaek.pdf';
  const PDF_TOTAL_PAGES = 128; // 2면 모아찍기 기준 실제 PDF 총 페이지 수

  const FALLBACK_DATA = {
    keywords: {
      책똑똑: {
        cat: '독서·문해력 핵심 사업',
        title: '일상 속 「책똑똑」 활동 & 책똑똑 문해력',
        pdfPage: 16, // 책자 30쪽(용어 설명 및 학교도서관 운영) 기준 실제 PDF 페이지
        pdfContextPages: [15, 16, 18], // 15p(책자 29쪽 독서·인문교육), 16p(책자 30쪽), 18p(책자 35쪽 책똑똑 문해력)
        pdfNote: 'PDF 16쪽(책자 30쪽) 책똑똑 용어·학교도서관 운영 / PDF 15·18쪽(책자 29·35쪽) 연계',
        def: '(두드리기)-(열기)-(나누기) 기반의 자기주도적 독서 활동입니다.',
        role: '발문·토론형 도서관 프로그램 및 교과 연계 독서수업에 활용합니다.',
        tip: '“‘책똑똑’의 두드리기-열기-나누기 흐름을 도서관 큐레이션과 독서토론에 녹여내겠습니다.”'
      }
    },
    questions: [
      {
        id: 'RD-01',
        theme: 'reading',
        themeLabel: '독서·문해력·도서관',
        q: '부산교육청의 「책똑똑」 활동(두드리기-열기-나누기)과 「책열매」·「독서로」를 학교도서관 운영 및 교과 연계 독서수업에 어떻게 접목할 것인지 구체적으로 말씀해 보세요.',
        hint: '① 비전·역점과제 제시 → ② 책똑똑 3단계·책열매·독서로 연계 → ③ 도서관운영위·교과 협력으로 마무리.',
        followup: '“독서 기록이 학생들에게 부담이 될 때는 어떻게 조율하시겠습니까?”'
      }
    ]
  };

  let KEYWORDS = FALLBACK_DATA.keywords;
  let INTERVIEW_QUESTIONS = FALLBACK_DATA.questions;

  function getStore(key, fallback) {
    try {
      const raw = localStorage.getItem(STORAGE_PREFIX + key);
      return raw !== null ? JSON.parse(raw) : fallback;
    } catch (e) {
      return fallback;
    }
  }

  function setStore(key, val) {
    try {
      localStorage.setItem(STORAGE_PREFIX + key, JSON.stringify(val));
    } catch (e) {}
  }

  // 0. Mobile / Low-Res Topbar Tools Toggle
  const mobileToolsToggleBtn = document.getElementById('mobileToolsToggleBtn');
  const toolbarControls = document.getElementById('toolbarControls');
  const mobileFocusBtn = document.getElementById('mobileFocusBtn');

  function setMobileToolsOpen(open) {
    if (!mobileToolsToggleBtn || !toolbarControls) return;
    toolbarControls.classList.toggle('is-open', open);
    mobileToolsToggleBtn.setAttribute('aria-expanded', String(open));
    mobileToolsToggleBtn.classList.toggle('active', open);
  }

  if (mobileToolsToggleBtn && toolbarControls) {
    mobileToolsToggleBtn.addEventListener('click', () => {
      const nextState = !toolbarControls.classList.contains('is-open');
      setMobileToolsOpen(nextState);
    });
  }

  // 1. Theme (Light / Dark)
  const themeBtn = document.getElementById('themeBtn');
  const savedTheme = getStore('theme', 'light');
  if (savedTheme === 'dark') {
    document.documentElement.setAttribute('data-theme', 'dark');
    themeBtn.textContent = '☀️';
  }

  themeBtn.addEventListener('click', () => {
    const isDark = document.documentElement.getAttribute('data-theme') === 'dark';
    if (isDark) {
      document.documentElement.removeAttribute('data-theme');
      themeBtn.textContent = '🌙';
      setStore('theme', 'light');
    } else {
      document.documentElement.setAttribute('data-theme', 'dark');
      themeBtn.textContent = '☀️';
      setStore('theme', 'dark');
    }
  });

  // 2. Mobile Drawer
  const mobileDrawer = document.getElementById('mobileDrawer');
  const drawerBackdrop = document.getElementById('drawerBackdrop');
  const openDrawerBtn = document.getElementById('openDrawerBtn');
  const closeDrawerBtn = document.getElementById('closeDrawerBtn');
  const mobileNavMount = document.getElementById('mobileNavMount');
  const sidebarNavClone = document.querySelector('.sidebar').cloneNode(true);

  sidebarNavClone.style.display = 'block';
  sidebarNavClone.style.position = 'static';
  sidebarNavClone.style.border = 'none';
  sidebarNavClone.style.boxShadow = 'none';
  sidebarNavClone.style.padding = '0';
  sidebarNavClone.style.width = '100%';
  sidebarNavClone.style.maxHeight = 'none';
  mobileNavMount.appendChild(sidebarNavClone);

  function closeDrawer() {
    mobileDrawer.classList.remove('open');
    drawerBackdrop.classList.remove('open');
  }

  openDrawerBtn.addEventListener('click', () => {
    mobileDrawer.classList.add('open');
    drawerBackdrop.classList.add('open');
  });
  closeDrawerBtn.addEventListener('click', closeDrawer);
  drawerBackdrop.addEventListener('click', closeDrawer);
  mobileDrawer.addEventListener('click', (e) => {
    if (e.target.closest('a')) closeDrawer();
  });

  // 3. Keyword Modal + 2026_sichaek.pdf Page Navigation & External Window
  const kwModalBackdrop = document.getElementById('kwModalBackdrop');
  const kwModalCat = document.getElementById('kwModalCat');
  const kwModalTitle = document.getElementById('kwModalTitle');
  const kwModalDef = document.getElementById('kwModalDef');
  const kwModalRole = document.getElementById('kwModalRole');
  const kwModalTip = document.getElementById('kwModalTip');
  const kwModalClose = document.getElementById('kwModalClose');

  const kwPdfMeta = document.getElementById('kwPdfMeta');
  const kwPdfNote = document.getElementById('kwPdfNote');
  const kwPdfFrame = document.getElementById('kwPdfFrame');
  const kwPdfPrevBtn = document.getElementById('kwPdfPrevBtn');
  const kwPdfHomeBtn = document.getElementById('kwPdfHomeBtn');
  const kwPdfNextBtn = document.getElementById('kwPdfNextBtn');
  const kwPdfExternalBtn = document.getElementById('kwPdfExternalBtn');

  let lastFocusedEl = null;
  let activePdfBasePage = 1;
  let activePdfCurrentPage = 1;
  let activePdfContextRange = [1, 1, 2];

  function clampPdfPage(page) {
    return Math.min(PDF_TOTAL_PAGES, Math.max(1, Number(page) || 1));
  }

  function buildPdfPageUrl(page) {
    const safePage = clampPdfPage(page);
    return `${PDF_FILE_NAME}#page=${safePage}&view=FitH`;
  }

  function renderPdfPageState() {
    const safePage = clampPdfPage(activePdfCurrentPage);
    activePdfCurrentPage = safePage;

    const minCtx = clampPdfPage(Math.min(...activePdfContextRange));
    const maxCtx = clampPdfPage(Math.max(...activePdfContextRange));
    const offsetLabel =
      safePage === activePdfBasePage
        ? '기준 쪽'
        : safePage < activePdfBasePage
          ? `기준 대비 -${activePdfBasePage - safePage}쪽 (이전 맥락)`
          : `기준 대비 +${safePage - activePdfBasePage}쪽 (다음 맥락)`;

    kwPdfMeta.textContent = `현재 ${safePage}쪽 / 전체 ${PDF_TOTAL_PAGES}쪽 · 기준 ${activePdfBasePage}쪽 (${offsetLabel}) · 전후 맥락 ${minCtx}~${maxCtx}쪽`;
    kwPdfFrame.src = buildPdfPageUrl(safePage);
    kwPdfExternalBtn.href = `${PDF_FILE_NAME}#page=${safePage}`;

    kwPdfPrevBtn.disabled = safePage <= 1;
    kwPdfNextBtn.disabled = safePage >= PDF_TOTAL_PAGES;
  }

  function openKeywordModal(key, triggerEl) {
    const entry = KEYWORDS[key];
    if (!entry) return;
    lastFocusedEl = triggerEl || document.activeElement;
    kwModalCat.textContent = entry.cat;
    kwModalTitle.textContent = entry.title;
    kwModalDef.textContent = entry.def;
    kwModalRole.textContent = entry.role;
    kwModalTip.textContent = entry.tip;

    const basePage = clampPdfPage(entry.pdfPage || 1);
    const contextPages =
      Array.isArray(entry.pdfContextPages) && entry.pdfContextPages.length > 0
        ? entry.pdfContextPages.map(clampPdfPage)
        : [clampPdfPage(basePage - 1), basePage, clampPdfPage(basePage + 1)];

    activePdfBasePage = basePage;
    activePdfCurrentPage = basePage;
    activePdfContextRange = contextPages;
    kwPdfNote.textContent = entry.pdfNote || '2026_sichaek.pdf 원문 기준 페이지로 이동합니다.';
    renderPdfPageState();

    kwModalBackdrop.classList.add('open');
    kwModalClose.focus();
  }

  function closeKeywordModal() {
    kwModalBackdrop.classList.remove('open');
    kwPdfFrame.src = 'about:blank';
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
      lastFocusedEl = null;
    }
  }

  kwPdfPrevBtn.addEventListener('click', () => {
    activePdfCurrentPage = clampPdfPage(activePdfCurrentPage - 1);
    renderPdfPageState();
  });

  kwPdfHomeBtn.addEventListener('click', () => {
    activePdfCurrentPage = clampPdfPage(activePdfBasePage);
    renderPdfPageState();
  });

  kwPdfNextBtn.addEventListener('click', () => {
    activePdfCurrentPage = clampPdfPage(activePdfCurrentPage + 1);
    renderPdfPageState();
  });

  kwPdfExternalBtn.addEventListener('click', (e) => {
    const targetUrl = `${PDF_FILE_NAME}#page=${clampPdfPage(activePdfCurrentPage)}`;
    kwPdfExternalBtn.href = targetUrl;
    const win = window.open(targetUrl, '_blank', 'noopener,noreferrer');
    if (win) {
      e.preventDefault();
      win.focus();
    }
  });

  document.addEventListener('click', (e) => {
    const kwBtn = e.target.closest('.kw-btn');
    if (kwBtn) {
      e.preventDefault();
      e.stopPropagation();
      openKeywordModal(kwBtn.getAttribute('data-kw'), kwBtn);
    }
  });

  kwModalClose.addEventListener('click', closeKeywordModal);
  kwModalBackdrop.addEventListener('click', (e) => {
    if (e.target === kwModalBackdrop) closeKeywordModal();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && kwModalBackdrop.classList.contains('open')) {
      closeKeywordModal();
    }
  });

  // 4. Random Question Bank
  const rqThemeBar = document.getElementById('rqThemeBar');
  const rqCurrentThemeTag = document.getElementById('rqCurrentThemeTag');
  const rqQuestionId = document.getElementById('rqQuestionId');
  const rqQuestionText = document.getElementById('rqQuestionText');
  const rqNextBtn = document.getElementById('rqNextBtn');
  const rqToggleHintBtn = document.getElementById('rqToggleHintBtn');
  const rqHintBox = document.getElementById('rqHintBox');
  const rqCounterText = document.getElementById('rqCounterText');
  const rqSendToSimBtn = document.getElementById('rqSendToSimBtn');

  let activeThemeFilter = getStore('rq_theme', 'all');
  let lastShownQuestionId = getStore('rq_last_id', '');
  let currentBankQuestion = null;

  function syncThemeButtonsUI() {
    rqThemeBar.querySelectorAll('.theme-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.getAttribute('data-theme-filter') === activeThemeFilter);
    });
  }

  function pickRandomQuestion(excludeId) {
    const pool = activeThemeFilter === 'all'
      ? INTERVIEW_QUESTIONS
      : INTERVIEW_QUESTIONS.filter((item) => item.theme === activeThemeFilter);

    if (!pool.length) return INTERVIEW_QUESTIONS[0] || null;
    let candidates = pool;
    if (excludeId && pool.length > 1) {
      const filtered = pool.filter((item) => item.id !== excludeId);
      if (filtered.length > 0) candidates = filtered;
    }
    return candidates[Math.floor(Math.random() * candidates.length)];
  }

  function renderQuestion(item) {
    if (!item) return;
    currentBankQuestion = item;
    lastShownQuestionId = item.id;
    setStore('rq_last_id', item.id);

    const poolCount = activeThemeFilter === 'all'
      ? INTERVIEW_QUESTIONS.length
      : INTERVIEW_QUESTIONS.filter((q) => q.theme === activeThemeFilter).length;

    rqCurrentThemeTag.textContent = item.themeLabel;
    rqQuestionId.textContent = `문항 ${item.id} · 해당 테마 ${poolCount}문항 중 출제 (총 ${INTERVIEW_QUESTIONS.length}문항)`;
    rqQuestionText.textContent = item.q;
    rqHintBox.innerHTML = `<strong>💡 3단계 답변 뼈대 (구상 10분 · 답변 10분):</strong><br />${item.hint}`;
    rqHintBox.classList.remove('open');
    rqToggleHintBtn.textContent = '💡 3단계 답변 뼈대 보기';
    rqToggleHintBtn.classList.remove('active');
    rqCounterText.textContent = '새로고침 시 직전 문항과 다른 질문이 출제됩니다';
  }

  rqThemeBar.addEventListener('click', (e) => {
    const btn = e.target.closest('.theme-btn');
    if (!btn) return;
    activeThemeFilter = btn.getAttribute('data-theme-filter');
    setStore('rq_theme', activeThemeFilter);
    syncThemeButtonsUI();
    renderQuestion(pickRandomQuestion(lastShownQuestionId));
  });

  rqNextBtn.addEventListener('click', () => {
    renderQuestion(pickRandomQuestion(lastShownQuestionId));
  });

  rqToggleHintBtn.addEventListener('click', () => {
    const isOpen = rqHintBox.classList.toggle('open');
    rqToggleHintBtn.classList.toggle('active', isOpen);
    rqToggleHintBtn.textContent = isOpen ? '🙈 3단계 답변 뼈대 숨기기' : '💡 3단계 답변 뼈대 보기';
  });

  // 5. Virtual Interview Simulation (Waiting -> Prep 10m -> Eval 10m + Gaze)
  const stepTabs = document.querySelectorAll('.step-tab');
  const simStageWaiting = document.getElementById('simStageWaiting');
  const simStagePrep = document.getElementById('simStagePrep');
  const simStageEval = document.getElementById('simStageEval');

  const simWaitingThemeTag = document.getElementById('simWaitingThemeTag');
  const simWaitingQId = document.getElementById('simWaitingQId');
  const simWaitingQText = document.getElementById('simWaitingQText');
  const simPrepThemeTag = document.getElementById('simPrepThemeTag');
  const simPrepQId = document.getElementById('simPrepQId');
  const simPrepQText = document.getElementById('simPrepQText');
  const simEvalThemeTag = document.getElementById('simEvalThemeTag');
  const simEvalQId = document.getElementById('simEvalQId');
  const simEvalQText = document.getElementById('simEvalQText');

  const simPickRandomBtn = document.getElementById('simPickRandomBtn');
  const simSyncFromRandomBtn = document.getElementById('simSyncFromRandomBtn');
  const simGazeModeSelect = document.getElementById('simGazeModeSelect');
  const goToPrepBtn = document.getElementById('goToPrepBtn');
  const backToWaitingBtn = document.getElementById('backToWaitingBtn');
  const goToEvalBtn = document.getElementById('goToEvalBtn');
  const backToPrepBtn = document.getElementById('backToPrepBtn');
  const finishSimBtn = document.getElementById('finishSimBtn');
  const simResetAllBtn = document.getElementById('simResetAllBtn');
  const simSoundToggleBtn = document.getElementById('simSoundToggleBtn');

  const prepTimerDisplay = document.getElementById('prepTimerDisplay');
  const prepStartPauseBtn = document.getElementById('prepStartPauseBtn');
  const prepResetBtn = document.getElementById('prepResetBtn');
  const simPrepHintToggleBtn = document.getElementById('simPrepHintToggleBtn');
  const simPrepHintBox = document.getElementById('simPrepHintBox');
  const simMemoTextarea = document.getElementById('simMemoTextarea');

  const evalTimerDisplay = document.getElementById('evalTimerDisplay');
  const evalStartPauseBtn = document.getElementById('evalStartPauseBtn');
  const evalResetBtn = document.getElementById('evalResetBtn');
  const simEvalMemoPreview = document.getElementById('simEvalMemoPreview');
  const simFeedbackBox = document.getElementById('simFeedbackBox');
  const simFollowupBox = document.getElementById('simFollowupBox');

  const gazeAutoBtn = document.getElementById('gazeAutoBtn');
  const gazeNodBtn = document.getElementById('gazeNodBtn');
  const gazeFollowupBtn = document.getElementById('gazeFollowupBtn');
  const gazeActiveSummary = document.getElementById('gazeActiveSummary');

  let simCurrentStep = 'waiting';
  let simQuestion = INTERVIEW_QUESTIONS[0];
  let prepSecondsLeft = STEP_SECONDS;
  let evalSecondsLeft = STEP_SECONDS;
  let prepRunning = false;
  let evalRunning = false;
  let prepInterval = null;
  let evalInterval = null;
  let soundEnabled = getStore('sim_sound', true);
  let gazeAutoEnabled = true;
  let gazeTimer = null;
  let currentGazeTarget = 'center';

  simMemoTextarea.value = getStore('sim_memo', '');
  simGazeModeSelect.value = getStore('sim_gaze_mode', 'balanced');

  function updateSoundBtnUI() {
    simSoundToggleBtn.textContent = soundEnabled ? '🔔 알림음: ON' : '🔕 알림음: OFF';
    simSoundToggleBtn.classList.toggle('active', soundEnabled);
  }
  updateSoundBtnUI();

  function playCueTone(freq, durationMs) {
    if (!soundEnabled) return;
    try {
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = freq || 660;
      gain.gain.value = 0.08;
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      setTimeout(() => {
        osc.stop();
        ctx.close().catch(() => {});
      }, durationMs || 220);
    } catch (e) {}
  }

  simSoundToggleBtn.addEventListener('click', () => {
    soundEnabled = !soundEnabled;
    setStore('sim_sound', soundEnabled);
    updateSoundBtnUI();
  });

  function formatMMSS(sec) {
    const clamped = Math.max(0, sec);
    const m = String(Math.floor(clamped / 60)).padStart(2, '0');
    const s = String(clamped % 60).padStart(2, '0');
    return `${m}:${s}`;
  }

  function paintTimerDisplay(el, sec) {
    el.textContent = formatMMSS(sec);
    el.classList.remove('warning', 'urgent');
    if (sec <= 30) {
      el.classList.add('urgent');
    } else if (sec <= 60) {
      el.classList.add('warning');
    }
  }

  paintTimerDisplay(prepTimerDisplay, prepSecondsLeft);
  paintTimerDisplay(evalTimerDisplay, evalSecondsLeft);

  function syncSimQuestionUI() {
    if (!simQuestion) return;
    simWaitingThemeTag.textContent = simQuestion.themeLabel;
    simWaitingQId.textContent = `문항 ${simQuestion.id}`;
    simWaitingQText.textContent = simQuestion.q;

    simPrepThemeTag.textContent = simQuestion.themeLabel;
    simPrepQId.textContent = `구상 문항 · ${simQuestion.id}`;
    simPrepQText.textContent = simQuestion.q;
    simPrepHintBox.innerHTML = `<strong>💡 답변 뼈대 힌트:</strong><br />${simQuestion.hint}`;

    simEvalThemeTag.textContent = simQuestion.themeLabel;
    simEvalQId.textContent = `답변 문항 · ${simQuestion.id}`;
    simEvalQText.textContent = simQuestion.q;

    simFollowupBox.innerHTML = `<strong>🎤 면접관 꼬리질문 예시:</strong><br />${simQuestion.followup || '학교 현장에서 실행할 때 예상되는 어려움과 해결 방안은 무엇입니까?'}`;
  }

  function setPupilOffset(pupilEl, dx, dy) {
    pupilEl.style.transform = `translate(calc(-50% + ${dx}px), calc(-50% + ${dy}px))`;
  }

  function applyInterviewerGaze(target) {
    currentGazeTarget = target;
    const cards = {
      left: document.getElementById('ivCardLeft'),
      center: document.getElementById('ivCardCenter'),
      right: document.getElementById('ivCardRight')
    };
    const badges = {
      left: document.getElementById('ivBadgeLeft'),
      center: document.getElementById('ivBadgeCenter'),
      right: document.getElementById('ivBadgeRight')
    };

    Object.keys(cards).forEach((k) => {
      const active = k === target;
      cards[k].classList.toggle('is-looking', active);
      badges[k].textContent = active ? '시선 응시' : '경청·메모';
    });

    const l1 = document.getElementById('pupilL1');
    const l2 = document.getElementById('pupilL2');
    const c1 = document.getElementById('pupilC1');
    const c2 = document.getElementById('pupilC2');
    const r1 = document.getElementById('pupilR1');
    const r2 = document.getElementById('pupilR2');

    if (target === 'left') {
      setPupilOffset(l1, 2, 1); setPupilOffset(l2, 2, 1);
      setPupilOffset(c1, -4, 0); setPupilOffset(c2, -4, 0);
      setPupilOffset(r1, -5, 0); setPupilOffset(r2, -5, 0);
      gazeActiveSummary.textContent = '좌측 면접관(정책·교육관) 시선 응시 중';
    } else if (target === 'right') {
      setPupilOffset(l1, 5, 0); setPupilOffset(l2, 5, 0);
      setPupilOffset(c1, 4, 0); setPupilOffset(c2, 4, 0);
      setPupilOffset(r1, -2, 1); setPupilOffset(r2, -2, 1);
      gazeActiveSummary.textContent = '우측 면접관(책무성·공동체) 시선 응시 중';
    } else {
      setPupilOffset(l1, 4, 0); setPupilOffset(l2, 4, 0);
      setPupilOffset(c1, 0, 1); setPupilOffset(c2, 0, 1);
      setPupilOffset(r1, -4, 0); setPupilOffset(r2, -4, 0);
      gazeActiveSummary.textContent = '중앙 면접관(직무·실행력) 시선 응시 중';
    }

    const activeSockets = cards[target].querySelectorAll('.eye-socket');
    activeSockets.forEach((sock) => sock.classList.add('blink'));
    setTimeout(() => {
      activeSockets.forEach((sock) => sock.classList.remove('blink'));
    }, 150);
  }

  function startGazeCycle() {
    stopGazeCycle();
    if (!gazeAutoEnabled) return;
    const mode = simGazeModeSelect.value;
    const seq = mode === 'focused'
      ? ['center', 'right', 'center', 'left']
      : mode === 'notes'
        ? ['center', 'left', 'right', 'center']
        : ['left', 'center', 'right', 'center'];
    let i = 0;
    applyInterviewerGaze(seq[0]);
    gazeTimer = setInterval(() => {
      i = (i + 1) % seq.length;
      applyInterviewerGaze(seq[i]);
    }, 3800);
  }

  function stopGazeCycle() {
    if (gazeTimer) {
      clearInterval(gazeTimer);
      gazeTimer = null;
    }
  }

  gazeAutoBtn.addEventListener('click', () => {
    gazeAutoEnabled = !gazeAutoEnabled;
    gazeAutoBtn.classList.toggle('active', gazeAutoEnabled);
    gazeAutoBtn.textContent = gazeAutoEnabled ? '👁️ 자동 시선 전환: ON' : '👁️ 자동 시선 전환: OFF';
    if (gazeAutoEnabled) {
      startGazeCycle();
    } else {
      stopGazeCycle();
      const order = ['left', 'center', 'right'];
      const next = order[(order.indexOf(currentGazeTarget) + 1) % order.length];
      applyInterviewerGaze(next);
    }
  });

  gazeNodBtn.addEventListener('click', () => {
    const activeCard = document.querySelector(`.interviewer-card[data-iv="${currentGazeTarget}"]`);
    if (!activeCard) return;
    const sockets = activeCard.querySelectorAll('.eye-socket');
    sockets.forEach((s) => s.classList.add('nod'));
    const prevText = gazeActiveSummary.textContent;
    gazeActiveSummary.textContent = '면접관이 고개를 끄덕이며 답변을 긍정적으로 경청합니다';
    playCueTone(580, 120);
    setTimeout(() => {
      sockets.forEach((s) => s.classList.remove('nod'));
      gazeActiveSummary.textContent = prevText;
    }, 900);
  });

  gazeFollowupBtn.addEventListener('click', () => {
    simFollowupBox.classList.toggle('open');
    playCueTone(740, 150);
  });

  function stopPrepTimer() {
    prepRunning = false;
    if (prepInterval) {
      clearInterval(prepInterval);
      prepInterval = null;
    }
    prepStartPauseBtn.textContent = '▶ 시작';
  }

  function stopEvalTimer() {
    evalRunning = false;
    if (evalInterval) {
      clearInterval(evalInterval);
      evalInterval = null;
    }
    evalStartPauseBtn.textContent = '▶ 답변 시작';
  }

  function setSimStep(step) {
    simCurrentStep = step;
    stepTabs.forEach((tab) => {
      const isActive = tab.getAttribute('data-sim-step') === step;
      tab.classList.toggle('active', isActive);
      tab.setAttribute('aria-selected', isActive ? 'true' : 'false');
    });

    simStageWaiting.classList.toggle('active', step === 'waiting');
    simStagePrep.classList.toggle('active', step === 'prep');
    simStageEval.classList.toggle('active', step === 'eval');

    if (step === 'prep') {
      stopEvalTimer();
      stopGazeCycle();
    } else if (step === 'eval') {
      stopPrepTimer();
      const memoVal = simMemoTextarea.value.trim();
      simEvalMemoPreview.textContent = memoVal
        ? `[작성한 구상 메모]\n${memoVal}`
        : '구상 메모가 비어 있습니다. (구상실에서 메모를 남기면 이곳에서 바로 확인할 수 있습니다.)';
      applyInterviewerGaze('center');
      startGazeCycle();
    } else {
      stopPrepTimer();
      stopEvalTimer();
      stopGazeCycle();
    }
  }

  stepTabs.forEach((tab) => {
    tab.addEventListener('click', () => setSimStep(tab.getAttribute('data-sim-step')));
  });

  simPickRandomBtn.addEventListener('click', () => {
    const picked = pickRandomQuestion(simQuestion ? simQuestion.id : '');
    if (picked) {
      simQuestion = picked;
      renderQuestion(picked);
      syncSimQuestionUI();
    }
  });

  simSyncFromRandomBtn.addEventListener('click', () => {
    if (currentBankQuestion) {
      simQuestion = currentBankQuestion;
      syncSimQuestionUI();
    }
  });

  rqSendToSimBtn.addEventListener('click', () => {
    if (currentBankQuestion) {
      simQuestion = currentBankQuestion;
      syncSimQuestionUI();
      setSimStep('waiting');
      document.getElementById('simBox').scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  });

  simGazeModeSelect.addEventListener('change', () => {
    setStore('sim_gaze_mode', simGazeModeSelect.value);
    if (simCurrentStep === 'eval') startGazeCycle();
  });

  goToPrepBtn.addEventListener('click', () => {
    prepSecondsLeft = STEP_SECONDS;
    paintTimerDisplay(prepTimerDisplay, prepSecondsLeft);
    setSimStep('prep');
  });

  backToWaitingBtn.addEventListener('click', () => setSimStep('waiting'));

  goToEvalBtn.addEventListener('click', () => {
    setStore('sim_memo', simMemoTextarea.value);
    evalSecondsLeft = STEP_SECONDS;
    paintTimerDisplay(evalTimerDisplay, evalSecondsLeft);
    simFeedbackBox.classList.remove('open');
    setSimStep('eval');
  });

  backToPrepBtn.addEventListener('click', () => setSimStep('prep'));

  prepStartPauseBtn.addEventListener('click', () => {
    if (prepRunning) {
      stopPrepTimer();
      return;
    }
    prepRunning = true;
    prepStartPauseBtn.textContent = '⏸ 일시정지';
    prepInterval = setInterval(() => {
      prepSecondsLeft--;
      paintTimerDisplay(prepTimerDisplay, prepSecondsLeft);
      if (prepSecondsLeft === 60 || prepSecondsLeft === 30) {
        playCueTone(660, 180);
      }
      if (prepSecondsLeft <= 0) {
        stopPrepTimer();
        playCueTone(880, 400);
        setStore('sim_memo', simMemoTextarea.value);
        setSimStep('eval');
      }
    }, 1000);
  });

  prepResetBtn.addEventListener('click', () => {
    stopPrepTimer();
    prepSecondsLeft = STEP_SECONDS;
    paintTimerDisplay(prepTimerDisplay, prepSecondsLeft);
  });

  simPrepHintToggleBtn.addEventListener('click', () => {
    const isOpen = simPrepHintBox.classList.toggle('open');
    simPrepHintToggleBtn.textContent = isOpen ? '🙈 답변 뼈대 힌트 숨기기' : '💡 답변 뼈대 힌트 보기';
  });

  simMemoTextarea.addEventListener('input', () => {
    setStore('sim_memo', simMemoTextarea.value);
  });

  evalStartPauseBtn.addEventListener('click', () => {
    if (evalRunning) {
      stopEvalTimer();
      return;
    }
    evalRunning = true;
    evalStartPauseBtn.textContent = '⏸ 일시정지';
    if (gazeAutoEnabled) startGazeCycle();
    evalInterval = setInterval(() => {
      evalSecondsLeft--;
      paintTimerDisplay(evalTimerDisplay, evalSecondsLeft);
      if (evalSecondsLeft === 60 || evalSecondsLeft === 30) {
        playCueTone(660, 180);
      }
      if (evalSecondsLeft <= 0) {
        stopEvalTimer();
        stopGazeCycle();
        playCueTone(520, 420);
        simFeedbackBox.innerHTML = '<strong>✅ 10분 답변 시간이 종료되었습니다.</strong> 두괄식 결론, 사서교사 3층위 실행 방안(또는 경험·입장 근거), 법적·윤리적 책무성이 담겼는지 점검해 보세요.';
        simFeedbackBox.classList.add('open');
      }
    }, 1000);
  });

  evalResetBtn.addEventListener('click', () => {
    stopEvalTimer();
    evalSecondsLeft = STEP_SECONDS;
    paintTimerDisplay(evalTimerDisplay, evalSecondsLeft);
    simFeedbackBox.classList.remove('open');
  });

  finishSimBtn.addEventListener('click', () => {
    stopEvalTimer();
    stopGazeCycle();
    const usedSec = STEP_SECONDS - evalSecondsLeft;
    const mins = Math.floor(usedSec / 60);
    const secs = usedSec % 60;
    simFeedbackBox.innerHTML = `<strong>📋 실전 답변 자가 점검 (경과 시간: ${mins}분 ${secs}초)</strong><br />1. 두괄식으로 핵심 입장이나 부산교육 비전·역점과제를 선명히 밝혔나요?<br />2. 도서관 협력수업·독서/문해력·학생 지도·경험 성찰 등 구체적 근거를 들었나요?<br />3. 학교도서관운영위원회·저작권/개인정보·PenGPT·공직 책무성으로 마무리했나요?`;
    simFeedbackBox.classList.add('open');
    playCueTone(700, 180);
  });

  simResetAllBtn.addEventListener('click', () => {
    stopPrepTimer();
    stopEvalTimer();
    stopGazeCycle();
    prepSecondsLeft = STEP_SECONDS;
    evalSecondsLeft = STEP_SECONDS;
    paintTimerDisplay(prepTimerDisplay, prepSecondsLeft);
    paintTimerDisplay(evalTimerDisplay, evalSecondsLeft);
    simFeedbackBox.classList.remove('open');
    simFollowupBox.classList.remove('open');
    simPrepHintBox.classList.remove('open');
    setSimStep('waiting');
  });

  // 6. Progress Tracking
  let doneMap = getStore('done', {});

  function syncProgressUI() {
    let count = 0;
    SECTIONS.forEach((id) => {
      const isDone = !!doneMap[id];
      if (isDone) count++;
      document.querySelectorAll(`[data-check="${id}"]`).forEach((btn) => {
        btn.classList.toggle('checked', isDone);
        btn.textContent = isDone ? '☑ 학습 완료' : '☐ 학습 완료';
      });
      document.querySelectorAll(`[data-dot="${id}"]`).forEach((dot) => {
        dot.classList.toggle('checked', isDone);
      });
    });

    const pct = Math.round((count / SECTIONS.length) * 100);
    document.querySelectorAll('#progressText').forEach((el) => {
      el.textContent = `${count} / ${SECTIONS.length} 완료`;
    });
    document.querySelectorAll('#progressFill').forEach((el) => {
      el.style.width = pct + '%';
    });
  }

  document.querySelectorAll('.check-btn').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-check');
      doneMap[id] = !doneMap[id];
      setStore('done', doneMap);
      syncProgressUI();
    });
  });

  document.querySelectorAll('#resetProgressBtn').forEach((btn) => {
    btn.addEventListener('click', () => {
      doneMap = {};
      setStore('done', doneMap);
      syncProgressUI();
    });
  });

  syncProgressUI();

  // 7. Study Mode (Cloze)
  const studyModeBtn = document.getElementById('studyModeBtn');
  const studyBanner = document.getElementById('studyBanner');
  const studyBannerText = document.getElementById('studyBannerText');
  const revealAllClozeBtn = document.getElementById('revealAllClozeBtn');

  function updateClozeCounter() {
    const clozes = document.querySelectorAll('.cloze');
    const revealed = document.querySelectorAll('.cloze.revealed').length;
    const hidden = clozes.length - revealed;
    studyBannerText.innerHTML = `🧠 <strong>암기 모드</strong>: 미확인 <strong>${hidden}개</strong> / 확인 <strong>${revealed}개</strong> (클릭해 정답 확인)`;
  }

  function setStudyMode(on) {
    document.body.classList.toggle('study-mode', on);
    studyModeBtn.classList.toggle('active', on);
    studyBanner.classList.toggle('visible', on);
    if (!on) {
      document.querySelectorAll('.cloze.revealed').forEach((el) => el.classList.remove('revealed'));
    } else {
      updateClozeCounter();
    }
  }

  studyModeBtn.addEventListener('click', () => {
    setStudyMode(!document.body.classList.contains('study-mode'));
  });

  document.addEventListener('click', (e) => {
    if (!document.body.classList.contains('study-mode')) return;
    if (e.target.closest('.kw-btn')) return;
    const cloze = e.target.closest('.cloze');
    if (cloze) {
      cloze.classList.toggle('revealed');
      updateClozeCounter();
    }
  });

  revealAllClozeBtn.addEventListener('click', () => {
    const clozes = document.querySelectorAll('.cloze');
    const allRevealed = Array.from(clozes).every((c) => c.classList.contains('revealed'));
    clozes.forEach((c) => c.classList.toggle('revealed', !allRevealed));
    revealAllClozeBtn.textContent = allRevealed ? '전체 정답 잠깐 보기' : '다시 가리기';
    updateClozeCounter();
  });

  // 8. Focus Summary Mode & Expand All & Print & Top
  const focusSummaryBtn = document.getElementById('focusSummaryBtn');
  const focusBanner = document.getElementById('focusBanner');
  const exitFocusBtn = document.getElementById('exitFocusBtn');

  function setFocusMode(on) {
    document.body.classList.toggle('focus-summary', on);
    focusSummaryBtn.classList.toggle('active', on);
    if (mobileFocusBtn) {
      mobileFocusBtn.classList.toggle('active', on);
    }
    focusBanner.classList.toggle('visible', on);
    if (on) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  focusSummaryBtn.addEventListener('click', () => {
    setFocusMode(!document.body.classList.contains('focus-summary'));
  });
  if (mobileFocusBtn) {
    mobileFocusBtn.addEventListener('click', () => {
      setFocusMode(!document.body.classList.contains('focus-summary'));
    });
  }
  exitFocusBtn.addEventListener('click', () => setFocusMode(false));

  const expandAllBtn = document.getElementById('expandAllBtn');
  let allExpanded = false;
  expandAllBtn.addEventListener('click', () => {
    allExpanded = !allExpanded;
    document.querySelectorAll('main details').forEach((d) => {
      d.open = allExpanded;
    });
    expandAllBtn.classList.toggle('active', allExpanded);
    expandAllBtn.textContent = allExpanded ? '📁 모두 접기' : '📂 모두 펼치기';
  });

  document.getElementById('printBtn').addEventListener('click', () => window.print());
  document.getElementById('fabTop').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  });

  // 9. Search & Highlight
  const searchInput = document.getElementById('searchInput');
  const searchClearBtn = document.getElementById('searchClearBtn');
  const clearSearchBannerBtn = document.getElementById('clearSearchBannerBtn');
  const searchBanner = document.getElementById('searchBanner');
  const searchBannerText = document.getElementById('searchBannerText');
  const mainEl = document.getElementById('mainContent');

  function clearHighlights() {
    mainEl.querySelectorAll('mark.search-hit').forEach((mark) => {
      const parent = mark.parentNode;
      parent.replaceChild(document.createTextNode(mark.textContent), mark);
      parent.normalize();
    });
  }

  function escapeRegex(str) {
    return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }

  function highlightNodeTree(root, regex) {
    let hitCount = 0;
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(node) {
        if (!node.nodeValue || !node.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = node.parentNode;
        if (!p) return NodeFilter.FILTER_REJECT;
        const tag = p.nodeName;
        if (tag === 'SCRIPT' || tag === 'STYLE' || tag === 'MARK' || tag === 'BUTTON' || tag === 'INPUT' || tag === 'TEXTAREA') {
          return NodeFilter.FILTER_REJECT;
        }
        return NodeFilter.FILTER_ACCEPT;
      }
    });

    const textNodes = [];
    let cur;
    while ((cur = walker.nextNode())) {
      textNodes.push(cur);
    }

    textNodes.forEach((node) => {
      const text = node.nodeValue;
      regex.lastIndex = 0;
      if (!regex.test(text)) return;

      regex.lastIndex = 0;
      const frag = document.createDocumentFragment();
      let lastIdx = 0;
      let match;

      while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIdx) {
          frag.appendChild(document.createTextNode(text.slice(lastIdx, match.index)));
        }
        const mark = document.createElement('mark');
        mark.className = 'search-hit';
        mark.textContent = match[0];
        frag.appendChild(mark);
        hitCount++;
        lastIdx = regex.lastIndex;
      }

      if (lastIdx < text.length) {
        frag.appendChild(document.createTextNode(text.slice(lastIdx)));
      }
      node.parentNode.replaceChild(frag, node);
    });

    return hitCount;
  }

  function runSearch() {
    const raw = searchInput.value.trim();
    searchClearBtn.classList.toggle('visible', raw.length > 0);
    clearHighlights();

    const sections = mainEl.querySelectorAll('.doc-section');
    const cards = mainEl.querySelectorAll('.doc-section .card, .doc-section .cheat-sheet');
    const hero = mainEl.querySelector('.hero');

    if (!raw) {
      sections.forEach((s) => s.classList.remove('is-hidden'));
      cards.forEach((c) => c.classList.remove('is-hidden'));
      if (hero) hero.classList.remove('is-hidden');
      searchBanner.classList.remove('visible');
      return;
    }

    if (window.innerWidth < 980) {
      setMobileToolsOpen(true);
    }

    if (document.body.classList.contains('focus-summary')) {
      setFocusMode(false);
    }

    const tokens = raw.split(/\s+/).filter(Boolean).map((t) => t.toLowerCase());
    const regex = new RegExp('(' + tokens.map(escapeRegex).join('|') + ')', 'gi');
    let matchedCards = 0;
    let totalHits = 0;

    if (hero) {
      const heroMatches = tokens.every((t) => hero.textContent.toLowerCase().includes(t));
      hero.classList.toggle('is-hidden', !heroMatches);
      if (heroMatches) totalHits += highlightNodeTree(hero, regex);
    }

    sections.forEach((sec) => {
      const secCards = sec.querySelectorAll('.card, .cheat-sheet');
      let secHasMatch = false;

      secCards.forEach((card) => {
        const isMatch = tokens.every((t) => card.textContent.toLowerCase().includes(t));
        card.classList.toggle('is-hidden', !isMatch);
        if (isMatch) {
          secHasMatch = true;
          matchedCards++;
          card.querySelectorAll('details').forEach((d) => {
            if (tokens.every((t) => d.textContent.toLowerCase().includes(t))) {
              d.open = true;
            }
          });
          totalHits += highlightNodeTree(card, regex);
        }
      });

      sec.classList.toggle('is-hidden', !secHasMatch);
    });

    searchBannerText.textContent = `검색어 "${raw}": ${matchedCards}개 카드 / ${totalHits}곳 일치`;
    searchBanner.classList.add('visible');
  }

  let searchTimer;
  searchInput.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(runSearch, 120);
  });

  function clearSearch() {
    searchInput.value = '';
    runSearch();
    searchInput.focus();
  }

  searchClearBtn.addEventListener('click', clearSearch);
  clearSearchBannerBtn.addEventListener('click', clearSearch);

  // 10. Scroll Spy
  const navLinks = document.querySelectorAll('#sidebarNavList a');
  const observer = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const id = entry.target.id;
          navLinks.forEach((a) => {
            a.classList.toggle('current', a.getAttribute('data-sec') === id);
          });
        }
      });
    },
    { rootMargin: '-25% 0px -65% 0px' }
  );

  document.querySelectorAll('.doc-section, .sim-box, .rq-box').forEach((el) => observer.observe(el));

  // 11. Load data.json and initialize questions & simulation
  function initDataView() {
    syncThemeButtonsUI();
    const initialQ = pickRandomQuestion(lastShownQuestionId);
    renderQuestion(initialQ);
    simQuestion = initialQ || INTERVIEW_QUESTIONS[0];
    syncSimQuestionUI();
    applyInterviewerGaze('center');
  }

  fetch('data.json')
    .then((res) => {
      if (!res.ok) throw new Error('Failed to load data.json');
      return res.json();
    })
    .then((json) => {
      if (json.keywords) KEYWORDS = json.keywords;
      if (Array.isArray(json.questions) && json.questions.length > 0) {
        INTERVIEW_QUESTIONS = json.questions;
      }
      initDataView();
    })
    .catch(() => {
      initDataView();
    });
})();
