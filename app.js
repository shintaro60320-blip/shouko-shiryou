(function () {
  'use strict';
  var cv = document.getElementById('cv');
  var ctx = cv.getContext('2d');
  var W = 1200, H = 1600;
  var state = { kind: 'shinbun', dirt: '1', bg: 'clear', pen: 'pen' };

  var MIN = '"Shippori Mincho", serif';
  var PEN = '"Zen Kurenaido", "Klee One", serif';
  var FUDE = '"Yuji Syuku", "Shippori Mincho", serif';
  var GOTH = '"Zen Kaku Gothic New", "Hiragino Sans", "Yu Gothic", sans-serif';

  var PRESET = {
    shinbun: {
      t1: '山村で住民三名 行方知れず', t2: '「夜ごと鐘が鳴る」と老人語る', date: '昭和九年十一月三日', sign: '帝都日報',
      body: '県北の〔霧ヶ谷〕村において、去る一日の晩より住民三名の行方が知れぬ事が判明した。村の駐在所によれば、三名はいずれも夜半に「鐘の音を聞いた」と家人に言い残し、提灯も持たずに家を出たものと見られる。\n村には鐘を吊る寺も社も無く、古老は「あれは〔沼の底〕から鳴るのだ」と語り、それ以上は口を閉ざした。当局は付近の山林を捜索中である。'
    },
    tegami: {
      t1: '兄さんへ', t2: '', date: '十一月二日 夜', sign: '静',
      body: 'この手紙が届く頃には、私はもう村にはおりません。\n毎晩、鐘の音が近くなるのです。最初は谷の向こうから、昨夜は戸口のすぐ外から。\n〔あの晩、沼で見たもの〕のことは、誰にも話してはなりません。どうか、この村へは来ないでください。'
    },
    chat: {
      t1: '美咲', t2: '23:58', date: '12月24日（木）', sign: '圏外',
      body: 'ねえ、まだ起きてる？\n＞起きてるよ。どうしたの\nさっきから鐘の音がするの\n家の外から\n＞こっちは何も聞こえないけど\n今、〔窓の外〕に誰か立ってる\n＞すぐ行く。鍵かけて待ってて\nもう鍵はかけた\nなのに音が部屋の中から聞こえる'
    },
    chousho: {
      t1: '失踪事件に関する報告書', t2: '第三号', date: '昭和九年十一月五日', sign: '霧ヶ谷村駐在所',
      body: '一、十一月一日夜半、村民〔三名〕が相次いで家を出たまま戻らず。\n一、三名の足跡は村の北、通称〔沼地〕の手前で途絶えている。\n一、家人の証言によれば、三名とも出る直前に「鐘が鳴っている」と繰り返していた。駐在の私には何も聞こえなかった。\n一、〔以下、上長の指示により削除〕'
    }
  };
  var LABELS = {
    shinbun: ['見出し', '小見出し', '日付', '新聞の名前'],
    tegami: ['宛名（冒頭の一行）', '（使いません）', '日付', '差出人'],
    chousho: ['表題', '番号', '日付', '作成者'],
    chat: ['相手の名前', '画面の上の時刻', '日付の区切り', '電波の表示']
  };

  function $(id) { return document.getElementById(id); }
  function val(id) { return $(id).value; }
  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }

  // 〔 〕で囲んだ所を黒塗りの印つきに分ける
  function tokens(text) {
    var out = [], black = false;
    for (var i = 0; i < text.length; i++) {
      var c = text[i];
      if ('〔[［'.indexOf(c) >= 0 && /[〕\]］]/.test(text.slice(i))) { black = true; continue; }
      if ('〕]］'.indexOf(c) >= 0 && black) { black = false; continue; }
      out.push({ c: c, b: black });
    }
    return out;
  }

  // ---------- 紙 ----------
  function tornPath(x, y, w, h, amp, seed) {
    var r = rng(seed);
    var ph = r() * 6, drift = 0;
    function j() {
      if (!amp) return 0;
      drift = drift * 0.82 + (r() - 0.5) * amp * 0.5;
      var bite = r() < 0.03 ? (r() - 0.5) * amp * 1.1 : 0;
      return drift + (r() - 0.5) * amp * 0.45 + bite;
    }
    function st() { return amp > 10 ? 5 + r() * 9 : 16 + r() * 10; }
    ctx.beginPath();
    ctx.moveTo(x, y);
    for (var i = st(); i < w; i += st()) ctx.lineTo(x + i, y + j());
    for (var k = st(); k < h; k += st()) ctx.lineTo(x + w + j(), y + k);
    for (var m = w - st(); m > 0; m -= st()) ctx.lineTo(x + m, y + h + j());
    for (var n = h - st(); n > 0; n -= st()) ctx.lineTo(x + j(), y + n);
    ctx.closePath();
  }

  function paper(x, y, w, h, col, col2, torn, seed) {
    var d = +state.dirt;
    ctx.save();
    tornPath(x, y, w, h, torn, seed);
    ctx.shadowColor = 'rgba(0,0,0,.35)'; ctx.shadowBlur = 24; ctx.shadowOffsetY = 8;
    ctx.fillStyle = col; ctx.fill();
    ctx.restore();
    ctx.save();
    tornPath(x, y, w, h, torn, seed);
    ctx.clip();
    var g = ctx.createRadialGradient(x + w / 2, y + h / 2, Math.min(w, h) * 0.25, x + w / 2, y + h / 2, Math.max(w, h) * 0.72);
    g.addColorStop(0, col); g.addColorStop(1, col2);
    ctx.fillStyle = g; ctx.fillRect(x - 20, y - 20, w + 40, h + 40);
    var r = rng(seed + 3);
    for (var i = 0; i < 3200; i++) {
      ctx.globalAlpha = 0.03 + r() * 0.05;
      ctx.fillStyle = r() > 0.5 ? '#3a2c1c' : '#ffffff';
      ctx.fillRect(x + r() * w, y + r() * h, 1 + r() * 2, 1 + r() * 2);
    }
    for (var f = 0; f < 700; f++) {
      ctx.globalAlpha = 0.04 + r() * 0.05;
      ctx.strokeStyle = '#7a6448'; ctx.lineWidth = 1;
      var fx = x + r() * w, fy = y + r() * h, fa = r() * Math.PI, fl = 6 + r() * 16;
      ctx.beginPath(); ctx.moveTo(fx, fy); ctx.lineTo(fx + Math.cos(fa) * fl, fy + Math.sin(fa) * fl); ctx.stroke();
    }
    ctx.globalAlpha = 1;
    // 縁のヤケ（汚れの強さで濃く）
    var e = Math.min(w, h) * (0.10 + d * 0.04), a = 0.08 + d * 0.07;
    [[x, y, w, e, x, y, x, y + e], [x, y + h - e, w, e, x, y + h, x, y + h - e], [x, y, e, h, x, y, x + e, y], [x + w - e, y, e, h, x + w, y, x + w - e, y]].forEach(function (q) {
      var lg = ctx.createLinearGradient(q[4], q[5], q[6], q[7]);
      lg.addColorStop(0, 'rgba(110,70,25,' + a + ')'); lg.addColorStop(1, 'rgba(110,70,25,0)');
      ctx.fillStyle = lg; ctx.fillRect(q[0], q[1], q[2], q[3]);
    });
    ctx.restore();
  }

  // 汚れ（染み・折り目）は文字の上に重ねる
  function dirtOver(x, y, w, h, seed, folds) {
    var d = +state.dirt; if (!d) return;
    ctx.save();
    tornPath(x, y, w, h, 0, seed); ctx.clip();
    var r = rng(seed + 11);
    var n = d === 1 ? 1 : d === 2 ? 2 : 4;
    for (var i = 0; i < n; i++) {
      var cx = x + w * (0.12 + r() * 0.76), cy = y + h * (0.15 + r() * 0.7), rad = 38 + r() * (34 + d * 16);
      var pts = [];
      var ex = 0.7 + r() * 0.55, ey = 0.7 + r() * 0.55, rot = r() * Math.PI;
      for (var t = 0; t < 18; t++) { var ang = t / 18 * Math.PI * 2, rr = rad * (0.78 + r() * 0.3), ux = Math.cos(ang) * rr * ex, uy = Math.sin(ang) * rr * ey; pts.push([cx + ux * Math.cos(rot) - uy * Math.sin(rot), cy + ux * Math.sin(rot) + uy * Math.cos(rot)]); }
      ctx.beginPath();
      for (var q = 0; q <= 18; q++) {
        var a = pts[q % 18], b = pts[(q + 1) % 18], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2;
        q ? ctx.quadraticCurveTo(a[0], a[1], mx, my) : ctx.moveTo(mx, my);
      }
      ctx.closePath();
      var g = ctx.createRadialGradient(cx, cy, rad * 0.1, cx, cy, rad);
      g.addColorStop(0, 'rgba(130,85,35,' + (0.03 + d * 0.015) + ')');
      g.addColorStop(0.85, 'rgba(130,85,35,' + (0.05 + d * 0.02) + ')');
      g.addColorStop(1, 'rgba(110,70,25,' + (0.12 + d * 0.04) + ')');
      ctx.save(); ctx.filter = 'blur(' + (2 + r() * 3).toFixed(1) + 'px)';
      ctx.fillStyle = g; ctx.fill();
      ctx.globalAlpha = 0.5 + r() * 0.5;
      ctx.strokeStyle = 'rgba(100,62,22,' + (0.08 + d * 0.035) + ')'; ctx.lineWidth = 1.5 + r() * 3; ctx.stroke();
      ctx.restore();
    }
    if (d >= 2) {
      folds.forEach(function (f) {
        var lg;
        if (f[0] === 'h') {
          var fy = y + h * f[1];
          lg = ctx.createLinearGradient(0, fy - 10, 0, fy + 10);
          lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.5, 'rgba(60,40,20,.16)'); lg.addColorStop(0.55, 'rgba(255,255,255,.22)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lg; ctx.fillRect(x, fy - 10, w, 20);
        } else {
          var fx = x + w * f[1];
          lg = ctx.createLinearGradient(fx - 10, 0, fx + 10, 0);
          lg.addColorStop(0, 'rgba(0,0,0,0)'); lg.addColorStop(0.5, 'rgba(60,40,20,.16)'); lg.addColorStop(0.55, 'rgba(255,255,255,.22)'); lg.addColorStop(1, 'rgba(0,0,0,0)');
          ctx.fillStyle = lg; ctx.fillRect(fx - 10, y, 20, h);
        }
      });
    }
    ctx.restore();
  }

  // 黒塗り（少し不揃いな太い線）
  function blackBar(x, y, w, h, seed) {
    var r = rng(seed), vert = h > w;
    ctx.save();
    var n = 3;
    for (var k = 0; k < n; k++) {
      ctx.globalAlpha = 0.78 + r() * 0.16;
      ctx.fillStyle = k ? '#1d1916' : '#141210';
      ctx.beginPath();
      var steps = 8, pts = [];
      for (var i = 0; i <= steps; i++) {
        var t = i / steps;
        var ej = i === 0 ? r() * 7 : i === steps ? -r() * 7 : 0;
        if (vert) pts.push([x + (r() - 0.5) * 4 + k * 0.6, y + t * h + ej]);
        else pts.push([x + t * w + ej, y + (r() - 0.5) * 4 + k * 0.6]);
      }
      ctx.moveTo(pts[0][0], pts[0][1]);
      pts.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
      for (var i2 = steps; i2 >= 0; i2--) {
        var t2 = i2 / steps;
        var ej2 = i2 === 0 ? r() * 7 : i2 === steps ? -r() * 7 : 0;
        if (vert) ctx.lineTo(x + w + (r() - 0.5) * 4 - k * 0.6, y + t2 * h + ej2);
        else ctx.lineTo(x + t2 * w + ej2, y + h + (r() - 0.5) * 4 - k * 0.6);
      }
      ctx.closePath(); ctx.fill();
    }
    // かすれ（紙の色の細い筋）
    ctx.globalAlpha = 0.18; ctx.strokeStyle = '#d9ccb0'; ctx.lineWidth = 1;
    for (var q = 0; q < 6; q++) {
      ctx.beginPath();
      if (vert) { var lx = x + 3 + r() * (w - 6); ctx.moveTo(lx, y + r() * h * 0.3); ctx.lineTo(lx + (r() - 0.5) * 2, y + h * (0.5 + r() * 0.5)); }
      else { var ly = y + 3 + r() * (h - 6); ctx.moveTo(x + r() * w * 0.3, ly); ctx.lineTo(x + w * (0.5 + r() * 0.5), ly + (r() - 0.5) * 2); }
      ctx.stroke();
    }
    ctx.restore();
  }

  // ---------- 縦書き ----------
  var ROT = 'ー－—―〜～…‥「」『』（）()【】＜＞<>-~=＝→←';
  var PUNCT = '、。，．';
  var SMALL = 'ぁぃぅぇぉっゃゅょゎァィゥェォッャュョヮ';
  var NOHEAD = '、。，．」』）】ー…ぁぃぅぇぉっゃゅょァィゥェォッャュョ';

  // 縦の列に分ける（行頭の禁則は前の列にぶら下げる）
  function vColumns(toks, per) {
    var cols = [], cur = [];
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (t.c === '\n') { cols.push(cur); cur = []; continue; }
      if (cur.length >= per) {
        if (NOHEAD.indexOf(t.c) >= 0 && cur.length < per + 1) { cur.push(t); continue; }
        cols.push(cur); cur = [];
      }
      cur.push(t);
    }
    cols.push(cur);
    return cols;
  }

  function vChar(c, x, y, s) {
    if (ROT.indexOf(c) >= 0) {
      ctx.save(); ctx.translate(x, y); ctx.rotate(Math.PI / 2);
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(c, 0, 0); ctx.restore(); return;
    }
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    if (c === '。' || c === '．') {
      ctx.save(); ctx.strokeStyle = ctx.fillStyle; ctx.lineWidth = Math.max(2, s * 0.06);
      ctx.beginPath(); ctx.arc(x + s * 0.26, y - s * 0.26, s * 0.13, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); return;
    }
    if (c === '、' || c === '，') {
      ctx.save(); ctx.strokeStyle = ctx.fillStyle; ctx.lineCap = 'round'; ctx.lineWidth = Math.max(2.5, s * 0.085);
      ctx.beginPath(); ctx.moveTo(x + s * 0.14, y - s * 0.40); ctx.quadraticCurveTo(x + s * 0.28, y - s * 0.30, x + s * 0.34, y - s * 0.16); ctx.stroke(); ctx.restore(); return;
    }
    if (SMALL.indexOf(c) >= 0) { ctx.fillText(c, x + s * 0.1, y - s * 0.1); return; }
    ctx.fillText(c, x, y);
  }

  // 右上 (xr, yt) から左へ列を並べる。戻り値＝使った列数
  var over = false; // 紙に入りきらない文があった時の印（画面で知らせる）
  function filled(a) { return a.some(function (l) { return l.some(function (t) { return t.b || !/\s/.test(t.c); }); }); }
  function vText(toks, xr, yt, s, per, gap, color, seed, maxCols) {
    var cols = vColumns(toks, per), used = 0;
    if (maxCols && filled(cols.slice(maxCols))) over = true;
    ctx.fillStyle = color;
    for (var ci = 0; ci < cols.length; ci++) {
      if (maxCols && ci >= maxCols) break;
      var cx = xr - s / 2 - ci * (s + gap);
      var col = cols[ci], j = 0;
      while (j < col.length) {
        var y = yt + s / 2 + j * s * 1.04;
        if (col[j].b) {
          var k = j; while (k < col.length && col[k].b) k++;
          blackBar(cx - s * 0.56, yt + j * s * 1.04 - s * 0.04, s * 1.12, (k - j) * s * 1.04 + s * 0.06, seed + ci * 31 + j);
          ctx.fillStyle = color;
          j = k; continue;
        }
        vChar(col[j].c, cx, y, s);
        j++;
      }
      used++;
    }
    return used;
  }

  // ---------- 横書き ----------
  function hLines(toks, maxW) {
    var lines = [], cur = [], w = 0;
    for (var i = 0; i < toks.length; i++) {
      var t = toks[i];
      if (t.c === '\n') { lines.push(cur); cur = []; w = 0; continue; }
      var cw = ctx.measureText(t.c).width;
      if (w + cw > maxW && cur.length) {
        if (NOHEAD.indexOf(t.c) >= 0) { cur.push(t); lines.push(cur); cur = []; w = 0; continue; }
        lines.push(cur); cur = []; w = 0;
      }
      cur.push(t); w += cw;
    }
    lines.push(cur);
    return lines;
  }

  function hText(toks, x, y, maxW, lh, color, seed, maxLines) {
    var lines = hLines(toks, maxW);
    if (maxLines && filled(lines.slice(maxLines))) over = true;
    ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
    lines.forEach(function (ln, li) {
      if (maxLines && li >= maxLines) return;
      var cx = x, by = y + li * lh, j = 0;
      while (j < ln.length) {
        if (ln[j].b) {
          var k = j, sw = 0; while (k < ln.length && ln[k].b) { sw += ctx.measureText(ln[k].c).width; k++; }
          var fs = parseFloat(ctx.font.match(/(\d+)px/)[1]);
          blackBar(cx - 2, by - fs * 0.92, sw + 4, fs * 1.18, seed + li * 17 + j);
          cx += sw; j = k; continue;
        }
        ctx.fillStyle = color; ctx.fillText(ln[j].c, cx, by);
        cx += ctx.measureText(ln[j].c).width; j++;
      }
    });
    return lines.length;
  }

  function stamp(text, x, y, size, rot, color) {
    ctx.save();
    ctx.translate(x, y); ctx.rotate(rot);
    ctx.globalAlpha = 0.82;
    ctx.strokeStyle = color; ctx.fillStyle = color;
    ctx.font = '800 ' + size + 'px ' + MIN;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    var tw = ctx.measureText(text).width + size * 0.7, th = size * 1.45;
    ctx.lineWidth = size * 0.09; ctx.strokeRect(-tw / 2, -th / 2, tw, th);
    ctx.lineWidth = size * 0.03; ctx.strokeRect(-tw / 2 + size * 0.14, -th / 2 + size * 0.14, tw - size * 0.28, th - size * 0.28);
    ctx.fillText(text, 0, size * 0.04);
    var r = rng(77); ctx.globalAlpha = 0.55; ctx.fillStyle = '#e6dcc6';
    for (var i = 0; i < 260; i++) ctx.fillRect(-tw / 2 + r() * tw, -th / 2 + r() * th, 1 + r() * 2.5, 1 + r() * 2);
    ctx.restore();
  }

  // ---------- 種類ごと ----------
  function drawShinbun() {
    var x = 110, y = 90, w = 980, h = 1420, ink = 'rgba(32,26,20,.92)';
    paper(x, y, w, h, '#e6dcc4', '#cbbd9b', 26, 41);
    var top = y + 70, right = x + w - 60;
    // 紙名と日付（上の帯）
    ctx.fillStyle = ink; ctx.textAlign = 'right'; ctx.textBaseline = 'alphabetic';
    ctx.font = '500 30px ' + MIN;
    ctx.fillText((val('sign') || '') + '　' + (val('date') || ''), right, top);
    ctx.fillRect(x + 60, top + 18, w - 120, 4); ctx.fillRect(x + 60, top + 28, w - 120, 1.5);
    var areaTop = top + 62, areaBot = y + h - 70;
    // 見出し（太い縦書き）
    var t1 = tokens(val('t1') || ''), hs = Math.min(112, Math.floor((areaBot - areaTop) / Math.max(1, t1.length) / 1.04));
    hs = Math.max(70, hs);
    ctx.font = '800 ' + hs + 'px ' + MIN;
    var per1 = Math.floor((areaBot - areaTop) / (hs * 1.04));
    var c1 = vText(t1, right, areaTop, hs, per1, 18, ink, 3, 2);
    var xr = right - c1 * (hs + 18) - 24;
    // 小見出し
    var t2 = tokens(val('t2') || '');
    if (t2.length) {
      var ss = 52; ctx.font = '800 ' + ss + 'px ' + MIN;
      var per2 = Math.floor((areaBot - areaTop - 40) / (ss * 1.04));
      var c2 = vText(t2, xr, areaTop + 40, ss, per2, 12, ink, 5, 2);
      xr -= c2 * (ss + 12) + 26;
    }
    ctx.fillStyle = ink; ctx.fillRect(xr, areaTop, 2, areaBot - areaTop);
    xr -= 26;
    // 本文（2段組）
    var bs = 34, gap = 14, full = areaBot - areaTop, half = (full - 40) / 2;
    var body = tokens(val('body') || '');
    ctx.font = '500 ' + bs + 'px ' + MIN;
    var maxC = Math.floor((xr - (x + 60)) / (bs + gap));
    var perF = Math.floor(full / (bs * 1.04));
    if (vColumns(body, perF).length <= maxC) {
      vText(body, xr, areaTop, bs, perF, gap, ink, 7, maxC);
    } else {
      var per = Math.floor(half / (bs * 1.04));
      var cols = vColumns(body, per);
      var upper = [], lower = [];
      cols.forEach(function (c, i) { (i < maxC ? upper : lower).push(c); });
      var flat = function (cs) { var o = []; cs.forEach(function (c, i) { if (i) o.push({ c: '\n', b: false }); o = o.concat(c); }); return o; };
      vText(flat(upper), xr, areaTop, bs, per, gap, ink, 7, maxC);
      ctx.fillStyle = ink; ctx.fillRect(x + 60, areaTop + half + 12, xr - (x + 60), 1.5);
      vText(flat(lower), xr, areaTop + half + 40, bs, per, gap, ink, 9, maxC);
    }
    dirtOver(x, y, w, h, 41, [['h', 0.5], ['v', 0.48]]);
  }

  function drawTegami() {
    var x = 120, y = 70, w = 960, h = 1460, ink = state.pen === 'fude' ? 'rgba(26,22,18,.9)' : 'rgba(34,46,72,.9)';
    paper(x, y, w, h, '#ece4d0', '#d6c7a6', 4, 23);
    var font = state.pen === 'fude' ? FUDE : PEN;
    var s = 48, gap, per, right = x + w - 90, nCols, toks, top = y + 120, bot = y + h - 130;
    function add(t) { toks = toks.concat(tokens(t)); }
    // 入りきらない時は、字を少しずつ小さくして収める（30px まで）
    do {
      s -= 2; gap = Math.round(s * 0.65); toks = [];
      per = Math.floor((bot - top) / (s * 1.04)); nCols = Math.floor((right - (x + 90)) / (s + gap));
      if (val('t1')) { add(val('t1')); add('\n\n'); }
      add(val('body') || '');
      if (val('date') || val('sign')) {
        add('\n\n');
        if (val('date')) add('　　　　' + val('date'));
        if (val('sign')) { add('\n'); var pad = Math.max(0, per - val('sign').length - 1); add(new Array(pad + 1).join('　') + val('sign')); }
      }
    } while (s > 30 && vColumns(toks, per).length > nCols);
    // 便箋の罫（縦）
    ctx.save(); ctx.strokeStyle = 'rgba(160,60,50,.35)'; ctx.lineWidth = 1.5;
    for (var i = 0; i <= nCols; i++) {
      var lx = right - i * (s + gap) + gap / 2;
      ctx.beginPath(); ctx.moveTo(lx, y + 90); ctx.lineTo(lx, y + h - 90); ctx.stroke();
    }
    ctx.strokeRect(x + 60, y + 90, w - 120, h - 180);
    ctx.restore();
    ctx.font = '500 ' + s + 'px ' + font;
    vText(toks, right, top, s, per, gap, ink, 13, nCols);
    // インクのにじみ（汚れ2以上）
    if (+state.dirt >= 2) {
      var r = rng(29); ctx.save(); ctx.globalAlpha = 0.35; ctx.fillStyle = ink;
      for (var k = 0; k < 3 + +state.dirt; k++) { ctx.beginPath(); ctx.arc(x + 100 + r() * (w - 200), y + 120 + r() * (h - 240), 1.5 + r() * 2.5, 0, Math.PI * 2); ctx.fill(); }
      ctx.restore();
    }
    dirtOver(x, y, w, h, 23, [['h', 0.333], ['h', 0.666]]);
  }

  function drawChousho() {
    var x = 110, y = 80, w = 980, h = 1440, ink = 'rgba(32,26,20,.92)';
    paper(x, y, w, h, '#ebe5d6', '#d4cab2', 3, 57);
    var L = x + 80, R = x + w - 80;
    ctx.fillStyle = ink; ctx.textBaseline = 'alphabetic';
    // 右上の番号と日付
    ctx.textAlign = 'right'; ctx.font = '500 28px ' + MIN;
    if (val('t2')) ctx.fillText(val('t2'), R, y + 110);
    if (val('date')) ctx.fillText(val('date'), R, y + 150);
    // 表題
    ctx.textAlign = 'center'; ctx.font = '800 56px ' + MIN;
    var t1 = val('t1') || '';
    var fs = 56; while (fs > 24 && ctx.measureText(t1).width > R - L) { fs -= 2; ctx.font = '800 ' + fs + 'px ' + MIN; }
    ctx.fillText(t1, x + w / 2, y + 250);
    ctx.fillRect(L, y + 285, R - L, 3); ctx.fillRect(L, y + 294, R - L, 1);
    // 作成者
    ctx.textAlign = 'right'; ctx.font = '500 30px ' + MIN;
    if (val('sign')) ctx.fillText(val('sign'), R, y + 350);
    // 本文の罫線
    var bt = tokens(val('body') || ''), bf = 38, lh, by = y + 450, rows;
    do { bf -= 2; lh = Math.round(bf * 1.78); rows = Math.floor((y + h - 120 - by) / lh); ctx.font = '500 ' + bf + 'px ' + MIN; } while (bf > 26 && hLines(bt, R - L - 12).length > rows);
    ctx.save(); ctx.strokeStyle = 'rgba(80,70,55,.35)'; ctx.lineWidth = 1;
    for (var i = 0; i <= rows; i++) { ctx.beginPath(); ctx.moveTo(L, by + 14 + i * lh); ctx.lineTo(R, by + 14 + i * lh); ctx.stroke(); }
    ctx.restore();
    ctx.font = '500 ' + bf + 'px ' + MIN;
    hText(bt, L + 6, by, R - L - 12, lh, ink, 19, rows);
    if (state.mark) stamp(state.mark, L + 110, y + 140, state.mark.length > 2 ? 44 : 58, -0.12, '#a3261d');
    dirtOver(x, y, w, h, 57, [['h', 0.5]]);
  }


  // ---------- スマホのチャット画面 ----------
  function rrect(x, y, w, h, r) {
    ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
  }
  function bubbleLines(toks, maxW) { return hLines(toks, maxW); }
  // チャットの伏せ字＝モザイク
  function mosaic(x, y, w, h, seed) {
    var r = rng(seed), c = 12;
    for (var yy = 0; yy < h; yy += c) for (var xx = 0; xx < w; xx += c) {
      var v = 58 + Math.floor(r() * 46); ctx.fillStyle = 'rgb(' + v + ',' + (v + 4) + ',' + (v + 10) + ')';
      ctx.fillRect(x + xx, y + yy, Math.min(c, w - xx), Math.min(c, h - yy));
    }
  }
  function drawChat() {
    var px = 200, py = 70, pw = 800, ph = 1460, r0 = 110;
    // 本体
    ctx.save();
    ctx.shadowColor = 'rgba(0,0,0,.45)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18;
    rrect(px, py, pw, ph, r0); ctx.fillStyle = '#16171a'; ctx.fill();
    ctx.restore();
    rrect(px + 4, py + 4, pw - 8, ph - 8, r0 - 4); ctx.strokeStyle = '#3a3c42'; ctx.lineWidth = 3; ctx.stroke();
    var sx = px + 26, sy = py + 26, sw = pw - 52, sh = ph - 52;
    ctx.save(); rrect(sx, sy, sw, sh, r0 - 26); ctx.clip();
    var g = ctx.createLinearGradient(0, sy, 0, sy + sh); g.addColorStop(0, '#20242b'); g.addColorStop(1, '#14171c');
    ctx.fillStyle = g; ctx.fillRect(sx, sy, sw, sh);
    // 上の帯（時刻・電波）
    ctx.fillStyle = '#e8e9ec'; ctx.font = '700 30px ' + GOTH; ctx.textBaseline = 'middle';
    ctx.textAlign = 'left'; ctx.fillText(val('t2') || '', sx + 70, sy + 52);
    ctx.textAlign = 'right'; ctx.fillText(val('sign') || '', sx + sw - 70, sy + 52);
    ctx.fillStyle = '#0c0d0f'; rrect(sx + sw / 2 - 90, sy + 30, 180, 44, 22); ctx.fill();
    // 見出し（相手の名前）
    ctx.fillStyle = '#1b1e24'; ctx.fillRect(sx, sy + 100, sw, 110);
    ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(sx, sy + 209, sw, 1);
    ctx.fillStyle = '#9aa0aa'; ctx.font = '500 40px ' + GOTH; ctx.textAlign = 'left'; ctx.fillText('‹', sx + 34, sy + 155);
    ctx.fillStyle = '#f2f3f5'; ctx.font = '700 36px ' + GOTH; ctx.textAlign = 'center';
    for (var nf = 36; nf > 18 && ctx.measureText(val('t1') || '').width > sw - 200;) { nf -= 2; ctx.font = '700 ' + nf + 'px ' + GOTH; }
    ctx.fillText(val('t1') || '', sx + sw / 2, sy + 155);
    // 日付の区切り
    var y = sy + 270;
    if (val('date')) {
      ctx.font = '500 24px ' + GOTH; var dw = ctx.measureText(val('date')).width + 44;
      ctx.fillStyle = 'rgba(255,255,255,.10)'; rrect(sx + sw / 2 - dw / 2, y - 22, dw, 44, 22); ctx.fill();
      ctx.fillStyle = '#b8bdc6'; ctx.textAlign = 'center'; ctx.fillText(val('date'), sx + sw / 2, y);
      y += 60;
    }
    // 吹き出し
    var lines = (val('body') || '').split('\n').filter(function (l) { return l.trim() !== ''; });
    var fs = 32, lh = 46, maxW = sw * 0.66, bottom = sy + sh - 140;
    ctx.font = '500 ' + fs + 'px ' + GOTH; ctx.textBaseline = 'alphabetic';
    var items = lines.map(function (l) {
      var me = /^[＞>]/.test(l); var t = tokens(l.replace(/^[＞>]\s*/, ''));
      var ls = bubbleLines(t, maxW);
      var w = 0; ls.forEach(function (ln) { var lw = 0; ln.forEach(function (k) { lw += ctx.measureText(k.c).width; }); w = Math.max(w, lw); });
      return { me: me, ls: ls, w: w, h: ls.length * lh + 30 };
    });
    // 入りきらない時は古い方から隠す（下に寄せる）
    var total = 0; items.forEach(function (it) { total += it.h + 22; });
    var start = 0; while (total > bottom - y && start < items.length - 1) { total -= items[start].h + 22; start++; }
    var tm = /^(\d{1,2}):(\d{2})$/.exec((val('t2') || '').trim()), times = [];
    if (tm) { var mm = +tm[1] * 60 + +tm[2] - 1, rt = rng(51); for (var ti = items.length - 1; ti >= 0; ti--) { var m2 = (mm + 1440) % 1440; times[ti] = Math.floor(m2 / 60) + ':' + ('0' + m2 % 60).slice(-2); mm -= rt() < 0.5 ? 0 : 1 + Math.floor(rt() * 3); } }
    if (start > 0 || total > bottom - y) over = true;
    for (var i = start; i < items.length; i++) {
      var it = items[i], bw = it.w + 48, bx = it.me ? sx + sw - 40 - bw : sx + 40 + (it.me ? 0 : 0);
      if (!it.me && (i === start || items[i - 1].me)) {
        ctx.fillStyle = '#5b6270'; ctx.beginPath(); ctx.arc(sx + 70, y + 30, 30, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#e6e8eb'; ctx.font = '700 28px ' + GOTH; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText((val('t1') || '?').slice(0, 1), sx + 70, y + 31); ctx.textBaseline = 'alphabetic'; ctx.font = '500 ' + fs + 'px ' + GOTH;
      }
      if (!it.me) bx = sx + 120;
      ctx.fillStyle = it.me ? '#3d5a80' : '#2c3038';
      rrect(bx, y, bw, it.h, 28); ctx.fill();
      ctx.textAlign = 'left';
      var ty = y + 15 + fs;
      it.ls.forEach(function (ln, li) {
        var cx = bx + 24, j = 0, by = ty + li * lh;
        while (j < ln.length) {
          if (ln[j].b) { var k = j, ww = 0; while (k < ln.length && ln[k].b) { ww += ctx.measureText(ln[k].c).width; k++; }
            mosaic(cx, by - fs * 0.86, ww, fs * 1.04, 300 + i * 13 + j); cx += ww; j = k; continue; }
          ctx.fillStyle = '#eef0f3'; ctx.fillText(ln[j].c, cx, by); cx += ctx.measureText(ln[j].c).width; j++;
        }
      });
      ctx.fillStyle = '#7d838d'; ctx.font = '500 20px ' + GOTH;
      if (it.me) { ctx.textAlign = 'right'; if (i === items.length - 1) ctx.fillText('既読', bx - 12, y + it.h - 32); if (times[i]) ctx.fillText(times[i], bx - 12, y + it.h - 8); }
      else if (times[i]) { ctx.textAlign = 'left'; ctx.fillText(times[i], bx + bw + 12, y + it.h - 8); }
      ctx.font = '500 ' + fs + 'px ' + GOTH;
      y += it.h + 22;
    }
    // 下の入力欄
    ctx.fillStyle = '#1b1e24'; ctx.fillRect(sx, sy + sh - 120, sw, 120);
    ctx.fillStyle = '#2a2e36'; rrect(sx + 40, sy + sh - 96, sw - 80, 60, 30); ctx.fill();
    ctx.fillStyle = '#6f7580'; ctx.font = '500 26px ' + GOTH; ctx.textAlign = 'left'; ctx.textBaseline = 'middle'; ctx.fillText('メッセージを入力', sx + 72, sy + sh - 66);
    // 汚れ＝指の跡とひび
    var d = +state.dirt, rr = rng(88);
    if (d) {
      for (var f = 0; f < d * 2; f++) {
        var fx = sx + sw * (0.2 + rr() * 0.6), fy = sy + sh * (0.25 + rr() * 0.6), gr = ctx.createRadialGradient(fx, fy, 5, fx, fy, 70 + rr() * 40);
        gr.addColorStop(0, 'rgba(255,255,255,.07)'); gr.addColorStop(1, 'rgba(255,255,255,0)'); ctx.fillStyle = gr; ctx.fillRect(fx - 120, fy - 120, 240, 240);
      }
    }
    if (d >= 3) { ctx.fillStyle = 'rgba(0,0,0,.25)'; for (var q = 0; q < 5; q++) ctx.fillRect(sx, sy + rr() * sh, sw, 3 + rr() * 10); }
    ctx.restore();
    ctx.save(); rrect(px + 6, py + 6, pw - 12, ph - 12, r0 - 6); ctx.clip();
    if (d >= 2) {
      var rc = rng(91), ox = sx + sw * 0.72, oy = sy + sh * 0.3, n = d === 2 ? 7 : 14;
      ctx.strokeStyle = 'rgba(235,240,245,.55)'; ctx.lineWidth = 1.6;
      for (var c = 0; c < n; c++) {
        var a = rc() * Math.PI * 2, len = 260 + rc() * (d === 2 ? 520 : 1000), cx2 = ox, cy2 = oy;
        ctx.beginPath(); ctx.moveTo(ox, oy);
        for (var s2 = 0; s2 < 6; s2++) { a += (rc() - 0.5) * 0.5; cx2 += Math.cos(a) * len / 6; cy2 += Math.sin(a) * len / 6; ctx.lineTo(cx2, cy2); }
        ctx.stroke();
      }
      ctx.fillStyle = 'rgba(235,240,245,.25)'; ctx.beginPath(); ctx.arc(ox, oy, 10, 0, Math.PI * 2); ctx.fill();
    }
    ctx.restore();
    // ガラスの照り
    ctx.save(); rrect(sx, sy, sw, sh, r0 - 26); ctx.clip();
    var gl = ctx.createLinearGradient(sx, sy, sx + sw, sy + sh); gl.addColorStop(0, 'rgba(255,255,255,.06)'); gl.addColorStop(0.4, 'rgba(255,255,255,0)'); ctx.fillStyle = gl; ctx.fillRect(sx, sy, sw, sh);
    ctx.restore();
  }

  // Google の書体は文字ごとに分けて配られる＝打った文字を先に読み込んでから描き直す
  var loadedKey = '';
  function ensureFonts() {
    if (!document.fonts || !document.fonts.load) return;
    var text = ['t1', 't2', 'date', 'sign', 'body'].map(val).join('') + '極秘閲覧禁止写一二三四五六七八九十〇年月日号';
    var fam = state.kind === 'tegami' ? (state.pen === 'fude' ? FUDE : PEN) : state.kind === 'chat' ? GOTH : MIN;
    var key = fam + '|' + text;
    if (key === loadedKey) return;
    loadedKey = key;
    Promise.all([document.fonts.load('500 40px ' + fam, text + '既読メッセージを入力‹'), document.fonts.load('700 40px ' + fam, text), document.fonts.load('800 40px ' + MIN, text)]).then(function () {
      if (loadedKey === key) realDraw();
    }, function () {});
  }

  function draw() { ensureFonts(); realDraw(); }

  function realDraw() {
    ctx.clearRect(0, 0, W, H); over = false;
    if (state.bg === 'desk') {
      var g = ctx.createLinearGradient(0, 0, W, H);
      g.addColorStop(0, '#3a2a1e'); g.addColorStop(1, '#1f1610');
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
      var r = rng(5); ctx.save();
      for (var i = 0; i < 90; i++) { ctx.globalAlpha = 0.05 + r() * 0.06; ctx.strokeStyle = '#000'; ctx.lineWidth = 1 + r() * 3; var yy = r() * H; ctx.beginPath(); ctx.moveTo(0, yy); ctx.bezierCurveTo(W * 0.3, yy + (r() - 0.5) * 40, W * 0.7, yy + (r() - 0.5) * 40, W, yy + (r() - 0.5) * 30); ctx.stroke(); }
      ctx.restore();
    }
    if (state.kind === 'shinbun') drawShinbun();
    else if (state.kind === 'tegami') drawTegami();
    else if (state.kind === 'chat') drawChat();
    else drawChousho();
    $('over').textContent = !over ? '' : state.kind === 'chat' ? '画面に入りきらないので、古い発言から隠れています。全部見せたい時は、2枚に分けてください。' : '文が長く、紙に入りきらない所があります。短くするか、2枚に分けてください。';
  }

  // ---------- 画面 ----------
  function setLabels() {
    var L = LABELS[state.kind];
    $('l_t1').textContent = L[0]; $('l_t2').textContent = L[1]; $('l_date').textContent = L[2]; $('l_sign').textContent = L[3];
    $('w_t2').style.display = state.kind === 'tegami' ? 'none' : '';
    $('hint_chat').style.display = state.kind === 'chat' ? '' : 'none';
    $('hint_kuro').style.display = state.kind === 'chat' ? 'none' : '';
    $('w_pen').style.display = state.kind === 'tegami' ? '' : 'none';
    $('w_mark').style.display = state.kind === 'chousho' ? '' : 'none';
  }
  // 種類を切り替えても、打った文が消えないように、種類ごとに覚えておく（この画面を開いている間だけ）
  var drafts = {}, shown = null;
  function loadPreset() {
    if (shown && shown !== state.kind) {
      drafts[shown] = {};
      ['t1', 't2', 'date', 'sign', 'body'].forEach(function (k) { drafts[shown][k] = $(k).value; });
    }
    if (shown === state.kind) return;
    shown = state.kind;
    var p = drafts[state.kind] || PRESET[state.kind];
    ['t1', 't2', 'date', 'sign', 'body'].forEach(function (k) { $(k).value = p[k]; });
  }

  // 直した後に、前に保存した画像が残らないようにする
  function changed() { $('out').style.display = 'none'; draw(); }
  $('toTop').addEventListener('click', function () { cv.scrollIntoView({ behavior: 'smooth', block: 'center' }); });
  function seg(id, key, after) {
    var box = $(id);
    box.addEventListener('click', function (e) {
      var b = e.target.closest('button'); if (!b) return;
      box.querySelectorAll('button').forEach(function (x2) { x2.setAttribute('aria-pressed', x2 === b ? 'true' : 'false'); });
      state[key] = b.getAttribute('data-v');
      if (after) after();
      changed();
    });
  }
  state.mark = '極秘';
  seg('kind', 'kind', function () { setLabels(); loadPreset(); });
  seg('dirt', 'dirt'); seg('bg', 'bg'); seg('pen', 'pen'); seg('mark', 'mark');
  document.querySelectorAll('input[type=text],textarea').forEach(function (el) { el.addEventListener('input', changed); });

  function doSave() {
    draw();
    var data = cv.toDataURL('image/png');
    $('outimg').src = data; $('out').style.display = 'block';
    var a = document.createElement('a');
    a.href = data; a.download = 'shiryou_' + state.kind + '.png';
    document.body.appendChild(a); a.click(); a.remove();
    $('out').scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
  $('save').addEventListener('click', doSave);
  $('save2').addEventListener('click', doSave);

  setLabels(); loadPreset();
  var ready = document.fonts && document.fonts.load ? Promise.all([
    document.fonts.load('800 40px "Shippori Mincho"'), document.fonts.load('500 24px "Shippori Mincho"'),
    document.fonts.load('24px "Zen Kurenaido"'), document.fonts.load('24px "Yuji Syuku"')
  ]) : Promise.resolve();
  draw();
  ready.then(draw, draw);
  window.__draw = draw; window.__state = state;
})();
