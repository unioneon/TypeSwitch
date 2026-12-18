const sourceURL = 'https://raw.githubusercontent.com/unioneon/YouTube-Marquee-Cyr/af3fc7e82aca769a4b086b78217d53b5010d3c1a/fonts/';
const files = [
  [
    "Light",
    300,
    "0bc99643d555b1cdfb354cb50a4224efc2732a522831ab18e4f6132cb18b8324"
  ],
  [
    "Regular",
    400,
    "3f1b0398e03e99f32b35635a79e10913613d08e4a456beb89d71f541666f2926"
  ],
  [
    "Medium",
    500,
    "fe4877a50a2e2ef2673875374213679f91b97b6a11d17a6a2b054d101b1c8b88"
  ],
  [
    "SemiBold",
    600,
    "24652636ac1c3777a662d937a451ef5493717446cba55f2c5bdec38d4a191424"
  ],
  [
    "Bold",
    700,
    "1e9f318b7d35b3a03108a325a3a2836b643eb369d6f6ac45f2563b6a9fd17b64"
  ],
  [
    "ExtraBold",
    800,
    "b17cb585e9aa803feae6828408b779b4849cad886beec49a96af29b8b3a89cb5"
  ]
];
function isMarquee(name) {
  return /^youtube[ ]*marquee[ ]*cyr(?:[ -]?(light|regular|medium|semibold|bold|extrabold))?$/i.test(name.trim());
}
async function getMarquee(local=false) {
  const key=local?'marqueeLocal':'marquee1';
  const marquee1=(await chrome.storage.local.get(key))[key];
  if (marquee1?.length === files.length) return;
  const bundle = await Promise.all(files.map(async ([style,weight,expected]) => {
    const response = await fetch((local ? chrome.runtime.getURL('fonts/') : sourceURL)+'YouTubeMarqueeCyr-'+style+'.ttf', {
      credentials:'omit',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(20000)
    });
    if (!response.ok) throw Error('GitHub: HTTP '+response.status);
    const bytes = new Uint8Array(await response.arrayBuffer());
    const digest = new Uint8Array(await crypto.subtle.digest('SHA-256',bytes));
    if (Array.from(digest, n=>n.toString(16).padStart(2,'0')).join('') !== expected)
      throw Error(chrome.i18n.getMessage('checksum')+ ' '+style);
    return {weight,data:btoa(String.fromCharCode(...bytes))};
  }));
  await chrome.storage.local.set({[key]:bundle});
}
