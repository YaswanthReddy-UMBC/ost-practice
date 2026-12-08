/* OST Practice prototype: test engine, question widgets, tools, results. */
(function () {
  "use strict";

  var S = window.OSTScoring;
  var TESTS = window.OST_TESTS;
  var CONFIG = window.OST_CONFIG || {};

  var TYPE_NAMES = {
    mc: "Multiple choice", ms: "Multi-select", inline: "Drop-down", equation: "Equation",
    table: "Table", dragdrop: "Drag and drop", graph: "Graphing"
  };
  var ZOOMS = [1, 1.15, 1.3, 1.5];

  // ---------- helpers ----------
  function $(sel, el) { return (el || document).querySelector(sel); }
  function h(tag, attrs) {
    var e = document.createElement(tag);
    attrs = attrs || {};
    Object.keys(attrs).forEach(function (k) {
      var v = attrs[k];
      if (v == null || v === false) return;
      if (k === "class") e.className = v;
      else if (k === "html") e.innerHTML = v;
      else if (k === "text") e.textContent = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else if (v === true) e.setAttribute(k, "");
      else e.setAttribute(k, v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var kid = arguments[i];
      if (kid == null || kid === false) continue;
      [].concat(kid).forEach(function (k2) {
        if (k2 == null || k2 === false) return;
        e.append(k2.nodeType ? k2 : document.createTextNode(String(k2)));
      });
    }
    return e;
  }
  var SVGNS = "http://www.w3.org/2000/svg";
  function svg(tag, attrs, text) {
    var e = document.createElementNS(SVGNS, tag);
    Object.keys(attrs || {}).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    if (text != null) e.textContent = text;
    return e;
  }
  function clone(o) { return o == null ? o : JSON.parse(JSON.stringify(o)); }
  function norm(s) { return String(s || "").trim().toLowerCase().replace(/\s+/g, " "); }
  function renderMath(el) {
    if (window.renderMathInElement) {
      try {
        window.renderMathInElement(el, {
          delimiters: [{ left: "\\(", right: "\\)", display: false }, { left: "\\[", right: "\\]", display: true }],
          throwOnError: false
        });
      } catch (e) { /* leave raw text */ }
    }
  }
  var uid = 0;
  function nextId(p) { uid += 1; return p + uid; }

  // ---------- state & storage ----------
  var st = null;
  function storeKey(subject, first, last) { return "ostp:v1:" + subject + ":" + norm(first) + " " + norm(last); }
  function elapsed() { return st ? st.elapsed + (Date.now() - st.sessionStart) / 1000 : 0; }
  function save() {
    if (!st || st.submitted) return;
    try {
      localStorage.setItem(st.key, JSON.stringify({
        subject: st.subject, first: st.first, last: st.last, period: st.period, idx: st.idx,
        responses: st.responses, flags: st.flags, struck: st.struck, visited: st.visited,
        elapsed: elapsed(), savedAt: Date.now()
      }));
    } catch (e) { /* storage unavailable: test still works, just no resume */ }
  }
  function loadSaved(key) {
    try { var s = localStorage.getItem(key); return s ? JSON.parse(s) : null; } catch (e) { return null; }
  }
  function clearSaved(key) { try { localStorage.removeItem(key); } catch (e) { /* ignore */ } }

  function questions() { return st.test.questions; }
  function studentLine() { return st.first + " " + st.last + (st.period ? " · " + st.period : ""); }
  function currentQ() { return questions()[st.idx]; }

  // ---------- screens ----------
  function show(id) {
    ["screen-start", "screen-test", "screen-review", "screen-results"].forEach(function (s) {
      document.getElementById(s).hidden = s !== id;
    });
    if (id === "screen-start") renderResumeBox();
    window.scrollTo(0, 0);
  }

  function subjectName(s) { return s === "algebra1" ? "Algebra I" : "Geometry"; }

  // Tests in progress on this device, newest first.
  function savedTests() {
    var out = [];
    try {
      for (var i = 0; i < localStorage.length; i++) {
        var k = localStorage.key(i);
        if (k && k.indexOf("ostp:v1:") === 0) {
          var d = loadSaved(k);
          if (d && TESTS[d.subject]) out.push({ key: k, data: d });
        }
      }
    } catch (e) { /* storage unavailable */ }
    return out.sort(function (a, b) { return (b.data.savedAt || 0) - (a.data.savedAt || 0); });
  }

  function renderResumeBox() {
    var box = $("#resume-box");
    var list = savedTests();
    box.innerHTML = "";
    box.hidden = list.length === 0;
    if (!list.length) return;
    box.append(h("p", { class: "resume-title" }, list.length === 1 ? "You have a test in progress on this computer:" : "Tests in progress on this computer:"));
    list.forEach(function (item) {
      var d = item.data, test = TESTS[d.subject];
      var answered = test.questions.filter(function (q) { return S.answered(q, (d.responses || {})[q.id]); }).length;
      var when = new Date(d.savedAt || Date.now()).toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
      box.append(h("button", {
        type: "button", class: "resume-btn",
        onclick: function () { begin(item.key, d.subject, d.first, d.last, d, d.period); }
      },
        h("span", { class: "resume-name" }, "Continue as " + d.first + " " + d.last),
        h("span", { class: "resume-meta" }, subjectName(d.subject) + (d.period ? " · " + d.period : "") + " · " + answered + " of " + test.questions.length + " answered · saved " + when)));
    });
    box.append(h("p", { class: "resume-or" }, "Not you? Enter your name below to start a new test."));
  }

  // ---------- modal ----------
  function modal(title, bodyHTML, buttons) {
    $("#modal-title").textContent = title;
    $("#modal-body").innerHTML = bodyHTML;
    var acts = $("#modal-actions");
    acts.innerHTML = "";
    buttons.forEach(function (b) {
      acts.append(h("button", {
        type: "button", class: "btn" + (b.primary ? " btn-primary" : ""),
        onclick: function () { $("#modal").hidden = true; if (b.onClick) b.onClick(); }
      }, b.label));
    });
    $("#modal").hidden = false;
    var first = acts.querySelector(".btn-primary") || acts.querySelector("button");
    if (first) first.focus();
  }

  // ---------- start ----------
  function initStart() {
    var periodSel = $("#start-form").period;
    (CONFIG.periods || []).forEach(function (p) { periodSel.append(h("option", { value: p }, p)); });
    renderResumeBox();
    $("#start-form").addEventListener("submit", function (e) {
      e.preventDefault();
      var f = e.target;
      var first = f.first.value.trim(), last = f.last.value.trim();
      var period = f.period.value;
      var subject = (f.querySelector("input[name=subject]:checked") || {}).value;
      var err = $("#start-error");
      if (!first || !last) { err.textContent = "Enter your first and last name."; return; }
      if (!period) { err.textContent = "Choose your class period."; return; }
      if (!subject) { err.textContent = "Pick Algebra I or Geometry."; return; }
      err.textContent = "";
      var key = storeKey(subject, first, last);
      var saved = loadSaved(key);
      var test = TESTS[subject];
      if (saved) {
        var answered = test.questions.filter(function (q) { return S.answered(q, (saved.responses || {})[q.id]); }).length;
        var when = new Date(saved.savedAt || Date.now()).toLocaleDateString(undefined, { weekday: "long", month: "short", day: "numeric" });
        modal("Welcome back, " + first,
          "<p>You have a " + (subject === "algebra1" ? "Algebra I" : "Geometry") + " test in progress from " + when +
          " (" + answered + " of " + test.questions.length + " answered).</p>",
          [
            { label: "I'm a different student", onClick: function () { begin(key, subject, first, last, null, period); } },
            { label: "Continue my test", primary: true, onClick: function () { begin(key, subject, first, last, saved, period); } }
          ]);
      } else {
        begin(key, subject, first, last, null, period);
      }
    });
  }

  function begin(key, subject, first, last, saved, period) {
    if (!saved) clearSaved(key);
    st = {
      key: key, subject: subject, first: first, last: last, period: period || (saved && saved.period) || "", test: TESTS[subject],
      idx: saved ? saved.idx || 0 : 0,
      responses: saved ? saved.responses || {} : {},
      flags: saved ? saved.flags || {} : {},
      struck: saved ? saved.struck || {} : {},
      visited: saved ? saved.visited || {} : {},
      elapsed: saved ? saved.elapsed || 0 : 0,
      sessionStart: Date.now(), strikeMode: false, zoom: 0
    };
    $("#test-title").textContent = st.test.title;
    $("#student-name").textContent = studentLine();
    save();
    setStrike(false);
    applyZoom();
    show("screen-test");
    goTo(st.idx);
  }

  // ---------- test navigation ----------
  function initTestChrome() {
    $("#btn-back").addEventListener("click", function () { if (st.idx > 0) goTo(st.idx - 1); });
    $("#btn-next").addEventListener("click", function () { if (st.idx < questions().length - 1) goTo(st.idx + 1); });
    $("#q-select").addEventListener("change", function (e) { goTo(+e.target.value); });
    $("#btn-end").addEventListener("click", openReview);
    $("#btn-flag").addEventListener("click", function () {
      var q = currentQ();
      if (st.flags[q.id]) delete st.flags[q.id]; else st.flags[q.id] = true;
      save(); updateNav();
    });
    $("#btn-strike").addEventListener("click", function () { setStrike(!st.strikeMode); });
    $("#btn-zoom-in").addEventListener("click", function () { st.zoom = Math.min(ZOOMS.length - 1, st.zoom + 1); applyZoom(); });
    $("#btn-zoom-out").addEventListener("click", function () { st.zoom = Math.max(0, st.zoom - 1); applyZoom(); });
    $("#btn-calc").addEventListener("click", function () { togglePanel("panel-calc"); });
    $("#btn-ref").addEventListener("click", function () { togglePanel("panel-ref"); });
    $("#btn-save-exit").addEventListener("click", function () {
      save();
      modal("Progress saved",
        "<p>Your answers are saved on this device. To continue later, open this page on the same device and enter the same name and subject.</p>",
        [{ label: "OK", primary: true, onClick: function () { closePanels(); st = null; show("screen-start"); } }]);
    });
    $("#btn-return").addEventListener("click", function () { show("screen-test"); goTo(st.idx); });
    $("#btn-submit").addEventListener("click", function () {
      var left = questions().filter(function (q) { return !S.answered(q, st.responses[q.id]); }).length;
      modal("Submit your test?",
        (left ? "<p><strong>You have " + left + " unanswered question" + (left > 1 ? "s" : "") + ".</strong></p>" : "") +
        "<p>After you submit, you can't change your answers.</p>",
        [{ label: "Cancel" }, { label: "Submit", primary: true, onClick: submit }]);
    });
  }

  function setStrike(on) {
    if (st) st.strikeMode = on;
    var b = $("#btn-strike");
    b.setAttribute("aria-pressed", on ? "true" : "false");
  }
  function applyZoom() {
    var z = ZOOMS[st ? st.zoom : 0];
    $("#item").style.zoom = z;
  }

  function goTo(i) {
    st.idx = i;
    st.visited[i] = true;
    var q = currentQ();
    $("#q-label").textContent = "Question " + (i + 1);
    var host = $("#item");
    host.innerHTML = "";
    host.append(renderItem(q, "test", st.responses[q.id]));
    updateNav();
    save();
  }

  function updateNav() {
    var qs = questions(), q = currentQ();
    var sel = $("#q-select");
    sel.innerHTML = "";
    qs.forEach(function (qq, i) {
      var label = String(i + 1) + (st.flags[qq.id] ? "  ⚑" : "") + (S.answered(qq, st.responses[qq.id]) ? "" : "  (unanswered)");
      var o = h("option", { value: String(i) }, label);
      if (i === st.idx) o.selected = true;
      sel.append(o);
    });
    $("#btn-back").disabled = st.idx === 0;
    var last = st.idx === qs.length - 1;
    $("#btn-next").disabled = last;
    var allSeen = qs.every(function (_, i) { return st.visited[i]; });
    $("#btn-end").hidden = !(last || allSeen);
    var flagged = !!st.flags[q.id];
    $("#btn-flag").setAttribute("aria-pressed", flagged ? "true" : "false");
    $("#flag-text").textContent = flagged ? "Marked for Review" : "Mark for Review";
  }

  // ---------- item rendering ----------
  function renderItem(q, mode, response) {
    var ctx = {
      q: q, mode: mode, readonly: mode !== "test", response: clone(response),
      set: function (v) {
        if (mode !== "test") return;
        st.responses[q.id] = v;
        save(); updateNav();
      }
    };
    var frame = h("div", { class: "item-frame" + (q.layout === "split" ? " split" : "") });
    if (q.layout === "split") {
      var left = h("div", { class: "pane stim", html: q.stem });
      var right = h("div", { class: "pane resp" });
      if (q.prompt) right.append(h("div", { class: "prompt", html: q.prompt }));
      WIDGETS[q.type](q, right, ctx);
      frame.append(left, right);
    } else {
      if (q.stem) frame.append(h("div", { class: "stem", html: q.stem }));
      var resp = h("div", { class: "resp" });
      WIDGETS[q.type](q, resp, ctx);
      frame.append(resp);
    }
    renderMath(frame);
    return frame;
  }

  // ---------- widgets ----------
  var WIDGETS = {};

  function strikeSet(q, mode) {
    if (mode !== "test") return {};
    var arr = st.struck[q.id] || [];
    var o = {};
    arr.forEach(function (i) { o[i] = true; });
    return o;
  }
  function toggleStrike(q, i) {
    var arr = st.struck[q.id] || [];
    var at = arr.indexOf(i);
    if (at >= 0) arr.splice(at, 1); else arr.push(i);
    st.struck[q.id] = arr;
    save();
  }

  function choiceList(q, el, ctx, multi) {
    var list = h("div", { class: "choices", role: multi ? "group" : "radiogroup" });
    var struck = strikeSet(q, ctx.mode);
    var current = multi ? (Array.isArray(ctx.response) ? ctx.response.slice() : []) : ctx.response;
    var rows = [];
    function isSel(i) { return multi ? current.indexOf(i) >= 0 : current === i; }
    function paint() {
      rows.forEach(function (row, i) {
        row.classList.toggle("selected", isSel(i));
        row.classList.toggle("struck", !!struck[i]);
        row.setAttribute("aria-checked", isSel(i) ? "true" : "false");
        if (multi) row.querySelector(".box").textContent = isSel(i) ? "✓" : "";
      });
    }
    q.options.forEach(function (opt, i) {
      var marker = multi ? h("span", { class: "box", "aria-hidden": "true" }) : h("span", { class: "letter", "aria-hidden": "true" }, "ABCDEFGH"[i]);
      var row = h("div", {
        class: "choice" + (ctx.readonly ? " readonly" : ""), role: multi ? "checkbox" : "radio",
        tabindex: ctx.readonly ? null : "0"
      }, marker, h("span", { class: "choice-text", html: opt }));
      if (!ctx.readonly) {
        var act = function () {
          if (st.strikeMode) { toggleStrike(q, i); struck = strikeSet(q, ctx.mode); paint(); return; }
          if (struck[i]) { toggleStrike(q, i); struck = strikeSet(q, ctx.mode); }
          if (multi) {
            var at = current.indexOf(i);
            if (at >= 0) current.splice(at, 1); else current.push(i);
            ctx.set(current.slice().sort(function (a, b) { return a - b; }));
          } else {
            current = i;
            ctx.set(i);
          }
          paint();
        };
        row.addEventListener("click", act);
        row.addEventListener("keydown", function (e) { if (e.key === " " || e.key === "Enter") { e.preventDefault(); act(); } });
        row.addEventListener("contextmenu", function (e) { e.preventDefault(); toggleStrike(q, i); struck = strikeSet(q, ctx.mode); paint(); });
      }
      rows.push(row);
      list.append(row);
    });
    paint();
    el.append(list);
  }
  WIDGETS.mc = function (q, el, ctx) { choiceList(q, el, ctx, false); };
  WIDGETS.ms = function (q, el, ctx) { choiceList(q, el, ctx, true); };

  WIDGETS.inline = function (q, el, ctx) {
    var resp = Array.isArray(ctx.response) ? ctx.response.slice() : q.menus.map(function () { return null; });
    var html = q.text.replace(/\{\{(\d+)\}\}/g, function (_, n) { return '<span class="dd-slot" data-n="' + n + '"></span>'; });
    var box = h("div", { class: "inline-text", html: html });
    [].slice.call(box.querySelectorAll(".dd-slot")).forEach(function (slot) {
      var n = +slot.getAttribute("data-n");
      var s = h("select", { class: "dd", disabled: ctx.readonly, "aria-label": "Blank " + (n + 1) });
      s.append(h("option", { value: "" }, ""));
      q.menus[n].forEach(function (o, i) {
        var op = h("option", { value: String(i) }, o);
        if (resp[n] === i) op.selected = true;
        s.append(op);
      });
      s.addEventListener("change", function () {
        resp[n] = s.value === "" ? null : +s.value;
        ctx.set(resp.slice());
      });
      slot.replaceWith(s);
    });
    el.append(box);
  };

  WIDGETS.equation = function (q, el, ctx) {
    var vals = Array.isArray(ctx.response) ? ctx.response.slice() : q.boxes.map(function () { return ""; });
    var hist = vals.map(function (v) { return { stack: [v || ""], pos: 0 }; });
    var inputs = [], previews = [], active = 0;
    var wrap = h("div", { class: "eq" });

    function preview(i) {
      var v = inputs[i].value;
      var p = previews[i];
      p.innerHTML = "";
      var m = v.match(/^(-?)(\d*\.?\d+)\/(\d*\.?\d+)$/);
      if (m && window.katex) {
        try { window.katex.render(m[1] + "\\dfrac{" + m[2] + "}{" + m[3] + "}", p, { throwOnError: false }); } catch (e) { /* ignore */ }
      }
    }
    function commit(i, fromHistory) {
      var clean = inputs[i].value.replace(/−/g, "-").replace(/[^0-9.\-\/]/g, "");
      if (clean !== inputs[i].value) inputs[i].value = clean;
      vals[i] = clean;
      if (!fromHistory) {
        var hh = hist[i];
        hh.stack = hh.stack.slice(0, hh.pos + 1);
        if (hh.stack[hh.stack.length - 1] !== clean) { hh.stack.push(clean); hh.pos = hh.stack.length - 1; }
      }
      preview(i);
      ctx.set(vals.slice());
    }

    q.boxes.forEach(function (b, i) {
      var inp = h("input", {
        class: "eq-box", type: "text", inputmode: "decimal", autocomplete: "off", spellcheck: "false",
        "aria-label": b.label || "Answer", readonly: ctx.readonly
      });
      inp.value = vals[i] || "";
      inp.addEventListener("focus", function () { active = i; });
      inp.addEventListener("input", function () { commit(i); });
      var prev = h("span", { class: "eq-preview", "aria-hidden": "true" });
      inputs.push(inp); previews.push(prev);
      wrap.append(h("div", { class: "eq-row" + (b.label ? "" : " single") },
        b.label ? h("span", { class: "eq-label" }, b.label) : null, inp, prev));
      preview(i);
    });

    if (!ctx.readonly) {
      var target = function () { return inputs[active] || inputs[0]; };
      var insert = function (t) {
        var inp = target();
        var s = inp.selectionStart == null ? inp.value.length : inp.selectionStart;
        var e = inp.selectionEnd == null ? inp.value.length : inp.selectionEnd;
        inp.setRangeText(t, s, e, "end");
        inp.focus();
        commit(active);
      };
      var keep = function (e) { e.preventDefault(); }; // keep focus in the answer box
      var bar = h("div", { class: "keypad-bar" },
        h("button", { type: "button", class: "kp-round", title: "Move left", onmousedown: keep, onclick: function () {
          var inp = target(); var p = Math.max(0, (inp.selectionStart || 0) - 1); inp.setSelectionRange(p, p); inp.focus(); } }, "←"),
        h("button", { type: "button", class: "kp-round", title: "Move right", onmousedown: keep, onclick: function () {
          var inp = target(); var p = Math.min(inp.value.length, (inp.selectionEnd || 0) + 1); inp.setSelectionRange(p, p); inp.focus(); } }, "→"),
        h("button", { type: "button", class: "kp-round", title: "Undo", onmousedown: keep, onclick: function () {
          var hh = hist[active]; if (hh.pos > 0) { hh.pos -= 1; inputs[active].value = hh.stack[hh.pos]; commit(active, true); } } }, "↶"),
        h("button", { type: "button", class: "kp-round", title: "Redo", onmousedown: keep, onclick: function () {
          var hh = hist[active]; if (hh.pos < hh.stack.length - 1) { hh.pos += 1; inputs[active].value = hh.stack[hh.pos]; commit(active, true); } } }, "↷"),
        h("button", { type: "button", class: "kp-round", title: "Delete", onmousedown: keep, onclick: function () {
          var inp = target(); var s = inp.selectionStart, e = inp.selectionEnd;
          if (s === e && s > 0) s -= 1;
          inp.setRangeText("", s, e, "end"); inp.focus(); commit(active); } }, "⌫")
      );
      var pad = h("div", { class: "keypad" });
      ["1", "2", "3", "4", "5", "6", "7", "8", "9", "", "0", "", ".", "−", "frac"].forEach(function (k) {
        if (k === "") { pad.append(h("span", { class: "kp blank" })); return; }
        var label = k === "frac" ? h("span", { class: "kp-frac", "aria-hidden": "true" }, h("i"), h("b"), h("i")) : k;
        pad.append(h("button", {
          type: "button", class: "kp", onmousedown: keep, "aria-label": k === "frac" ? "Fraction" : k,
          onclick: function () { insert(k === "frac" ? "/" : k === "−" ? "-" : k); }
        }, label));
      });
      wrap.append(h("div", { class: "keypad-wrap" }, bar, pad));
    }
    el.append(wrap);
  };

  WIDGETS.table = function (q, el, ctx) {
    var vals = Array.isArray(ctx.response) ? ctx.response.slice() : q.key.map(function () { return ""; });
    var t = h("table", { class: "resp-table" });
    t.append(h("tr", null, q.columns.map(function (c) { return h("th", { html: c }); })));
    q.rows.forEach(function (row) {
      t.append(h("tr", null, row.map(function (cell) {
        if (cell.given != null) return h("td", { html: cell.given });
        var idx = cell.input;
        var inp = h("input", { type: "text", inputmode: "decimal", autocomplete: "off", "aria-label": "Table answer " + (idx + 1), readonly: ctx.readonly });
        inp.value = vals[idx] || "";
        inp.addEventListener("input", function () {
          inp.value = inp.value.replace(/−/g, "-").replace(/[^0-9.\-\/]/g, "");
          vals[idx] = inp.value; ctx.set(vals.slice());
        });
        return h("td", null, inp);
      })));
    });
    el.append(t);
  };

  WIDGETS.dragdrop = function (q, el, ctx) {
    var resp = Object.assign({}, ctx.response || {});
    var selected = null;
    var zones = [];
    var table = h("table", { class: "proof-table" });
    table.append(h("tr", null, (q.headers || ["Statements", "Reasons"]).map(function (t) { return h("th", null, t); })));

    function commit() { ctx.set(Object.assign({}, resp)); zones.forEach(fill); }
    function fill(z) {
      var id = z.getAttribute("data-zone");
      z.innerHTML = "";
      if (resp[id] != null) {
        var tile = h("div", { class: "tile placed" + (ctx.readonly ? " readonly" : ""), draggable: ctx.readonly ? null : "true", html: q.tiles[resp[id]] });
        if (!ctx.readonly) {
          tile.addEventListener("dragstart", function (e) { e.dataTransfer.setData("text/plain", JSON.stringify({ from: id, tile: resp[id] })); });
          tile.append(h("button", { type: "button", class: "tile-x", "aria-label": "Remove", onclick: function (e) { e.stopPropagation(); delete resp[id]; commit(); } }, "×"));
        }
        z.append(tile);
        z.classList.add("filled");
        renderMath(tile);
      } else {
        z.classList.remove("filled");
      }
    }
    function place(id, tileIdx, from) {
      if (from && from !== id) delete resp[from];
      resp[id] = tileIdx;
      commit();
    }
    function setSelected(i) {
      selected = i;
      [].slice.call(pool.children).forEach(function (t, j) { t.classList.toggle("selected", j === i); });
      zones.forEach(function (z) { z.classList.toggle("ready", i != null); });
    }

    q.rows.forEach(function (row) {
      table.append(h("tr", null, row.map(function (cell) {
        if (typeof cell === "string") return h("td", { html: cell });
        var z = h("div", { class: "zone", "data-zone": cell.zone, role: ctx.readonly ? null : "button", tabindex: ctx.readonly ? null : "0", "aria-label": "Drop area " + cell.num });
        if (!ctx.readonly) {
          z.addEventListener("dragover", function (e) { e.preventDefault(); z.classList.add("over"); });
          z.addEventListener("dragleave", function () { z.classList.remove("over"); });
          z.addEventListener("drop", function (e) {
            e.preventDefault(); z.classList.remove("over");
            try { var d = JSON.parse(e.dataTransfer.getData("text/plain")); place(cell.zone, d.tile, d.from); } catch (err) { /* ignore */ }
          });
          var clickPlace = function () { if (selected != null) { place(cell.zone, selected, null); setSelected(null); } };
          z.addEventListener("click", clickPlace);
          z.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); clickPlace(); } });
        }
        zones.push(z);
        return h("td", null, h("div", { class: "zone-cell" }, h("span", null, cell.num), z));
      })));
    });

    var pool = h("div", { class: "tile-pool" });
    q.tiles.forEach(function (t, i) {
      var tile = h("div", { class: "tile" + (ctx.readonly ? " readonly" : ""), draggable: ctx.readonly ? null : "true", html: t, tabindex: ctx.readonly ? null : "0", role: ctx.readonly ? null : "button" });
      if (!ctx.readonly) {
        tile.addEventListener("dragstart", function (e) { e.dataTransfer.setData("text/plain", JSON.stringify({ tile: i })); });
        tile.addEventListener("click", function () { setSelected(selected === i ? null : i); });
        tile.addEventListener("keydown", function (e) { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setSelected(selected === i ? null : i); } });
      }
      pool.append(tile);
    });
    if (!ctx.readonly) {
      pool.addEventListener("dragover", function (e) { e.preventDefault(); pool.classList.add("over"); });
      pool.addEventListener("dragleave", function () { pool.classList.remove("over"); });
      pool.addEventListener("drop", function (e) {
        e.preventDefault(); pool.classList.remove("over");
        try { var d = JSON.parse(e.dataTransfer.getData("text/plain")); if (d.from) { delete resp[d.from]; commit(); } } catch (err) { /* ignore */ }
      });
    }
    zones.forEach(fill);
    el.append(table);
    if (!ctx.readonly) el.append(h("p", { class: "dd-hint" }, "Drag a tile into the table, or click a tile and then click a box."));
    el.append(pool);
  };

  WIDGETS.graph = function (q, el, ctx) {
    var G = q.grid || { min: -10, max: 10, label: 2 };
    var SIZE = 400, PAD = 26, N = G.max - G.min, SC = (SIZE - 2 * PAD) / N;
    function X(x) { return PAD + (x - G.min) * SC; }
    function Y(y) { return SIZE - PAD - (y - G.min) * SC; }
    var resp = clone(ctx.response) || { points: [], segments: [], lines: [] };
    resp.points = resp.points || []; resp.segments = resp.segments || []; resp.lines = resp.lines || [];
    var toolNames = { point: "Add Point", connect: "Connect Line", arrow: "Add Arrow", "delete": "Delete" };
    var mode = ctx.readonly ? null : (q.tools.indexOf("connect") >= 0 ? "connect" : q.tools.indexOf("arrow") >= 0 ? "arrow" : "point");
    var active = null, pending = null, hover = null;
    var markId = nextId("arr");

    var wrap = h("div", { class: "grid-wrap" });
    var status = h("div", { class: "grid-status", "aria-live": "polite" });
    var toolBtns = {};
    if (!ctx.readonly) {
      var tb = h("div", { class: "grid-tools" });
      q.tools.forEach(function (t) {
        var b = h("button", { type: "button", class: "g-tool", "aria-pressed": "false", onclick: function () { setMode(t); } }, toolNames[t]);
        toolBtns[t] = b; tb.append(b);
      });
      tb.append(h("button", { type: "button", class: "g-tool plain", onclick: function () {
        resp = { points: [], segments: [], lines: [] }; active = null; pending = null; commit(); } }, "Clear all"));
      wrap.append(tb);
    }
    var s = svg("svg", { viewBox: "0 0 " + SIZE + " " + SIZE, width: SIZE, height: SIZE, class: "grid-svg" + (ctx.readonly ? " readonly" : ""), role: "img", "aria-label": "Coordinate grid" });
    wrap.append(s);
    if (!ctx.readonly) wrap.append(status);
    el.append(wrap);

    function same(a, b) { return a && b && a[0] === b[0] && a[1] === b[1]; }
    function hasPoint(p) { return resp.points.some(function (x) { return same(x, p); }); }
    function addPoint(p) { if (!hasPoint(p)) resp.points.push(p.slice()); }
    function hasSeg(a, b) { return resp.segments.some(function (sg) { return (same(sg[0], a) && same(sg[1], b)) || (same(sg[0], b) && same(sg[1], a)); }); }
    function degree(p) { return resp.segments.filter(function (sg) { return same(sg[0], p) || same(sg[1], p); }).length; }
    function setMode(t) {
      mode = t; active = null; pending = null;
      Object.keys(toolBtns).forEach(function (k) { toolBtns[k].setAttribute("aria-pressed", k === t ? "true" : "false"); });
      draw();
    }
    function commit() { ctx.set(clone(resp)); draw(); }
    function help() {
      if (ctx.readonly) return "";
      if (mode === "point") return "Click the grid to add a point.";
      if (mode === "connect") return active ? "Click the next point. Click the first point again to close the shape." : "Click a point to start connecting.";
      if (mode === "arrow") return pending ? "Click a second point to draw the line." : "Click a first point for the line.";
      if (mode === "delete") return "Click a point or line to delete it.";
      return "";
    }

    function clip(p1, p2) {
      var x1 = p1[0], y1 = p1[1], dx = p2[0] - x1, dy = p2[1] - y1, ts = [];
      if (dx !== 0) ts.push((G.min - x1) / dx, (G.max - x1) / dx);
      if (dy !== 0) ts.push((G.min - y1) / dy, (G.max - y1) / dy);
      var pts = ts.map(function (t) { return [x1 + t * dx, y1 + t * dy, t]; }).filter(function (p) {
        return p[0] >= G.min - 1e-9 && p[0] <= G.max + 1e-9 && p[1] >= G.min - 1e-9 && p[1] <= G.max + 1e-9;
      }).sort(function (a, b) { return a[2] - b[2]; });
      return [pts[0], pts[pts.length - 1]];
    }

    function draw() {
      while (s.firstChild) s.removeChild(s.firstChild);
      var defs = svg("defs");
      ["axis", "user"].forEach(function (kind) {
        var m = svg("marker", { id: markId + kind, viewBox: "0 0 10 10", refX: "8", refY: "5", markerWidth: "7", markerHeight: "7", orient: "auto-start-reverse" });
        m.append(svg("path", { d: "M0,0 L10,5 L0,10 z", fill: kind === "axis" ? "#222" : "#1556b8" }));
        defs.append(m);
      });
      s.append(defs);
      for (var v = G.min; v <= G.max; v++) {
        s.append(svg("line", { x1: X(v), y1: Y(G.min), x2: X(v), y2: Y(G.max), stroke: v % G.label === 0 ? "#cdd5dc" : "#e6eaee", "stroke-width": 1 }));
        s.append(svg("line", { x1: X(G.min), y1: Y(v), x2: X(G.max), y2: Y(v), stroke: v % G.label === 0 ? "#cdd5dc" : "#e6eaee", "stroke-width": 1 }));
      }
      s.append(svg("line", { x1: X(G.min) - 10, y1: Y(0), x2: X(G.max) + 10, y2: Y(0), stroke: "#222", "stroke-width": 1.5, "marker-start": "url(#" + markId + "axis)", "marker-end": "url(#" + markId + "axis)" }));
      s.append(svg("line", { x1: X(0), y1: Y(G.min) + 10, x2: X(0), y2: Y(G.max) - 10, stroke: "#222", "stroke-width": 1.5, "marker-start": "url(#" + markId + "axis)", "marker-end": "url(#" + markId + "axis)" }));
      for (var t = G.min; t <= G.max; t += G.label) {
        if (t === 0) continue;
        s.append(svg("text", { x: X(t), y: Y(0) + 14, "text-anchor": "middle", "font-size": 10.5, fill: "#333", "font-family": "Arial" }, t < 0 ? "−" + (-t) : String(t)));
        s.append(svg("text", { x: X(0) - 5, y: Y(t) + 3.5, "text-anchor": "end", "font-size": 10.5, fill: "#333", "font-family": "Arial" }, t < 0 ? "−" + (-t) : String(t)));
      }
      s.append(svg("text", { x: X(G.max) + 8, y: Y(0) - 6, "font-size": 12, "font-style": "italic", "font-family": "Times New Roman" }, "x"));
      s.append(svg("text", { x: X(0) + 6, y: Y(G.max) - 6, "font-size": 12, "font-style": "italic", "font-family": "Times New Roman" }, "y"));

      ((q.preset && q.preset.polygons) || []).forEach(function (pg) {
        var pts = pg.points;
        s.append(svg("polygon", { points: pts.map(function (p) { return X(p[0]) + "," + Y(p[1]); }).join(" "), fill: "none", stroke: "#222", "stroke-width": 1.6 }));
        pts.forEach(function (p, i) {
          s.append(svg("circle", { cx: X(p[0]), cy: Y(p[1]), r: 3.2, fill: "#222" }));
          if (pg.labels) s.append(svg("text", { x: X(p[0]) + 6, y: Y(p[1]) - 6, "font-size": 12, "font-family": "Arial", fill: "#222" }, pg.labels[i]));
        });
      });

      resp.lines.forEach(function (ln) {
        var c = clip(ln[0], ln[1]);
        if (!c[0]) return;
        s.append(svg("line", { x1: X(c[0][0]), y1: Y(c[0][1]), x2: X(c[1][0]), y2: Y(c[1][1]), stroke: "#1556b8", "stroke-width": 2.2, "marker-start": "url(#" + markId + "user)", "marker-end": "url(#" + markId + "user)" }));
        ln.forEach(function (p) { s.append(svg("circle", { cx: X(p[0]), cy: Y(p[1]), r: 4, fill: "#1556b8" })); });
      });
      resp.segments.forEach(function (sg) {
        s.append(svg("line", { x1: X(sg[0][0]), y1: Y(sg[0][1]), x2: X(sg[1][0]), y2: Y(sg[1][1]), stroke: "#1556b8", "stroke-width": 2.2 }));
      });
      resp.points.forEach(function (p) { s.append(svg("circle", { cx: X(p[0]), cy: Y(p[1]), r: 4.5, fill: "#1556b8" })); });
      [active, pending].forEach(function (p) {
        if (p) s.append(svg("circle", { cx: X(p[0]), cy: Y(p[1]), r: 8, fill: "none", stroke: "#f2a007", "stroke-width": 2.5 }));
      });
      if (hover && !ctx.readonly && mode !== "delete") {
        s.append(svg("circle", { cx: X(hover[0]), cy: Y(hover[1]), r: 4, fill: "#1556b8", opacity: 0.3 }));
        if (active && mode === "connect") s.append(svg("line", { x1: X(active[0]), y1: Y(active[1]), x2: X(hover[0]), y2: Y(hover[1]), stroke: "#1556b8", "stroke-width": 1.5, "stroke-dasharray": "4 3", opacity: 0.6 }));
      }
      status.textContent = help() + (hover && !ctx.readonly ? "   (" + hover[0] + ", " + hover[1] + ")" : "");
    }

    function rawPoint(e) {
      var r = s.getBoundingClientRect();
      var px = (e.clientX - r.left) * SIZE / r.width, py = (e.clientY - r.top) * SIZE / r.height;
      return [G.min + (px - PAD) / SC, G.min + (SIZE - PAD - py) / SC];
    }
    function snap(p) {
      return [Math.max(G.min, Math.min(G.max, Math.round(p[0]))), Math.max(G.min, Math.min(G.max, Math.round(p[1]))) ];
    }
    function distSeg(p, a, b, infinite) {
      var dx = b[0] - a[0], dy = b[1] - a[1], L = dx * dx + dy * dy;
      var t = L ? ((p[0] - a[0]) * dx + (p[1] - a[1]) * dy) / L : 0;
      if (!infinite) t = Math.max(0, Math.min(1, t));
      var cx = a[0] + t * dx, cy = a[1] + t * dy;
      return Math.hypot(p[0] - cx, p[1] - cy);
    }

    if (!ctx.readonly) {
      s.addEventListener("mousemove", function (e) { var p = snap(rawPoint(e)); if (!same(p, hover)) { hover = p; draw(); } });
      s.addEventListener("mouseleave", function () { hover = null; draw(); });
      s.addEventListener("click", function (e) {
        var raw = rawPoint(e), p = snap(raw);
        if (raw[0] < G.min - 0.5 || raw[0] > G.max + 0.5 || raw[1] < G.min - 0.5 || raw[1] > G.max + 0.5) return;
        if (mode === "point") { addPoint(p); commit(); return; }
        if (mode === "connect") {
          if (!active) { addPoint(p); active = p; commit(); return; }
          if (same(p, active)) { active = null; draw(); return; }
          var closing = hasPoint(p) && degree(p) > 0;
          addPoint(p);
          if (!hasSeg(active, p)) resp.segments.push([active.slice(), p.slice()]);
          active = closing ? null : p;
          commit(); return;
        }
        if (mode === "arrow") {
          if (!pending) { pending = p; draw(); return; }
          if (same(p, pending)) { pending = null; draw(); return; }
          resp.lines.push([pending.slice(), p.slice()]);
          pending = null; commit(); return;
        }
        if (mode === "delete") {
          var pi = -1, best = 0.45;
          resp.points.forEach(function (pt, i) { var d = Math.hypot(raw[0] - pt[0], raw[1] - pt[1]); if (d < best) { best = d; pi = i; } });
          if (pi >= 0) {
            var gone = resp.points[pi];
            resp.points.splice(pi, 1);
            resp.segments = resp.segments.filter(function (sg) { return !same(sg[0], gone) && !same(sg[1], gone); });
            resp.lines = resp.lines.filter(function (ln) { return !same(ln[0], gone) && !same(ln[1], gone); });
            commit(); return;
          }
          var si = -1, sb = 0.35;
          resp.segments.forEach(function (sg, i) { var d = distSeg(raw, sg[0], sg[1], false); if (d < sb) { sb = d; si = i; } });
          if (si >= 0) { resp.segments.splice(si, 1); commit(); return; }
          var li = -1, lb = 0.35;
          resp.lines.forEach(function (ln, i) { var d = distSeg(raw, ln[0], ln[1], true); if (d < lb) { lb = d; li = i; } });
          if (li >= 0) { resp.lines.splice(li, 1); commit(); return; }
        }
      });
      setMode(mode);
    } else {
      draw();
    }
  };

  // ---------- tools: floating panels ----------
  var calculator = null, desmosLoading = false;
  function togglePanel(id) {
    var p = document.getElementById(id);
    p.hidden = !p.hidden;
    if (!p.hidden && id === "panel-calc") ensureCalculator();
  }
  function closePanels() { $("#panel-calc").hidden = true; $("#panel-ref").hidden = true; }
  function ensureCalculator() {
    if (calculator) { calculator.resize(); return; }
    var body = $("#calc-body");
    if (window.Desmos) { calculator = window.Desmos.GraphingCalculator(body, { keypad: true, expressions: true, settingsMenu: false, zoomButtons: true }); return; }
    if (desmosLoading) return;
    desmosLoading = true;
    body.innerHTML = '<p class="calc-msg">Loading calculator…</p>';
    var sc = document.createElement("script");
    sc.src = "https://www.desmos.com/api/" + (CONFIG.desmosVersion || "v1.9") + "/calculator.js?apiKey=" + encodeURIComponent(CONFIG.desmosApiKey || "");
    sc.onload = function () {
      body.innerHTML = "";
      try { calculator = window.Desmos.GraphingCalculator(body, { keypad: true, expressions: true, settingsMenu: false, zoomButtons: true }); }
      catch (e) { body.innerHTML = '<p class="calc-msg">The calculator could not start. Check the Desmos key in js/config.js.</p>'; }
    };
    sc.onerror = function () { desmosLoading = false; body.innerHTML = '<p class="calc-msg">The calculator needs an internet connection. Check your connection and try again.</p>'; };
    document.head.append(sc);
  }
  function initPanels() {
    [].slice.call(document.querySelectorAll("[data-close]")).forEach(function (b) {
      b.addEventListener("click", function () { document.getElementById(b.getAttribute("data-close")).hidden = true; });
    });
    [].slice.call(document.querySelectorAll(".float-panel")).forEach(function (panel) {
      var head = panel.querySelector(".panel-head");
      var sx, sy, ox, oy, dragging = false;
      head.addEventListener("pointerdown", function (e) {
        if (e.target.closest("button")) return;
        dragging = true; head.setPointerCapture(e.pointerId);
        var r = panel.getBoundingClientRect();
        sx = e.clientX; sy = e.clientY; ox = r.left; oy = r.top;
        panel.style.right = "auto";
      });
      head.addEventListener("pointermove", function (e) {
        if (!dragging) return;
        var nx = Math.max(0, Math.min(window.innerWidth - 80, ox + e.clientX - sx));
        var ny = Math.max(0, Math.min(window.innerHeight - 40, oy + e.clientY - sy));
        panel.style.left = nx + "px"; panel.style.top = ny + "px";
      });
      head.addEventListener("pointerup", function () { dragging = false; });
    });
    if (window.ResizeObserver) {
      new ResizeObserver(function () { if (calculator) calculator.resize(); }).observe($("#panel-calc"));
    }
    // Calculator size buttons: step through preset sizes, keeping the panel on screen.
    var CALC_SIZES = [[340, 300], [440, 420], [600, 540], [800, 660], [1000, 760]];
    var calcSize = 1;
    function sizeCalc(step) {
      var p = $("#panel-calc");
      calcSize = Math.max(0, Math.min(CALC_SIZES.length - 1, calcSize + step));
      var w = Math.min(CALC_SIZES[calcSize][0], window.innerWidth - 16);
      var hgt = Math.min(CALC_SIZES[calcSize][1], window.innerHeight - 16);
      var r = p.getBoundingClientRect();
      var left = Math.max(8, Math.min(r.left, window.innerWidth - w - 8));
      var top = Math.max(8, Math.min(r.top, window.innerHeight - hgt - 8));
      p.style.right = "auto";
      p.style.left = left + "px"; p.style.top = top + "px";
      p.style.width = w + "px"; p.style.height = hgt + "px";
      if (calculator) calculator.resize();
    }
    [].slice.call(document.querySelectorAll(".panel-size")).forEach(function (b) {
      b.addEventListener("click", function () { sizeCalc(+b.getAttribute("data-size")); });
    });
    var img = $("#ref-img");
    img.addEventListener("error", function () { img.hidden = true; $("#ref-missing").hidden = false; });
    if (img.complete && img.naturalWidth === 0) { img.hidden = true; $("#ref-missing").hidden = false; }
  }

  // ---------- review & submit ----------
  function openReview() {
    var qs = questions();
    $("#review-title").textContent = st.test.title;
    $("#review-name").textContent = studentLine();
    var answered = qs.filter(function (q) { return S.answered(q, st.responses[q.id]); }).length;
    var flagged = qs.filter(function (q) { return st.flags[q.id]; }).length;
    $("#review-summary").textContent = "You answered " + answered + " of " + qs.length + " questions" +
      (flagged ? " and marked " + flagged + " for review." : ".") + " Select a question to go back to it.";
    var list = $("#review-list");
    list.innerHTML = "";
    qs.forEach(function (q, i) {
      var ans = S.answered(q, st.responses[q.id]);
      list.append(h("button", { type: "button", class: "review-item", onclick: function () { show("screen-test"); goTo(i); } },
        h("span", null, h("strong", null, "Question " + (i + 1))),
        h("span", null,
          st.flags[q.id] ? h("span", { class: "chip flag" }, "⚑ Marked") : null, " ",
          ans ? h("span", { class: "chip ok" }, "Answered") : h("span", { class: "chip warn" }, "Not answered"))));
    });
    closePanels();
    show("screen-review");
  }

  function submit() {
    var qs = questions();
    var final = { responses: clone(st.responses), elapsed: elapsed() };
    var total = 0, max = 0, byStd = {};
    var rows = qs.map(function (q, i) {
      var r = final.responses[q.id];
      var pts = S.score(q, r);
      total += pts; max += q.points;
      var b = byStd[q.standard] || (byStd[q.standard] = { pts: 0, max: 0 });
      b.pts += pts; b.max += q.points;
      return { q: q, i: i, pts: pts, answered: S.answered(q, r) };
    });
    st.submitted = true;
    clearSaved(st.key);
    var who = studentLine();
    $("#results-title").textContent = st.test.title;
    $("#results-name").textContent = who;
    var body = $("#results-body");
    body.innerHTML = "";
    var mins = Math.max(1, Math.round(final.elapsed / 60));
    var pct = max ? Math.round(100 * total / max) : 0;
    var payload = {
      submissionId: newId(),
      submittedAt: new Date().toISOString(),
      first: st.first, last: st.last, period: st.period,
      subject: subjectName(st.subject), test: st.test.title,
      score: total, maxScore: max, percent: pct,
      minutes: Math.round(final.elapsed / 6) / 10,
      questions: rows.map(function (row) {
        return { n: row.i + 1, id: row.q.id, standard: row.q.standard, type: row.q.type, points: row.pts, max: row.q.points };
      })
    };
    var sendStatus = h("div", { class: "send-status", role: "status" });
    body.append(
      h("h2", null, "Test submitted"),
      h("div", { class: "score-card" },
        h("div", null, h("div", { class: "score-big" }, total + " / " + max), h("div", { class: "score-sub" }, "points (" + pct + "%)")),
        h("div", { class: "score-sub" }, h("div", null, who), h("div", null, "Time: about " + mins + " minute" + (mins > 1 ? "s" : "")), h("div", null, new Date().toLocaleString()))
      ),
      sendStatus
    );
    deliver(payload, sendStatus);

    var tbl = h("table", { class: "results-table" });
    tbl.append(h("tr", null, h("th", null, "Question"), h("th", null, "Standard"), h("th", null, "Type"), h("th", null, "Points"), h("th", null, "Result"), h("th", null, "")));
    rows.forEach(function (row) {
      var q = row.q;
      var full = row.pts === q.points, some = row.pts > 0 && !full;
      var detail = h("tr", { class: "detail-row", hidden: true }, h("td", { colspan: "6" }));
      var btn = h("button", { type: "button", class: "link-btn", onclick: function () {
        if (detail.hidden && !detail.firstChild.firstChild) buildDetail(detail.firstChild, q, final.responses[q.id]);
        detail.hidden = !detail.hidden;
        btn.textContent = detail.hidden ? "Review" : "Hide";
      } }, "Review");
      tbl.append(h("tr", null,
        h("td", null, "Question " + (row.i + 1)),
        h("td", null, q.standard),
        h("td", null, TYPE_NAMES[q.type]),
        h("td", null, row.pts + " / " + q.points),
        h("td", null, !row.answered ? h("span", { class: "chip warn" }, "Not answered") : full ? h("span", { class: "chip ok" }, "Correct") : some ? h("span", { class: "chip warn" }, "Partly correct") : h("span", { class: "chip bad" }, "Incorrect")),
        h("td", null, btn)));
      tbl.append(detail);
    });
    body.append(h("h3", null, "Your questions"), tbl);

    var st2 = h("table", { class: "results-table" });
    st2.append(h("tr", null, h("th", null, "Standard"), h("th", null, "Points"), h("th", null, "Percent")));
    Object.keys(byStd).sort().forEach(function (k) {
      var b = byStd[k];
      st2.append(h("tr", null, h("td", null, k), h("td", null, b.pts + " / " + b.max), h("td", null, Math.round(100 * b.pts / b.max) + "%")));
    });
    body.append(h("h3", null, "By standard"), st2);
    body.append(h("div", { class: "actions" }, h("button", { type: "button", class: "btn btn-primary", onclick: function () {
      st = null; $("#start-form").reset(); show("screen-start"); } }, "Done")));
    show("screen-results");
  }

  // ---------- sending results to the teacher's Google Sheet ----------
  var OUTBOX = "ostp:outbox";
  function newId() {
    if (window.crypto && window.crypto.randomUUID) return window.crypto.randomUUID();
    return "id-" + Date.now().toString(36) + "-" + Math.random().toString(36).slice(2, 10);
  }
  function outboxGet() { try { return JSON.parse(localStorage.getItem(OUTBOX) || "[]"); } catch (e) { return []; } }
  function outboxSet(list) {
    try { if (list.length) localStorage.setItem(OUTBOX, JSON.stringify(list)); else localStorage.removeItem(OUTBOX); } catch (e) { /* ignore */ }
  }
  function outboxAdd(payload) {
    var list = outboxGet().filter(function (x) { return x.submissionId !== payload.submissionId; });
    list.push(payload);
    outboxSet(list);
  }
  function outboxRemove(id) { outboxSet(outboxGet().filter(function (x) { return x.submissionId !== id; })); }

  // Google's web apps usually allow reading the reply. If the browser blocks that,
  // send once more without reading it (the sheet ignores duplicates by Submission ID).
  function postResult(payload) {
    var body = JSON.stringify(payload);
    var opts = { method: "POST", headers: { "Content-Type": "text/plain;charset=utf-8" }, body: body };
    return fetch(CONFIG.resultsUrl, opts).then(function (r) {
      return r.text().then(function (t) {
        var j;
        try { j = JSON.parse(t); } catch (e) { throw new Error("Unexpected reply from the sheet"); }
        if (!j || j.ok !== true) throw new Error((j && j.error) || "The sheet refused the result");
        return j;
      });
    }, function () {
      return fetch(CONFIG.resultsUrl, { method: "POST", mode: "no-cors", headers: opts.headers, body: body })
        .then(function () { return { ok: true, unconfirmed: true }; });
    });
  }

  function setSendStatus(el, kind, text) {
    if (!el) return;
    el.className = "send-status " + kind;
    el.textContent = text;
  }

  function deliver(payload, el) {
    if (!CONFIG.resultsUrl) {
      setSendStatus(el, "info", "Results aren't connected to your teacher's sheet yet, so they only appear here.");
      return;
    }
    outboxAdd(payload); // kept until the sheet confirms it
    // If many students submit at once the sheet can be briefly busy: retry for about 4 minutes.
    var delays = [4000, 10000, 20000, 40000, 60000, 90000];
    var attempt = 0;
    var sent = function () { setSendStatus(el, "ok", "✓ Your results were sent to your teacher."); };
    var tryOnce = function () {
      setSendStatus(el, "pending", attempt ? "Still sending your results… please keep this page open." : "Sending your results to your teacher…");
      postResult(payload).then(function () {
        outboxRemove(payload.submissionId);
        sent();
      }).catch(function () {
        var stillQueued = outboxGet().some(function (x) { return x.submissionId === payload.submissionId; });
        if (!stillQueued) { sent(); return; } // another retry already delivered it
        if (attempt < delays.length) {
          var wait = delays[attempt] * (0.75 + Math.random() * 0.5);
          attempt += 1;
          setSendStatus(el, "warn", "Your teacher's sheet is busy. Trying again automatically — please keep this page open.");
          setTimeout(tryOnce, wait);
        } else {
          setSendStatus(el, "warn", "Couldn't reach your teacher's sheet. Your results are saved on this computer and will be sent automatically the next time this page is open with internet.");
        }
      });
    };
    tryOnce();
  }

  var flushing = false;
  function flushOutbox() {
    if (!CONFIG.resultsUrl || flushing) return;
    var list = outboxGet();
    if (!list.length) return;
    flushing = true;
    list.reduce(function (p, item) {
      return p.then(function () {
        return postResult(item).then(function () { outboxRemove(item.submissionId); }).catch(function () { /* try again later */ });
      });
    }, Promise.resolve()).then(function () { flushing = false; });
  }

  function buildDetail(td, q, response) {
    var grid = h("div", { class: "detail-grid" });
    grid.append(h("div", null, h("h4", null, "Your answer"), renderItem(q, "review", response)));
    var keyBox = h("div", null, h("h4", null, "Correct answer"), renderItem(q, "review", S.keyResponse(q)));
    if (q.keyNote) keyBox.append(h("p", { class: "key-note" }, q.keyNote));
    if (q.partialNote) keyBox.append(h("p", { class: "key-note" }, q.partialNote));
    keyBox.append(h("p", { class: "source-note" }, q.source + (q.keySource === "ohio" ? " · answer from Ohio's scoring guidelines" : " · answer worked out for this prototype; awaiting teacher check")));
    grid.append(keyBox);
    td.append(grid);
  }

  // ---------- boot ----------
  function boot() {
    initStart();
    initTestChrome();
    initPanels();
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && !$("#modal").hidden) $("#modal").hidden = true;
    });
    // Save the moment the tab is hidden or closed, so nothing is lost.
    window.addEventListener("pagehide", save);
    // Send any results that couldn't be sent earlier.
    flushOutbox();
    window.addEventListener("online", flushOutbox);
    document.addEventListener("visibilitychange", function () { if (document.visibilityState === "hidden") save(); });
  }
  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", boot); else boot();
})();
