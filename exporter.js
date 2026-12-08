/* ==========================================================================
   exporter.js - draws FruLink cards onto a canvas and saves them as PNG.

   Hand-drawn on purpose: no html2canvas, no CDN, no cross-origin canvas
   tainting. Every number comes from FL.CARD, which styles.css mirrors, so the
   export matches the preview. Output is 2x for crisp text.
   ========================================================================== */
(function () {
  'use strict';

  var C = window.FL.CARD;
  var SCALE = 2;
  var MARGIN = 24;
  var GAP = 16;

  var FONT = '"IBM Plex Sans", "PingFang SC", "HarmonyOS Sans SC", "MiSans", "Microsoft YaHei UI", "Microsoft YaHei", "Noto Sans SC", system-ui, sans-serif';
  var MONO = '"IBM Plex Mono", ui-monospace, Menlo, Consolas, monospace';

  var imageCache = {};

  function loadImage(src) {
    if (!src) return Promise.resolve(null);
    if (imageCache[src]) return imageCache[src];
    imageCache[src] = new Promise(function (resolve) {
      var img = new Image();
      img.onload = function () { resolve(img); };
      img.onerror = function () { resolve(null); };
      img.src = src;
    });
    return imageCache[src];
  }

  function iconReady(name, color) {
    var img = window.FL.iconImage(name, color);
    if (img.complete && img.naturalWidth) return Promise.resolve(img);
    return img.decode ? img.decode().then(function () { return img; }, function () { return img; })
      : new Promise(function (r) { img.onload = function () { r(img); }; });
  }

  var CJK = /[\u1100-\u11ff\u2e80-\u9fff\u3000-\u303f\u3040-\u30ff\u3400-\u4dbf\uac00-\ud7af\uff00-\uffef]/;

  function tokenize(str) {
    var out = [];
    var buf = '';
    var chars = Array.from(str);
    for (var i = 0; i < chars.length; i++) {
      var ch = chars[i];
      if (ch === ' ') {
        if (buf) { out.push(buf); buf = ''; }
        out.push(' ');
      } else if (CJK.test(ch)) {
        if (buf) { out.push(buf); buf = ''; }
        out.push(ch);
      } else {
        buf += ch;
      }
    }
    if (buf) out.push(buf);
    return out;
  }

  var CLOSE_PUNCT = /[\u3002\uFF0C\u3001\uFF01\uFF1F\uFF1B\uFF1A\uFF09\u3011\u300D\u300F\u3015\u3009\u300B\u201D\u2019\u2026\u00B7%,.!?;:)\]}]/;
  var OPEN_PUNCT = /[\uFF08\u3010\u300C\u300E\u3014\u3008\u300A\u201C\u2018(\[{]/;

  /* Chinese line breaking: a line may not open with closing punctuation, nor end
     with an opening bracket. CSS does this on its own; the canvas needs it done. */
  function kinsoku(lines) {
    for (var i = 1; i < lines.length; i++) {
      var guard = 0;
      while (guard++ < 4 && lines[i] && lines[i - 1].length > 1 &&
             (CLOSE_PUNCT.test(lines[i][0]) || OPEN_PUNCT.test(lines[i - 1].slice(-1)))) {
        var moved = lines[i - 1].slice(-1);
        lines[i - 1] = lines[i - 1].slice(0, -1);
        lines[i] = moved + lines[i];
      }
    }
    return lines;
  }

  function wrap(ctx, text, maxW) {
    var lines = [];
    var paras = String(text).split('\n');
    for (var p = 0; p < paras.length; p++) {
      var tokens = tokenize(paras[p]);
      var line = '';
      for (var i = 0; i < tokens.length; i++) {
        var tok = tokens[i];
        if (tok === ' ' && line === '') continue;
        var test = line + tok;
        if (line === '' || ctx.measureText(test).width <= maxW) {
          line = test;
          continue;
        }
        lines.push(line.replace(/\s+$/, ''));
        line = tok === ' ' ? '' : tok;
        while (ctx.measureText(line).width > maxW && line.length > 1) {
          var cut = line.length - 1;
          while (cut > 1 && ctx.measureText(line.slice(0, cut)).width > maxW) cut--;
          lines.push(line.slice(0, cut));
          line = line.slice(cut);
        }
      }
      lines.push(line.replace(/\s+$/, ''));
    }
    return kinsoku(lines);
  }

  function ellipsize(ctx, text, maxW) {
    if (!text) return '';
    if (ctx.measureText(text).width <= maxW) return text;
    var chars = Array.from(text);
    var out = '';
    for (var i = 0; i < chars.length; i++) {
      if (ctx.measureText(out + chars[i] + '\u2026').width > maxW) break;
      out += chars[i];
    }
    return out + '\u2026';
  }

  function font(size, weight) {
    return (weight || 400) + ' ' + size + 'px ' + FONT;
  }

  /* Layout is computed once and shared by the measuring and the painting pass.
     `width` is the card's width for this row: nested replies are narrower so
     that every card keeps the same right edge, exactly like the preview. */
  function layout(ctx, post, assets, width) {
    var cx0 = width || C.width;
    var bodyW = cx0 - C.bodyX - C.padX - C.borderW;
    var y = 0;

    // header: the name line is fixed; the chapter sits on the same line, right aligned
    var nameMax = bodyW;
    ctx.font = font(C.nameSize, C.nameWeight);
    var chapterW = 0;
    if (post.chapter && post.chapter.enabled && post.chapter.code) {
      ctx.font = font(C.chapterSize, 500);
      chapterW = C.chapterIcon + 6 + ctx.measureText(post.chapter.code).width + 12;
    }
    if (post.verified) nameMax -= (C.badge + 6);
    ctx.font = font(C.nameSize, C.nameWeight);
    var nameText = ellipsize(ctx, post.name || '', Math.max(40, nameMax - chapterW));
    y += C.nameLH;

    y += C.handleTop;
    y += C.handleLH;

    var textLines = [];
    if (post.text && post.text.trim()) {
      y += C.textTop;
      ctx.font = font(C.textSize, 400);
      textLines = wrap(ctx, post.text, bodyW);
      y += textLines.length * C.textLH;
    }

    var img = assets.image;
    var imgW = 0, imgH = 0;
    if (img) {
      imgW = Math.min(C.imgMaxW, img.naturalWidth || C.imgMaxW);
      imgH = imgW * ((img.naturalHeight || 1) / (img.naturalWidth || 1));
      y += C.imgTopGap + imgH;
    }

    y += C.actTop;
    var actH = C.actIconH;
    y += actH;

    return {
      nameText: nameText,
      chapterW: chapterW,
      textLines: textLines,
      imgW: imgW,
      imgH: imgH,
      width: cx0,
      bodyW: bodyW,
      bodyH: y,
      cardH: Math.ceil(C.padTop + 2 + y + C.padBottom)
    };
  }

  /* The reply slot: a light strip in the indent the card leaves to its left,
   rounded on the outside and flush with the card, with FruLink's caret on top. */
  function drawSlot(ctx, x, y, h, caret) {
    var w = C.indent;
    var r = C.radius;
    var left = x - w;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(x, y + .5);
    ctx.lineTo(left + r, y + .5);
    ctx.arcTo(left + .5, y + .5, left + .5, y + r, r);
    ctx.lineTo(left + .5, y + h - r);
    ctx.arcTo(left + .5, y + h - .5, left + r, y + h - .5, r);
    ctx.lineTo(x, y + h - .5);
    ctx.fillStyle = '#edf1f7';
    ctx.fill();
    ctx.strokeStyle = '#e2e8f0';
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    if (caret) ctx.drawImage(caret, left + 6, y + 10, 13, 9);
  }

  function drawCard(ctx, post, x, y, L, assets, depth) {
    var w = L.width || C.width, h = L.cardH;

    if (depth) drawSlot(ctx, x, y, h, assets.caret);

    ctx.save();
    ctx.beginPath();
    if (ctx.roundRect) ctx.roundRect(x + .5, y + .5, w - 1, h - 1, C.radius);
    else {
      var r = C.radius;
      ctx.moveTo(x + .5 + r, y + .5);
      ctx.arcTo(x + w - .5, y + .5, x + w - .5, y + h - .5, r);
      ctx.arcTo(x + w - .5, y + h - .5, x + .5, y + h - .5, r);
      ctx.arcTo(x + .5, y + h - .5, x + .5, y + .5, r);
      ctx.arcTo(x + .5, y + .5, x + w - .5, y + .5, r);
      ctx.closePath();
    }
    ctx.fillStyle = C.surface;
    ctx.fill();
    ctx.strokeStyle = C.border;
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();

    // avatar
    if (assets.avatar) {
      ctx.save();
      ctx.beginPath();
      ctx.arc(x + C.borderW + C.padX + C.avatar / 2, y + C.padTop + C.avatar / 2, C.avatar / 2, 0, Math.PI * 2);
      ctx.closePath();
      ctx.clip();
      ctx.drawImage(assets.avatar, x + C.borderW + C.padX, y + C.padTop, C.avatar, C.avatar);
      ctx.restore();
    }

    var bx = x + C.bodyX;
    var by = y + C.padTop + 2;
    ctx.textBaseline = 'middle';

    // name (+ badge)
    ctx.fillStyle = '#171c23';
    ctx.font = font(C.nameSize, C.nameWeight);
    ctx.fillText(L.nameText, bx, by + C.nameLH / 2);
    if (post.verified && assets.badge) {
      var nameW = ctx.measureText(L.nameText).width;
      ctx.drawImage(assets.badge, bx + nameW + 4, by + C.nameLH / 2 - C.badge / 2 + 1, C.badge, C.badge);
    }

    // chapter (top right)
    if (assets.unlock && post.chapter && post.chapter.enabled && post.chapter.code) {
      ctx.font = font(C.chapterSize, 500);
      var cw = ctx.measureText(post.chapter.code).width;
      var cx = x + w - C.padX;
      ctx.fillStyle = C.chapterColor;
      ctx.textAlign = 'left';
      ctx.fillText(post.chapter.code, cx - cw, by + C.nameLH / 2);
      ctx.drawImage(assets.unlock, cx - cw - 6 - C.chapterIcon, by + C.nameLH / 2 - C.chapterIcon / 2, C.chapterIcon, C.chapterIcon);
    }

    // handle
    var hy = by + C.nameLH + C.handleTop;
    ctx.fillStyle = C.handleColor;
    ctx.font = font(C.handleSize, 400);
    ctx.fillText(ellipsize(ctx, '@' + (post.handle || ''), L.bodyW), bx, hy + C.handleLH / 2);

    var ty = hy + C.handleLH;

    // text
    if (L.textLines.length) {
      ty += C.textTop;
      ctx.fillStyle = C.textColor;
      ctx.font = font(C.textSize, 400);
      for (var i = 0; i < L.textLines.length; i++) {
        ctx.fillText(L.textLines[i], bx, ty + i * C.textLH + C.textLH / 2);
      }
      ty += L.textLines.length * C.textLH;
    }

    // image
    if (assets.image) {
      ty += C.imgTopGap;
      ctx.save();
      ctx.beginPath();
      if (ctx.roundRect) ctx.roundRect(bx, ty, L.imgW, L.imgH, 2);
      else ctx.rect(bx, ty, L.imgW, L.imgH);
      ctx.clip();
      ctx.drawImage(assets.image, bx, ty, L.imgW, L.imgH);
      ctx.restore();
      ty += L.imgH;
    }

    // actions
    ty += C.actTop;
    var actY = ty;
    ctx.fillStyle = C.actColor;
    ctx.font = font(C.actCountSize, C.actCountWeight);

    var handleX = bx;
    if (assets.repost) {
      ctx.drawImage(assets.repost, handleX, actY + (C.actIconH - C.actIconH) / 2, C.repostIconW, C.actIconH);
      handleX += C.repostIconW + C.actInner;
      var rt = String(post.reposts == null ? 0 : post.reposts);
      ctx.fillText(rt, handleX, actY + C.actIconH / 2);
      handleX += ctx.measureText(rt).width + C.actBetween;
    }
    if (assets.like) {
      ctx.drawImage(assets.like, handleX, actY, C.actIconW, C.actIconH);
      handleX += C.actIconW + C.actInner;
      ctx.fillText(String(post.likes == null ? 0 : post.likes), handleX, actY + C.actIconH / 2);
    }
  }

  async function buildAssets(post) {
    var iconColor = C.actColor;
    var ps = [
      iconReady('repost', iconColor),
      iconReady('like', iconColor),
      iconReady('unlock', '#20262e'),
      iconReady('reply', '#93a0b0')
    ];
    if (post.verified) ps.push(iconReady('official', '#5599ff'));
    var imgs = await Promise.all([
      loadImage(post.avatar && post.avatar.src),
      loadImage(post.image && post.image.src)
    ]);
    var icons = await Promise.all(ps);
    return {
      avatar: imgs[0],
      image: imgs[1],
      repost: icons[0],
      like: icons[1],
      unlock: icons[2],
      caret: icons[3],
      badge: post.verified ? icons[4] : null
    };
  }

  async function renderPost(post) {
    await document.fonts.ready;
    var assets = await buildAssets(post);
    var probe = document.createElement('canvas').getContext('2d');
    var L = layout(probe, post, assets, C.width);

    var canvas = document.createElement('canvas');
    canvas.width = (C.width + MARGIN * 2) * SCALE;
    canvas.height = (L.cardH + MARGIN * 2) * SCALE;
    var ctx = canvas.getContext('2d');
    ctx.scale(SCALE, SCALE);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    drawCard(ctx, post, MARGIN, MARGIN, L, assets, 0);
    return canvas;
  }

  async function renderStrip(posts) {
    await document.fonts.ready;
    var probe = document.createElement('canvas').getContext('2d');
    var byId = {};
    posts.forEach(function (p) { byId[p.id] = p; });

    function depthOf(p) {
      var d = 0, cur = p, seen = {};
      while (cur && cur.replyTo && d <= 3) {
        if (seen[cur.id]) break;
        seen[cur.id] = 1;
        var parent = byId[cur.replyTo];
        if (!parent) break;
        d += 1;
        cur = parent;
      }
      return Math.min(d, 2);
    }

    var rows = [];
    var maxDepth = 0;
    for (var i = 0; i < posts.length; i++) {
      var assets = await buildAssets(posts[i]);
      var depth = depthOf(posts[i]);
      var width = C.width - depth * C.indent;
      var L = layout(probe, posts[i], assets, width);
      maxDepth = Math.max(maxDepth, depth);
      rows.push({ post: posts[i], assets: assets, L: L, depth: depth });
    }
    var totalH = MARGIN * 2 + rows.reduce(function (s, r) { return s + r.L.cardH; }, 0) +
      GAP * Math.max(0, rows.length - 1);

    var canvas = document.createElement('canvas');
    canvas.width = (C.width + MARGIN * 2) * SCALE;
    canvas.height = totalH * SCALE;
    var ctx = canvas.getContext('2d');
    ctx.scale(SCALE, SCALE);
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    var y = MARGIN;
    for (var j = 0; j < rows.length; j++) {
      drawCard(ctx, rows[j].post, MARGIN + rows[j].depth * C.indent, y, rows[j].L, rows[j].assets, rows[j].depth);
      y += rows[j].L.cardH + GAP;
    }
    return canvas;
  }

  function save(canvas, filename) {
    canvas.toBlob(function (blob) {
      if (!blob) return;
      var url = URL.createObjectURL(blob);
      var a = document.createElement('a');
      a.href = url;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
    }, 'image/png');
  }

  window.FLExport = {
    renderPost: renderPost,
    renderStrip: renderStrip,
    save: save
  };
})();
