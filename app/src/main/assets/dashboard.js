(function(){
 try {
  const bikes = __DATA__.b;
  const zonesRaw = bikes.zones;
  const bikesCoords = bikes.bikes;
  // Locations en cours (clients + techniciens, même liste côté back-office).
  // Chaque location : { trip, ids:[numéros du vélo], station, start:[lat,lng]|null, type }
  const activeRentals = (__DATA__.r || []).filter(r => r && Array.isArray(r.ids) && r.ids.length > 0);
  const clientRentals = activeRentals.filter(r => r.type !== 'maintenance');
  const maintenanceRentals = activeRentals.filter(r => r.type === 'maintenance');
  const RADIUS = 50;
  const ZONE_NAMES = {
    "2888": {nom: "Nation",              places: 6,  numero: 24},
    "2889": {nom: "Théâtre",             places: 9,  numero: 02},
    "2890": {nom: "Place d'armes",       places: 6,  numero: 06},
    "2891": {nom: "Université",          places: 9,  numero: 15},
    "2893": {nom: "Milieu de digue",     places: 6,  numero: 08},
    "2905": {nom: "Gare SNCF",           places: 9,  numero: 04},
    "2937": {nom: "Pluviose",            places: 6,  numero: 07},
    "2938": {nom: "Camping de Blériot",  places: 6,  numero: 10},
    "2939": {nom: "Église de Blériot",   places: 6,  numero: 09},
    "2940": {nom: "Matelote",            places: 3,  numero: 19},
    "2941": {nom: "Camping de Calais",   places: 3,  numero: 40},
    "2942": {nom: "Base de voile",       places: 6,  numero: 11},
    "2943": {nom: "Richelieu",           places: 6,  numero: 05},
    "2944": {nom: "Diderot",             places: 3,  numero: 22},
    "2945": {nom: "Pôle administratif",  places: 3,  numero: 13},
    "2946": {nom: "Cité de la dentelle", places: 3,  numero: 14},
    "2947": {nom: "Médiathèque",         places: 3,  numero: 66},
    "2948": {nom: "Condorcet",           places: 6,  numero: 23},
    "2949": {nom: "Hôtel de ville",      places: 6,  numero: 03},
    "2950": {nom: "Coubertin",           places: 6,  numero: 21},
    "2951": {nom: "Piscine Icéo",        places: 6,  numero: 18},
    "2952": {nom: "Léonard De Vinci",    places: 6,  numero: 46},
    "2997": {nom: "Gare des Fontinettes",places: 3,  numero: 39},
    "2998": {nom: "Joffre",              places: 3,  numero: 26},
    "3004": {nom: "Marck - Schweitzer",  places: 3,  numero: 34},
    "3024": {nom: "Bitche",              places: 3,  numero: 71},
    "3026": {nom: "Lycée Berthelot",     places: 9,  numero: 16},
    "3027": {nom: "Coulogne Eglise",     places: 3,  numero: 30},
    "3028": {nom: "Coulogne Marronniers",places: 3,  numero: 31},
    "3029": {nom: "Montréal",            places: 3,  numero: 27},
    "3030": {nom: "Mogador",             places: 3,  numero: 17},
    "3031": {nom: "CC La Française",     places: 3,  numero: 12},
    "3032": {nom: "Coquelles - Charles de Gaulle", places: 3,  numero: 28},
    "3033": {nom: "Sapins",              places: 3,  numero: 82},
    "3034": {nom: "Copernic",            places: 3,  numero: 25},
    "3035": {nom: "Saint Pierre Halte",  places: 3,  numero: 68},
    "3036": {nom: "Hôpital",             places: 3,  numero: 35},
    "3046": {nom: "Julien Denis",        places: 3,  numero: 64},
    "3047": {nom: "Renoir",              places: 3,  numero: 48},
    "3048": {nom: "Greuze",              places: 3,  numero: 70},
    "3049": {nom: "IUT",                 places: 3,  numero: 20},
    "3050": {nom: "Quai de la Loire",    places: 3,  numero: 41},
    "3051": {nom: "Terminal Transmanche",places: 3,  numero: 42},
    "3052": {nom: "Terminal Ferry",      places: 3,  numero: 54},
    "3053": {nom: "Le Fort Vert",        places: 3,  numero: 77},
    "3054": {nom: "Garennes",            places: 3,  numero: 44},
    "3055": {nom: "Les Oyats",           places: 3,  numero: 72},
    "3062": {nom: "Marck Mairie",        places: 3,  numero: 32},
    "3063": {nom: "Dryades",             places: 3,  numero: 38},
    "3064": {nom: "Marck Stade",         places: 3,  numero: 33},
    "3065": {nom: "Marcel Doret",        places: 3,  numero: 37},
    "3066": {nom: "Normandie Niémen",    places: 3,  numero: 45},
    "3067": {nom: "Détroit",             places: 3,  numero: 47},
    "3068": {nom: "Sangatte Mairie",     places: 3,  numero: 29},
    "3069": {nom: "Jean Macé",           places: 3,  numero: 67},
    "3070": {nom: "Lafayette",           places: 3,  numero: 01},   
    "3071": {nom: "Concervatoire",       places: 3,  numero: 36},
    "3072": {nom: "Valmy",               places: 3,  numero: 65},
    "3073": {nom: "Collège de Blériot",  places: 3,  numero: 76},
    "3074": {nom: "Eglise des Hemmes",   places: 3,  numero: 55},
    "3076": {nom: "Cité Europe",         places: 6,  numero: 81},
    "3077": {nom: "Eglise de Frethun",   places: 3,  numero: 58},
    "3078": {nom: "Briqueterie",         places: 3,  numero: 59},  
    "3079": {nom: "Sainte Marguerite",   places: 3,  numero: 57},
    "3080": {nom: "Mairie de Nielles",   places: 3,  numero: 56},
    "3081": {nom: "Mairie de Saint-Tricat",  places: 3,  numero: 73},
    "3082": {nom: "Rue du marais",       places: 3,  numero: 74},
    "3083": {nom: "Allée des Lys",       places: 3,  numero: 80},
    "3084": {nom: "Bergenias",           places: 3,  numero: 62},
    "3085": {nom: "Allée des Bleuets",   places: 3,  numero: 79},
    "3086": {nom: "Banc Valois",         places: 6,  numero: 49},
    "3087": {nom: "Pont à vaches",       places: 3,  numero: 50},
    "3088": {nom: "Batelage",            places: 3,  numero: 53},
    "3091": {nom: "Mairie des Attaques", places: 3,  numero: 60},
    "3092": {nom: "Chemin du contre halage",   places: 3,  numero: 61},
    "3093": {nom: "Jean Bosco",          places: 3,  numero: 51},
    "3094": {nom: "4 vents",             places: 3,  numero: 52},
    "3098": {nom: "Gavet",               places: 3,  numero: 43}
  };

  function centroid(path) {
    const lat = path.reduce((s,p) => s+p.lat, 0) / path.length;
    const lng = path.reduce((s,p) => s+p.lng, 0) / path.length;
    return {lat, lng};
  }

  function haversine(lat1,lng1,lat2,lng2){
    const R=6371000,r=x=>x*Math.PI/180,dLat=r(lat2-lat1),dLng=r(lng2-lng1);
    const a=Math.sin(dLat/2)**2+Math.cos(r(lat1))*Math.cos(r(lat2))*Math.sin(dLng/2)**2;
    return R*2*Math.atan2(Math.sqrt(a),Math.sqrt(1-a));
  }

  const ZONES = {};
  Object.entries(zonesRaw).forEach(([id, z]) => {
    const info = ZONE_NAMES[id] || {nom: 'Zone '+id, places: 0, numero: 99};
    ZONES[id] = {
      nom: info.nom,
      places: info.places,
      numero: info.numero || 99,
      centroid: centroid(z.path)
    };
  });

  const counts = {};
  Object.keys(ZONES).forEach(id => counts[id] = []);

  // Un vélo loué n'est plus dans sa station, même si sa dernière position GPS y est
  // encore : on l'exclut directement grâce à son numéro (présent dans la location).
  const rentedIds = new Set(activeRentals.flatMap(r => r.ids));
  const seenIds = new Set();    // tous les numéros présents dans les positions (même hors zone)
  const removedById = {};       // zone -> nb de vélos loués retirés par leur numéro

  Object.entries(bikesCoords).forEach(([coord, ids]) => {
    ids.forEach(id => seenIds.add(id));
    const filteredIds = ids.filter(id => id.length === 4);
    if (filteredIds.length === 0) return;
    const [lat, lng] = coord.split(',').map(Number);
    let bestId = null, bestDist = Infinity;
    for (const [id, z] of Object.entries(ZONES)) {
      const d = haversine(lat, lng, z.centroid.lat, z.centroid.lng);
      if (d < RADIUS && d < bestDist) { bestDist = d; bestId = id; }
    }
    if (!bestId) return;
    const here = filteredIds.filter(id => !rentedIds.has(id));
    removedById[bestId] = (removedById[bestId] || 0) + (filteredIds.length - here.length);
    counts[bestId].push(...here);
  });

  function normStation(s) {
    return (s || '').replace(/^(Départ|Depart)\s*/i, '').trim().toLowerCase()
      .normalize('NFD').replace(/[\u0300-\u036f]/g, '');
  }

  // Secours : seulement si AUCUN numéro de vélo loué n'apparaît dans les positions
  // (numéros non comparables entre la liste des locations et celle des positions).
  // On retire alors, pour chaque location, un vélo de sa station de départ, retrouvée
  // par le GPS de départ puis, à défaut, par le nom. Si les numéros sont comparables,
  // un vélo loué absent d'une station est simplement déjà parti : rien à retirer.
  const idsComparable = activeRentals.some(r => r.ids.some(id => seenIds.has(id)));
  let removedByFallback = 0;

  function zoneIdForRental(r) {
    if (r.start && r.start.length === 2) {
      let best = null, bestDist = Infinity;
      for (const [id, z] of Object.entries(ZONES)) {
        const d = haversine(r.start[0], r.start[1], z.centroid.lat, z.centroid.lng);
        if (d < RADIUS * 2 && d < bestDist) { bestDist = d; best = id; }
      }
      if (best) return best;
    }
    const key = normStation(r.station);
    return Object.keys(ZONES).find(id => normStation(ZONES[id].nom) === key) || null;
  }

  if (!idsComparable) {
    const takenPerZone = {};
    activeRentals.forEach(r => {
      const zid = zoneIdForRental(r);
      if (zid) takenPerZone[zid] = (takenPerZone[zid] || 0) + 1;
    });
    Object.entries(takenPerZone).forEach(([id, taken]) => {
      const before = counts[id].length;
      counts[id] = counts[id].slice(0, Math.max(0, before - taken));
      removedByFallback += before - counts[id].length;
    });
  }
  const removedFromStations = Object.values(removedById).reduce((s, n) => s + n, 0) + removedByFallback;

  // ── FREDO : vélos par zone (hors vélos en location, déjà retirés ci-dessus) ──
  const fredoByNumero = {};
  Object.entries(ZONES)
    .filter(([id]) => ZONE_NAMES[id])
    .forEach(([id, z]) => {
      fredoByNumero[z.numero] = { nom: z.nom, places: z.places, bikes: counts[id] };
    });
  const fredoEnStation = Object.values(fredoByNumero).reduce((s, f) => s + f.bikes.length, 0);
  const enLocation = clientRentals.length + maintenanceRentals.length;

  // ── VEL'IN : vélos par station, lus dans le JSON public ─────────────────────
  // Structure : stand[] → { id, name, rsus[] → { id, rsulock[] → { bike: {id} | null } } }
  // Un vélo = un emplacement (rsulock) dont "bike" n'est pas null.
  // Le numéro de station est le préfixe du nom ("01 : Lafayette"), le même que
  // le "numero" des zones Fredo : c'est la clé de jointure entre les deux sources.
  const velinOK = !!(__DATA__.v && Array.isArray(__DATA__.v.stand));

  function decodeName(raw) {
    const s = String(raw == null ? '' : raw).replace(/\+/g, ' ');
    try { return decodeURIComponent(s); } catch (e) { return s; }
  }

  const velinByNumero = {};
  if (velinOK) {
    __DATA__.v.stand.forEach(s => {
      const full = decodeName(s.name).trim();
      const m = full.match(/^(\d+)\s*[:\-]\s*(.*)$/);
      const numero = m ? parseInt(m[1], 10) : parseInt(s.id, 10);
      if (!Number.isFinite(numero)) return;
      const bikes = [];
      (s.rsus || []).forEach(r => (r.rsulock || []).forEach(l => {
        if (l && l.bike) bikes.push(String(l.bike.id));
      }));
      velinByNumero[numero] = { nom: (m ? m[2] : full) || ('Station ' + numero), bikes };
    });
  }
  const velinTotal = Object.values(velinByNumero).reduce((s, v) => s + v.bikes.length, 0);

  // ── FUSION : une ligne par numéro de station, présent dans l'une ou l'autre source ──
  const allNumeros = new Set([...Object.keys(fredoByNumero), ...Object.keys(velinByNumero)].map(Number));
  const baseRows = [...allNumeros].map(numero => {
    const v = velinByNumero[numero];   // undefined = pas de station Vel'in (ou source indisponible)
    const f = fredoByNumero[numero];   // undefined = pas de zone Fredo
    return {
      numero,
      nom: (v && v.nom) || (f && f.nom) || ('Station ' + numero),
      velin: v ? v.bikes : null,
      fredo: f ? f.bikes : null,
      places: f ? f.places : 0,
      total: (v ? v.bikes.length : 0) + (f ? f.bikes.length : 0)
    };
  });
  const grandTotal = baseRows.reduce((s, r) => s + r.total, 0);
  const now = new Date().toLocaleTimeString('fr-FR', {hour:'2-digit', minute:'2-digit'});

  function sortRows(mode) {
    const arr = baseRows.slice();
    if (mode === 'numero') {
      arr.sort((a,b) => a.numero - b.numero);
    } else if (mode === 'fillDesc') {
      arr.sort((a,b) => b.total - a.total || a.numero - b.numero);
    } else if (mode === 'fillAsc') {
      arr.sort((a,b) => a.total - b.total || a.numero - b.numero);
    } else {
      arr.sort((a,b) => a.nom.localeCompare(b.nom, 'fr', {sensitivity:'base'}));
    }
    return arr;
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  }

  // ── THÈMES ──────────────────────────────────────────────────────────────────
  const THEMES = {
    dark: {
      name: 'dark',
      bg:         '#0d0f14',
      surface:    '#13161d',
      surface2:   '#1a1e28',
      border:     'rgba(255,255,255,.07)',
      border2:    'rgba(255,255,255,.13)',
      text:       '#f0f2f7',
      muted:      '#6b7280',
      accent:     '#5b9bd5',
      accentDim:  'rgba(91,155,213,.15)',
      green:      '#22c55e',
      greenDim:   'rgba(34,197,94,.12)',
      amber:      '#f59e0b',
      amberDim:   'rgba(245,158,11,.12)',
      red:        '#ef4444',
      redDim:     'rgba(239,68,68,.12)',
      purple:     '#a855f7',
      purpleDim:  'rgba(168,85,247,.12)',
      headerBg:   'rgba(13,15,20,.97)',
      pillBg:     '#1a1e28',
      pillBorder: 'rgba(255,255,255,.12)',
      statTop:    'linear-gradient(90deg,#5b9bd5,transparent)',
      toggleIcon: '☀️',
      toggleBg:   '#1a1e28',
      toggleBorder:'rgba(255,255,255,.13)',
      shadow:     'none',
    },
    light: {
      name: 'light',
      bg:         '#f0f2f7',
      surface:    '#ffffff',
      surface2:   '#f0f2f7',
      border:     'rgba(0,0,0,.08)',
      border2:    'rgba(0,0,0,.13)',
      text:       '#111827',
      muted:      '#6b7280',
      accent:     '#3b82f6',
      accentDim:  'rgba(59,130,246,.12)',
      green:      '#16a34a',
      greenDim:   'rgba(22,163,74,.1)',
      amber:      '#d97706',
      amberDim:   'rgba(217,119,6,.1)',
      red:        '#dc2626',
      redDim:     'rgba(220,38,38,.1)',
      purple:     '#7c3aed',
      purpleDim:  'rgba(124,58,237,.1)',
      headerBg:   'rgba(240,242,247,.97)',
      pillBg:     '#f0f2f7',
      pillBorder: 'rgba(0,0,0,.1)',
      statTop:    'linear-gradient(90deg,#3b82f6,transparent)',
      toggleIcon: '🌙',
      toggleBg:   '#ffffff',
      toggleBorder:'rgba(0,0,0,.13)',
      shadow:     '0 1px 4px rgba(0,0,0,.08)',
    }
  };

  let currentTheme = (typeof Android !== 'undefined' && Android.getTheme)
    ? (Android.getTheme() || 'dark')
    : (localStorage.getItem('velin_theme') || 'dark');

  function t() { return THEMES[currentTheme] || THEMES.dark; }

  function buildCSS(th) {
    return `
    *{box-sizing:border-box;margin:0;padding:0;-webkit-tap-highlight-color:transparent}
    body{background:${th.bg};color:${th.text};font-family:-apple-system,sans-serif;min-height:100vh;transition:background .25s,color .25s}
    .header{position:relative;top:0;background:${th.headerBg};border-bottom:1px solid ${th.border};padding:40px 16px 12px;display:flex;align-items:center;justify-content:space-between}
    .title{font-size:17px;font-weight:700;flex:1;color:${th.text}}.title span{color:${th.accent}}
    .rbtn{width:38px;height:38px;border-radius:50%;background:${th.toggleBg};border:1px solid ${th.toggleBorder};display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;box-shadow:${th.shadow}}
    .tbtn{width:38px;height:38px;border-radius:50%;background:${th.toggleBg};border:1px solid ${th.toggleBorder};display:flex;align-items:center;justify-content:center;cursor:pointer;flex-shrink:0;font-size:17px;margin-right:6px;box-shadow:${th.shadow}}
    .stats{display:grid;grid-template-columns:repeat(2,1fr);gap:8px;padding:12px}
    .sortbar{display:flex;gap:6px;padding:4px 0 12px;overflow-x:auto;-webkit-overflow-scrolling:touch}
    .sortbar::-webkit-scrollbar{display:none}
    .sortbtn{padding:7px 13px;border-radius:99px;font-size:12px;font-weight:600;border:1px solid ${th.border};background:${th.surface};color:${th.muted};white-space:nowrap;cursor:pointer;flex-shrink:0}
    .sortbtn.active{background:${th.accentDim};color:${th.accent};border-color:${th.accent}}
    .stat{background:${th.surface};border:1px solid ${th.border};border-radius:12px;padding:12px;position:relative;overflow:hidden;box-shadow:${th.shadow};display:flex;align-items:center;gap:10px}
    .stat::after{content:'';position:absolute;top:0;left:0;right:0;height:2px;background:${th.statTop}}
    .stat-ico{width:36px;height:36px;border-radius:10px;display:flex;align-items:center;justify-content:center;flex-shrink:0}
    .sv{font-size:26px;font-weight:800;letter-spacing:-1px;line-height:1}
    .sl{font-size:10px;color:${th.muted};margin-top:3px;text-transform:uppercase}
    .upd{text-align:center;font-size:11px;color:${th.muted};padding:4px 12px 8px}
    .stations{padding:4px 12px 40px;display:flex;flex-direction:column;gap:8px}
    .station{background:${th.surface};border:1px solid ${th.border};border-radius:14px;overflow:hidden;box-shadow:${th.shadow}}
    .sh{display:flex;align-items:center;justify-content:space-between;padding:14px;cursor:pointer}
    .sh:active{background:${th.surface2}}
    .sl2{display:flex;align-items:center;gap:10px;flex:1;min-width:0}
    .ico{width:38px;height:38px;border-radius:10px;background:${th.accentDim};display:flex;align-items:center;justify-content:center;flex-shrink:0}
    .sn{font-size:15px;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;color:${th.text}}
    .sm{font-size:11px;color:${th.muted};margin-top:2px}
    .sr{display:flex;align-items:center;gap:10px;flex-shrink:0;margin-left:8px}
    .cn{font-size:22px;font-weight:800;letter-spacing:-.5px;line-height:1;color:${th.text}}
    .cb{font-size:9px;color:${th.muted};text-transform:uppercase}
    .dot{width:10px;height:10px;border-radius:50%;display:inline-block;flex-shrink:0}
    .ok{background:${th.green}}
    .low{background:${th.amber}}
    .empty{background:${th.red}}
    .blue{background:${th.accent}}
    .purple{background:${th.purple}}
    .chev{color:${th.muted};transition:transform .25s;flex-shrink:0}
    .sbody{display:none;padding:0 14px 14px;border-top:1px solid ${th.border}}
    .sbody.open{display:block}
    .bar-row{display:flex;align-items:center;gap:8px;margin:12px 0 10px}
    .bar-bg{flex:1;height:5px;background:${th.border2};border-radius:99px;overflow:hidden}
    .bar-fill{height:100%;border-radius:99px}
    .bpct{font-size:12px;color:${th.muted};min-width:34px;text-align:right}
    .blbl{font-size:10px;color:${th.muted};text-transform:uppercase;letter-spacing:.5px;margin-bottom:8px}
    .bgrid{display:flex;flex-wrap:wrap;gap:6px}
    .pill{background:${th.pillBg};border:1px solid ${th.pillBorder};border-radius:7px;padding:5px 10px;font-size:12px;font-family:monospace;color:${th.text}}
    .stats{grid-template-columns:repeat(3,1fr)}
    .sbody{padding-top:12px}
    .col{width:44px;text-align:center;flex-shrink:0}
    .cn.total{font-size:24px}
    .legend{display:flex;align-items:center;padding:0 14px 2px;font-size:10px;font-weight:700;text-transform:uppercase;letter-spacing:.4px;color:${th.muted}}
    .legend-name{flex:1}
    .chev-space{width:24px;flex-shrink:0}
    .sr{gap:0}
    .sr .chev{margin-left:8px}
    .warn{margin:0 12px 8px;padding:10px 12px;border-radius:10px;background:${th.amberDim};color:${th.amber};font-size:12px;line-height:1.4}
    `;
  }

  let openState = {};
  function toggle(id) {
    openState[id] = !openState[id];
    document.getElementById('body-'+id)?.classList.toggle('open', openState[id]);
    const c = document.getElementById('chev-'+id);
    if (c) c.style.transform = openState[id] ? 'rotate(180deg)' : '';
  }
  window.toggle = toggle;

  window.reload = () => {
    if (typeof Android !== 'undefined' && Android.refreshData) {
      Android.refreshData();
    } else if (typeof Android !== 'undefined') {
      Android.showLoading();
      window.location.reload();
    } else {
      window.location.reload();
    }
  };

  let currentSort = (typeof Android !== 'undefined' && Android.getSort)
    ? (Android.getSort() || 'numero')
    : (localStorage.getItem('velin_sort') || 'numero');

  window.setSort = (mode) => {
    currentSort = mode;
    try { localStorage.setItem('velin_sort', currentSort); } catch(e){}
    if(typeof Android !== 'undefined' && Android.setSort) Android.setSort(currentSort);
    renderPage();
  };

  window.switchTheme = () => {
    currentTheme = currentTheme === 'dark' ? 'light' : 'dark';
    try { localStorage.setItem('velin_theme', currentTheme); } catch(e){}
    if(typeof Android !== 'undefined' && Android.setTheme) Android.setTheme(currentTheme);
    renderPage();
  };

  function pills(list, emptyMsg) {
    return list && list.length > 0
      ? list.map(b => `<span class="pill">${esc(b)}</span>`).join('')
      : `<span style="color:${t().muted};font-size:13px">${emptyMsg}</span>`;
  }

  function cell(list, color) {
    // null = cette source n'a pas de station avec ce numéro (ou est indisponible)
    return list === null
      ? `<div class="col"><div class="cn" style="color:${t().muted}">–</div></div>`
      : `<div class="col"><div class="cn" style="color:${color}">${list.length}</div></div>`;
  }

  function renderPage() {
    const th = t();
    const rows = sortRows(currentSort);

    let html = `<style>${buildCSS(th)}</style>
  <div class="header">
    <div class="title">Vel'in <span>+</span> Fredo</div>
    <div style="font-size:11px;color:${th.muted};margin-right:8px">Mise à jour à ${now}</div>
    <div class="tbtn" onclick="switchTheme()" title="Changer de thème">${th.toggleIcon}</div>
    <div class="rbtn" onclick="reload()">
      <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="${th.accent}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
        <path d="M21 12a9 9 0 1 1-9-9c2.52 0 4.93 1 6.74 2.74L21 8"/>
        <path d="M21 3v5h-5"/>
      </svg>
    </div>
  </div>
  <div class="stats">
    <div class="stat"><div><div class="sv" style="color:${th.accent}">${velinOK ? velinTotal : '–'}</div><div class="sl">Vel'in</div></div></div>
    <div class="stat"><div><div class="sv" style="color:${th.purple}">${fredoEnStation}</div><div class="sl">Fredo</div></div></div>
    <div class="stat"><div><div class="sv">${grandTotal}</div><div class="sl">Total</div></div></div>
  </div>
  <div class="upd">${rows.length} stations · ${enLocation} location${enLocation > 1 ? 's' : ''} en cours lue${enLocation > 1 ? 's' : ''}${maintenanceRentals.length > 0 ? ' (dont ' + maintenanceRentals.length + ' technicien' + (maintenanceRentals.length > 1 ? 's' : '') + ')' : ''}${enLocation > 0 ? ' · ' + removedFromStations + ' vélo' + (removedFromStations > 1 ? 's' : '') + ' retiré' + (removedFromStations > 1 ? 's' : '') + ' des stations' + (!idsComparable ? ' (par station de départ)' : '') : ''}</div>
  ${velinOK ? '' : `<div class="warn">Données Vel'in indisponibles : seuls les vélos Fredo sont affichés. Actualisez pour réessayer.</div>`}
  <div class="stations">
    <div class="sortbar">
      <div class="sortbtn ${currentSort==='numero'?'active':''}" onclick="setSort('numero')">N° station</div>
      <div class="sortbtn ${currentSort==='alpha'?'active':''}" onclick="setSort('alpha')">A - Z</div>
      <div class="sortbtn ${currentSort==='fillDesc'?'active':''}" onclick="setSort('fillDesc')">Total +</div>
      <div class="sortbtn ${currentSort==='fillAsc'?'active':''}" onclick="setSort('fillAsc')">Total -</div>
    </div>
    <div class="legend">
      <div class="legend-name">Station</div>
      <div class="col" style="color:${th.accent}">Vel'in</div>
      <div class="col" style="color:${th.purple}">Fredo</div>
      <div class="col">Total</div>
      <div class="chev-space"></div>
    </div>`;

    rows.forEach(r => {
      const id = 'st' + r.numero;
      const numLabel = (r.numero < 10 ? '0' : '') + r.numero;
      html += `
    <div class="station">
      <div class="sh" onclick="toggle('${id}')">
        <div class="sl2">
          <div style="min-width:0"><div class="sn">${esc(r.nom)}</div><div class="sm">N° ${numLabel}</div></div>
        </div>
        <div class="sr">
          ${cell(r.velin, th.accent)}
          ${cell(r.fredo, th.purple)}
          <div class="col"><div class="cn total" style="color:${r.total === 0 ? th.red : th.text}">${r.total}</div></div>
          <svg id="chev-${id}" class="chev" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>
        </div>
      </div>
      <div class="sbody" id="body-${id}">
        <div class="blbl" style="color:${th.accent}">Vel'in — numéros des vélos</div>
        <div class="bgrid">${r.velin === null ? `<span style="color:${th.muted};font-size:13px">${velinOK ? "Pas de station Vel'in" : "Indisponible"}</span>` : pills(r.velin, 'Aucun vélo')}</div>
        <div class="blbl" style="color:${th.purple};margin-top:12px">Fredo — numéros des vélos${r.places ? ' (' + r.places + ' places)' : ''}</div>
        <div class="bgrid">${r.fredo === null ? `<span style="color:${th.muted};font-size:13px">Pas de zone Fredo</span>` : pills(r.fredo, 'Aucun vélo')}</div>
      </div>
    </div>`;
    });

    html += `</div>`;
    document.open();
    document.write(html);
    document.close();

    // Re-bind openState after re-render
    Object.entries(openState).forEach(([id, isOpen]) => {
      if (isOpen) {
        document.getElementById('body-'+id)?.classList.add('open');
        const c = document.getElementById('chev-'+id);
        if (c) c.style.transform = 'rotate(180deg)';
      }
    });
  }

  renderPage();
 } catch (e) {
  document.open();
  document.write(
    '<body style="background:#0d0f14;color:#fff;font-family:monospace;' +
    'padding:20px;font-size:13px;white-space:pre-wrap;line-height:1.5">' +
    '⚠️ Erreur dashboard :\n\n' + (e && e.message ? e.message : e) +
    '\n\n' + (e && e.stack ? e.stack : '') +
    '</body>'
  );
  document.close();
 }
})();
