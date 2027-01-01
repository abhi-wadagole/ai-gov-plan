(function () {
  'use strict';

  var KEY = 'aigov27';
  var DAY = 864e5;
  var STATUS = ['Not started', 'In progress', 'Done', 'Skipped'];
  var STATUS_CLS = ['ns', 'ip', 'dn', 'sk'];
  var DN = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  var AIGP = window.AIGP, PLAN = window.PLAN, PHASES = window.PHASES, MILES = window.MILESTONES, RHYTHM = window.RHYTHM;

  var state = load();
  var tab = 'today';
  var viewWeek = null;
  var toastTimer = null;

  /* ---------- state ---------- */
  function fresh() {
    return { v: 1, start: '2027-01-04', minDay: 60, logs: {}, hist: [], status: {}, miles: {}, notes: {}, timer: null, chk: {}, quiz: [], examDate: '2027-03-12' };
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
  function save(fromSync) {
    if (!fromSync) state.upd = Date.now();
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { toast('Could not save. Storage may be full or blocked.'); }
    if (!fromSync) queuePush();
  }

  /* ---------- cloud sync (Supabase). The key below is a public publishable key: row-level security
     lets only the signed-in owner read or write their own row. ---------- */
  var SB_URL = 'https://qlmivsfakdkdrqejylbr.supabase.co';
  var SB_KEY = 'sb_publishable_fEKYIZGzD9X91xB61299Kg_gEft6Zw9';
  var AUTH_KEY = 'aigov27auth';
  var sync = { msg: '', busy: false };
  var pushTimer = null;

  function getAuth() { try { return JSON.parse(localStorage.getItem(AUTH_KEY)); } catch (e) { return null; } }
  function setAuth(a) { try { if (a) localStorage.setItem(AUTH_KEY, JSON.stringify(a)); else localStorage.removeItem(AUTH_KEY); } catch (e) { /* ignore */ } }
  function sbFetch(path, opts, token) {
    opts = opts || {};
    opts.headers = Object.assign({ apikey: SB_KEY, 'Content-Type': 'application/json' }, opts.headers || {});
    if (token) opts.headers.Authorization = 'Bearer ' + token;
    return fetch(SB_URL + path, opts);
  }
  function takeSession(j) {
    if (!j || !j.access_token) return false;
    setAuth({ access: j.access_token, refresh: j.refresh_token, exp: Date.now() + (j.expires_in || 3600) * 1000 - 60000, email: (j.user && j.user.email) || (getAuth() || {}).email, uid: (j.user && j.user.id) || (getAuth() || {}).uid });
    return true;
  }
  function token() {
    var a = getAuth();
    if (!a) return Promise.resolve(null);
    if (Date.now() < a.exp) return Promise.resolve(a.access);
    return sbFetch('/auth/v1/token?grant_type=refresh_token', { method: 'POST', body: JSON.stringify({ refresh_token: a.refresh }) })
      .then(function (r) { return r.json(); })
      .then(function (j) { if (takeSession(j)) return j.access_token; setAuth(null); sync.msg = 'Signed out. Sign in again to sync.'; return null; })
      .catch(function () { return null; });
  }
  function queuePush() {
    if (!getAuth()) return;
    clearTimeout(pushTimer);
    pushTimer = setTimeout(push, 2000);
  }
  function push() {
    return token().then(function (t) {
      if (!t) return;
      var a = getAuth();
      return sbFetch('/rest/v1/study_state?on_conflict=user_id', {
        method: 'POST', headers: { Prefer: 'resolution=merge-duplicates,return=minimal' },
        body: JSON.stringify({ user_id: a.uid, state: state, updated_at: new Date().toISOString() })
      }, t).then(function (r) {
        sync.msg = r.ok ? 'Synced ' + new Date().toLocaleTimeString() : 'Sync failed (' + r.status + '). Will retry.';
        updateSyncLine();
      });
    }).catch(function () { sync.msg = 'Offline. Will sync later.'; updateSyncLine(); });
  }
  function pull() {
    return token().then(function (t) {
      if (!t) return;
      return sbFetch('/rest/v1/study_state?select=state', {}, t).then(function (r) { return r.ok ? r.json() : Promise.reject(r.status); }).then(function (rows) {
        var remote = rows && rows[0] && rows[0].state;
        if (remote && remote.v === 1 && (remote.upd || 0) > (state.upd || 0)) {
          var f = fresh(); for (var k in f) if (!(k in remote)) remote[k] = f[k];
          var keepTimer = state.timer; state = remote; state.timer = keepTimer;
          save(true); render();
          sync.msg = 'Loaded newer data from the cloud.';
        } else if (!remote || (state.upd || 0) > (remote.upd || 0)) {
          return push();
        } else { sync.msg = 'Synced ' + new Date().toLocaleTimeString(); }
        updateSyncLine();
      });
    }).catch(function () { sync.msg = 'Offline. Will sync later.'; updateSyncLine(); });
  }
  function updateSyncLine() { var el = document.getElementById('syncline'); if (el) el.textContent = sync.msg; }
  function authCall(kind, email, pw) {
    var path = kind === 'up' ? '/auth/v1/signup' : '/auth/v1/token?grant_type=password';
    sync.msg = 'Working...'; updateSyncLine();
    return sbFetch(path, { method: 'POST', body: JSON.stringify({ email: email, password: pw }) })
      .then(function (r) { return r.json().then(function (j) { return { ok: r.ok, j: j }; }); })
      .then(function (x) {
        if (x.ok && takeSession(x.j)) { sync.msg = 'Signed in.'; render(); return pull(); }
        if (x.ok && kind === 'up') { sync.msg = 'Account created. Check your email to confirm it, then sign in.'; }
        else { sync.msg = (x.j && (x.j.msg || x.j.error_description || x.j.message)) || 'Could not sign in.'; }
        updateSyncLine();
      }).catch(function () { sync.msg = 'No connection.'; updateSyncLine(); });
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


  /* ---------- AIGP readiness ---------- */
  function attempts(sec) { return state.quiz.filter(function (q) { return q.sec === sec; }); }
  function pctOf(q) { return Math.round(q.c / q.n * 100); }
  function gateInfo(d) {
    var a = attempts(d.id), last = a[a.length - 1];
    if (!last) return { cls: 'ns', txt: 'Not taken', pass: false, flag: false };
    var p = pctOf(last);
    if (p >= AIGP.gate) return { cls: 'dn', txt: 'Passed ' + p + '%', pass: true, flag: false };
    if (a.length >= 3) return { cls: 'sk', txt: 'Flagged ' + p + '% (revisit in Week 9)', pass: false, flag: true };
    return { cls: 'ip', txt: 'Repair: ' + p + '%, retake (attempt ' + (a.length + 1) + ')', pass: false, flag: false };
  }
  function mockInfo(id) {
    var a = attempts(id), last = a[a.length - 1];
    if (!last) return { txt: 'Not taken', cls: 'ns', pass: false };
    var p = pctOf(last);
    return { txt: p + '%', cls: p >= AIGP.mock ? 'dn' : 'ip', pass: p >= AIGP.mock };
  }
  function verdict() {
    var gp = 0, gf = 0;
    AIGP.domains.forEach(function (d) { var g = gateInfo(d); if (g.pass) gp++; if (g.flag) gf++; });
    var ma = mockInfo('MockA'), mo = mockInfo('MockIAPP');
    var ok = (gp + gf === 4) && gf <= 1 && ma.pass && mo.pass;
    var left = [];
    if (gp + gf < 4) left.push((4 - gp - gf) + ' gate(s) not passed');
    if (gf > 1) left.push('more than one flagged domain');
    if (!ma.pass) left.push('Mock A at ' + AIGP.mock + '%+');
    if (!mo.pass) left.push('official practice exam at ' + AIGP.mock + '%+');
    return { ok: ok, gp: gp, gf: gf, left: left };
  }

  function viewAigp() {
    var days = dnum(state.examDate) - dnum(today()), v = verdict();
    var h = '<div class="card ' + (v.ok ? 'ok' : '') + '"><div class="label">AIGP exam</div><b>' + nice(state.examDate) + ' · ' + (days > 0 ? days + ' days away' : (days === 0 ? 'today' : 'date passed')) + '</b>' +
      '<div class="sub">' + AIGP.exam.q + ' questions (' + AIGP.exam.scored + ' scored), 3 hours, pass = ' + AIGP.exam.pass + '.</div>' +
      '<div class="sub"><b>Readiness:</b> ' + (v.ok ? 'GO. All gates and both mocks are clear.' : 'Not yet. Still needed: ' + v.left.join('; ') + '.') + '</div></div>';
    h += '<div class="card"><div class="label">The rules</div><div class="sub">1. Finish a section\'s reading and flashcards, then take a timed quiz on it (20 to 25 questions for a domain gate).<br>2. Score ' + AIGP.gate + '% or better to move on.<br>3. Below ' + AIGP.gate + '%: re-read the BoK lines you missed, make flashcards from every miss, retake a fresh set within 3 days.<br>4. Failed 3 times: flag it, move on, and it gets priority in Week 9. Do not stall.<br>5. Mocks (Week 9) need ' + AIGP.mock + '% or better. Your score is scaled, so treat the percentage as a cautious proxy.</div></div>';
    AIGP.domains.forEach(function (d) {
      var g = gateInfo(d), a = attempts(d.id);
      h += '<div class="card"><div class="row"><div><div class="label">Domain ' + d.id + ' · ' + d.qs + ' questions · ' + d.week + '</div><b>' + esc(d.name) + '</b></div><span class="chip ' + g.cls + '">' + esc(g.txt) + '</span></div>';
      d.sec.forEach(function (sc) {
        var done = sc.c.filter(function (_, i) { return state.chk[sc.id + '.' + i]; }).length;
        h += '<details class="sec"><summary><b>' + sc.id + '</b> ' + esc(sc.name) + ' <small>(' + sc.qs + ' q, week ' + sc.wk + ', ' + done + '/' + sc.c.length + ')</small></summary>';
        sc.c.forEach(function (c, i) {
          var k = sc.id + '.' + i;
          h += '<label class="chk"><input type="checkbox" data-act="chk" data-k="' + k + '"' + (state.chk[k] ? ' checked' : '') + '><span>' + esc(c) + '</span></label>';
        });
        h += '</details>';
      });
      h += '<div class="sub">Quiz log: ' + (a.length ? a.map(function (q) { return nice(q.d) + ' ' + q.c + '/' + q.n; }).join(' · ') : 'none yet') + '</div></div>';
    });
    var ma = mockInfo('MockA'), mo = mockInfo('MockIAPP');
    h += '<div class="card"><div class="label">Mock exams (Week 9)</div>' +
      '<div class="row sp2"><span>Mock A, third-party, 100 q, timed</span><span class="chip ' + ma.cls + '">' + esc(ma.txt) + '</span></div>' +
      '<div class="row sp2"><span>Official IAPP practice exam, timed, once</span><span class="chip ' + mo.cls + '">' + esc(mo.txt) + '</span></div></div>';
    var opts = ['I', 'II', 'III', 'IV', 'Mix', 'Diag', 'MockA', 'MockIAPP'].map(function (x) {
      var lab = { Mix: 'Mixed review', Diag: 'Baseline diagnostic', MockA: 'Mock A', MockIAPP: 'Official IAPP practice exam' }[x] || 'Domain ' + x + ' gate quiz';
      return '<option value="' + x + '">' + lab + '</option>';
    }).join('');
    h += '<div class="card"><div class="label">Log a quiz or mock</div><select id="qsec" class="wide">' + opts + '</select>' +
      '<div class="two"><input type="number" id="qc" min="0" placeholder="Correct"><input type="number" id="qn" min="1" placeholder="Out of"></div>' +
      '<div class="btns"><button data-act="quiz">Save score</button><button class="ghost" data-act="quizundo">Undo last</button></div></div>';
    h += '<div class="card"><div class="label">Question sources</div>' + AIGP.banks.map(function (b) {
      return '<div class="sp2">' + (b.u ? '<a href="' + esc(b.u) + '" target="_blank" rel="noopener"><b>' + esc(b.n) + '</b></a>' : '<b>' + esc(b.n) + '</b>') + '<div class="sub">' + esc(b.u2) + '</div></div>';
    }).join('') + '<div class="sub">Avoid "exam dump" sites that sell leaked real questions. They are unreliable and can breach exam rules.</div></div>';
    h += '<div class="card"><div class="label">Exam date</div><input type="date" data-act="examdate" value="' + esc(state.examDate) + '"></div>';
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
    var a = getAuth();
    var syncCard = '<div class="card"><div class="label">Cloud sync</div>' + (a
      ? '<div class="sub">Signed in as ' + esc(a.email || 'you') + '. Your logs sync to your private cloud row so your coach can check progress.</div><div class="sub" id="syncline">' + esc(sync.msg) + '</div><div class="btns"><button data-act="syncnow">Sync now</button><button class="ghost" data-act="signout">Sign out</button></div>'
      : '<div class="sub">Sign in to back up your logs and let Claude check your progress. Only you can read your data.</div><input type="email" id="em" placeholder="Email" autocomplete="username"><input type="password" id="pw" placeholder="Password (8+ characters)" autocomplete="current-password" style="margin-top:8px"><div class="sub" id="syncline">' + esc(sync.msg) + '</div><div class="btns"><button data-act="signin">Sign in</button><button class="ghost" data-act="signup">Create account</button></div>') + '</div>';
    return syncCard + '<div class="card"><div class="label">Plan start date (week 1 begins here)</div><input type="date" data-act="start" value="' + esc(state.start) + '">' +
      '<div class="label sp">Daily minimum (minutes) before games or scrolling</div><input type="number" min="10" max="480" step="5" data-act="minday" value="' + state.minDay + '"></div>' +
      '<div class="card"><div class="label">Back up your data</div><div class="sub">Everything is stored on this device only. Export now and then.</div>' +
      '<div class="btns"><button data-act="export">Download backup</button><button class="ghost" data-act="copy">Copy backup</button></div>' +
      '<div class="label sp">Restore from a backup file</div><input type="file" accept=".json,application/json" data-act="import"></div>' +
      '<div class="card"><div class="label">What this app cannot do</div><div class="sub">It cannot block other apps. Pair it with your phone\'s own limits: Screen Time (iPhone) or Digital Wellbeing (Android). Set a game-app limit and a Focus mode for your study blocks, and put the games off your home screen.</div></div>' +
      '<div class="card"><button class="danger" data-act="reset">Erase all data</button></div>';
  }

  function render() {
    var v = document.getElementById('view');
    var html = { today: viewToday, week: viewWeekTab, aigp: viewAigp, plan: viewPlan, goals: viewGoals, more: viewMore }[tab]();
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
    else if (a === 'quiz') {
      var sec = document.getElementById('qsec').value, c = +document.getElementById('qc').value, n = +document.getElementById('qn').value;
      if (!(n >= 1) || c < 0 || c > n || Math.round(c) !== c || Math.round(n) !== n) { toast('Enter whole numbers, with correct no more than total.'); }
      else { state.quiz.push({ sec: sec, d: today(), c: c, n: n }); save(); toast('Saved ' + c + '/' + n + ' (' + Math.round(c / n * 100) + '%).'); render(); }
    }
    else if (a === 'quizundo') { if (state.quiz.pop()) { save(); render(); toast('Removed the last score.'); } else toast('Nothing to undo.'); }
    else if (a === 'export') { doExport(); }
    else if (a === 'signin' || a === 'signup') {
      var em = document.getElementById('em').value.trim(), pw = document.getElementById('pw').value;
      if (!em || pw.length < 8) { sync.msg = 'Enter an email and a password of 8+ characters.'; updateSyncLine(); }
      else authCall(a === 'signup' ? 'up' : 'in', em, pw);
    }
    else if (a === 'signout') { setAuth(null); sync.msg = ''; render(); }
    else if (a === 'syncnow') { sync.msg = 'Syncing...'; updateSyncLine(); pull(); }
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
    else if (a === 'chk') { if (el.checked) state.chk[el.dataset.k] = true; else delete state.chk[el.dataset.k]; save(); render(); }
    else if (a === 'examdate') { if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) { state.examDate = el.value; save(); render(); } }
    else if (a === 'start') { if (/^\d{4}-\d{2}-\d{2}$/.test(el.value)) { state.start = el.value; save(); toast('Start date updated.'); } }
    else if (a === 'minday') { var v = Math.round(+el.value); if (v >= 10 && v <= 480) { state.minDay = v; save(); toast('Daily minimum set to ' + v + ' min.'); } }
    else if (a === 'import') { doImport(el.files && el.files[0]); el.value = ''; }
  });
  document.addEventListener('input', function (e) {
    var el = e.target;
    if (el.dataset && el.dataset.act === 'note') { state.notes[el.dataset.w] = el.value; save(); }
  });
  document.addEventListener('visibilitychange', function () {
    if (!document.hidden) { checkTimer(); render(); pull(); }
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
  pull();
})();
