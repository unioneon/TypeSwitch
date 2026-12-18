const $ = id => document.getElementById(id);
document.documentElement.lang=chrome.i18n.getUILanguage().split('-')[0]==='ru'?'ru':'en';
for(const node of document.querySelectorAll('[data-msg]')) node.textContent=chrome.i18n.getMessage(node.dataset.msg);
$('search').placeholder=chrome.i18n.getMessage('search');
$('fonts').setAttribute('aria-label',chrome.i18n.getMessage('select'));
let tabId, siteOrigin, match, key, scriptId, system=[], current=null, saved=null, busy=false;
function status(msg,error=false) {
  $('status').textContent=msg;
  $('status').classList.toggle('bad',error);
}
function sync() {
  $('apply').disabled=busy || !$('fonts').value;
  $('pin').disabled=busy || !current || JSON.stringify(current)===JSON.stringify(saved);
  $('reset').disabled=busy || !(current || saved);
  $('marquee').disabled=busy;
  $('pin').textContent=saved && $('pin').disabled && !busy ? chrome.i18n.getMessage('savedSite') : chrome.i18n.getMessage('pin');
}
function info() {
  const mode = current && (current.yt ? 'YouTube Marquee Cyr' : current.name);
  status(mode ? mode + (saved && JSON.stringify(saved)===JSON.stringify(current) ? ' · '+chrome.i18n.getMessage('saved') : ' · '+chrome.i18n.getMessage('temporary')) : chrome.i18n.getMessage('scope'));
}
async function run(task) {
  if (busy) return;
  busy=true; sync();
  try { await task(); info(); }
  catch(e) { status(chrome.i18n.getMessage('failed')+ ' '+e.message,true); }
  finally {busy=false;sync();}
}
async function send(action, config=null) {
  const [res] = await chrome.scripting.executeScript({
    target:{tabId},args:[siteOrigin,action,config],
    func: async (site,op,arg) => {
      if (location.origin!==site || !globalThis.typeSwitch) return null;
      const api=globalThis.typeSwitch;
      await api.ready;
      try {
        if (op==='scan') return api.scan();
        await api.apply(arg);
        return {ok:true};
      } catch(e) {return {failure:e.message};}
    }
  });
  if (!res?.result) throw Error(chrome.i18n.getMessage('reopen'));
  if (res.result.failure) throw Error(res.result.failure);
  return res.result;
}
function preview() {
  const name=$('fonts').value;
  const cyr=isMarquee(name);
  $('sample').style.fontFamily=cyr?'MarqueePreview':name?'"'+CSS.escape(name)+'",sans-serif':'';
  $('sample').style.fontWeight=cyr&&!$('yt').hidden ? $('weight').value||'500':'400';
  sync();
}
function list() {
  const q=$('search').value.trim().toLowerCase();
  const visible=system.filter(f=>(f.displayName+' '+f.fontId).toLowerCase().includes(q));
  $('count').textContent=visible.length || chrome.i18n.getMessage('empty');
  $('fonts').replaceChildren(...visible.map(f=>new Option(f.displayName||f.fontId,f.fontId)));
  $('fonts').selectedIndex=visible.length?Math.max(0,visible.findIndex(f=>f.fontId===current?.name)):-1;
  preview();
}
async function use(yt) {
  const config={yt,source:$('source').value,name:yt?'YouTube Marquee Cyr':$('fonts').value};
  if (yt || isMarquee(config.name)) {
    config.marquee=true;
    if (!$('yt').hidden) config.weight=$('weight').value;
    if (!yt) await getMarquee(true);
  }
  if (yt) {
    status(chrome.i18n.getMessage('downloading'));
    try { await getMarquee(); } catch (e) { throw Error(chrome.i18n.getMessage('network')+ ' '+ e.message); }
    $('marquee').textContent=chrome.i18n.getMessage('enable');
  }
  await send('apply',config);
  current=config;
}
$('search').oninput=list;
$('fonts').onchange=preview;
$('weight').onchange=preview;
$('apply').onclick=()=>run(()=>use(false));
$('marquee').onclick=()=>run(()=>use(true));
$('pin').onclick=()=>run(async()=>{
  if (!await chrome.permissions.request({origins:[match]})) throw Error(chrome.i18n.getMessage('denied'));
  const scripts=await chrome.scripting.getRegisteredContentScripts({ids:[scriptId]});
  if (!scripts.length) await chrome.scripting.registerContentScripts([{
    id:scriptId,matches:[match],js:['engine.js'],runAt:'document_idle',persistAcrossSessions:true
  }]);
  await chrome.storage.local.set({[key]:current});
  saved=current;
});
$('reset').onclick=()=>run(async()=>{
  await send('apply',null);
  current=null;
  await chrome.storage.local.remove(key);
  saved=null;
  const scripts=await chrome.scripting.getRegisteredContentScripts({ids:[scriptId]});
  if (scripts.length) await chrome.scripting.unregisterContentScripts({ids:[scriptId]});
  if (scripts.length && await chrome.permissions.contains({origins:[match]})) await chrome.permissions.remove({origins:[match]});
});
async function init(){
  const [tab]=await chrome.tabs.query({active:true,currentWindow:true});
  if (!/^https?:\/\//i.test(tab?.url||'')) throw Error(chrome.i18n.getMessage('openTab'));
  tabId=tab.id;
  const url=new URL(tab.url);
  siteOrigin=url.origin; match=url.protocol+'//'+url.hostname+'/*';
  key='site:'+siteOrigin;
  scriptId='ts-'+Array.from(new TextEncoder().encode(match),x=>x.toString(16)).join('');
  $('host').textContent=url.hostname;
  await chrome.scripting.executeScript({target:{tabId},files:['engine.js']});
  const [state,fonts,store]=await Promise.all([send('scan'),chrome.fontSettings.getFontList(),chrome.storage.local.get([key,'marquee1'])]);
  saved=store[key]||null;
  current=state.current;
  if (current && !current.yt && !current.marquee && isMarquee(current.name)) {
    await getMarquee(true);
    const upgraded={...current,marquee:true,weight:'500'};
    await send('apply',upgraded);
    if (saved && JSON.stringify(saved)===JSON.stringify(current)) {
      await chrome.storage.local.set({[key]:upgraded});
      saved=upgraded;
    }
    current=upgraded;
  }
  if (current?.weight!==undefined) $('weight').value=current.weight;
  $('source').add(new Option(chrome.i18n.getMessage('all'),''));
  for (const [name,n] of state.fonts) $('source').add(new Option(name+' · '+n,name));
  if (state.fonts.some(([f])=>f===current?.source)) $('source').value=current.source;
  $('yt').hidden=!/(^|\.)youtube\.com$/i.test(url.hostname);
  if (store.marquee1?.length===6) $('marquee').textContent=chrome.i18n.getMessage('enable');
  system=fonts.filter(f=>f.fontId&&!f.fontId.startsWith('@')).sort((a,b)=>a.displayName.localeCompare(b.displayName,document.documentElement.lang));
  if (!$('yt').hidden && !current) {
    const idx=system.findIndex(f=>isMarquee(f.fontId));
    if (idx>0) system.unshift(...system.splice(idx,1));
  }
  list(); info();
  document.querySelector('main').hidden=false;
}
init().catch(e=>status(e.message===chrome.i18n.getMessage('openTab')?e.message:chrome.i18n.getMessage('restricted'),true));

