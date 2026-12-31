(function () {
  'use strict';

  var KEY = 'aigov27';
  var DAY = 864e5;
  var STATUS = ['Not started', 'In progress', 'Done', 'Skipped'];
  var STATUS_CLS = ['ns', 'ip', 'dn', 'sk'];
  var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var PLAN = window.PLAN, PHASES = window.PHASES, MILES = window.MILESTONES, RHYTHM = window.RHYTHM;

  var state = load();
  var tab = 'today';
  var viewWeek = null;
  var toastTimer = null;

  /* ---------- state ---------- */
  function fresh() {
    return { v: 1, start: '2027-01-04', minDay: 60, logs: {}, hist: [], status: {}, miles: {}, notes: {}, timer: null };
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.v === 1) {
        var f = fresh();
        for (var k in f) if (!(k in s)) s[k] = f[k];
        return s;
      }
    } catch (e) { /* fall through */ }
    return fresh();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Could not save. Storage may be full or blocked.'); }
  }

  /* ---------- dates (all math in whole days, no DST drift) ---------- */
  function pad(n) { return n < 10 ? '0' + n : '' + n; }
  function ds(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }
  function dnum(s) { var p = s.split('-'); return Math.round(Date.UTC(+p[0], +p[1] - 1, +p[2]) / DAY); }
  function fromNum(n) { var d = new Date(n * DAY); return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }
  function today() { return ds(new Date()); }
  function nice(s) {
    var p = s.split('-');
    return new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).toLocaleDateString(undefined, { month: 'short', day: 'numeric', timeZone: 'UTC' });
  }
  function dayName(s) { var p = s.split('-'); return DN[new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])).getUTCDay()]; }
  function weekStartNum(w) { return dnum(state.start) + 7 * (w - 1); }
  function weekDates(w) { var a = [], b = weekStartNum(w); for (var i = 0; i < 7; i++) a.push(fromNum(b + i)); return a; }
  function curWeek() { return Math.floor((dnum(today()) - dnum(state.start)) / 7) + 1; }

  /* ---------- numbers ---------- */
  function mins(d) { return state.logs[d] || 0; }
  function weekMins(w) { return weekDates(w).reduce(function (a, d) { return a + mins(d); }, 0); }
  function hrs(m) { return (Math.round(m / 6) / 10).toFixed(1); }
  function streak() {
    var n = dnum(today()), c = 0;
    if (mins(fromNum(n)) < state.minDay) n--;
    while (mins(fromNum(n)) >= state.minDay) { c++; n--; }
    return c;
  }
  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; });
  }

  /* ---------- actions ---------- */
  function addMin(m, label) {
    var d = today();
    state.logs[d] = (state.logs[d] || 0) + m;
    state.hist.push({ d: d, m: m, t: Date.now(), l: label || '' });
    if (state.hist.length > 100) state.hist.shift();
    var w = curWeek();
    if (w >= 1 && w <= 52 && !state.status[w]) state.status[w] = 1;
    save();
  }
  function undo() {
    var h = state.hist.pop();
    if (!h) { toast('Nothing to undo.'); return; }
    state.logs[h.d] = Math.max(0, (state.logs[h.d] || 0) - h.m);
    if (!state.logs[h.d]) delete state.logs[h.d];
    save();
    toast('Removed ' + h.m + ' min.');
    render();
  }
  function startTimer(m) { state.timer = { end: Date.now() + m * 60000, m: m }; save(); render(); }
  function cancelTimer() { state.timer = null; save(); render(); }
  function checkTimer() {
    var t = state.timer;
    if (t && Date.now() >= t.end) {
      state.timer = null;
      addMin(t.m, 'focus');
      if (navigator.vibrate) navigator.vibrate([200, 100, 200]);
      toast('Session done: +' + t.m + ' min logged.', true);
      render();
      return true;
    }
    return false;
  }
  function clock(ms) { var s = Math.ceil(Math.max(0, ms) / 1000); return pad(Math.floor(s / 60)) + ':' + pad(s % 60); }

  function toast(msg, withUndo) {
    var el = document.getElementById('toast');
    el.innerHTML = esc(msg) + (withUndo ? ' <button data-act="undo">Undo</button>' : '');
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 5000);
  }

  /* ---------- views ---------- */
  function gateCard() {
    var m = mins(today()), need = state.minDay, pct = Math.min(100, Math.round(m / need * 100));
    var ok = m >= need;
    return '<div class="card ' + (ok ? 'ok' : 'warn') + '">' +
      '<div class="row"><b>' + (ok ? 'Minimum met. Games and scrolling are earned.' : (need - m) + ' min to go before games or scrolling') + '</b></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div>' +
      '<div class="sub">' + m + ' of ' + need + ' min logged today. Streak: ' + streak() + (streak() === 1 ? ' day' : ' days') + '</div></div>';
  }

  function blockCard() {
    var dow = new Date().getDay(), r = null;
    for (var i = 0; i < RHYTHM.length; i++) if (RHYTHM[i].d === dow) r = RHYTHM[i];
    if (!r) return '';
    return '<div class="card"><div class="label">Today\'s block</div><b>' + DN[dow] + ': ' + esc(r.b) + ' (' + r.h + ' h)</b><div class="sub">' + esc(r.x) + '</div></div>';
  }

  function timerCard() {
    var t = state.timer;
    if (t) {
      return '<div class="card"><div class="label">Focus session running</div><div class="clock" id="clock">' + clock(t.end - Date.now()) + '</div>' +
        '<div class="sub">Phone away. Study only. It logs ' + t.m + ' min when the timer ends.</div>' +
        '<div class="btns"><button class="ghost" data-act="cancel">Cancel session</button></div></div>';
    }
    return '<div class="card"><div class="label">Start a focus session</div><div class="btns">' +
      [25, 50, 90].map(function (m) { return '<button data-act="timer" data-m="' + m + '">' + m + ' min</button>'; }).join('') +
      '</div><div class="label sp">Or log time you already did</div><div class="btns">' +
      [15, 30, 60].map(function (m) { return '<button class="ghost" data-act="log" data-m="' + m + '">+' + m + ' min</button>'; }).join('') +
      '<button class="ghost" data-act="undo">Undo last</button></div></div>';
  }

  function weekCard(w, editable) {
    var p = PLAN[w - 1], st = state.status[w] || 0, wm = weekMins(w), plan = p.h * 60;
    var pct = Math.min(100, Math.round(wm / plan * 100)), t = today();
    var dots = weekDates(w).map(function (d) {
      var m = mins(d), cls = m >= state.minDay ? 'full' : (m > 0 ? 'part' : '');
      return '<div class="dot ' + cls + (d === t ? ' now' : '') + '"><span>' + dayName(d).charAt(0) + '</span><small>' + (m ? Math.round(m) : '') + '</small></div>';
    }).join('');
    var opts = STATUS.map(function (s, i) { return '<option value="' + i + '"' + (i === st ? ' selected' : '') + '>' + s + '</option>'; }).join('');
    var h = '<div class="card"><div class="label">Week ' + w + ' of 52 · ' + nice(fromNum(weekStartNum(w))) + ' · ' + PHASES[p.p] + '</div>' +
      '<h2>' + esc(p.f) + '</h2>' +
      '<div class="row sp2"><span>' + hrs(wm) + ' of ' + p.h + ' h logged</span><select data-act="status" data-w="' + w + '" class="chip ' + STATUS_CLS[st] + '">' + opts + '</select></div>' +
      '<div class="bar"><i style="width:' + pct + '%"></i></div><div class="dots">' + dots + '</div>' +
      '<div class="label sp">Ship this week</div><div class="ship">' + esc(p.s) + '</div>' +
      '<div class="label sp">Tasks</div><div class="tasks">' + esc(p.t) + '</div>';
    if (editable) {
      h += '<div class="label sp">Notes</div><textarea data-act="note" data-w="' + w + '" rows="3" placeholder="What got in the way? What did you finish?">' + esc(state.notes[w] || '') + '</textarea>';
    }
    return h + '</div>';
  }

  function viewToday() {
    var w = curWeek(), h = '';
    if (w < 1) {
      var n = dnum(state.start) - dnum(today());
      h += '<div class="card"><b>Plan starts ' + nice(state.start) + ' (' + n + (n === 1 ? ' day' : ' days') + ').</b><div class="sub">Use the runway: join IAPP, book the exam date, create the repo. Logging time works from now.</div></div>';
      w = 1;
    } else if (w > 52) {
      h += '<div class="card"><b>The 52-week plan is finished.</b><div class="sub">Change the start date in More to run it again, or plan 2028.</div></div>';
      w = 52;
    }
    return h + gateCard() + blockCard() + timerCard() + weekCard(w, false);
  }

  function viewWeekTab() {
    var w = viewWeek || Math.min(52, Math.max(1, curWeek()));
    viewWeek = w;
    return '<div class="nav"><button class="ghost" data-act="wk" data-d="-1"' + (w <= 1 ? ' disabled' : '') + '>Prev</button>' +
      '<span>Week ' + w + '</span><button class="ghost" data-act="wk" data-d="1"' + (w >= 52 ? ' disabled' : '') + '>Next</button></div>' + weekCard(w, true);
  }

  function viewPlan() {
    var cw = curWeek(), last = 0, h = '';
    PLAN.forEach(function (p) {
      if (p.p !== last) { last = p.p; h += '<div class="phase">Phase ' + p.p + ': ' + PHASES[p.p] + '</div>'; }
      var st = state.status[p.w] || 0;
      h += '<button class="item' + (p.w === cw ? ' cur' : '') + '" data-act="open" data-w="' + p.w + '"><span class="wk">' + p.w + '</span>' +
        '<span class="grow"><b>' + esc(p.f) + '</b><small>' + nice(fromNum(weekStartNum(p.w))) + ' · ' + hrs(weekMins(p.w)) + ' of ' + p.h + ' h</small></span>' +
        '<span class="chip ' + STATUS_CLS[st] + '">' + STATUS[st] + '</span></button>';
    });
    return h;
  }

  function viewGoals() {
    var t = today(), done = 0;
    MILES.forEach(function (m, i) { if (state.miles[i]) done++; });
    var h = '<div class="card"><b>' + done + ' of ' + MILES.length + ' milestones done</b></div>';
    MILES.forEach(function (m, i) {
      var d = fromNum(weekStartNum(m.w) + 4), over = !state.miles[i] && d < t;
      h += '<label class="item' + (over ? ' over' : '') + '"><input type="checkbox" data-act="mile" data-i="' + i + '"' + (state.miles[i] ? ' checked' : '') + '>' +
        '<span class="grow"><b>' + esc(m.n) + '</b><small>' + dayName(d) + ' ' + nice(d) + ' · week ' + m.w + (over ? ' · overdue' : '') + '</small></span></label>';
    });
    return h;
  }

  function viewMore() {
    return '<div class="card"><div class="label">Plan start date (week 1 begins here)</div><input type="date" data-act="start" value="' + esc(state.start) + '">' +
      '<div class="label sp">Daily minimum (minutes) before games or scrolling</div><input type="number" min="10" max="480" step="5" data-act="minday" value="' + state.minDay + '"></div>' +
      '<div class="card"><div class="label">Back up your data</div><div class="sub">Everything is stored on this device only. Export now and then.</div>' +
      '<div class="btns"><button data-act="export">Download backup</button><button class="ghost" data-act="copy">Copy backup</button></div>' +
      '<div class="label sp">Restore from a backup file</div><input type="file" accept=".json,application/json" data-act="import"></div>' +
      '<div class="card"><div class="label">Be honest about what this app can do</div><div class="sub">It cannot block other apps. Pair it with your phone\'s own limits: Screen Time (iPhone) or Digital Wellbeing (Android). Set a game-app limit and a Focus mode for your study blocks, and put the games off your home screen.</div></div>' +
      '<div class="card"><button class="danger" data-act="reset">Erase all data</button></div>';
  }

  function render() {
    var v = document.getElementById('view');
    var html = { today: viewToday, week: viewWeekTab, plan: viewPlan, goals: viewGoals, more: viewMore }[tab]();
    v.innerHTML = html;
    var btns = document.querySelectorAll('#tabs button');
    for (var i = 0; i < btns.length; i++) btns[i].classList.toggle('on', btns[i].dataset.t === tab);
  }

  /* ---------- backup ---------- */
  function exportText() { return JSON.stringify(state, null, 1); }
  function doExport() {
    var a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([exportText()], { type: 'application/json' }));
    a.download = 'ai-gov-plan-backup-' + today() + '.json';
    document.body.appendChild(a); a.click(); a.remove();
  }
  function doCopy() {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(exportText()).then(function () { toast('Backup copied. Paste it into a note.'); }, function () { toast('Copy blocked. Use Download backup.'); });
    } else { toast('Copy not available. Use Download backup.'); }
  }
  function doImport(file) {
    if (!file) return;
    var r = new FileReader();
    r.onload = function () {
      try {
        var s = JSON.parse(r.result);
        if (!s || s.v !== 1 || typeof s.logs !== 'object') throw new Error('bad');
        if (!confirm('Replace the data on this device with this backup?')) return;
        state = s; var f = fresh(); for (var k in f) if (!(k in state)) state[k] = f[k];
        save(); toast('Backup restored.'); render();
      } catch (e) { toast('That file is not a valid backup.'); }
    };
    r.readAsText(file);
  }

  /* ---------- events ---------- */
  document.addEventListener('click', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var a = el.dataset.act;
    if (a === 'tab') { tab = el.dataset.t; if (tab === 'week') viewWeek = null; render(); window.scrollTo(0, 0); }
    else if (a === 'log') { addMin(+el.dataset.m, 'manual'); toast('+' + el.dataset.m + ' min logged.', true); render(); }
    else if (a === 'undo') { undo(); }
    else if (a === 'timer') { startTimer(+el.dataset.m); }
    else if (a === 'cancel') { cancelTimer(); }
    else if (a === 'wk') { viewWeek = Math.min(52, Math.max(1, viewWeek + (+el.dataset.d))); render(); }
    else if (a === 'open') { viewWeek = +el.dataset.w; tab = 'week'; render(); window.scrollTo(0, 0); }
    else if (a === 'export') { doExport(); }
    else if (a === 'copy') { doCopy(); }
    else if (a === 'reset') {
      if (confirm('Erase every log, status and note on this device?') && confirm('Really erase everything? This cannot be undone.')) { state = fresh(); save(); render(); toast('All data erased.'); }
    }
  });
  document.addEventListener('change', function (e) {
    var el = e.target.closest('[data-act]');
    if (!el) return;
    var a = el.dataset.act;
    if (a === 'status') { state.status[el.dataset.w] = +el.value; save(); render(); }
    else if (a === 'mile') { if (el.checked) state.miles[el.dataset.i] = true; else delete state.miles[el.dataset.i]; save(); render(); }
    else if (a === 'start') { if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) { state.start = el.value; save(); toast('Start date updated.'); } }
    else if (a === 'minday') { var v = Math.round(+el.value); if (v >= 10 && v <= 480) { state.minDay = v; save(); toast('Daily minimum set to ' + v + ' min.'); } }
    else if (a === 'import') { doImport(el.files && el.files[0]); el.value = ''; }
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.dataset && el.dataset.act === 'note') { state.notes[el.dataset.w] = el.value; save(); }
  });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { checkTimer(); render(); }
  });
  setInterval(function () {
    if (checkTimer()) return;
    var c = document.getElementById('clock');
    if (c && state.timer) c.textContent = clock(state.timer.end - Date.now());
  }, 1000);

  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () { navigator.serviceWorker.register('sw.js').catch(function () {}); });
  }

  checkTimer();
  render();
})();
