/* Scoring rules for every question type. Pure functions, no page code. */
(function (root) {
  function parseNum(s) {
    if (s == null) return NaN;
    s = String(s).trim().replace(/−/g, "-").replace(/\s+/g, "");
    if (!s) return NaN;
    var frac = s.match(/^(-?\d*\.?\d+)\/(-?\d*\.?\d+)$/);
    if (frac) {
      var d = parseFloat(frac[2]);
      return d === 0 ? NaN : parseFloat(frac[1]) / d;
    }
    if (!/^-?(\d+\.?\d*|\.\d+)$/.test(s)) return NaN;
    return parseFloat(s);
  }

  function numEq(a, b) {
    var x = parseNum(a), y = parseNum(b);
    return isFinite(x) && isFinite(y) && Math.abs(x - y) < 1e-9;
  }

  function ptKey(p) { return p[0] + "," + p[1]; }
  function segKey(a, b) {
    var ka = ptKey(a), kb = ptKey(b);
    return ka < kb ? ka + "|" + kb : kb + "|" + ka;
  }

  function gradeGraph(q, r) {
    if (!r) return false;
    var k = q.key;
    var segs = r.segments || [], lines = r.lines || [];
    if (k.kind === "polygon") {
      var v = k.vertices;
      var expected = {};
      v.forEach(function (p, i) { expected[segKey(p, v[(i + 1) % v.length])] = true; });
      var got = {};
      segs.forEach(function (s) { got[segKey(s[0], s[1])] = true; });
      var e = Object.keys(expected), g = Object.keys(got);
      if (lines.length || e.length !== g.length) return false;
      return e.every(function (x) { return got[x]; });
    }
    if (k.kind === "line") {
      if (lines.length !== 1 || segs.length) return false;
      var x1 = lines[0][0][0], y1 = lines[0][0][1], x2 = lines[0][1][0], y2 = lines[0][1][1];
      var x0 = k.through[0], y0 = k.through[1];
      if ((x2 - x1) * (y0 - y1) - (y2 - y1) * (x0 - x1) !== 0) return false;
      if (x2 === x1) return false;
      var m = (y2 - y1) / (x2 - x1);
      if (k.slope === "negative") return m < 0;
      if (k.slope === "positive") return m > 0;
      return true;
    }
    return false;
  }

  var types = {
    mc: {
      answered: function (r) { return r != null; },
      score: function (q, r) { return r === q.key ? q.points : 0; },
      keyResponse: function (q) { return q.key; }
    },
    ms: {
      answered: function (r) { return Array.isArray(r) && r.length > 0; },
      score: function (q, r) {
        if (!Array.isArray(r)) return 0;
        var a = r.slice().sort().join(), b = q.key.slice().sort().join();
        return a === b ? q.points : 0;
      },
      keyResponse: function (q) { return q.key.slice(); }
    },
    inline: {
      answered: function (r) { return Array.isArray(r) && r.some(function (v) { return v != null; }); },
      score: function (q, r) {
        return Array.isArray(r) && q.key.every(function (k, i) { return r[i] === k; }) ? q.points : 0;
      },
      keyResponse: function (q) { return q.key.slice(); }
    },
    equation: {
      answered: function (r) { return Array.isArray(r) && r.some(function (v) { return v && String(v).trim(); }); },
      score: function (q, r) {
        if (!Array.isArray(r)) return 0;
        return q.key.every(function (k, i) {
          var alts = Array.isArray(k) ? k : [k];
          return alts.some(function (a) { return numEq(r[i], a); });
        }) ? q.points : 0;
      },
      keyResponse: function (q) { return q.key.map(function (k) { return Array.isArray(k) ? k[0] : k; }); }
    },
    table: {
      answered: function (r) { return Array.isArray(r) && r.some(function (v) { return v && String(v).trim(); }); },
      score: function (q, r) {
        var correct = 0;
        q.key.forEach(function (k, i) { if (Array.isArray(r) && numEq(r[i], k)) correct++; });
        if (correct === q.key.length) return q.points;
        var best = 0;
        (q.partial || []).forEach(function (p) { if (correct >= p.min && p.points > best) best = p.points; });
        return best;
      },
      keyResponse: function (q) { return q.key.slice(); }
    },
    dragdrop: {
      answered: function (r) { return !!r && Object.keys(r).length > 0; },
      score: function (q, r) {
        if (!r) return 0;
        return Object.keys(q.key).every(function (z) { return r[z] === q.key[z]; }) ? q.points : 0;
      },
      keyResponse: function (q) { return Object.assign({}, q.key); }
    },
    graph: {
      answered: function (r) {
        return !!r && ((r.points || []).length + (r.segments || []).length + (r.lines || []).length) > 0;
      },
      score: function (q, r) { return gradeGraph(q, r) ? q.points : 0; },
      keyResponse: function (q) {
        var k = q.key;
        if (k.kind === "polygon") {
          var v = k.vertices;
          return {
            points: v.map(function (p) { return p.slice(); }),
            segments: v.map(function (p, i) { return [p.slice(), v[(i + 1) % v.length].slice()]; }),
            lines: []
          };
        }
        if (k.kind === "line") return { points: [], segments: [], lines: [k.example] };
        return { points: [], segments: [], lines: [] };
      }
    }
  };

  var api = {
    types: types,
    parseNum: parseNum,
    numEq: numEq,
    score: function (q, r) { return types[q.type].score(q, r); },
    answered: function (q, r) { return !!types[q.type].answered(r); },
    keyResponse: function (q) { return types[q.type].keyResponse(q); }
  };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  root.OSTScoring = api;
})(typeof window !== "undefined" ? window : globalThis);
