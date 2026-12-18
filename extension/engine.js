(() => {
  if (globalThis.typeSwitch) return;
  const savedKey = 'site:' + location.origin;
  const isYT = /(^|\.)youtube\.com$/i.test(location.hostname);
  const attr = 'data-typeswitch-' + crypto.getRandomValues(new Uint32Array(3)).join('-');
  const sheet = new CSSStyleSheet();
  const faces = [];
  let current = null, timer, revision = 0;
  const skip = 'script,style,noscript,svg,canvas,video,audio,code,pre,kbd,samp,math,[contenteditable]:not([contenteditable="false"]),[aria-hidden="true"],.ytp-caption-segment';
  const icon = /icon|symbol|material (icons|symbols)|font.?awesome|wingdings|webdings|glyph|dingbat|octicon|emoji/i;
  function family(el) {
    if (el.closest(skip)) return;
    const css = getComputedStyle(el);
    if (css.display === 'none' || css.visibility === 'hidden') return;
    const name = css.fontFamily.split(',')[0].trim().replace(/^["']|["']$/g, '');
    if (name && !icon.test(name)) return name;
  }
  function inspect(root, fn) {
    if (!root || !root.isConnected || root.nodeType !== 1) return;
    const walk = document.createTreeWalker(root, NodeFilter.SHOW_TEXT);
    let node;
    const seen = new Set();
    while ((node = walk.nextNode())) {
      const el = node.parentElement;
      if (!el || seen.has(el) || !node.data.trim()) continue;
      seen.add(el);
      fn(el, family(el));
    }
    for (const el of root.querySelectorAll('input,textarea,select')) fn(el, family(el));
    if (root.matches('input,textarea,select')) fn(root, family(root));
  }
  function scan() {
    const stats = new Map();
    sheet.disabled = true;
    try { inspect(document.body, (_, name) => {
      if (name) stats.set(name, (stats.get(name) || 0) + 1);
    }); } finally { sheet.disabled = false; }
    return { fonts: [...stats].sort((a,b) => b[1]-a[1]), current };
  }
  const pending = new Set();
  function mark(roots) {
    if (!current) return;
    sheet.disabled = true;
    try {
      for (const root of roots) {
        if (!root.isConnected) continue;
        const check = (el, name) => el.toggleAttribute(attr, !!name && (!current.source || name === current.source));
        inspect(root, check);
        if (root.hasAttribute(attr)) check(root, family(root));
      }
    } finally { sheet.disabled = false; }
  }
  const observer = new MutationObserver(records => {
    for (const r of records) {
      if (r.type === 'attributes') { if (r.target.childElementCount < 60 && !r.target.closest('video,svg,canvas,.ytp-progress-bar-container')) pending.add(r.target); }
      else if (r.type === 'characterData') pending.add(r.target.parentElement);
      else for (const n of r.addedNodes) pending.add(n.nodeType === 1 ? n : n.parentElement);
    }
    if (!timer && pending.size) timer = setTimeout(() => {
      timer = null;
      pending.delete(null);
      const roots = [...pending].filter(el => {
        for (let p=el.parentElement;p;p=p.parentElement) if (pending.has(p)) return false;
        return true;
      });
      pending.clear();
      mark(roots);
    }, 100);
  });
  function clear() {
    current = null;
    observer.disconnect(); clearTimeout(timer); timer = null; pending.clear();
    document.adoptedStyleSheets = document.adoptedStyleSheets.filter(s => s !== sheet);
    for (const el of document.querySelectorAll('['+attr+']')) el.removeAttribute(attr);
    for (const face of faces.splice(0)) document.fonts.delete(face);
  }
  async function apply(config) {
    const seq = ++revision;
    if (!config) { clear(); return; }
    const loaded = [];
    let name = config.name;
    if (config.yt || config.marquee) {
      if (config.yt && !isYT) throw Error(chrome.i18n.getMessage('youtube'));
      const key=config.yt?'marquee1':'marqueeLocal';
      const marquee1=(await chrome.storage.local.get(key))[key];
      if (!marquee1 || marquee1.length !== 6) throw Error(chrome.i18n.getMessage('retry'));
      name = 'TSMarquee'+attr.split('-').pop();
      for (const {weight,data} of marquee1) {
        const bytes = Uint8Array.from(atob(data), c => c.charCodeAt(0));
        loaded.push(await new FontFace(name, bytes, {weight:String(weight)}).load());
      }
    }
    if (seq !== revision) return;
    clear();
    for (const face of loaded) { document.fonts.add(face); faces.push(face); }
    current = config;
    const target='['+attr+']';
    const strong=target+':is(*,#tsOverride#tsOverride)';
    let rules=strong+' {font-family: "' + CSS.escape(name) + '", sans-serif !important;}';
    if (loaded.length) {
      rules+=strong+' {font-synthesis:none !important;}';
      if (isYT && /^[3-8]00$/.test(config.weight)) {
        const titles=':is(h1, h1 *, #video-title, #video-title *, .yt-lockup-metadata-view-model__title, .yt-lockup-metadata-view-model__title *)';
        rules+=strong+titles+' {font-weight:'+config.weight+' !important; font-variation-settings:normal !important;}';
      }
    }
    sheet.replaceSync(rules);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, sheet];
    mark([document.body]);
    observer.observe(document.body, {subtree:true, childList:true, characterData:true, attributes:true, attributeFilter:['class','style','hidden']});
  }
  const ready = chrome.storage.local.get(savedKey).then(obj => {
    if (obj[savedKey] && !revision) return apply(obj[savedKey]);
  }).catch(() => {});
  chrome.storage.onChanged.addListener((changes, area) => {
    if (area === 'local' && changes[savedKey]) apply(changes[savedKey].newValue).catch(() => {});
  });
  globalThis.typeSwitch = { ready, scan, apply };
})();

