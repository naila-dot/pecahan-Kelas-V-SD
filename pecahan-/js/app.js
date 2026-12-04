(function (global) {
  'use strict';

  var Storage = global.GameStorage;
  var Bank = global.FractionBank;
  var Visuals = global.FractionVisuals;
  var Sound = global.SoundFX;

  var appState = Storage.loadState();
  var selectedAvatar = '🧑‍🍳';
  var labShape = 'circle';

  var session = null; // Active gameplay session

  function $(id) {
    return document.getElementById(id);
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function getActivePlayer() {
    if (!appState.activePlayerId) return null;
    return appState.players[appState.activePlayerId] || null;
  }

  function totalStars(player) {
    if (!player || !player.stages) return 0;
    return Object.keys(player.stages).reduce(function (sum, key) {
      return sum + (player.stages[key].stars || 0);
    }, 0);
  }

  function showScreen(name) {
    var screens = document.querySelectorAll('.screen');
    screens.forEach(function (el) {
      el.classList.remove('active');
    });
    var target = $('screen-' + name);
    if (target) target.classList.add('active');

    var showHud = name !== 'welcome';
    $('top-hud').classList.toggle('hidden', !showHud);

    document.querySelectorAll('.nav-btn').forEach(function (btn) {
      btn.classList.toggle('active', btn.dataset.screen === name);
    });

    if (name === 'map') renderMap();
    if (name === 'lab') renderLab();
    if (name === 'shop') renderShopAndBadges();
    if (name === 'report') renderReportAndLeaderboard();
    if (name === 'welcome') renderWelcome();
    updateHud();
  }

  function updateHud() {
    var p = getActivePlayer();
    if (!p) return;
    var lv = Storage.getLevelInfo(p.xp);
    $('hud-avatar').textContent = p.avatar;
    $('hud-name').textContent = p.name;
    $('hud-level').textContent = 'Lv. ' + lv.level + ' • ' + lv.title;
    $('hud-xp-text').textContent = lv.currentInLevel + ' / ' + lv.needed;
    $('hud-xp-fill').style.width = Math.min(100, lv.currentInLevel) + '%';
    $('hud-coins').textContent = p.coins;
    $('hud-stars').textContent = totalStars(p) + ' / 36';
  }

  function renderWelcome() {
    var p = getActivePlayer();
    var banner = $('saved-profile-banner');
    if (p) {
      var lv = Storage.getLevelInfo(p.xp);
      $('saved-avatar').textContent = p.avatar;
      $('saved-name').textContent = p.name;
      $('saved-summary').textContent =
        'Level ' + lv.level + ' • ' + totalStars(p) + ' Bintang • ' + p.coins + ' Koin';
      banner.classList.remove('hidden');
    } else {
      banner.classList.add('hidden');
    }
  }

  function isStageUnlocked(player, worldIdx, stageIdx) {
    if (worldIdx === 0 && stageIdx === 0) return true;
    var worlds = Bank.WORLDS;
    if (stageIdx > 0) {
      var prevStage = worlds[worldIdx].stages[stageIdx - 1];
      return Boolean(player.stages[prevStage.id] && player.stages[prevStage.id].stars > 0);
    }
    var prevWorld = worlds[worldIdx - 1];
    var lastStage = prevWorld.stages[prevWorld.stages.length - 1];
    return Boolean(player.stages[lastStage.id] && player.stages[lastStage.id].stars > 0);
  }

  function getNextRecommendedStage(player) {
    for (var w = 0; w < Bank.WORLDS.length; w++) {
      var world = Bank.WORLDS[w];
      for (var s = 0; s < world.stages.length; s++) {
        var st = world.stages[s];
        if (!player.stages[st.id] || player.stages[st.id].stars === 0) {
          return { world: world, stage: st };
        }
      }
    }
    return {
      world: Bank.WORLDS[3],
      stage: Bank.WORLDS[3].stages[2]
    };
  }

  function renderMap() {
    var player = getActivePlayer();
    if (!player) return;

    var nextInfo = getNextRecommendedStage(player);
    $('next-mission-text').textContent = nextInfo.stage.title + ' (' + nextInfo.world.title + ')';
    $('btn-quick-play').onclick = function () {
      Sound.click();
      startStage(nextInfo.world, nextInfo.stage);
    };

    var container = $('worlds-container');
    container.innerHTML = '';

    Bank.WORLDS.forEach(function (world, wIdx) {
      var card = document.createElement('div');
      card.className = 'world-card';

      var header = document.createElement('div');
      header.className = 'world-header';
      header.innerHTML =
        '<div class="world-badge-icon" style="background:' + world.color + '">' + world.icon + '</div>' +
        '<div><h3>' + world.title + '</h3><p>' + world.desc + '</p></div>';

      var list = document.createElement('div');
      list.className = 'stages-list';

      world.stages.forEach(function (stage, sIdx) {
        var unlocked = isStageUnlocked(player, wIdx, sIdx);
        var record = player.stages[stage.id];
        var stars = record ? record.stars : 0;

        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'stage-btn' + (stars > 0 ? ' completed' : '');
        btn.disabled = !unlocked;

        var starHtml = '';
        if (!unlocked) {
          starHtml = '🔒 Terkunci';
        } else {
          for (var i = 1; i <= 3; i++) {
            starHtml += i <= stars ? '⭐' : '☆';
          }
        }

        btn.innerHTML =
          '<div class="stage-info">' +
          '<span class="stage-name">' + stage.title + '</span>' +
          '<span class="stage-sub">' + stage.subtitle + '</span>' +
          '</div>' +
          '<span class="stage-stars">' + starHtml + '</span>';

        if (unlocked) {
          btn.addEventListener('click', function () {
            Sound.click();
            startStage(world, stage);
          });
        }
        list.appendChild(btn);
      });

      card.appendChild(header);
      card.appendChild(list);
      container.appendChild(card);
    });
  }

  function clearTimer() {
    if (session && session.timerId) {
      clearInterval(session.timerId);
      session.timerId = null;
    }
  }

  function startStage(world, stage) {
    clearTimer();
    var questions = Bank.getStageQuestions(stage.id);
    session = {
      mode: 'stage',
      world: world,
      stage: stage,
      questions: questions,
      index: 0,
      hearts: 3,
      combo: 0,
      maxCombo: 0,
      correctCount: 0,
      score: 0,
      earnedXp: 0,
      earnedCoins: 0,
      doubleCoins: false,
      answered: false,
      timerLeft: 0,
      timerId: null
    };
    setupPlayScreen();
  }

  function startTimeAttack() {
    clearTimer();
    var questions = Bank.generateTimeAttackQuestions();
    session = {
      mode: 'time_attack',
      world: { title: '⚡ Mode Tantangan Kilat' },
      stage: { id: 'time', title: 'Jawab Sebanyaknya dalam 60 Detik!' },
      questions: questions,
      index: 0,
      hearts: 3,
      combo: 0,
      maxCombo: 0,
      correctCount: 0,
      score: 0,
      earnedXp: 0,
      earnedCoins: 0,
      doubleCoins: false,
      answered: false,
      timerLeft: 60,
      timerId: null
    };
    setupPlayScreen();
    session.timerId = setInterval(function () {
      if (!session) return;
      session.timerLeft -= 1;
      $('play-timer').textContent = Math.max(0, session.timerLeft);
      if (session.timerLeft <= 0) {
        finishSession();
      }
    }, 1000);
  }

  function setupPlayScreen() {
    showScreen('play');
    $('play-world-tag').textContent = session.world.title;
    $('play-stage-title').textContent = session.stage.title;
    $('play-timer-pill').classList.toggle('hidden', session.mode !== 'time_attack');
    $('play-timer').textContent = session.timerLeft;
    $('active-double-badge').classList.toggle('hidden', !session.doubleCoins);
    renderPlayStatus();
    renderCurrentQuestion();
  }

  function renderPlayStatus() {
    var player = getActivePlayer();
    var heartsStr = '';
    for (var i = 0; i < 3; i++) {
      heartsStr += i < session.hearts ? '❤️' : '🤍';
    }
    $('play-hearts').textContent = heartsStr;
    $('play-combo').textContent = '🔥 x' + Math.max(1, session.combo);
    $('q-score-live').textContent = 'Skor: ' + session.score;

    var total = session.questions.length;
    var pct = Math.round((session.index / total) * 100);
    $('play-progress-fill').style.width = pct + '%';
    $('play-progress-text').textContent = 'Soal ' + Math.min(session.index + 1, total) + ' / ' + total;

    $('pu-hint-count').textContent = player.inventory.hint || 0;
    $('pu-heal-count').textContent = player.inventory.heal || 0;
    $('pu-double-count').textContent = player.inventory.double || 0;

    $('btn-pu-hint').disabled = session.answered || (player.inventory.hint || 0) <= 0;
    $('btn-pu-heal').disabled = session.hearts >= 3 || (player.inventory.heal || 0) <= 0;
    $('btn-pu-double').disabled = session.doubleCoins || (player.inventory.double || 0) <= 0;
  }

  function renderCurrentQuestion() {
    if (!session || session.index >= session.questions.length) {
      finishSession();
      return;
    }

    session.answered = false;
    var q = session.questions[session.index];

    $('q-feedback').classList.add('hidden');
    $('q-feedback').classList.remove('is-correct', 'is-wrong');
    $('q-hint-box').classList.add('hidden');
    $('q-prompt').innerHTML = q.promptHtml;

    var badgeNames = {
      mcq: 'Pilihan Ganda',
      builder: '🎨 Warnai Pecahan Interaktif',
      frac_input: '✏️ Isian Pecahan',
      text_input: '✏️ Isian Jawaban'
    };
    $('q-type-badge').textContent = badgeNames[q.kind] || 'Tantangan';

    var visualBox = $('q-visual');
    visualBox.innerHTML = '';

    if (q.visual) {
      if (q.visual.type === 'circle') {
        var vc = document.createElement('div');
        vc.className = 'visual-card';
        vc.appendChild(Visuals.renderCircleFraction(q.visual.num, q.visual.den));
        visualBox.appendChild(vc);
      } else if (q.visual.type === 'bar') {
        var vb = document.createElement('div');
        vb.className = 'visual-card';
        vb.appendChild(Visuals.renderBarFraction(q.visual.num, q.visual.den));
        visualBox.appendChild(vb);
      } else if (q.visual.type === 'compare') {
        var leftCard = document.createElement('div');
        leftCard.className = 'visual-card';
        leftCard.appendChild(Visuals.renderCircleFraction(q.visual.left[0], q.visual.left[1], { size: 128 }));
        var lCap = document.createElement('div');
        lCap.className = 'visual-caption';
        lCap.innerHTML = Visuals.fracHtml(q.visual.left[0], q.visual.left[1]);
        leftCard.appendChild(lCap);

        var vs = document.createElement('strong');
        vs.textContent = 'VS';
        vs.style.fontSize = '1.3rem';

        var rightCard = document.createElement('div');
        rightCard.className = 'visual-card';
        rightCard.appendChild(Visuals.renderCircleFraction(q.visual.right[0], q.visual.right[1], { size: 128, fill: '#3b82f6', empty: '#eff6ff', stroke: '#1e40af' }));
        var rCap = document.createElement('div');
        rCap.className = 'visual-caption';
        rCap.innerHTML = Visuals.fracHtml(q.visual.right[0], q.visual.right[1]);
        rightCard.appendChild(rCap);

        visualBox.appendChild(leftCard);
        visualBox.appendChild(vs);
        visualBox.appendChild(rightCard);
      }
    }

    var interact = $('q-interaction');
    interact.innerHTML = '';

    if (q.kind === 'mcq') {
      var grid = document.createElement('div');
      grid.className = 'options-grid';
      q.options.forEach(function (opt) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'option-btn';
        btn.innerHTML = opt.html;
        btn.dataset.value = opt.value;
        btn.addEventListener('click', function () {
          if (session.answered) return;
          var isCorrect = opt.value === q.answer;
          btn.classList.add(isCorrect ? 'correct' : 'wrong');
          if (!isCorrect) {
            grid.querySelectorAll('.option-btn').forEach(function (b) {
              if (b.dataset.value === q.answer) b.classList.add('correct');
            });
          }
          handleAnswer(isCorrect);
        });
        grid.appendChild(btn);
      });
      interact.appendChild(grid);
    } else if (q.kind === 'builder') {
      var currentCount = 0;
      var statusPill = document.createElement('div');
      statusPill.className = 'builder-status-pill';
      statusPill.innerHTML = 'Terwarnai: <strong>0 / ' + q.targetDen + '</strong>';

      var builderEl = Visuals.renderInteractiveBuilder(q.targetDen, q.shape, function (count) {
        currentCount = count;
        statusPill.innerHTML = 'Terwarnai: <strong>' + count + ' / ' + q.targetDen + '</strong>';
      });
      visualBox.appendChild(builderEl);

      var wrap = document.createElement('div');
      wrap.className = 'input-answer-box';
      var submitBtn = document.createElement('button');
      submitBtn.type = 'button';
      submitBtn.className = 'btn btn-primary btn-lg';
      submitBtn.textContent = '✓ Cek Gambar Pecahan';
      submitBtn.addEventListener('click', function () {
        if (session.answered) return;
        submitBtn.disabled = true;
        handleAnswer(currentCount === q.targetNum);
      });
      wrap.appendChild(statusPill);
      wrap.appendChild(submitBtn);
      interact.appendChild(wrap);
    } else if (q.kind === 'frac_input') {
      var box = document.createElement('div');
      box.className = 'input-answer-box';
      box.innerHTML =
        '<div class="frac-input-stack">' +
        '<input id="ans-num" type="number" min="0" max="200" placeholder="Pembilang" aria-label="Pembilang" />' +
        '<div class="frac-bar-line"></div>' +
        '<input id="ans-den" type="number" min="1" max="200" placeholder="Penyebut" aria-label="Penyebut" />' +
        '</div>';

      var checkBtn = document.createElement('button');
      checkBtn.type = 'button';
      checkBtn.className = 'btn btn-primary btn-lg';
      checkBtn.textContent = '✓ Periksa Jawaban';
      checkBtn.addEventListener('click', function () {
        if (session.answered) return;
        var num = parseInt($('ans-num').value, 10);
        var den = parseInt($('ans-den').value, 10);
        if (isNaN(num) || isNaN(den) || den <= 0) {
          $('ans-num').focus();
          return;
        }
        var isCorrect = false;
        var customNote = '';
        if (q.requireSimplified) {
          isCorrect = num === q.answer.num && den === q.answer.den;
          if (!isCorrect && num * q.answer.den === q.answer.num * den) {
            customNote = ' Nilainya sudah senilai, tetapi soal meminta bentuk paling sederhana (' + q.answer.num + '/' + q.answer.den + ').';
          }
        } else {
          isCorrect = num * q.answer.den === q.answer.num * den;
        }
        checkBtn.disabled = true;
        handleAnswer(isCorrect, customNote);
      });
      box.appendChild(checkBtn);
      interact.appendChild(box);
      setTimeout(function () {
        if ($('ans-num')) $('ans-num').focus();
      }, 30);
    } else if (q.kind === 'text_input') {
      var tbox = document.createElement('div');
      tbox.className = 'input-answer-box';
      var input = document.createElement('input');
      input.type = 'text';
      input.className = 'single-input-field';
      input.placeholder = q.placeholder || 'Ketik jawaban';

      var tBtn = document.createElement('button');
      tBtn.type = 'button';
      tBtn.className = 'btn btn-primary btn-lg';
      tBtn.textContent = '✓ Periksa Jawaban';
      tBtn.addEventListener('click', function () {
        if (session.answered) return;
        var val = input.value.trim().replace(/\s+/g, '');
        if (!val) {
          input.focus();
          return;
        }
        var normVal = val.replace(',', '.');
        var accepted = q.answer.some(function (a) {
          return a.replace(',', '.').toLowerCase() === normVal.toLowerCase();
        });
        tBtn.disabled = true;
        handleAnswer(accepted);
      });

      input.addEventListener('keydown', function (e) {
        if (e.key === 'Enter') tBtn.click();
      });

      tbox.appendChild(input);
      tbox.appendChild(tBtn);
      interact.appendChild(tbox);
      setTimeout(function () { input.focus(); }, 30);
    }

    renderPlayStatus();
  }

  function handleAnswer(isCorrect, extraNote) {
    session.answered = true;
    var q = session.questions[session.index];
    var player = getActivePlayer();

    if (!player.topicStats[q.topic]) {
      player.topicStats[q.topic] = { correct: 0, total: 0 };
    }
    player.topicStats[q.topic].total += 1;

    var fb = $('q-feedback');
    fb.classList.remove('hidden');

    if (isCorrect) {
      Sound.correct();
      player.topicStats[q.topic].correct += 1;
      session.correctCount += 1;
      session.combo += 1;
      if (session.combo > session.maxCombo) session.maxCombo = session.combo;

      var xpGain = 20 + Math.min(20, (session.combo - 1) * 5);
      var coinGain = (10 + (session.combo >= 3 ? 5 : 0)) * (session.doubleCoins ? 2 : 1);
      var scoreGain = 100 + (session.combo - 1) * 25;

      session.score += scoreGain;
      session.earnedXp += xpGain;
      session.earnedCoins += coinGain;
      player.xp += xpGain;
      player.coins += coinGain;
      if (session.score > (player.highScore || 0)) {
        player.highScore = session.score;
      }

      fb.classList.add('is-correct');
      $('fb-icon').textContent = session.combo >= 3 ? '🔥' : '🎉';
      $('fb-title').textContent = session.combo >= 3
        ? 'Luar Biasa! Kombo x' + session.combo + '!'
        : 'Hebat! Jawabanmu Benar!';
      $('fb-reward').textContent = '+' + xpGain + ' XP • +' + coinGain + ' Koin • +' + scoreGain + ' Skor';
    } else {
      Sound.wrong();
      session.combo = 0;
      session.hearts = Math.max(0, session.hearts - 1);
      fb.classList.add('is-wrong');
      $('fb-icon').textContent = '💡';
      $('fb-title').textContent = 'Belum Tepat! Yuk Pelajari Caranya';
      $('fb-reward').textContent = (extraNote || 'Tetap semangat, nyawamu berkurang 1 ❤️');
    }

    $('fb-explain-text').innerHTML = q.explainHtml;
    $('btn-next-question').textContent =
      session.hearts <= 0 || session.index >= session.questions.length - 1
        ? 'Lihat Hasil Misi →'
        : 'Lanjut Soal Berikutnya →';

    Storage.saveState(appState);
    updateHud();
    renderPlayStatus();
  }

  function unlockBadge(player, badgeId, newlyUnlocked) {
    if (player.badges.indexOf(badgeId) === -1) {
      player.badges.push(badgeId);
      newlyUnlocked.push(badgeId);
    }
  }

  function launchConfetti() {
    var layer = $('confetti-layer');
    layer.innerHTML = '';
    var colors = ['#3b82f6', '#f97316', '#10b981', '#facc15', '#ec4899', '#8b5cf6'];
    for (var i = 0; i < 48; i++) {
      var piece = document.createElement('div');
      piece.className = 'confetti-piece';
      piece.style.left = Math.random() * 100 + 'vw';
      piece.style.background = colors[i % colors.length];
      piece.style.animationDelay = (Math.random() * 0.45) + 's';
      layer.appendChild(piece);
    }
    setTimeout(function () {
      layer.innerHTML = '';
    }, 3200);
  }

  function finishSession() {
    clearTimer();
    var player = getActivePlayer();
    var total = session.questions.length;
    var ratio = total > 0 ? session.correctCount / total : 0;
    var stars = 0;
    if (session.hearts > 0 && ratio >= 0.5) {
      if (ratio >= 0.9 && session.hearts >= 2) stars = 3;
      else if (ratio >= 0.7) stars = 2;
      else stars = 1;
    } else if (session.mode === 'time_attack' && session.correctCount >= 3) {
      stars = session.correctCount >= 8 ? 3 : session.correctCount >= 5 ? 2 : 1;
    }

    var newlyUnlocked = [];
    if (session.mode === 'stage' && stars > 0) {
      var prev = player.stages[session.stage.id] || { stars: 0, bestScore: 0 };
      player.stages[session.stage.id] = {
        stars: Math.max(prev.stars, stars),
        bestScore: Math.max(prev.bestScore, session.score)
      };

      unlockBadge(player, 'first_win', newlyUnlocked);
      if (stars === 3) unlockBadge(player, 'perfect_star', newlyUnlocked);
      if (session.stage.id === '4-3') unlockBadge(player, 'king_slayer', newlyUnlocked);

      if (['1-1', '1-2', '1-3'].every(function (id) { return player.stages[id] && player.stages[id].stars > 0; })) {
        unlockBadge(player, 'world1_clear', newlyUnlocked);
      }
      if (['2-1', '2-2', '2-3'].every(function (id) { return player.stages[id] && player.stages[id].stars > 0; })) {
        unlockBadge(player, 'world2_clear', newlyUnlocked);
      }
      if (['3-1', '3-2', '3-3'].every(function (id) { return player.stages[id] && player.stages[id].stars > 0; })) {
        unlockBadge(player, 'world3_clear', newlyUnlocked);
      }
    }

    if (session.maxCombo >= 5) unlockBadge(player, 'combo_5', newlyUnlocked);
    if (session.mode === 'time_attack' && session.correctCount >= 5) unlockBadge(player, 'time_hero', newlyUnlocked);

    Storage.saveState(appState);

    showScreen('result');

    var won = stars > 0;
    if (won) {
      Sound.victory();
      launchConfetti();
    }

    $('res-emoji').textContent = won ? (stars === 3 ? '🏆' : '🎉') : '💪';
    $('res-title').textContent = won ? 'Misi Berhasil Ditaklukkan!' : 'Nyawa Habis — Coba Lagi Yuk!';
    $('res-subtitle').textContent = won
      ? 'Kerja bagus, ' + player.name + '! Teruskan petualanganmu di Pulau Pecahan.'
      : 'Jangan menyerah! Pelajari pembahasannya dan ulangi misi ini.';

    var starDisplay = '';
    for (var i = 1; i <= 3; i++) starDisplay += i <= stars ? '⭐' : '☆';
    $('res-stars').textContent = starDisplay;

    $('res-correct').textContent = session.correctCount + ' / ' + total;
    $('res-score').textContent = session.score;
    $('res-xp').textContent = '+' + session.earnedXp + ' XP';
    $('res-coins').textContent = '+' + session.earnedCoins + ' 💰';

    var badgeBox = $('res-badges-unlocked');
    var badgeList = $('res-badges-list');
    badgeList.innerHTML = '';
    if (newlyUnlocked.length > 0) {
      badgeBox.classList.remove('hidden');
      newlyUnlocked.forEach(function (bid) {
        var bObj = Storage.BADGES.find(function (x) { return x.id === bid; });
        if (bObj) {
          var pill = document.createElement('span');
          pill.className = 'badge-pill';
          pill.textContent = bObj.icon + ' ' + bObj.title;
          badgeList.appendChild(pill);
        }
      });
    } else {
      badgeBox.classList.add('hidden');
    }

    $('btn-res-retry').onclick = function () {
      Sound.click();
      if (session.mode === 'time_attack') startTimeAttack();
      else startStage(session.world, session.stage);
    };
  }

  /* LAB EXPLORER */
  function simplifyText(num, den) {
    if (num === 0) return '0';
    var g = Bank.gcd(num, den);
    var sn = num / g;
    var sd = den / g;
    if (sd === 1) return String(sn);
    return sn + '/' + sd;
  }

  function renderLab() {
    var na = parseInt($('lab-num-a').value, 10);
    var da = parseInt($('lab-den-a').value, 10);
    var nb = parseInt($('lab-num-b').value, 10);
    var db = parseInt($('lab-den-b').value, 10);

    if (na > da) {
      na = da;
      $('lab-num-a').value = na;
    }
    if (nb > db) {
      nb = db;
      $('lab-num-b').value = nb;
    }
    $('lab-num-a').max = da;
    $('lab-num-b').max = db;

    $('lab-num-a-lbl').textContent = na;
    $('lab-den-a-lbl').textContent = da;
    $('lab-num-b-lbl').textContent = nb;
    $('lab-den-b-lbl').textContent = db;

    var svgA = $('lab-svg-a');
    var svgB = $('lab-svg-b');
    svgA.innerHTML = '';
    svgB.innerHTML = '';

    if (labShape === 'circle') {
      svgA.appendChild(Visuals.renderCircleFraction(na, da, { size: 156, fill: '#f97316', empty: '#fff7ed', stroke: '#9a3412' }));
      svgB.appendChild(Visuals.renderCircleFraction(nb, db, { size: 156, fill: '#3b82f6', empty: '#eff6ff', stroke: '#1e40af' }));
    } else {
      svgA.appendChild(Visuals.renderBarFraction(na, da, { width: 230, height: 68, fill: '#f97316', empty: '#fff7ed', stroke: '#9a3412' }));
      svgB.appendChild(Visuals.renderBarFraction(nb, db, { width: 230, height: 68, fill: '#3b82f6', empty: '#eff6ff', stroke: '#1e40af' }));
    }

    var decA = (na / da).toFixed(2).replace('.', ',');
    var pctA = Math.round((na / da) * 100);
    $('lab-val-a').textContent = na + '/' + da;
    $('lab-conv-a').textContent = 'Desimal: ' + decA + ' • Persen: ' + pctA + '%';

    var decB = (nb / db).toFixed(2).replace('.', ',');
    var pctB = Math.round((nb / db) * 100);
    $('lab-val-b').textContent = nb + '/' + db;
    $('lab-conv-b').textContent = 'Desimal: ' + decB + ' • Persen: ' + pctB + '%';

    var leftCross = na * db;
    var rightCross = nb * da;
    var sym = '=';
    var exp = na + '/' + da + ' senilai dengan ' + nb + '/' + db;
    if (leftCross > rightCross) {
      sym = '>';
      exp = na + '/' + da + ' lebih besar dari ' + nb + '/' + db;
    } else if (leftCross < rightCross) {
      sym = '<';
      exp = na + '/' + da + ' lebih kecil dari ' + nb + '/' + db;
    }
    $('lab-compare-symbol').textContent = sym;
    $('lab-compare-explain').textContent = exp;

    var commonDen = da * db;
    var sumNum = na * db + nb * da;
    var diffNum = Math.abs(na * db - nb * da);
    $('lab-sum-val').textContent = simplifyText(sumNum, commonDen);
    $('lab-diff-val').textContent = simplifyText(diffNum, commonDen);
  }

  /* SHOP & BADGES */
  function renderShopAndBadges() {
    var player = getActivePlayer();
    if (!player) return;

    $('shop-coins-display').textContent = player.coins;
    var shopGrid = $('shop-items-grid');
    shopGrid.innerHTML = '';

    Storage.SHOP_ITEMS.forEach(function (item) {
      var owned = player.inventory[item.id] || 0;
      var card = document.createElement('div');
      card.className = 'shop-card';
      card.innerHTML =
        '<div class="shop-icon">' + item.icon + '</div>' +
        '<div class="shop-title">' + item.name + ' <small>(Dimiliki: ' + owned + ')</small></div>' +
        '<div class="shop-desc">' + item.desc + '</div>';

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'btn btn-primary btn-sm';
      btn.textContent = 'Beli • ' + item.price + ' 💰';
      btn.disabled = player.coins < item.price;
      btn.addEventListener('click', function () {
        if (player.coins < item.price) return;
        player.coins -= item.price;
        player.inventory[item.id] = (player.inventory[item.id] || 0) + 1;
        Sound.buy();
        Storage.saveState(appState);
        updateHud();
        renderShopAndBadges();
      });

      card.appendChild(btn);
      shopGrid.appendChild(card);
    });

    var badgesGrid = $('badges-grid');
    badgesGrid.innerHTML = '';
    Storage.BADGES.forEach(function (badge) {
      var hasIt = player.badges.indexOf(badge.id) !== -1;
      var card = document.createElement('div');
      card.className = 'badge-card ' + (hasIt ? 'unlocked' : 'locked');
      card.innerHTML =
        '<div class="badge-icon">' + badge.icon + '</div>' +
        '<div class="badge-title">' + badge.title + '</div>' +
        '<div class="badge-desc">' + badge.desc + '</div>' +
        '<div><strong>' + (hasIt ? '✅ Terbuka' : '🔒 Belum Terbuka') + '</strong></div>';
      badgesGrid.appendChild(card);
    });
  }

  /* REPORT & LEADERBOARD */
  function renderReportAndLeaderboard() {
    var player = getActivePlayer();
    if (!player) return;

    var masteryList = $('topic-mastery-list');
    masteryList.innerHTML = '';

    Object.keys(Bank.TOPIC_LABELS).forEach(function (topicKey) {
      var stat = player.topicStats[topicKey] || { correct: 0, total: 0 };
      var pct = stat.total > 0 ? Math.round((stat.correct / stat.total) * 100) : 0;

      var item = document.createElement('div');
      item.className = 'mastery-item';
      item.innerHTML =
        '<div class="mastery-head">' +
        '<span>' + Bank.TOPIC_LABELS[topicKey] + '</span>' +
        '<span>' + (stat.total > 0 ? pct + '% (' + stat.correct + '/' + stat.total + ')' : 'Belum dicoba') + '</span>' +
        '</div>' +
        '<div class="mastery-track"><div class="mastery-fill" style="width:' + pct + '%"></div></div>';
      masteryList.appendChild(item);
    });

    var lbList = $('leaderboard-list');
    lbList.innerHTML = '';

    var players = Object.keys(appState.players).map(function (id) {
      return appState.players[id];
    });
    players.sort(function (a, b) {
      return (b.xp || 0) - (a.xp || 0);
    });

    players.forEach(function (pl, idx) {
      var lv = Storage.getLevelInfo(pl.xp || 0);
      var row = document.createElement('div');
      row.className = 'lb-row' + (pl.id === player.id ? ' is-me' : '');
      row.innerHTML =
        '<div class="lb-left">' +
        '<span class="lb-rank">' + (idx + 1) + '</span>' +
        '<span>' + pl.avatar + '</span>' +
        '<span>' + escapeHtml(pl.name) + ' <small>(Lv.' + lv.level + ' • ⭐' + totalStars(pl) + ')</small></span>' +
        '</div>' +
        '<span class="lb-score">' + (pl.xp || 0) + ' XP</span>';
      lbList.appendChild(row);
    });
  }

  /* EVENT WIRING */
  function bindEvents() {
    document.querySelectorAll('.avatar-option').forEach(function (btn) {
      btn.addEventListener('click', function () {
        Sound.click();
        document.querySelectorAll('.avatar-option').forEach(function (b) {
          b.classList.remove('selected');
        });
        btn.classList.add('selected');
        selectedAvatar = btn.dataset.avatar;
      });
    });

    $('profile-form').addEventListener('submit', function (e) {
      e.preventDefault();
      var name = $('input-player-name').value;
      var newPlayer = Storage.createPlayer(name, selectedAvatar);
      appState.players[newPlayer.id] = newPlayer;
      appState.activePlayerId = newPlayer.id;
      Storage.saveState(appState);
      Sound.victory();
      showScreen('map');
    });

    $('btn-continue-game').addEventListener('click', function () {
      Sound.click();
      showScreen('map');
    });

    $('btn-home-nav').addEventListener('click', function () {
      clearTimer();
      Sound.click();
      showScreen('map');
    });

    $('btn-switch-player').addEventListener('click', function () {
      Sound.click();
      showScreen('welcome');
    });

    $('btn-time-attack').addEventListener('click', function () {
      Sound.click();
      startTimeAttack();
    });

    $('btn-exit-stage').addEventListener('click', function () {
      clearTimer();
      Sound.click();
      showScreen('map');
    });

    $('btn-res-map').addEventListener('click', function () {
      Sound.click();
      showScreen('map');
    });

    $('btn-next-question').addEventListener('click', function () {
      Sound.click();
      if (!session) return;
      if (session.hearts <= 0) {
        finishSession();
        return;
      }
      session.index += 1;
      renderCurrentQuestion();
    });

    $('btn-pu-hint').addEventListener('click', function () {
      var player = getActivePlayer();
      if (!session || session.answered || (player.inventory.hint || 0) <= 0) return;
      player.inventory.hint -= 1;
      Storage.saveState(appState);
      Sound.buy();
      var q = session.questions[session.index];
      $('q-hint-text').innerHTML = q.hint || 'Perhatikan pembilang dan penyebutnya dengan teliti.';
      $('q-hint-box').classList.remove('hidden');
      renderPlayStatus();
    });

    $('btn-pu-heal').addEventListener('click', function () {
      var player = getActivePlayer();
      if (!session || session.hearts >= 3 || (player.inventory.heal || 0) <= 0) return;
      player.inventory.heal -= 1;
      session.hearts = Math.min(3, session.hearts + 1);
      Storage.saveState(appState);
      Sound.buy();
      renderPlayStatus();
    });

    $('btn-pu-double').addEventListener('click', function () {
      var player = getActivePlayer();
      if (!session || session.doubleCoins || (player.inventory.double || 0) <= 0) return;
      player.inventory.double -= 1;
      session.doubleCoins = true;
      Storage.saveState(appState);
      Sound.buy();
      $('active-double-badge').classList.remove('hidden');
      renderPlayStatus();
    });

    document.querySelectorAll('.nav-btn').forEach(function (btn) {
      btn.addEventListener('click', function () {
        clearTimer();
        Sound.click();
        showScreen(btn.dataset.screen);
      });
    });

    $('btn-sound-toggle').addEventListener('click', function () {
      var nextMute = !Sound.isMuted();
      Sound.setMuted(nextMute);
      $('btn-sound-toggle').textContent = nextMute ? '🔇' : '🔊';
      $('btn-sound-toggle').title = nextMute ? 'Suara Nonaktif' : 'Suara Aktif';
    });

    // Lab listeners
    ['lab-num-a', 'lab-den-a', 'lab-num-b', 'lab-den-b'].forEach(function (id) {
      $(id).addEventListener('input', renderLab);
    });

    $('lab-shape-circle').addEventListener('click', function () {
      labShape = 'circle';
      $('lab-shape-circle').className = 'btn btn-sm btn-primary';
      $('lab-shape-bar').className = 'btn btn-sm btn-outline';
      Sound.click();
      renderLab();
    });

    $('lab-shape-bar').addEventListener('click', function () {
      labShape = 'bar';
      $('lab-shape-bar').className = 'btn btn-sm btn-primary';
      $('lab-shape-circle').className = 'btn btn-sm btn-outline';
      Sound.click();
      renderLab();
    });

    $('btn-reset-progress').addEventListener('click', function () {
      var player = getActivePlayer();
      if (!player) return;
      if (!global.confirm('Yakin ingin mereset seluruh progres belajar ' + player.name + '?')) return;
      appState.players[player.id] = Storage.createPlayer(player.name, player.avatar);
      appState.players[player.id].id = player.id;
      Storage.saveState(appState);
      updateHud();
      renderReportAndLeaderboard();
    });
  }

  bindEvents();
  showScreen('welcome');
})(window);
