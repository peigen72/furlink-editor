/* ==========================================================================
   icons.js - FruLink UI marks + the card's shared metrics.

   The five icons are the wiki's own SVG files (SNS_Like_Icon, SNS_Repost_Icon,
   SNS_Reply_Icon, SNS_Official_Icon, Unlock_Icon), inlined so that both the
   DOM and the canvas exporter can paint them in any colour without a network
   request - index.html also works when opened straight from disk.

   CARD is the single source of truth for the exported image. styles.css mirrors
   the same numbers as literal px; keep the two in step.
   ========================================================================== */
(function () {
  'use strict';

  var TPL = {
    like: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 30 30">' +
      '<path d="m15,7 c13,-11,20,12,0,18 m0,-18 c-13,-11 -20,12 0,18" fill="none"' +
      ' stroke="{c}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"/></svg>',

    repost: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 270 330">' +
      '<path fill="{c}" d="M 0,200 H 30 V 130 A 50,50 0 0 1 80,80 H 140 L 100,130 H 130 L 182,65' +
      ' 130,0 H 100 L 140,50 H 80 A 80,80 0 0 0 0,130 Z"/>' +
      '<path fill="{c}" d="M270,130 H240 V200 A50,50,0,0,1,190,250 H130 L170,200 H140 L88,265' +
      ' L140,330 H170 L130,280 H190 A80,80,0,0,0,270,200 Z"/></svg>',

    reply: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 20">' +
      '<path fill="{c}" d="M3,19 L16,6 L29,19 L32,16 L16,0 L0,16 Z"/></svg>',

    unlock: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 20">' +
      '<path fill="{c}" d="M15 8V5s0-5-5-5a4.63 4.63 0 0 0-4.88 4h2C7.31 2.93 8 2 10 2c3 0 3 2' +
      ' 3 3.5V8H3.93A1.93 1.93 0 0 0 2 9.93v8.15A1.93 1.93 0 0 0 3.93 20h12.14A1.93 1.93 0 0 0' +
      ' 18 18.07V9.93A1.93 1.93 0 0 0 16.07 8zm-5 8a2 2 0 1 1 2-2 2 2 0 0 1-2 2"/></svg>',

    official: '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">' +
      '<path fill="#5599ff" d="M 5.8404615,26.159539 Q -2.964472,23.811556 1.5508785,16' +
      ' -3.0096255,8.1252289 5.8404615,5.8404615 8.1884438,-2.964472 16,1.5508785 23.874772,-3.0096255' +
      ' 26.159539,5.8404615 34.964472,8.1884438 30.449122,16 35.009626,23.874771 26.159539,26.159539' +
      ' 23.811557,34.964472 16,30.449122 8.1252289,35.009626 5.8404615,26.159539 Z"/>' +
      '<path fill="#ffffff" d="M 10 14 L 15 19 L 24 10 L 26 12 L 15 23 L 8 16"/></svg>'
  };

  var cache = {};

  function iconURL(name, color) {
    var key = name + '|' + (color || '');
    if (cache[key]) return cache[key];
    var svg = (TPL[name] || '').replace(/\{c\}/g, color || '#000000');
    var url = 'data:image/svg+xml,' + encodeURIComponent(svg);
    cache[key] = url;
    return url;
  }

  /* A cached <img> per (name, colour) so the exporter can draw immediately
     once the SVG data URI has decoded. */
  var imgCache = {};
  function iconImage(name, color) {
    var key = name + '|' + (color || '');
    if (imgCache[key]) return imgCache[key];
    var img = new Image();
    img.decoding = 'sync';
    img.src = iconURL(name, color);
    imgCache[key] = img;
    return img;
  }

  var CARD = {
    width: 600,
    padX: 24,
    padTop: 20,
    padBottom: 18,
    radius: 8,
    indent: 28,

    avatar: 64,
    gap: 16,

    nameSize: 19, nameLH: 26, nameWeight: 700,
    badge: 17,

    handleSize: 15, handleLH: 20, handleTop: 2,
    handleColor: '#6f7884',

    textSize: 16, textLH: 25, textTop: 10,
    textColor: '#2b323b',

    imgMaxW: 216, imgMaxH: 300, imgTop: 12, imgTopGap: 12,

    chapterSize: 15, chapterIcon: 17, chapterColor: '#20262e',

    actTop: 14,
    actIconH: 22, actIconW: 22, repostIconW: 18,
    actInner: 8, actBetween: 28,
    actCountSize: 15, actCountWeight: 700,
    actColor: '#88bbee',

    borderW: 1,
    border: '#ececec',
    surface: '#ffffff'
  };

  CARD.bodyX = CARD.borderW + CARD.padX + CARD.avatar + CARD.gap;
  CARD.bodyW = CARD.width - CARD.bodyX - CARD.padX - CARD.borderW;

  window.FL = window.FL || {};
  window.FL.iconURL = iconURL;
  window.FL.iconImage = iconImage;
  window.FL.CARD = CARD;
})();

