(() => {
  const MAX_STRIKES = 3;
  const MUTE_KEY = 'aw_muted';

  function safeStorageGet(key) {
    try { return localStorage.getItem(key); } catch (_) { return null; }
  }

  function safeStorageSet(key, val) {
    try { localStorage.setItem(key, val); } catch (_) {}
  }

  let isMuted = safeStorageGet(MUTE_KEY) === 'true';
  let toastTimer = null;
  let audioCtx = null;

  function getAudioContext() {
    if (!audioCtx) {
      const Ctx = window.AudioContext || window.webkitAudioContext;
      if (Ctx) audioCtx = new Ctx();
    }
    if (audioCtx && audioCtx.state === 'suspended') {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  function playSynthTone(type) {
    if (isMuted) return;
    const ctx = getAudioContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    if (type === 'right') {
      [523.25, 659.25].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        gain.gain.setValueAtTime(0.18, now + i * 0.08);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.08 + 0.25);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.26);
      });
    } else if (type === 'important') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        gain.gain.setValueAtTime(0.2, now + i * 0.07);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.35);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.36);
      });
    } else if (type === 'dong') {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.linearRampToValueAtTime(95, now + 0.35);
      gain.gain.setValueAtTime(0.22, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.4);
    } else if (type === 'award') {
      [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.09);
        gain.gain.setValueAtTime(0.16, now + i * 0.09);
        gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.09 + 0.32);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(now + i * 0.09);
        osc.stop(now + i * 0.09 + 0.34);
      });
    }
  }

  function playSound(id, fallbackType) {
    if (isMuted) return;
    const el = document.getElementById(id);
    if (el && el.getAttribute('src')) {
      try {
        el.currentTime = 0;
        const p = el.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => playSynthTone(fallbackType));
        }
        return;
      } catch (_) {
        // Fallback below
      }
    }
    playSynthTone(fallbackType);
  }

  function fireConfetti() {
    if (typeof window.confetti === 'function') {
      window.confetti({
        particleCount: 180,
        spread: 115,
        origin: { y: 0.6 },
        colors: ['#ffc107', '#ff9800', '#ffffff', '#1565c0'],
        zIndex: 99999
      });
      return;
    }
    const canvas = document.createElement('canvas');
    canvas.style.cssText = 'position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:99999';
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    document.body.appendChild(canvas);
    const ctx = canvas.getContext('2d');
    const colors = ['#ffc107', '#ff9800', '#ffffff', '#42a5f5', '#ff5252'];
    const parts = Array.from({ length: 120 }, () => ({
      x: canvas.width / 2,
      y: canvas.height * 0.58,
      vx: (Math.random() - 0.5) * 16,
      vy: (Math.random() - 0.85) * 16,
      size: 6 + Math.random() * 6,
      color: colors[Math.floor(Math.random() * colors.length)],
      life: 1
    }));
    function tick() {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      let alive = false;
      for (const p of parts) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.35;
        p.life -= 0.015;
        if (p.life > 0) {
          alive = true;
          ctx.globalAlpha = Math.max(0, p.life);
          ctx.fillStyle = p.color;
          ctx.fillRect(p.x, p.y, p.size, p.size * 0.6);
        }
      }
      if (alive) requestAnimationFrame(tick);
      else canvas.remove();
    }
    requestAnimationFrame(tick);
  }

  const activeAnimations = new WeakMap();
  function animateNumber(el, from, to, prefix = '', duration = 550) {
    if (!el) return;
    const prevRaf = activeAnimations.get(el);
    if (prevRaf) cancelAnimationFrame(prevRaf);

    if (from === to || duration <= 0) {
      el.textContent = prefix + to;
      return;
    }

    const start = performance.now();
    function step(now) {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      const current = Math.round(from + (to - from) * eased);
      el.textContent = prefix + current;
      if (t < 1) {
        activeAnimations.set(el, requestAnimationFrame(step));
      } else {
        el.textContent = prefix + to;
        activeAnimations.delete(el);
      }
    }
    activeAnimations.set(el, requestAnimationFrame(step));
  }

  function showToast(message) {
    let toast = document.getElementById('gameToast');
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'gameToast';
      toast.className = 'toast';
      document.body.appendChild(toast);
    }
    toast.textContent = message;
    toast.classList.add('visible');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove('visible'), 2800);
  }

  function updateMuteUI() {
    let pill = document.getElementById('muteIndicator');
    if (!pill) {
      pill = document.createElement('div');
      pill.id = 'muteIndicator';
      pill.className = 'mute-indicator';
      pill.textContent = '🔇 Muted';
      document.body.appendChild(pill);
    }
    pill.classList.toggle('visible', isMuted);
  }

  function toggleMute() {
    isMuted = !isMuted;
    safeStorageSet(MUTE_KEY, String(isMuted));
    updateMuteUI();
    showToast(isMuted ? 'Sound muted (M)' : 'Sound on (M)');
  }

  function toggleFullscreen() {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  }

  document.addEventListener('DOMContentLoaded', () => {
    const events = Array.isArray(window.ANSWER_WARS_EVENTS) ? window.ANSWER_WARS_EVENTS : [];
    if (events.length === 0) {
      showToast('questions.js could not be loaded!');
      return;
    }

    // State
    let selectedEventIndex = 0;
    let currentQuestionIndex = 0;
    let viewMode = 'startup'; // 'startup' | 'game' | 'final'
    let screenReadyAt = performance.now();

    let team1Name = 'Team 1';
    let team2Name = 'Team 2';
    let team1Score = 0;
    let team2Score = 0;

    let team1Strikes = 0;
    let team2Strikes = 0;
    let total = 0;
    let roundAwarded = false;
    let activeTeam = 1;
    let revealed = [];
    let answerBars = [];
    let history = [];
    let pendingNextConfirm = false;
    let pendingNextTimer = null;

    // DOM Elements
    const startupModal = document.getElementById('startupModal');
    const eventSelector = document.getElementById('eventSelector');
    const t1Input = document.getElementById('team1Input');
    const t2Input = document.getElementById('team2Input');
    const startBtn = document.getElementById('startGameBtn');

    const gameView = document.getElementById('gameView');
    const finalView = document.getElementById('finalView');

    const team1Box = document.getElementById('team1Box');
    const team2Box = document.getElementById('team2Box');
    const team1NameEl = document.getElementById('team1NameDisplay');
    const team2NameEl = document.getElementById('team2NameDisplay');
    const team1ScoreEl = document.getElementById('team1ScoreBoard');
    const team2ScoreEl = document.getElementById('team2ScoreBoard');
    const team1StrikesEl = document.getElementById('team1StrikesBox');
    const team2StrikesEl = document.getElementById('team2StrikesBox');

    const eventBadgeEl = document.getElementById('eventBadge');
    const roundBadgeEl = document.getElementById('roundBadge');
    const multiplierBadgeEl = document.getElementById('multiplierBadge');
    const subtitleBoxEl = document.getElementById('subtitleBox');
    const questionBox = document.getElementById('questionBox');
    const answersListEl = document.getElementById('answersList');
    const totalScoreEl = document.getElementById('totalScore');

    const winnerBannerEl = document.getElementById('winnerBanner');
    const finalCard1El = document.getElementById('finalTeam1Card');
    const finalCard2El = document.getElementById('finalTeam2Card');
    const finalName1El = document.getElementById('finalTeam1Name');
    const finalName2El = document.getElementById('finalTeam2Name');
    const finalScore1El = document.getElementById('finalTeam1Score');
    const finalScore2El = document.getElementById('finalTeam2Score');
    const newGameBtn = document.getElementById('newGameBtn');

    updateMuteUI();

    function createHelpAndResetModals() {
      if (!document.getElementById('helpModal')) {
        const helpEl = document.createElement('div');
        helpEl.id = 'helpModal';
        helpEl.className = 'modal-overlay hidden';
        helpEl.style.display = 'none';
        helpEl.innerHTML = `
          <div class="modal-content help-card">
            <h2 class="modal-title">Host Shortcuts</h2>
            <div class="shortcut-grid">
              <div class="shortcut-row"><span>Reveal Question</span><span class="kbd">Q</span></div>
              <div class="shortcut-row"><span>Reveal Answers</span><span class="kbd">1 - 5</span></div>
              <div class="shortcut-row"><span>Select Team 1 / 2</span><span class="kbd">← / → or A / D</span></div>
              <div class="shortcut-row"><span>Switch Turn</span><span class="kbd">Tab</span></div>
              <div class="shortcut-row"><span>Strike Active Team</span><span class="kbd">X</span></div>
              <div class="shortcut-row"><span>Award Active Team</span><span class="kbd">Space</span></div>
              <div class="shortcut-row"><span>Strike Team 1 / 2</span><span class="kbd">W / ↑</span></div>
              <div class="shortcut-row"><span>Award Team 1 / 2</span><span class="kbd">S / ↓</span></div>
              <div class="shortcut-row"><span>Undo Last Action</span><span class="kbd">Backspace</span></div>
              <div class="shortcut-row"><span>Next Question / Final</span><span class="kbd">Enter</span></div>
              <div class="shortcut-row"><span>Mute / Fullscreen</span><span class="kbd">M / F</span></div>
              <div class="shortcut-row"><span>Reset Game</span><span class="kbd">Shift + R</span></div>
            </div>
            <button id="closeHelpBtn" class="start-btn">Close (Esc)</button>
          </div>
        `;
        document.body.appendChild(helpEl);
        helpEl.querySelector('#closeHelpBtn').addEventListener('click', () => toggleHelp(false));
      }

      if (!document.getElementById('resetModal')) {
        const resetEl = document.createElement('div');
        resetEl.id = 'resetModal';
        resetEl.className = 'modal-overlay hidden';
        resetEl.style.display = 'none';
        resetEl.innerHTML = `
          <div class="modal-content">
            <h2 class="modal-title" style="font-size:2.4em;">Reset Game?</h2>
            <p class="modal-subtitle">All scores will be cleared.</p>
            <div class="modal-actions">
              <button id="confirmResetBtn" class="start-btn">Reset (Enter)</button>
              <button id="cancelResetBtn" class="start-btn btn-secondary">Cancel (Esc)</button>
            </div>
          </div>
        `;
        document.body.appendChild(resetEl);
        resetEl.querySelector('#confirmResetBtn').addEventListener('click', () => {
          toggleResetModal(false);
          openStartupModal(false);
        });
        resetEl.querySelector('#cancelResetBtn').addEventListener('click', () => toggleResetModal(false));
      }
    }

    createHelpAndResetModals();

    function isModalVisible(el) {
      return el && el.style.display !== 'none' && !el.classList.contains('hidden');
    }

    function toggleHelp(force) {
      const helpEl = document.getElementById('helpModal');
      const show = typeof force === 'boolean' ? force : !isModalVisible(helpEl);
      if (show) {
        helpEl.style.display = 'flex';
        requestAnimationFrame(() => helpEl.classList.remove('hidden'));
      } else {
        helpEl.classList.add('hidden');
        setTimeout(() => { helpEl.style.display = 'none'; }, 250);
      }
    }

    function toggleResetModal(force) {
      const resetEl = document.getElementById('resetModal');
      const show = typeof force === 'boolean' ? force : !isModalVisible(resetEl);
      if (show) {
        resetEl.style.display = 'flex';
        requestAnimationFrame(() => resetEl.classList.remove('hidden'));
      } else {
        resetEl.classList.add('hidden');
        setTimeout(() => { resetEl.style.display = 'none'; }, 250);
      }
    }

    function renderEventSelector() {
      eventSelector.innerHTML = '';
      events.forEach((ev, idx) => {
        const pill = document.createElement('button');
        pill.type = 'button';
        pill.className = 'event-pill' + (idx === selectedEventIndex ? ' selected' : '');
        pill.textContent = ev.title || `Event ${idx + 1}`;
        pill.addEventListener('click', () => {
          selectedEventIndex = idx;
          renderEventSelector();
        });
        eventSelector.appendChild(pill);
      });
    }

    function setActiveTeam(teamNumber) {
      activeTeam = teamNumber === 2 ? 2 : 1;
      team1Box.classList.toggle('active-team', activeTeam === 1);
      team2Box.classList.toggle('active-team', activeTeam === 2);
    }

    function getCurrentEvent() {
      return events[selectedEventIndex] || events[0];
    }

    function getCurrentQuestion() {
      const ev = getCurrentEvent();
      return ev.questions[currentQuestionIndex];
    }

    function loadQuestion(qIndex) {
      const ev = getCurrentEvent();
      const q = ev.questions[qIndex];
      const totalRounds = ev.questions.length;
      const mult = q.multiplier || 1;

      currentQuestionIndex = qIndex;
      team1Strikes = 0;
      team2Strikes = 0;
      total = 0;
      roundAwarded = false;
      pendingNextConfirm = false;
      clearTimeout(pendingNextTimer);
      history = [];

      team1StrikesEl.textContent = '';
      team2StrikesEl.textContent = '';
      team1Box.classList.remove('three-strikes-anim', 'winner-anim');
      team2Box.classList.remove('three-strikes-anim', 'winner-anim');

      totalScoreEl.textContent = 'Total: 0';
      totalScoreEl.classList.remove('awarded', 'bounce');

      eventBadgeEl.textContent = ev.title || `Event ${selectedEventIndex + 1}`;
      roundBadgeEl.textContent = `Question ${qIndex + 1} / ${totalRounds}`;
      if (mult > 1) {
        multiplierBadgeEl.textContent = `${mult}X POINTS`;
        multiplierBadgeEl.classList.remove('hidden-view');
      } else {
        multiplierBadgeEl.classList.add('hidden-view');
      }

      subtitleBoxEl.textContent = q.subtitle || ev.subtitle || 'We asked the whole school:';
      questionBox.textContent = '❓❓❓';
      questionBox.dataset.realQuestion = q.question;
      questionBox.classList.remove('bounce');

      answersListEl.innerHTML = '';
      answerBars = [];
      revealed = Array(q.answers.length).fill(false);

      q.answers.forEach((ans, idx) => {
        const bar = document.createElement('div');
        bar.className = 'answer-bar' + (ans.important ? ' important-answer' : '');
        bar.id = `answer${idx + 1}`;

        const numEl = document.createElement('div');
        numEl.className = 'number';
        numEl.textContent = String(idx + 1);

        const textEl = document.createElement('div');
        textEl.className = 'answer-text';
        textEl.textContent = ans.text;

        const scoreEl = document.createElement('div');
        scoreEl.className = 'score';
        scoreEl.textContent = String(ans.score);

        bar.append(numEl, textEl, scoreEl);
        bar.addEventListener('click', () => revealAnswer(idx));
        answersListEl.appendChild(bar);
        answerBars.push(bar);
      });

      setActiveTeam(1);
      screenReadyAt = performance.now() + 350;
    }

    function openStartupModal(advanceEvent = false) {
      if (advanceEvent && events.length > 1) {
        selectedEventIndex = (selectedEventIndex + 1) % events.length;
      }
      viewMode = 'startup';
      screenReadyAt = performance.now() + 450;

      team1Score = 0;
      team2Score = 0;
      team1ScoreEl.textContent = '0';
      team2ScoreEl.textContent = '0';
      if (t1Input) t1Input.value = '';
      if (t2Input) t2Input.value = '';

      finalView.classList.add('hidden-view');
      gameView.classList.remove('hidden-view');
      loadQuestion(0);
      viewMode = 'startup';

      renderEventSelector();
      startupModal.style.display = 'flex';
      requestAnimationFrame(() => startupModal.classList.remove('hidden'));
      setTimeout(() => t1Input?.focus(), 60);
    }

    function startGame() {
      team1Name = t1Input?.value.trim() || 'Team 1';
      team2Name = t2Input?.value.trim() || 'Team 2';
      team1Score = 0;
      team2Score = 0;

      team1NameEl.textContent = team1Name;
      team2NameEl.textContent = team2Name;
      team1ScoreEl.textContent = '0';
      team2ScoreEl.textContent = '0';

      getAudioContext();
      viewMode = 'game';
      finalView.classList.add('hidden-view');
      gameView.classList.remove('hidden-view');

      loadQuestion(0);

      startupModal.classList.add('hidden');
      setTimeout(() => { startupModal.style.display = 'none'; }, 300);

      startBtn?.blur();
      t1Input?.blur();
      t2Input?.blur();
    }

    function showFinalView() {
      viewMode = 'final';
      screenReadyAt = performance.now() + 500;
      gameView.classList.add('hidden-view');
      finalView.classList.remove('hidden-view');

      finalName1El.textContent = team1Name;
      finalName2El.textContent = team2Name;
      finalCard1El.classList.remove('is-winner');
      finalCard2El.classList.remove('is-winner');

      if (team1Score > team2Score) {
        winnerBannerEl.textContent = `🏆 ${team1Name}`;
        finalCard1El.classList.add('is-winner');
      } else if (team2Score > team1Score) {
        winnerBannerEl.textContent = `🏆 ${team2Name}`;
        finalCard2El.classList.add('is-winner');
      } else {
        winnerBannerEl.textContent = '🤝 Draw!';
      }

      animateNumber(finalScore1El, 0, team1Score, '', 900);
      animateNumber(finalScore2El, 0, team2Score, '', 900);

      fireConfetti();
      playSound('importantSound', 'important');
    }

    function revealQuestion() {
      if (questionBox.textContent !== '❓❓❓') return;
      questionBox.textContent = questionBox.dataset.realQuestion || '';
      questionBox.classList.add('bounce');
      setTimeout(() => questionBox.classList.remove('bounce'), 400);
      history.push({ type: 'question' });
    }

    function revealAnswer(index) {
      if (index < 0 || index >= answerBars.length || revealed[index]) return;
      revealed[index] = true;
      const bar = answerBars[index];
      bar.classList.add('revealed');

      const q = getCurrentQuestion();
      const mult = q.multiplier || 1;
      const baseScore = q.answers[index].score || 0;
      const pointsEarned = roundAwarded ? 0 : baseScore * mult;

      if (pointsEarned > 0) {
        const oldTotal = total;
        total += pointsEarned;
        animateNumber(totalScoreEl, oldTotal, total, 'Total: ', 360);
        totalScoreEl.classList.remove('bounce');
        void totalScoreEl.offsetWidth;
        totalScoreEl.classList.add('bounce');
      }

      if (bar.classList.contains('important-answer')) {
        playSound('importantSound', 'important');
      } else {
        playSound('rightSound', 'right');
      }

      history.push({ type: 'answer', index, pointsEarned });
    }

    function showBigX(count) {
      const redX = document.getElementById('redX');
      if (!redX) return;
      redX.textContent = '✖'.repeat(count);
      redX.classList.remove('show-x');
      void redX.offsetWidth;
      redX.classList.add('show-x');
      playSound('dongSound', 'dong');
    }

    function giveStrike(teamNumber) {
      if (teamNumber === 1) {
        if (team1Strikes >= MAX_STRIKES) return;
        team1Strikes++;
        team1StrikesEl.textContent = '✖'.repeat(team1Strikes);
        showBigX(team1Strikes);
        if (team1Strikes === MAX_STRIKES) {
          team1Box.classList.remove('three-strikes-anim');
          void team1Box.offsetWidth;
          team1Box.classList.add('three-strikes-anim');
        }
        history.push({ type: 'strike', team: 1 });
      } else {
        if (team2Strikes >= MAX_STRIKES) return;
        team2Strikes++;
        team2StrikesEl.textContent = '✖'.repeat(team2Strikes);
        showBigX(team2Strikes);
        if (team2Strikes === MAX_STRIKES) {
          team2Box.classList.remove('three-strikes-anim');
          void team2Box.offsetWidth;
          team2Box.classList.add('three-strikes-anim');
        }
        history.push({ type: 'strike', team: 2 });
      }
    }

    function awardPoints(teamNumber) {
      if (roundAwarded || total <= 0) return;

      const awardedAmount = total;
      roundAwarded = true;
      total = 0;

      if (teamNumber === 1) {
        const oldScore = team1Score;
        team1Score += awardedAmount;
        animateNumber(team1ScoreEl, oldScore, team1Score, '', 700);
        team1Box.classList.remove('three-strikes-anim', 'winner-anim');
        void team1Box.offsetWidth;
        team1Box.classList.add('winner-anim');
      } else {
        const oldScore = team2Score;
        team2Score += awardedAmount;
        animateNumber(team2ScoreEl, oldScore, team2Score, '', 700);
        team2Box.classList.remove('three-strikes-anim', 'winner-anim');
        void team2Box.offsetWidth;
        team2Box.classList.add('winner-anim');
      }

      animateNumber(totalScoreEl, awardedAmount, 0, 'Total: ', 550);
      totalScoreEl.classList.add('awarded');

      fireConfetti();
      playSynthTone('award');

      history.push({ type: 'award', team: teamNumber, amount: awardedAmount });
    }

    function undoLastAction() {
      const last = history.pop();
      if (!last) {
        showToast('Nothing to undo');
        return;
      }

      if (last.type === 'question') {
        questionBox.textContent = '❓❓❓';
        showToast('Undid question reveal');
      } else if (last.type === 'answer') {
        revealed[last.index] = false;
        const bar = answerBars[last.index];
        bar?.classList.remove('revealed');
        if (last.pointsEarned > 0) {
          const oldTotal = total;
          total = Math.max(0, total - last.pointsEarned);
          animateNumber(totalScoreEl, oldTotal, total, 'Total: ', 300);
        }
        showToast(`Undid answer #${last.index + 1}`);
      } else if (last.type === 'strike') {
        if (last.team === 1 && team1Strikes > 0) {
          team1Strikes--;
          team1StrikesEl.textContent = '✖'.repeat(team1Strikes);
          team1Box.classList.remove('three-strikes-anim');
        } else if (last.team === 2 && team2Strikes > 0) {
          team2Strikes--;
          team2StrikesEl.textContent = '✖'.repeat(team2Strikes);
          team2Box.classList.remove('three-strikes-anim');
        }
        showToast(`Removed strike from Team ${last.team}`);
      } else if (last.type === 'award') {
        roundAwarded = false;
        totalScoreEl.classList.remove('awarded');
        const oldTotal = total;
        total += last.amount;
        animateNumber(totalScoreEl, oldTotal, total, 'Total: ', 400);

        if (last.team === 1) {
          const oldScore = team1Score;
          team1Score = Math.max(0, team1Score - last.amount);
          animateNumber(team1ScoreEl, oldScore, team1Score, '', 450);
          team1Box.classList.remove('winner-anim');
        } else {
          const oldScore = team2Score;
          team2Score = Math.max(0, team2Score - last.amount);
          animateNumber(team2ScoreEl, oldScore, team2Score, '', 450);
          team2Box.classList.remove('winner-anim');
        }
        showToast(`Undid +${last.amount} pts`);
      }
    }

    function goToNextStep() {
      if (performance.now() < screenReadyAt) return;
      if (total > 0 && !roundAwarded && !pendingNextConfirm) {
        pendingNextConfirm = true;
        showToast('Unclaimed points! Press Enter again to continue');
        clearTimeout(pendingNextTimer);
        pendingNextTimer = setTimeout(() => { pendingNextConfirm = false; }, 3500);
        return;
      }

      const ev = getCurrentEvent();
      if (currentQuestionIndex + 1 < ev.questions.length) {
        loadQuestion(currentQuestionIndex + 1);
      } else {
        showFinalView();
      }
    }

    // Mouse Controls
    startBtn?.addEventListener('click', startGame);
    newGameBtn?.addEventListener('click', () => openStartupModal(true));
    questionBox?.addEventListener('click', revealQuestion);
    team1Box?.addEventListener('click', () => setActiveTeam(1));
    team2Box?.addEventListener('click', () => setActiveTeam(2));

    // Keyboard Controls
    let enterDownMode = null;

    document.addEventListener('keydown', (e) => {
      if (e.repeat) return;

      const resetEl = document.getElementById('resetModal');
      if (isModalVisible(resetEl)) {
        if (e.key === 'Enter') {
          e.preventDefault();
          enterDownMode = 'reset';
        } else if (e.key === 'Escape') {
          toggleResetModal(false);
        }
        return;
      }

      const helpEl = document.getElementById('helpModal');
      if (isModalVisible(helpEl)) {
        if (e.key === 'Escape' || e.key.toLowerCase() === 'h' || e.key === '?') {
          e.preventDefault();
          toggleHelp(false);
        }
        return;
      }

      if (viewMode === 'startup' || isModalVisible(startupModal)) {
        if (e.key === 'Enter' && performance.now() >= screenReadyAt) {
          e.preventDefault();
          enterDownMode = 'startup';
        } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
          e.preventDefault();
          const delta = e.key === 'ArrowDown' ? 1 : -1;
          selectedEventIndex = (selectedEventIndex + delta + events.length) % events.length;
          renderEventSelector();
        }
        return;
      }

      if (viewMode === 'final') {
        const lower = e.key.toLowerCase();
        if (e.key === 'Enter' && performance.now() >= screenReadyAt) {
          e.preventDefault();
          enterDownMode = 'final';
        } else if (lower === 'm') {
          toggleMute();
        } else if (lower === 'f') {
          toggleFullscreen();
        }
        return;
      }

      // Game View
      const lower = e.key.toLowerCase();
      if ([' ', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Tab', 'Backspace', 'Enter'].includes(e.key)) {
        e.preventDefault();
      }

      if (lower === 'q') {
        revealQuestion();
      } else if (e.key >= '1' && e.key <= '9') {
        const idx = parseInt(e.key, 10) - 1;
        if (idx < answerBars.length) revealAnswer(idx);
      } else if (e.key === 'ArrowLeft' || lower === 'a') {
        setActiveTeam(1);
      } else if (e.key === 'ArrowRight' || lower === 'd') {
        setActiveTeam(2);
      } else if (e.key === 'Tab') {
        setActiveTeam(activeTeam === 1 ? 2 : 1);
      } else if (lower === 'w') {
        giveStrike(1);
      } else if (e.key === 'ArrowUp') {
        giveStrike(2);
      } else if (lower === 'x') {
        giveStrike(activeTeam);
      } else if (lower === 's') {
        awardPoints(1);
      } else if (e.key === 'ArrowDown') {
        awardPoints(2);
      } else if (e.key === ' ') {
        awardPoints(activeTeam);
      } else if (e.key === 'Backspace') {
        undoLastAction();
      } else if (e.key === 'Enter') {
        if (performance.now() >= screenReadyAt) {
          enterDownMode = 'game';
        }
      } else if (e.shiftKey && lower === 'r') {
        toggleResetModal(true);
      } else if (lower === 'h' || e.key === '?') {
        toggleHelp();
      } else if (lower === 'm') {
        toggleMute();
      } else if (lower === 'f') {
        toggleFullscreen();
      }
    });

    document.addEventListener('keyup', (e) => {
      if (e.key !== 'Enter' || !enterDownMode) return;
      const mode = enterDownMode;
      enterDownMode = null;
      e.preventDefault();

      if (mode === 'startup') {
        startGame();
      } else if (mode === 'game') {
        goToNextStep();
      } else if (mode === 'final') {
        openStartupModal(true);
      } else if (mode === 'reset') {
        toggleResetModal(false);
        openStartupModal(false);
      }
    });

    // Initialize Startup Screen
    openStartupModal(false);
  });
})();
