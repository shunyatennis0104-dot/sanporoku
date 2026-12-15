/* 山歩録 共通処理（閲覧ページ・管理ページで共用） */
(function (root) {
  const pad = n => String(n).padStart(2, '0');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const ymd = d => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const today = () => ymd(new Date());
  const WD = '日月火水木金土';
  const wd = s => { const [y, m, d] = s.split('-').map(Number); return WD[new Date(y, m - 1, d).getDay()]; };
  const fmtD = s => s ? `${s.replace(/-/g, '.')}（${wd(s)}）` : '';
  const keyOf = n => String(n || '').replace(/\s|　/g, '').toLowerCase();

  const PREFS = ['北海道','青森県','岩手県','宮城県','秋田県','山形県','福島県','茨城県','栃木県','群馬県','埼玉県','千葉県','東京都','神奈川県','新潟県','富山県','石川県','福井県','山梨県','長野県','岐阜県','静岡県','愛知県','三重県','滋賀県','京都府','大阪府','兵庫県','奈良県','和歌山県','鳥取県','島根県','岡山県','広島県','山口県','徳島県','香川県','愛媛県','高知県','福岡県','佐賀県','長崎県','熊本県','大分県','宮崎県','鹿児島県','沖縄県'];

  // 主な山：[山名, 緯度, 経度, 標高m]（位置はおおよそ。必要に応じて追加・修正してください）
  const PRESET = [['富士山',35.3606,138.7274,3776],['北岳',35.6744,138.2389,3193],['奥穂高岳',36.2894,137.6481,3190],['槍ヶ岳',36.342,137.6476,3180],['立山（雄山）',36.5755,137.619,3003],['剱岳',36.6233,137.6169,2999],['白馬岳',36.7586,137.7586,2932],['燕岳',36.4031,137.7117,2763],['常念岳',36.3256,137.7272,2857],['木曽駒ヶ岳',35.7894,137.8044,2956],['御嶽山',35.8933,137.4806,3067],['乗鞍岳',36.1064,137.5539,3026],['甲斐駒ヶ岳',35.7578,138.2367,2967],['仙丈ヶ岳',35.72,138.1833,3033],['赤岳',35.9708,138.37,2899],['蓼科山',36.1033,138.295,2531],['浅間山',36.4064,138.5231,2568],['谷川岳',36.8375,138.93,1977],['至仏山',36.9039,139.1731,2228],['燧ヶ岳',36.9553,139.285,2356],['那須岳',37.1222,139.9631,1915],['男体山',36.765,139.4908,2486],['筑波山',36.2253,140.1067,877],['高尾山',35.6253,139.2436,599],['丹沢山',35.4742,139.1631,1567],['大山（丹沢）',35.4406,139.2311,1252],['雲取山',35.8556,138.9439,2017],['金峰山',35.8714,138.625,2599],['瑞牆山',35.8933,138.5919,2230],['大菩薩嶺',35.7489,138.845,2057],['月山',38.5492,140.0272,1984],['鳥海山',39.0992,140.0489,2236],['岩木山',40.6556,140.3031,1625],['八甲田山',40.6589,140.8772,1585],['岩手山',39.8525,141.0011,2038],['磐梯山',37.6006,140.0722,1816],['安達太良山',37.6211,140.2878,1700],['旭岳',43.6636,142.8542,2291],['羊蹄山',42.8264,140.8114,1898],['利尻山',45.1786,141.2419,1721],['白山',36.155,136.7714,2702],['伊吹山',35.4178,136.4061,1377],['大台ヶ原山',34.1856,136.1081,1695],['八経ヶ岳',34.1747,135.9075,1915],['伯耆大山',35.3711,133.5461,1729],['石鎚山',33.7678,133.1153,1982],['剣山',33.8536,134.0944,1955],['久住山',33.0864,131.24,1787],['阿蘇山（高岳）',32.8811,131.1042,1592],['開聞岳',31.1803,130.5286,924],['宮之浦岳',30.3364,130.5047,1936]];

  const PIN = '<svg viewBox="0 0 28 40" width="28" height="40" aria-hidden="true"><path d="M14 0C6.3 0 0 6.2 0 13.9 0 24.3 14 40 14 40s14-15.7 14-26.1C28 6.2 21.7 0 14 0z" fill="#E53935"/><circle cx="14" cy="14" r="5.2" fill="#fff"/></svg>';

  // 2点間の距離(km)
  function distKm(a, b, c, d) {
    const R = 6371, r = Math.PI / 180, dl = (c - a) * r, dn = (d - b) * r;
    const h = Math.sin(dl / 2) ** 2 + Math.cos(a * r) * Math.cos(c * r) * Math.sin(dn / 2) ** 2;
    return 2 * R * Math.asin(Math.sqrt(h));
  }
  // 近くの山（既存の記録 → 主な山の順に探す）
  function nearestMountain(lat, lng, trips, maxKm = 6) {
    let best = null;
    for (const t of trips || []) if (t.lat != null) { const d = distKm(lat, lng, t.lat, t.lng); if (d <= maxKm && (!best || d < best.d)) best = { d, name: t.mountain, elev: t.elev, lat: t.lat, lng: t.lng }; }
    if (best) return best;
    for (const p of PRESET) { const d = distKm(lat, lng, p[1], p[2]); if (d <= maxKm && (!best || d < best.d)) best = { d, name: p[0], elev: p[3], lat: p[1], lng: p[2] }; }
    return best;
  }

  // 都道府県判定
  let prefShapes = [];
  function setJapan(fc) {
    prefShapes = fc.features.map(f => ({ code: +f.id, polys: f.geometry.type === 'Polygon' ? [f.geometry.coordinates] : f.geometry.coordinates }));
  }
  function inRing(x, y, r) { let c = false; for (let i = 0, j = r.length - 1; i < r.length; j = i++) { const [xi, yi] = r[i], [xj, yj] = r[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; }
  function prefAt(lat, lng) { for (const s of prefShapes) for (const p of s.polys) if (inRing(lng, lat, p[0]) && !p.slice(1).some(h => inRing(lng, lat, h))) return PREFS[s.code - 1]; return ''; }

  // 記録を山ごとにまとめる
  function mountains(list) {
    const m = new Map();
    for (const t of list) { const k = keyOf(t.mountain); if (!m.has(k)) m.set(k, { key: k, name: t.mountain, trips: [] }); m.get(k).trips.push(t); }
    for (const g of m.values()) {
      g.trips.sort((a, b) => b.date.localeCompare(a.date));
      const l = g.trips.find(t => t.lat != null) || g.trips[0];
      Object.assign(g, { lat: l.lat, lng: l.lng, pref: g.trips.find(t => t.pref)?.pref || '', elev: g.trips.find(t => t.elev)?.elev || null, latest: g.trips[0].date });
    }
    return [...m.values()];
  }

  /* 写真のまとめ取り込み：撮影日ごとに山行へ分ける
     items: [{date:'YYYY-MM-DD', lat?, lng?, ...}] → [{date, items, lat, lng}] */
  function groupByDay(items) {
    const by = new Map();
    for (const it of items) { if (!by.has(it.date)) by.set(it.date, []); by.get(it.date).push(it); }
    return [...by.entries()].sort((a, b) => b[0].localeCompare(a[0])).map(([date, its]) => {
      const g = its.filter(i => i.lat != null);
      // 位置は中央値（移動中の写真の影響を減らす）
      const med = a => { const s = [...a].sort((x, y) => x - y); return s.length ? s[Math.floor(s.length / 2)] : null; };
      return { date, items: its, lat: med(g.map(i => i.lat)), lng: med(g.map(i => i.lng)) };
    });
  }

  /* GitHub への保存（Git Data API で1回のコミットにまとめる） */
  function GitHub({ owner, repo, branch = 'main', token, fetchImpl }) {
    const f = fetchImpl || ((...a) => fetch(...a));
    const base = `https://api.github.com/repos/${encodeURIComponent(owner)}/${encodeURIComponent(repo)}`;
    async function api(path, opt = {}) {
      const r = await f(base + path, { ...opt, headers: { Accept: 'application/vnd.github+json', Authorization: `Bearer ${token}`, 'X-GitHub-Api-Version': '2022-11-28', ...(opt.body ? { 'Content-Type': 'application/json' } : {}), ...(opt.headers || {}) } });
      if (!r.ok) {
        let msg = ''; try { msg = (await r.json()).message || ''; } catch (e) {}
        const e = new Error(r.status === 401 ? 'トークンが無効です' : r.status === 404 ? 'リポジトリが見つからないか、トークンに権限がありません' : r.status === 409 ? '保存が重なりました。もう一度お試しください' : `GitHubエラー ${r.status} ${msg}`);
        e.status = r.status; throw e;
      }
      return r.status === 204 ? null : (opt.raw ? r.text() : r.json());
    }
    return {
      async test() { const r = await api(''); if (!r.permissions?.push) throw new Error('このトークンには書き込み権限がありません'); return r; },
      async readTrips() {
        try { const t = await api(`/contents/data/trips.json?ref=${encodeURIComponent(branch)}&t=${Date.now()}`, { raw: true, headers: { Accept: 'application/vnd.github.raw+json' } }); return JSON.parse(t).trips || []; }
        catch (e) { if (e.status === 404) return []; throw e; }
      },
      // files: [{path, base64}] / remove: [path] / trips: 保存後の記録一覧
      async commit({ files = [], remove = [], trips, message, onProgress }) {
        const ref = await api(`/git/ref/heads/${encodeURIComponent(branch)}`);
        const head = ref.object.sha;
        const commit = await api(`/git/commits/${head}`);
        const tree = [];
        for (let i = 0; i < files.length; i++) {
          onProgress && onProgress(i, files.length);
          const b = await api('/git/blobs', { method: 'POST', body: JSON.stringify({ content: files[i].base64, encoding: 'base64' }) });
          tree.push({ path: files[i].path, mode: '100644', type: 'blob', sha: b.sha });
        }
        onProgress && onProgress(files.length, files.length);
        const json = JSON.stringify({ updated: new Date().toISOString(), trips }, null, 1);
        tree.push({ path: 'data/trips.json', mode: '100644', type: 'blob', content: json });
        for (const p of remove) tree.push({ path: p, mode: '100644', type: 'blob', sha: null });
        const nt = await api('/git/trees', { method: 'POST', body: JSON.stringify({ base_tree: commit.tree.sha, tree }) });
        const nc = await api('/git/commits', { method: 'POST', body: JSON.stringify({ message, tree: nt.sha, parents: [head] }) });
        await api(`/git/refs/heads/${encodeURIComponent(branch)}`, { method: 'PATCH', body: JSON.stringify({ sha: nc.sha }) });
        return nc.sha;
      }
    };
  }

  const Yama = { pad, esc, ymd, today, wd, fmtD, keyOf, PREFS, PRESET, PIN, distKm, nearestMountain, setJapan, prefAt, mountains, groupByDay, GitHub };
  if (typeof module !== 'undefined' && module.exports) module.exports = Yama; else root.Yama = Yama;
})(typeof window !== 'undefined' ? window : globalThis);
