/* ==========================================================================
   app.js — state, i18n, the editor form, the live preview, and the wiring.
   No framework, no build step: this file is what GitHub Pages serves.
   ========================================================================== */
(function () {
  'use strict';

  var FL = window.FL;
  var C = FL.CARD;
  var STORE = 'furlink.workbench.v1';

  /* ------------------------------------------------------------------ i18n */

  var I18N = {
    zh: {
      'app.scope': '推文编辑台',
      'mode.group': '编辑模式切换',
      'mode.edit': '编辑',
      'mode.view': '观赏',
      'export.one': '导出图片',
      'export.all': '导出全部',
      'export.scope': '当前 {n}',
      'editor.title': '推文编辑',
      'editor.status': '第 {i} / {total} 条 · 草稿存在本机',
      'editor.none': '还没有推文',
      'editor.empty.title': '创建第一条推文',
      'editor.empty.body': '头像、正文、图片和互动数据都能在创建后调整。',
      'editor.empty.cta': '创建新推文',
      'preview.title': '预览',
      'preview.count': '{n} 条',
      'preview.empty.title': '当前工作台没有内容',
      'preview.empty.body': '新建一条推文，这里就会出现它的样子。',
      'preview.empty.link': '去创建新推文',
      'lbl.post': '选择推文',
      'act.new': '新建',
      'act.duplicate': '复制',
      'act.up': '上移',
      'act.down': '下移',
      'act.delete': '删除',
      'act.deleteConfirm': '确认删除',
      'lbl.avatar': '头像',
      'avatar.import': '导入',
      'lbl.name': '昵称',
      'name.placeholder': '请输入文本',
      'lbl.verified': '官方认证',
      'lbl.handle': 'ID',
      'lbl.text': '正文',
      'text.placeholder': '写点什么…',
      'lbl.image': '推文图片',
      'image.add': '添加',
      'image.replace': '更换',
      'image.remove': '移除',
      'image.none': '未添加图片',
      'lbl.stats': '互动数据',
      'lbl.likes': '点赞',
      'lbl.reposts': '转发',
      'lbl.options': '展示选项',
      'lbl.chapter': '解锁章节',
      'lbl.chapterHint': '在推文右上角显示章节号，默认关闭。',
      'lbl.chapterCode': '章节号',
      'lbl.replyTo': '回复对象',
      'lbl.replyToHint': '选一条更早的推文，这条就缩进到它下面；再往下一层就是二级回复。',
      'replyTo.none': '独立推文（不回复）',
      'toast.exported': '已导出 PNG',
      'toast.duplicated': '已复制',
      'toast.deleted': '已删除',
      'toast.quota': '图片较大，草稿没能存进本机',
      'toast.exportFail': '导出失败：直接双击打开文件时，浏览器会禁止把本地图片画进画布。请用本地服务器或线上版本。',
      'preset.name': '请输入文本',
      'preset.handle': 'Please_write_id_here',
      'preset.text': '这是一条新的推文',
      'preset.chapter': 'S2V0C1E10',
      'a11y.avatar': '默认头像 {n}',
      'a11y.avatarSpecial': '预设头像'
    },
    en: {
      'app.scope': 'Post workbench',
      'mode.group': 'Editor mode',
      'mode.edit': 'Edit',
      'mode.view': 'View',
      'export.one': 'Export image',
      'export.all': 'Export all',
      'export.scope': 'Current {n}',
      'editor.title': 'Post editor',
      'editor.status': 'Post {i} of {total} · Draft saved on this device',
      'editor.none': 'No posts yet',
      'editor.empty.title': 'Create the first post',
      'editor.empty.body': 'Avatar, text, image and engagement stay editable afterwards.',
      'editor.empty.cta': 'Create a post',
      'preview.title': 'Preview',
      'preview.count': '{n} posts',
      'preview.empty.title': 'Nothing on this workbench',
      'preview.empty.body': 'Create a post and its card shows up here.',
      'preview.empty.link': 'Go create a post',
      'lbl.post': 'Post',
      'act.new': 'New',
      'act.duplicate': 'Duplicate',
      'act.up': 'Move up',
      'act.down': 'Move down',
      'act.delete': 'Delete',
      'act.deleteConfirm': 'Confirm delete',
      'lbl.avatar': 'Avatar',
      'avatar.import': 'Import',
      'lbl.name': 'Name',
      'name.placeholder': 'Enter text',
      'lbl.verified': 'Verified',
      'lbl.handle': 'ID',
      'lbl.text': 'Post text',
      'text.placeholder': 'Say something…',
      'lbl.image': 'Post image',
      'image.add': 'Add',
      'image.replace': 'Replace',
      'image.remove': 'Remove',
      'image.none': 'No image',
      'lbl.stats': 'Engagement',
      'lbl.likes': 'Likes',
      'lbl.reposts': 'Reposts',
      'lbl.options': 'Display options',
      'lbl.chapter': 'Unlocked chapter',
      'lbl.chapterHint': 'Shows the chapter code at the top right. Off by default.',
      'lbl.chapterCode': 'Chapter code',
      'lbl.replyTo': 'Reply to',
      'lbl.replyToHint': 'Pick an earlier post and this one nests under it. Nest once more for a second-level reply.',
      'replyTo.none': 'Standalone post',
      'toast.exported': 'PNG saved',
      'toast.duplicated': 'Duplicated',
      'toast.deleted': 'Deleted',
      'toast.quota': 'Draft too large to save on this device',
      'toast.exportFail': 'Export blocked: opening the file directly makes the browser refuse local images on a canvas. Serve the page over http instead.',
      'preset.name': 'Enter text',
      'preset.handle': 'Please_write_id_here',
      'preset.text': 'This is a new post',
      'preset.chapter': 'S2V0C1E10',
      'a11y.avatar': 'Default avatar {n}',
      'a11y.avatarSpecial': 'Preset avatar'
    }
  };

  var AVATARS = [
    { key: 'SNS_Profile_Icon_001', src: 'assets/avatars/SNS_Profile_Icon_001.png', label: '默认头像 1' },
    { key: 'SNS_Profile_Icon_003', src: 'assets/avatars/SNS_Profile_Icon_003.png', label: '默认头像 2' },
    { key: 'SNS_Profile_Icon_004', src: 'assets/avatars/SNS_Profile_Icon_004.png', label: '默认头像 3' },
    { key: 'SNS_Profile_Icon_005', src: 'assets/avatars/SNS_Profile_Icon_005.png', label: '默认头像 4' },
    { key: '一无所有', src: 'assets/avatars/一无所有.png', label: '一无所有' },
    { key: '格黑娜跑团', src: 'assets/avatars/格黑娜跑团.png', label: '格黑娜跑团' },
    { key: '涩谷和牛店', src: 'assets/avatars/涩谷和牛店.png', label: '涩谷和牛店' }
  ];

  /* ----------------------------------------------------------------- state */

  var state = {
    lang: 'zh',
    mode: 'edit',
    posts: [],
    selectedId: null
  };

  var saveTimer = null;
  var deleteTimer = null;

  function t(key, vars) {
    var table = I18N[state.lang] || I18N.zh;
    var s = table[key] != null ? table[key] : (I18N.zh[key] != null ? I18N.zh[key] : key);
    if (vars) {
      Object.keys(vars).forEach(function (k) {
        s = s.replace(new RegExp('\\{' + k + '\\}', 'g'), String(vars[k]));
      });
    }
    return s;
  }

  function uid() {
    return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }

  function pad2(n) { return n < 10 ? '0' + n : String(n); }

  function num(v) {
    var n = parseInt(v, 10);
    return isNaN(n) || n < 0 ? 0 : n;
  }

  function selectedIndex() {
    for (var i = 0; i < state.posts.length; i++) {
      if (state.posts[i].id === state.selectedId) return i;
    }
    return -1;
  }

  function currentPost() {
    var i = selectedIndex();
    return i < 0 ? null : state.posts[i];
  }

  /* ------------------------------------------------------------- persistence */

  function load() {
    try {
      var raw = localStorage.getItem(STORE);
      if (!raw) return;
      var data = JSON.parse(raw);
      if (!data || !Array.isArray(data.posts)) return;
      state.posts = data.posts.filter(function (p) { return p && p.id; }).map(function (p, i, arr) {
        /* drafts from before nesting existed stored `reply: true` */
        if (p.reply === true && !p.replyTo && i > 0) p.replyTo = arr[i - 1].id;
        return normalize(p);
      });
      state.selectedId = data.selectedId || (state.posts[0] && state.posts[0].id) || null;
      if (data.lang === 'en' || data.lang === 'zh') state.lang = data.lang;
      if (state.posts.length && selectedIndex() < 0) state.selectedId = state.posts[0].id;
    } catch (e) { /* a broken draft is not worth a crash */ }
  }

  function normalize(p) {
    return {
      id: p.id || uid(),
      name: typeof p.name === 'string' ? p.name : '',
      handle: typeof p.handle === 'string' ? p.handle.replace(/^@+/, '') : '',
      verified: !!p.verified,
      avatar: p.avatar && p.avatar.src ? { key: p.avatar.key || null, src: p.avatar.src } : { key: AVATARS[0].key, src: AVATARS[0].src },
      text: typeof p.text === 'string' ? p.text : '',
      image: p.image && p.image.src ? { src: p.image.src } : null,
      likes: num(p.likes),
      reposts: num(p.reposts),
      chapter: p.chapter && p.chapter.enabled
        ? { enabled: true, code: String(p.chapter.code || t('preset.chapter')) }
        : { enabled: false, code: String((p.chapter && p.chapter.code) || 'S2V0C1E10') },
      replyTo: typeof p.replyTo === 'string' && p.replyTo ? p.replyTo : null
    };
  }

  /* --------------------------------------------------------- reply nesting */

  var MAX_DEPTH = 2; /* root → reply → reply to that reply, as FruLink shows it */

  function findPost(id) {
    for (var i = 0; i < state.posts.length; i++) {
      if (state.posts[i].id === id) return state.posts[i];
    }
    return null;
  }

  function depthOf(post) {
    var d = 0;
    var cur = post;
    var seen = {};
    while (cur && cur.replyTo && d <= MAX_DEPTH + 1) {
      if (seen[cur.id]) break;
      seen[cur.id] = 1;
      var parent = findPost(cur.replyTo);
      if (!parent) break;
      d += 1;
      cur = parent;
    }
    return Math.min(d, MAX_DEPTH);
  }

  function hasAncestor(post, ancestorId) {
    var cur = post;
    var seen = {};
    while (cur && cur.replyTo) {
      if (seen[cur.id]) return false;
      seen[cur.id] = 1;
      if (cur.replyTo === ancestorId) return true;
      cur = findPost(cur.replyTo);
    }
    return false;
  }

  /* every post that may legally become this post's parent: not itself, not one
     of its own replies, not already at the deepest level */
  function replyTargets(post) {
    var selfIdx = state.posts.indexOf(post);
    return state.posts.filter(function (cand) {
      if (cand.id === post.id) return false;
      if (hasAncestor(cand, post.id)) return false;
      if (depthOf(cand) >= MAX_DEPTH) return false;
      return state.posts.indexOf(cand) < selfIdx;
    });
  }

  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(function () {
      try {
        localStorage.setItem(STORE, JSON.stringify({
          posts: state.posts,
          selectedId: state.selectedId,
          lang: state.lang
        }));
      } catch (e) {
        toast(t('toast.quota'));
      }
    }, 260);
  }

  /* ------------------------------------------------------------------ dom */

  var stage = document.getElementById('stage');
  var editorBody = document.getElementById('editorBody');
  var editorSub = document.getElementById('editorSub');
  var previewCount = document.getElementById('previewCount');
  var workbench = document.getElementById('workbench');
  var previewPane = document.getElementById('previewPane');
  var exportTop = document.getElementById('exportTop');
  var exportInline = document.getElementById('exportInline');
  var exportScopeTop = document.getElementById('exportScopeTop');
  var exportScopeInline = document.getElementById('exportScopeInline');
  var toastEl = document.getElementById('toast');
  var modeSwitch = document.getElementById('modeSwitch');

  var mobileMQ = window.matchMedia('(max-width: 899px)');
  var reduceMQ = window.matchMedia('(prefers-reduced-motion: reduce)');

  function isMobile() { return mobileMQ.matches; }

  var toastTimer = null;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add('is-on');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.classList.remove('is-on'); }, 2000);
  }

  /* ------------------------------------------------------------- rendering */

  var ICON_LIKE = FL.iconURL('like', C.actColor);
  var ICON_REPOST = FL.iconURL('repost', C.actColor);
  var ICON_BADGE = FL.iconURL('official', '#5599ff');
  var ICON_UNLOCK = FL.iconURL('unlock', '#20262e');
  var ICON_REPLY = FL.iconURL('reply', '#b9c6d4');

  function postHTML(p, i) {
    var chapter = p.chapter && p.chapter.enabled && p.chapter.code
      ? '<div class="card__chapter"><img src="' + ICON_UNLOCK + '" alt="">' + esc(p.chapter.code) + '</div>'
      : '';

    var text = p.text && p.text.trim()
      ? '<div class="card__text">' + esc(p.text) + '</div>'
      : '';

    var image = p.image && p.image.src
      ? '<div class="card__img"><img src="' + esc(p.image.src) + '" alt=""></div>'
      : '';

    var depth = depthOf(p);
    var cls = 'post' + (depth ? ' post--reply' : '') + (p.id === state.selectedId ? ' is-selected' : '');

    return '' +
      '<div class="' + cls + '" data-post="' + esc(p.id) + '" style="--depth:' + depth + '">' +
        '<div class="post__num" aria-hidden="true">#' + pad2(i + 1) + '</div>' +
        '<article class="card" data-card>' +
          (depth ? '<img class="card__replymark" src="' + ICON_REPLY + '" alt="">' : '') +
          '<div class="card__inner">' +
            '<div class="card__avatar"><img src="' + esc(p.avatar.src) + '" alt=""></div>' +
            '<div class="card__body">' +
              '<div class="card__top">' +
                '<div class="card__name"><span class="card__nametext">' + esc(p.name || ' ') + '</span>' +
                  (p.verified ? '<img src="' + ICON_BADGE + '" alt="">' : '') +
                '</div>' +
                chapter +
              '</div>' +
              '<div class="card__handle">@' + esc(p.handle) + '</div>' +
              text + image +
              '<div class="card__actions">' +
                '<div class="card__act card__act--repost"><img src="' + ICON_REPOST + '" alt=""><span>' + num(p.reposts) + '</span></div>' +
                '<div class="card__act card__act--like"><img src="' + ICON_LIKE + '" alt=""><span>' + num(p.likes) + '</span></div>' +
              '</div>' +
            '</div>' +
          '</div>' +
        '</article>' +
      '</div>';
  }

  function renderPreview() {
    stage.classList.toggle('is-empty', state.posts.length === 0);
    if (!state.posts.length) {
      stage.innerHTML =
        '<div class="stage__empty">' +
          '<h3>' + t('preview.empty.title') + '</h3>' +
          '<p>' + t('preview.empty.body') + ' <button type="button" class="linkish" data-act="create">' + t('preview.empty.link') + '</button></p>' +
        '</div>';
    } else {
      var html = state.posts.map(postHTML).join('');
      stage.innerHTML = '<div class="feed">' + html + '</div>';
    }
    previewCount.textContent = state.posts.length ? t('preview.count', { n: state.posts.length }) : '';
  }

  function renderEditor() {
    var i = selectedIndex();
    var p = currentPost();

    if (!p) {
      editorBody.innerHTML =
        '<div class="empty">' +
          '<h3>' + t('editor.empty.title') + '</h3>' +
          '<p>' + t('editor.empty.body') + '</p>' +
          '<button type="button" class="btn btn--primary" data-act="create" data-k="create">' + t('editor.empty.cta') + '</button>' +
        '</div>';
      editorSub.textContent = t('editor.none');
      return;
    }

    editorSub.textContent = t('editor.status', { i: i + 1, total: state.posts.length });

    var options = state.posts.map(function (post, idx) {
      var label = '#' + pad2(idx + 1) + ' · ' + (post.name || '—').slice(0, 18);
      return '<option value="' + esc(post.id) + '"' + (post.id === p.id ? ' selected' : '') + '>' + esc(label) + '</option>';
    }).join('');

    var avatarTiles = AVATARS.map(function (a, idx) {
      var on = p.avatar && p.avatar.key === a.key && p.avatar.src === a.src;
      return '<button type="button" class="av' + (on ? ' is-on' : '') + '" data-avatar="' + idx + '" ' +
        'aria-pressed="' + (on ? 'true' : 'false') + '" title="' + esc(a.label) + '" aria-label="' + esc(a.label) + '">' +
        '<img src="' + esc(a.src) + '" alt=""></button>';
    }).join('');

    var isCustom = p.avatar && !p.avatar.key;
    avatarTiles += '<button type="button" class="av av--import' + (isCustom ? ' is-on' : '') + '" data-act="import-avatar" ' +
      'title="' + t('avatar.import') + '" aria-label="' + t('avatar.import') + '">' +
      (isCustom ? '<img src="' + esc(p.avatar.src) + '" alt="">' : '＋') + '</button>';

    var media = p.image && p.image.src
      ? '<div class="media">' +
          '<div class="media__thumb"><img src="' + esc(p.image.src) + '" alt=""></div>' +
          '<div class="media__side">' +
            '<button type="button" class="btn btn--sm" data-act="pick-image" data-k="pickimage">' + t('image.replace') + '</button>' +
            '<button type="button" class="btn btn--sm btn--danger" data-act="remove-image">' + t('image.remove') + '</button>' +
          '</div>' +
        '</div>'
      : '<div class="media">' +
          '<button type="button" class="media__drop" data-act="pick-image" data-k="pickimage">' +
            '<span aria-hidden="true">＋</span><span>' + t('image.add') + '</span>' +
          '</button>' +
          '<div class="media__side"><span class="media__meta">' + t('image.none') + '</span></div>' +
        '</div>';

    editorBody.innerHTML = '' +
      '<div class="grp">' +
        '<div class="grp__head"><span class="lbl">' + t('lbl.post') + '</span></div>' +
        '<div class="row">' +
          '<select class="select" data-k="select" aria-label="' + t('lbl.post') + '">' + options + '</select>' +
          '<button type="button" class="btn btn--sm" data-act="create" data-k="new">' + t('act.new') + '</button>' +
        '</div>' +
        '<div class="row" style="margin-top:7px;gap:6px">' +
          '<button type="button" class="btn btn--sm btn--ghost" data-act="duplicate">' + t('act.duplicate') + '</button>' +
          '<button type="button" class="btn btn--sm btn--ghost" data-act="up"' + (i === 0 ? ' disabled' : '') + '>' + t('act.up') + '</button>' +
          '<button type="button" class="btn btn--sm btn--ghost" data-act="down"' + (i === state.posts.length - 1 ? ' disabled' : '') + '>' + t('act.down') + '</button>' +
          '<button type="button" class="btn btn--sm btn--danger" data-act="delete" style="margin-left:auto">' + t('act.delete') + '</button>' +
        '</div>' +
      '</div>' +

      '<div class="grp">' +
        '<div class="grp__head"><span class="lbl">' + t('lbl.avatar') + '</span></div>' +
        '<div class="avatars">' + avatarTiles + '</div>' +
      '</div>' +

      '<div class="grp">' +
        '<div class="grp__head"><span class="lbl">' + t('lbl.name') + '</span></div>' +
        '<div class="row">' +
          '<input class="input" type="text" data-k="name" maxlength="48" value="' + esc(p.name) + '" placeholder="' + t('name.placeholder') + '" aria-label="' + t('lbl.name') + '">' +
          '<button type="button" class="badge-toggle" data-act="toggle-verified" data-k="verified" ' +
            'aria-pressed="' + (p.verified ? 'true' : 'false') + '" aria-label="' + t('lbl.verified') + '" title="' + t('lbl.verified') + '">' +
            '<img src="' + ICON_BADGE + '" alt=""></button>' +
        '</div>' +
      '</div>' +

      '<div class="grp">' +
        '<div class="grp__head"><span class="lbl">' + t('lbl.handle') + '</span></div>' +
        '<div class="prefixed"><span aria-hidden="true">@</span>' +
          '<input class="input" type="text" data-k="handle" maxlength="32" value="' + esc(p.handle) + '" placeholder="Please_write_id_here" aria-label="' + t('lbl.handle') + '">' +
        '</div>' +
      '</div>' +

      '<div class="grp">' +
        '<div class="grp__head"><span class="lbl">' + t('lbl.text') + '</span></div>' +
        '<textarea class="area" data-k="text" maxlength="600" placeholder="' + t('text.placeholder') + '" aria-label="' + t('lbl.text') + '">' + esc(p.text) + '</textarea>' +
      '</div>' +

      '<div class="grp">' +
        '<div class="grp__head"><span class="lbl">' + t('lbl.image') + '</span></div>' +
        media +
      '</div>' +

      '<div class="grp">' +
        '<div class="grp__head"><span class="lbl">' + t('lbl.stats') + '</span></div>' +
        '<div class="stats">' +
          '<label class="stat"><span class="lbl">' + t('lbl.likes') + '</span>' +
            '<input class="input" type="number" min="0" step="1" inputmode="numeric" data-k="likes" value="' + num(p.likes) + '"></label>' +
          '<label class="stat"><span class="lbl">' + t('lbl.reposts') + '</span>' +
            '<input class="input" type="number" min="0" step="1" inputmode="numeric" data-k="reposts" value="' + num(p.reposts) + '"></label>' +
        '</div>' +
      '</div>' +

      '<div class="grp opts">' +
        '<div class="grp__head"><span class="lbl">' + t('lbl.options') + '</span></div>' +
        '<div class="opt">' +
          '<div><div class="opt__label">' + t('lbl.chapter') + '</div>' +
            '<div class="opt__sub">' + t('lbl.chapterHint') + '</div></div>' +
          '<button type="button" class="switch" role="switch" data-act="toggle-chapter" data-k="chapter" aria-checked="' + (p.chapter.enabled ? 'true' : 'false') + '" aria-label="' + t('lbl.chapter') + '"></button>' +
        '</div>' +
        (p.chapter.enabled
          ? '<input class="input" type="text" data-k="code" maxlength="18" value="' + esc(p.chapter.code) + '" placeholder="S2V0C1E10" aria-label="' + t('lbl.chapterCode') + '" style="margin-top:6px">'
          : '') +
        '<div class="opt" style="margin-top:4px">' +
          '<div><div class="opt__label">' + t('lbl.replyTo') + '</div>' +
            '<div class="opt__sub">' + t('lbl.replyToHint') + '</div></div>' +
        '</div>' +
        '<select class="select" data-k="replyTo" aria-label="' + t('lbl.replyTo') + '" style="margin-top:6px">' +
          '<option value=""' + (p.replyTo ? '' : ' selected') + '>' + t('replyTo.none') + '</option>' +
          replyTargets(p).map(function (cand) {
            var idx = state.posts.indexOf(cand) + 1;
            return '<option value="' + esc(cand.id) + '"' + (p.replyTo === cand.id ? ' selected' : '') + '>' +
              '#' + pad2(idx) + ' · ' + esc((cand.name || '—').slice(0, 16)) + '</option>';
          }).join('') +
        '</select>' +
      '</div>';
  }

  function renderStatic() {
    document.documentElement.lang = state.lang === 'en' ? 'en' : 'zh-CN';
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n]'), function (el) {
      el.textContent = t(el.getAttribute('data-i18n'));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-aria]'), function (el) {
      el.setAttribute('aria-label', t(el.getAttribute('data-i18n-aria')));
    });
    Array.prototype.forEach.call(document.querySelectorAll('[data-i18n-title]'), function (el) {
      el.setAttribute('title', t(el.getAttribute('data-i18n-title')));
    });
    Array.prototype.forEach.call(modeSwitch.querySelectorAll('.seg__btn'), function (b) {
      var on = b.getAttribute('data-mode') === state.mode;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    Array.prototype.forEach.call(document.querySelectorAll('.lang__btn'), function (b) {
      var on = b.getAttribute('data-lang') === state.lang;
      b.classList.toggle('is-on', on);
      b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
  }

  function updateChrome() {
    document.documentElement.setAttribute('data-mode', state.mode);

    var showExport = state.mode === 'view';
    exportTop.hidden = !(showExport && !isMobile());
    exportInline.hidden = !(showExport && isMobile());

    var i = selectedIndex();
    var label = i >= 0 ? '#' + pad2(i + 1) : '#—';
    exportScopeTop.textContent = t('export.scope', { n: label });
    exportScopeInline.textContent = t('export.scope', { n: label });
  }

  function renderAll(opts) {
    renderStatic();
    renderPreview();
    renderEditor();
    updateChrome();
    if (opts && opts.focusKey) {
      var el = editorBody.querySelector('[data-k="' + opts.focusKey + '"]');
      if (el) el.focus({ preventScroll: true });
    }
  }

  function refreshPreviewAndChrome() {
    renderPreview();
    updateChrome();
  }

  /* ------------------------------------------------------------- scrolling */

  function scrollToPost(id, smooth) {
    var el = stage.querySelector('[data-post="' + id + '"]');
    if (!el) return;
    var stageRect = stage.getBoundingClientRect();
    var elRect = el.getBoundingClientRect();
    var top = stage.scrollTop + (elRect.top - stageRect.top) - 8;
    stage.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduceMQ.matches ? 'smooth' : 'auto' });
  }

  function scrollPageToPreview(smooth) {
    if (!isMobile()) return;
    var top = previewPane.getBoundingClientRect().top + window.pageYOffset - 8;
    window.scrollTo({ top: Math.max(0, top), behavior: smooth && !reduceMQ.matches ? 'smooth' : 'auto' });
  }

  function revealPost(id, smooth) {
    /* setTimeout, not rAF: a background tab never fires rAF and the post would
       silently stay out of view. The DOM is already painted by now. */
    setTimeout(function () {
      if (isMobile()) scrollPageToPreview(smooth);
      scrollToPost(id, smooth);
    }, 0);
  }

  /* --------------------------------------------------------------- actions */

  function ensureEditMode() {
    if (state.mode === 'view') setMode('edit');
  }

  function createPost() {
    ensureEditMode();
    var p = normalize({
      id: uid(),
      name: t('preset.name'),
      handle: t('preset.handle'),
      text: t('preset.text'),
      chapter: { enabled: false, code: t('preset.chapter') }
    });
    state.posts.push(p);
    state.selectedId = p.id;
    save();
    renderAll({ focusKey: 'name' });
    revealPost(p.id, true);
  }

  function duplicatePost() {
    var p = currentPost();
    if (!p) return;
    var copy = normalize(JSON.parse(JSON.stringify(p)));
    copy.id = uid();
    var i = selectedIndex();
    state.posts.splice(i + 1, 0, copy);
    state.selectedId = copy.id;
    save();
    renderAll();
    revealPost(copy.id, true);
    toast(t('toast.duplicated'));
  }

  function deletePost(btn) {
    var p = currentPost();
    if (!p) return;
    if (!btn.classList.contains('is-armed')) {
      btn.classList.add('is-armed');
      btn.textContent = t('act.deleteConfirm');
      clearTimeout(deleteTimer);
      deleteTimer = setTimeout(function () {
        btn.classList.remove('is-armed');
        btn.textContent = t('act.delete');
      }, 3200);
      return;
    }
    clearTimeout(deleteTimer);
    var i = selectedIndex();
    var goneId = p.id;
    var goneParent = p.replyTo;
    state.posts.splice(i, 1);
    /* replies to a deleted post move up to its own parent, so the chain holds */
    state.posts.forEach(function (other) {
      if (other.replyTo === goneId) other.replyTo = goneParent;
    });
    state.selectedId = state.posts.length
      ? state.posts[Math.min(i, state.posts.length - 1)].id
      : null;
    save();
    renderAll();
    toast(t('toast.deleted'));
  }

  function movePost(dir) {
    var i = selectedIndex();
    var j = i + dir;
    if (i < 0 || j < 0 || j >= state.posts.length) return;
    var tmp = state.posts[i];
    state.posts[i] = state.posts[j];
    state.posts[j] = tmp;
    save();
    renderAll({ focusKey: dir < 0 ? 'up' : 'down' });
    revealPost(state.selectedId, false);
  }

  /* ------------------------------------------------------------- file input */

  var fileInput = null;
  function pickFile(accept) {
    return new Promise(function (resolve) {
      if (!fileInput) {
        fileInput = document.createElement('input');
        fileInput.type = 'file';
        fileInput.style.display = 'none';
        document.body.appendChild(fileInput);
      }
      fileInput.value = '';
      fileInput.accept = accept;
      var done = function () {
        fileInput.removeEventListener('change', onChange);
        var f = fileInput.files && fileInput.files[0];
        resolve(f || null);
      };
      var onChange = function () { done(); };
      fileInput.addEventListener('change', onChange);
      fileInput.click();
    });
  }

  function shrink(file, maxSide, square) {
    return new Promise(function (resolve, reject) {
      var url = URL.createObjectURL(file);
      var img = new Image();
      img.onload = function () {
        var sw = img.naturalWidth, sh = img.naturalHeight;
        var w, h, sx = 0, sy = 0;
        if (square) {
          var side = Math.min(sw, sh);
          sx = (sw - side) / 2;
          sy = (sh - side) / 2;
          sw = sh = side;
          w = h = Math.min(maxSide, side);
        } else {
          var scale = Math.min(1, maxSide / Math.max(sw, sh));
          w = Math.round(sw * scale);
          h = Math.round(sh * scale);
        }
        var canvas = document.createElement('canvas');
        canvas.width = w;
        canvas.height = h;
        var ctx = canvas.getContext('2d');
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        ctx.imageSmoothingQuality = 'high';
        ctx.drawImage(img, sx, sy, sw, sh, 0, 0, w, h);
        URL.revokeObjectURL(url);
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = function () {
        URL.revokeObjectURL(url);
        reject(new Error('decode failed'));
      };
      img.src = url;
    });
  }

  /* ---------------------------------------------------------------- export */

  var exporting = false;

  function setExportBusy(busy) {
    exporting = busy;
    Array.prototype.forEach.call(document.querySelectorAll('[data-act="export-one"],[data-act="export-all"]'), function (b) {
      b.disabled = busy;
    });
  }

  async function exportOne() {
    if (exporting) return;
    var p = currentPost() || state.posts[0];
    if (!p) return;
    setExportBusy(true);
    try {
      var canvas = await window.FLExport.renderPost(p);
      var i = state.posts.indexOf(p);
      window.FLExport.save(canvas, 'fruLink-post-' + pad2(i + 1) + '.png');
      toast(t('toast.exported'));
    } catch (e) {
      console.error(e);
      toast(t('toast.exportFail'));
    } finally {
      setExportBusy(false);
    }
  }

  async function exportAll() {
    if (exporting || !state.posts.length) return;
    setExportBusy(true);
    try {
      var canvas = await window.FLExport.renderStrip(state.posts);
      window.FLExport.save(canvas, 'fruLink-strip.png');
      toast(t('toast.exported'));
    } catch (e) {
      console.error(e);
      toast(t('toast.exportFail'));
    } finally {
      setExportBusy(false);
    }
  }

  /* ------------------------------------------------------------------ mode */

  function setMode(mode) {
    state.mode = mode === 'view' ? 'view' : 'edit';
    renderStatic();
    updateChrome();
    renderPreview();
  }

  function setLang(lang) {
    state.lang = lang === 'en' ? 'en' : 'zh';
    save();
    renderAll();
  }

  /* ---------------------------------------------------------------- events */

  modeSwitch.addEventListener('click', function (e) {
    var btn = e.target.closest('.seg__btn');
    if (!btn) return;
    setMode(btn.getAttribute('data-mode'));
  });

  document.querySelector('.lang').addEventListener('click', function (e) {
    var btn = e.target.closest('.lang__btn');
    if (!btn) return;
    setLang(btn.getAttribute('data-lang'));
  });

  stage.addEventListener('click', function (e) {
    if (e.target.closest('[data-act="create"]')) {
      createPost();
      return;
    }
    var post = e.target.closest('.post');
    if (!post) return;
    var id = post.getAttribute('data-post');
    if (state.selectedId === id) return;
    state.selectedId = id;
    save();
    if (state.mode === 'edit') {
      renderAll();
      revealPost(id, true);
    } else {
      updateChrome();
    }
  });

  editorBody.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act], [data-avatar]');
    if (!btn) return;
    var act = btn.getAttribute('data-act');

    if (btn.hasAttribute('data-avatar')) {
      var a = AVATARS[parseInt(btn.getAttribute('data-avatar'), 10)];
      var p0 = currentPost();
      if (!a || !p0) return;
      p0.avatar = { key: a.key, src: a.src };
      save();
      renderAll({ focusKey: 'avatar' });
      return;
    }

    switch (act) {
      case 'create': createPost(); break;
      case 'duplicate': duplicatePost(); break;
      case 'delete': deletePost(btn); break;
      case 'up': movePost(-1); break;
      case 'down': movePost(1); break;
      case 'toggle-verified': {
        var p1 = currentPost();
        if (!p1) return;
        p1.verified = !p1.verified;
        save();
        renderAll({ focusKey: 'verified' });
        break;
      }
      case 'toggle-chapter': {
        var p2 = currentPost();
        if (!p2) return;
        p2.chapter.enabled = !p2.chapter.enabled;
        save();
        renderAll({ focusKey: 'chapter' });
        break;
      }
      case 'import-avatar': {
        pickFile('image/*').then(function (file) {
          if (!file) return;
          return shrink(file, 256, true).then(function (dataUrl) {
            var p4 = currentPost();
            if (!p4) return;
            p4.avatar = { key: null, src: dataUrl };
            save();
            renderAll({ focusKey: 'avatar' });
          });
        }).catch(function () { /* unreadable file */ });
        break;
      }
      case 'pick-image': {
        pickFile('image/*').then(function (file) {
          if (!file) return;
          return shrink(file, 1080, false).then(function (dataUrl) {
            var p5 = currentPost();
            if (!p5) return;
            p5.image = { src: dataUrl };
            save();
            renderAll({ focusKey: 'pickimage' });
          });
        }).catch(function () { /* unreadable file */ });
        break;
      }
      case 'remove-image': {
        var p6 = currentPost();
        if (!p6) return;
        p6.image = null;
        save();
        renderAll({ focusKey: 'pickimage' });
        break;
      }
      default: break;
    }
  });

  editorBody.addEventListener('change', function (e) {
    if (e.target.matches('[data-k="select"]')) {
      var id = e.target.value;
      state.selectedId = id;
      save();
      renderAll();
      revealPost(id, true);
      return;
    }
    if (e.target.matches('[data-k="replyTo"]')) {
      var p = currentPost();
      if (!p) return;
      p.replyTo = e.target.value || null;
      save();
      renderAll({ focusKey: 'replyTo' });
    }
  });

  editorBody.addEventListener('input', function (e) {
    var field = e.target.getAttribute('data-k');
    var p = currentPost();
    if (!p || !field) return;

    switch (field) {
      case 'name': p.name = e.target.value; break;
      case 'handle': p.handle = e.target.value.replace(/^@+/, ''); break;
      case 'text': p.text = e.target.value; break;
      case 'likes': p.likes = num(e.target.value); break;
      case 'reposts': p.reposts = num(e.target.value); break;
      case 'code': p.chapter.code = e.target.value; break;
      default: return;
    }
    save();
    refreshPreviewAndChrome();
    if (field === 'name') {
      var opt = editorBody.querySelector('[data-k="select"] option[value="' + p.id + '"]');
      if (opt) opt.textContent = '#' + pad2(selectedIndex() + 1) + ' · ' + (p.name || '—').slice(0, 18);
    }
  });

  document.addEventListener('click', function (e) {
    var btn = e.target.closest('[data-act="export-one"],[data-act="export-all"]');
    if (!btn) return;
    if (btn.getAttribute('data-act') === 'export-one') exportOne();
    else exportAll();
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var armed = editorBody.querySelector('.btn--danger.is-armed');
      if (armed) {
        armed.classList.remove('is-armed');
        armed.textContent = t('act.delete');
      }
    }
  });

  mobileMQ.addEventListener('change', updateChrome);

  /* ------------------------------------------------------------------ boot */

  load();
  renderAll();
})();