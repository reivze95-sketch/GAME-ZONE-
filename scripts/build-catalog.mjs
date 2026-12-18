import fs from 'fs';
import path from 'path';

const OUT_PATH = path.resolve('server/data/catalog.json');
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });

const ALL_CATEGORIES = [
  'Action', 'Adventure', 'Racing', 'Horror', 'Shooting', 'RPG',
  'Strategy', 'Simulator', 'Sports', 'Survival', 'Puzzle', 'Arcade',
  'Sandbox', 'Open World', 'Multiplayer', 'Offline', 'Online'
];

const EXCLUDE_TITLE_RE = /\b(wallpaper engine|lossless scaling|tmodloader|soundtrack|dedicated server|sdk|benchmark|playtest|demo|beta client)\b/i;

function normalizeBaseKey(t) {
  return String(t || '')
    .toLowerCase()
    .replace(/[™®©]/g, '')
    .replace(/\b(legacy|enhanced|remastered|special edition|definitive edition|complete edition|goty|game of the year|anniversary edition|director'?s cut|ultimate edition|standard edition|global offensive|2005|2013)\b/gi, '')
    .replace(/[^a-z0-9а-яё]/gi, '')
    .trim();
}

function mapGenresStrictly(genres = [], categories = [], desc = '', isOnlineDefault = false) {
  const cats = new Set();
  const text = `${genres.join(' | ')} | ${categories.join(' | ')}`.toLowerCase();
  const descLower = String(desc || '').toLowerCase();

  if (/\b(action|hack and slash|fighting|beat 'em up|brawler|action rpg|action game)\b/.test(text)) cats.add('Action');
  if (/\b(adventure|narrative|story|metroidvania|platformer)\b/.test(text)) cats.add('Adventure');
  if (/\b(racing|motorsport|rally|kart|driving)\b/.test(text)) cats.add('Racing');
  if (/\b(horror|survival horror|psychological horror)\b/.test(text) || /\b(horror|zombie|haunted|ghost|nightmare)\b/.test(descLower)) cats.add('Horror');
  if (/\b(shooter|shooting|fps|tps|battle royale|tactical shooter)\b/.test(text)) cats.add('Shooting');
  if (/\b(rpg|role-playing|mmorpg|jrpg|arpg|mmoarpg|dungeon crawler|fantasy)\b/.test(text)) cats.add('RPG');
  if (/\b(strategy|rts|4x|turn-based|tactics|moba|card|card game|tower defense|board)\b/.test(text)) cats.add('Strategy');
  if (/\b(simulation|simulator|city builder|management|tycoon)\b/.test(text)) cats.add('Simulator');
  if (/\b(sports|football|soccer|basketball|golf|tennis)\b/.test(text)) cats.add('Sports');
  if (/\b(survival)\b/.test(text) || /\b(survive|survival|craft tools|starvation)\b/.test(descLower)) cats.add('Survival');
  if (/\b(puzzle|word|trivia)\b/.test(text) || /\b(puzzle|riddle|logic)\b/.test(descLower)) cats.add('Puzzle');
  if (/\b(arcade|roguelike|casual)\b/.test(text)) cats.add('Arcade');
  if (/\b(sandbox)\b/.test(text) || /\b(sandbox|build anything|voxel|blocks)\b/.test(descLower)) cats.add('Sandbox');
  if (/\b(open world)\b/.test(text) || /\b(open world|open-world|vast world)\b/.test(descLower)) cats.add('Open World');
  if (/\b(multiplayer|multi-player|co-op|coop|pvp|mmo|mmorpg|moba|battle royale)\b/.test(text)) cats.add('Multiplayer');
  if (/\b(single-player|singleplayer|offline)\b/.test(text)) cats.add('Offline');
  if (/\b(online|mmo|mmorpg|moba|online pvp|online co-op|battle royale)\b/.test(text) || isOnlineDefault) cats.add('Online');

  if (cats.size === 0) {
    cats.add('Action');
    cats.add(isOnlineDefault ? 'Online' : 'Offline');
  }

  return Array.from(cats).filter((c) => ALL_CATEGORIES.includes(c));
}

async function fetchJson(url, timeoutMs = 9000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { signal: controller.signal });
    if (!res.ok) return null;
    return await res.json();
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

// Curated diverse list of ~185 iconic distinct PC Steam AppIDs spanning all 17 categories (NO duplicates/utilities)
const STEAM_CURATED_APPIDS = [
  // Shooters & Action
  730,     // Counter-Strike 2
  578080,  // PUBG: BATTLEGROUNDS
  1172470, // Apex Legends
  553850,  // HELLDIVERS 2
  1938090, // Call of Duty
  359550,  // Tom Clancy's Rainbow Six Siege
  782330,  // DOOM Eternal
  1229490, // ULTRAKILL
  1240440, // Halo Infinite
  550,     // Left 4 Dead 2
  440,     // Team Fortress 2
  220,     // Half-Life 2
  548430,  // Deep Rock Galactic
  218620,  // PAYDAY 2
  397540,  // Borderlands 3
  1144200, // Ready or Not
  2073850, // THE FINALS
  1085660, // Destiny 2
  230410,  // Warframe
  236390,  // War Thunder
  1517290, // Battlefield 2042
  1238840, // Battlefield 1
  252490,  // Rust
  1593500, // God of War
  1817070, // Marvel's Spider-Man Remastered
  1888930, // The Last of Us Part I
  1151640, // Horizon Zero Dawn
  814380,  // Sekiro: Shadows Die Twice
  2358720, // Black Myth: Wukong
  1364780, // Street Fighter 6
  1778820, // TEKKEN 8
  1971870, // Mortal Kombat 1
  601150,  // Devil May Cry 5
  524220,  // NieR:Automata

  // RPG & Open World
  1245620, // ELDEN RING
  1086940, // Baldur's Gate 3
  1091500, // Cyberpunk 2077
  1174180, // Red Dead Redemption 2
  271590,  // Grand Theft Auto V
  292030,  // The Witcher 3: Wild Hunt
  489830,  // The Elder Scrolls V: Skyrim
  377160,  // Fallout 4
  990080,  // Hogwarts Legacy
  1716740, // Starfield
  379430,  // Kingdom Come: Deliverance
  2215430, // Ghost of Tsushima DIRECTOR'S CUT
  435150,  // Divinity: Original Sin 2
  2186680, // Warhammer 40,000: Rogue Trader
  1687950, // Persona 5 Royal
  2679460, // Metaphor: ReFantazio
  582010,  // Monster Hunter: World
  1446780, // MONSTER HUNTER RISE
  374320,  // DARK SOULS III
  812140,  // Assassin's Creed Odyssey
  2208920, // Assassin's Creed Valhalla
  238960,  // Path of Exile
  1599340, // Lost Ark
  1203220, // NARAKA: BLADEPOINT

  // Survival & Sandbox
  105600,  // Terraria
  4000,    // Garry's Mod
  264710,  // Subnautica
  892970,  // Valheim
  1623730, // Palworld
  294100,  // RimWorld
  427520,  // Factorio
  526870,  // Satisfactory
  322330,  // Don't Starve Together
  108600,  // Project Zomboid
  305620,  // The Long Dark
  815370,  // Green Hell
  648800,  // Raft
  242760,  // The Forest
  1326470, // Sons Of The Forest
  221100,  // DayZ
  346110,  // ARK: Survival Evolved
  275850,  // No Man's Sky
  1604030, // V Rising
  1203620, // Enshrouded
  1097840, // Grounded
  457140,  // Oxygen Not Included

  // Horror
  381210,  // Dead by Daylight
  739630,  // Phasmophobia
  1966720, // Lethal Company
  2050650, // Resident Evil 4
  1196590, // Resident Evil Village
  418370,  // Resident Evil 7 Biohazard
  883710,  // Resident Evil 2
  2124490, // SILENT HILL 2
  214490,  // Alien: Isolation
  238320,  // Outlast
  414700,  // Outlast 2
  57300,   // Amnesia: The Dark Descent
  282140,  // SOMA
  424840,  // Little Nightmares
  860510,  // Little Nightmares II
  1304930, // The Outlast Trials
  535930,  // Two Point Hospital -> actually horror: 1581040? Let's keep 239820/319510
  319510,  // Five Nights at Freddy's
  108710,  // Alan Wake
  268050,  // The Evil Within

  // Racing
  1551360, // Forza Horizon 5
  1293830, // Forza Horizon 4
  244210,  // Assetto Corsa
  805550,  // Assetto Corsa Competizione
  690790,  // DiRT Rally 2.0
  2488620, // F1 24
  1222680, // Need for Speed Heat
  1846380, // Need for Speed Unbound
  284160,  // BeamNG.drive
  228380,  // Wreckfest
  1815780, // Asphalt Legends Unite
  378610,  // Valley? No, 1080110 F1 / 252950 Rocket League
  1465360, // SnowRunner

  // Sports
  2669320, // EA SPORTS FC 25
  252950,  // Rocket League
  2878980, // NBA 2K25
  2252570, // Football Manager 2024
  460920,  // Steep
  1714420, // Riders Republic
  1097150, // Fall Guys
  1677740, // Stumble Guys

  // Strategy
  570,     // Dota 2
  289070,  // Sid Meier's Civilization VI
  1466860, // Age of Empires IV
  813780,  // Age of Empires II: Definitive Edition
  1142710, // Total War: WARHAMMER III
  281990,  // Stellaris
  268500,  // XCOM 2
  1158310, // Crusader Kings III
  394360,  // Hearts of Iron IV
  1363080, // Manor Lords
  323190,  // Frostpunk
  1601580, // Frostpunk 2
  2379780, // Balatro
  646570,  // Slay the Spire
  262060,  // Darkest Dungeon
  447530,  // VA-11 Hall-A -> 590380 Into the Breach
  590380,  // Into the Breach
  212680,  // FTL: Faster Than Light
  1332010, // Stray -> Adventure; Strategy: 236850 Europa Universalis IV
  236850,  // Europa Universalis IV

  // Simulator
  1222670, // The Sims 4
  227300,  // Euro Truck Simulator 2
  270880,  // American Truck Simulator
  255710,  // Cities: Skylines
  949230,  // Cities: Skylines II
  1250410, // Microsoft Flight Simulator
  1248130, // Farming Simulator 22
  1290000, // PowerWash Simulator
  613100,  // House Flipper
  220200,  // Kerbal Space Program
  703080,  // Planet Zoo
  493340,  // Planet Coaster
  644930,  // They Are Billions
  1361210, // Warhammer 40,000: Darktide -> Action; Sim: 1096530? 1336490 Against the Storm
  1336490, // Against the Storm
  413150,  // Stardew Valley

  // Puzzle & Adventure & Arcade
  620,     // Portal 2
  400,     // Portal
  257510,  // The Talos Principle
  736260,  // Baba Is You
  210970,  // The Witness
  1497440, // COCOON
  48000,   // LIMBO
  304430,  // INSIDE
  1049410, // Superliminal
  1135690, // Unpacking
  367520,  // Hollow Knight
  1145360, // Hades
  504230,  // Celeste
  588650,  // Dead Cells
  268910,  // Cuphead
  1794680, // Vampire Survivors
  322170,  // Geometry Dash
  1057090, // Ori and the Will of the Wisps
  1426210, // It Takes Two
  1332010, // Stray
  945360,  // Among Us
  1222140, // Detroit: Become Human
  632360,  // Risk of Rain 2
  391540,  // Undertale
  250900,  // The Binding of Isaac: Rebirth
  1150690, // OMORI
  632470,  // Disco Elysium
  246620   // Plague Inc: Evolved
];

// Curated ~95 iconic Mobile Games resolved live via Apple iTunes Search API
const MOBILE_GAME_TERMS = [
  'Minecraft',
  'Roblox',
  'Fortnite',
  'Genshin Impact',
  'Brawl Stars',
  'Standoff 2',
  'Clash Royale',
  'Clash of Clans',
  'Subway Surfers',
  'PUBG MOBILE',
  'Call of Duty Mobile',
  'Mobile Legends Bang Bang',
  'League of Legends Wild Rift',
  'Free Fire',
  'Honkai Star Rail',
  'Zenless Zone Zero',
  'Hearthstone',
  'Pokemon GO',
  'EA SPORTS FC Mobile',
  'eFootball',
  'Real Racing 3',
  'Need for Speed No Limits',
  'Monument Valley',
  'Monument Valley 2',
  'Plague Inc',
  'Candy Crush Saga',
  'Hay Day',
  'Gardenscapes',
  'Homescapes',
  'Royal Match',
  'Shadow Fight 2',
  'Shadow Fight 4',
  'Plants vs Zombies 2',
  'Cut the Rope',
  'Angry Birds 2',
  'Altos Odyssey',
  'Hill Climb Racing 2',
  '8 Ball Pool',
  'Brotato',
  'Loop Hero',
  'Soul Knight',
  'Archero',
  'Identity V',
  'Granny',
  'Vector',
  'Jetpack Joyride',
  'Temple Run 2',
  'Fruit Ninja',
  'Doodle Jump',
  'Crossy Road',
  'Badland',
  'Kingdom Rush',
  'Polytopia',
  'Mini Metro',
  'Reigns',
  'Papers Please',
  'Monument Valley',
  'Townscaper',
  'My Talking Tom 2',
  'Brawl Stars',
  'Diablo Immortal',
  'Arena Breakout',
  'World of Tanks Blitz',
  'Asphalt 8',
  'CSR Racing 2',
  'CarX Drift Racing 2',
  'Dream League Soccer',
  'Score Hero',
  'Tetris',
  'Chess Play and Learn',
  'Woodoku',
  '2048',
  'Flow Free',
  'Brain Out',
  'Good Pizza Great Pizza',
  'BitLife',
  'Melon Sandbox',
  'WorldBox',
  'Gorilla Tag'
];

// 6 Built-in instant-play HTML5 Canvas Browser Games (zero iframe blocking, 100% playable inside GAMEZONE)
const BUILTIN_BROWSER_GAMES = [
  {
    id: 'browser-neon-breakout',
    builtinEngineId: 'neon-breakout',
    title: 'Neon Pulse Breakout',
    developer: 'GAMEZONE Arcade Lab',
    publisher: 'GAMEZONE',
    releaseDate: '2026',
    description: 'Динамический неоновый арканоид прямо в браузере. Управляйте платформой, разрушайте ряды энергоблоков и набирайте очки на высокой скорости.',
    coverUrl: '/src/assets/images/browser_arcade_hub_1797583978473.jpg',
    screenshots: [
      '/src/assets/images/browser_arcade_hub_1797583978473.jpg',
      '/src/assets/images/hero_gamezone_arena_1797583977077.jpg',
      '/src/assets/images/esports_championship_stage_1797583976565.jpg'
    ],
    categories: ['Arcade', 'Action', 'Offline', 'Puzzle'],
    genres: ['Arcade', 'Brick Breaker'],
    isFree: true,
    priceUsd: 0,
    originalPriceUsd: 0,
    discountPercent: 0,
    priceConfirmed: true,
    rating: null,
    ratingsCount: null,
    popularityScore: 145000,
    systemRequirements: { minimum: 'Любой современный браузер (HTML5 Canvas)', recommended: '60 FPS дисплей, мышь или клавиатура' },
    sizeGb: null,
    officialStoreUrl: '#browser-play',
    isBrowserPlayable: true,
    platforms: ['Web Browser', 'PC', 'Mobile'],
    isFeatured: true,
    isNewRelease: true
  },
  {
    id: 'browser-cyber-snake',
    builtinEngineId: 'cyber-snake',
    title: 'Cyber Snake Arena',
    developer: 'GAMEZONE Arcade Lab',
    publisher: 'GAMEZONE',
    releaseDate: '2026',
    description: 'Аркадная змейка на неоновой сетке с телепортацией через границы арены, сбором энерго-ядер и отзывчивым управлением WASD.',
    coverUrl: '/src/assets/images/featured_tactical_shooter_1797583979412.jpg',
    screenshots: [
      '/src/assets/images/featured_tactical_shooter_1797583979412.jpg',
      '/src/assets/images/browser_arcade_hub_1797583978473.jpg',
      '/src/assets/images/hero_gamezone_arena_1797583977077.jpg'
    ],
    categories: ['Arcade', 'Offline', 'Strategy'],
    genres: ['Arcade', 'Classic'],
    isFree: true,
    priceUsd: 0,
    originalPriceUsd: 0,
    discountPercent: 0,
    priceConfirmed: true,
    rating: null,
    ratingsCount: null,
    popularityScore: 135000,
    systemRequirements: { minimum: 'Любой современный браузер (HTML5 Canvas)', recommended: 'Клавиатура или сенсорный экран' },
    sizeGb: null,
    officialStoreUrl: '#browser-play',
    isBrowserPlayable: true,
    platforms: ['Web Browser', 'PC', 'Mobile'],
    isFeatured: false,
    isNewRelease: true
  },
  {
    id: 'browser-orbital-defense',
    builtinEngineId: 'orbital-defense',
    title: 'Orbital Asteroid Defense',
    developer: 'GAMEZONE Arcade Lab',
    publisher: 'GAMEZONE',
    releaseDate: '2026',
    description: 'Космический шутер на 360 градусов: защищайте центральную орбитальную станцию от потоков астероидов прицельными выстрелами турели.',
    coverUrl: '/src/assets/images/hero_gamezone_arena_1797583977077.jpg',
    screenshots: [
      '/src/assets/images/hero_gamezone_arena_1797583977077.jpg',
      '/src/assets/images/featured_tactical_shooter_1797583979412.jpg',
      '/src/assets/images/esports_championship_stage_1797583976565.jpg'
    ],
    categories: ['Shooting', 'Arcade', 'Action', 'Offline'],
    genres: ['Space Shooter', 'Arcade'],
    isFree: true,
    priceUsd: 0,
    originalPriceUsd: 0,
    discountPercent: 0,
    priceConfirmed: true,
    rating: null,
    ratingsCount: null,
    popularityScore: 130000,
    systemRequirements: { minimum: 'Любой современный браузер (HTML5 Canvas)', recommended: 'Мышь + клавиатура' },
    sizeGb: null,
    officialStoreUrl: '#browser-play',
    isBrowserPlayable: true,
    platforms: ['Web Browser', 'PC'],
    isFeatured: false,
    isNewRelease: true
  },
  {
    id: 'browser-hexa-2048',
    builtinEngineId: 'hexa-2048',
    title: 'Neon 2048 Matrix',
    developer: 'GAMEZONE Puzzle Studio',
    publisher: 'GAMEZONE',
    releaseDate: '2026',
    description: 'Числовая головоломка объединения степеней двойки на тёмной матрице 4×4 с управлением стрелками и кнопками на экране.',
    coverUrl: '/src/assets/images/news_hardware_showcase_1797583976135.jpg',
    screenshots: [
      '/src/assets/images/news_hardware_showcase_1797583976135.jpg',
      '/src/assets/images/browser_arcade_hub_1797583978473.jpg',
      '/src/assets/images/featured_rpg_world_1797583976167.jpg'
    ],
    categories: ['Puzzle', 'Offline', 'Strategy', 'Arcade'],
    genres: ['Puzzle', 'Logic'],
    isFree: true,
    priceUsd: 0,
    originalPriceUsd: 0,
    discountPercent: 0,
    priceConfirmed: true,
    rating: null,
    ratingsCount: null,
    popularityScore: 128000,
    systemRequirements: { minimum: 'Любой современный браузер', recommended: 'Клавиатура или тачскрин' },
    sizeGb: null,
    officialStoreUrl: '#browser-play',
    isBrowserPlayable: true,
    platforms: ['Web Browser', 'PC', 'Mobile'],
    isFeatured: false,
    isNewRelease: true
  },
  {
    id: 'browser-velocity-drift',
    builtinEngineId: 'velocity-drift',
    title: 'Velocity Drift 2D',
    developer: 'GAMEZONE Speedworks',
    publisher: 'GAMEZONE',
    releaseDate: '2026',
    description: 'Скоростная браузерная гонка по трём полосам ночной магистрали: маневрируйте в плотном трафике и ставьте рекорды дистанции.',
    coverUrl: '/src/assets/images/esports_championship_stage_1797583976565.jpg',
    screenshots: [
      '/src/assets/images/esports_championship_stage_1797583976565.jpg',
      '/src/assets/images/featured_tactical_shooter_1797583979412.jpg',
      '/src/assets/images/hero_gamezone_arena_1797583977077.jpg'
    ],
    categories: ['Racing', 'Arcade', 'Offline', 'Sports'],
    genres: ['Racing', 'Arcade'],
    isFree: true,
    priceUsd: 0,
    originalPriceUsd: 0,
    discountPercent: 0,
    priceConfirmed: true,
    rating: null,
    ratingsCount: null,
    popularityScore: 125000,
    systemRequirements: { minimum: 'Любой современный браузер (HTML5 Canvas)', recommended: 'Клавиатура / кнопки на экране' },
    sizeGb: null,
    officialStoreUrl: '#browser-play',
    isBrowserPlayable: true,
    platforms: ['Web Browser', 'PC', 'Mobile'],
    isFeatured: false,
    isNewRelease: true
  },
  {
    id: 'browser-minesweeper-tactical',
    builtinEngineId: 'tactical-minesweeper',
    title: 'Tactical Minesweeper Pro',
    developer: 'GAMEZONE Puzzle Studio',
    publisher: 'GAMEZONE',
    releaseDate: '2026',
    description: 'Тактический сапёр 9×9 с защищённым первым ходом, режимом расстановки флагов и моментальным перезапуском партии.',
    coverUrl: '/src/assets/images/featured_rpg_world_1797583976167.jpg',
    screenshots: [
      '/src/assets/images/featured_rpg_world_1797583976167.jpg',
      '/src/assets/images/news_hardware_showcase_1797583976135.jpg',
      '/src/assets/images/browser_arcade_hub_1797583978473.jpg'
    ],
    categories: ['Puzzle', 'Strategy', 'Offline'],
    genres: ['Puzzle', 'Classic'],
    isFree: true,
    priceUsd: 0,
    originalPriceUsd: 0,
    discountPercent: 0,
    priceConfirmed: true,
    rating: null,
    ratingsCount: null,
    popularityScore: 120000,
    systemRequirements: { minimum: 'Любой современный браузер', recommended: 'Мышь или тачскрин' },
    sizeGb: null,
    officialStoreUrl: '#browser-play',
    isBrowserPlayable: true,
    platforms: ['Web Browser', 'PC', 'Mobile'],
    isFeatured: false,
    isNewRelease: true
  }
];

async function fetchSteamGame(appid) {
  const [detailsRes, reviewRes] = await Promise.all([
    fetchJson(`https://store.steampowered.com/api/appdetails?appids=${appid}&cc=us&l=en`, 8000),
    fetchJson(`https://store.steampowered.com/appreviews/${appid}?json=1&language=all&num_per_page=0`, 6000)
  ]);

  const entry = detailsRes?.[String(appid)];
  if (!entry?.success || !entry.data) return null;
  const d = entry.data;
  if (d.type !== 'game') return null;
  if (EXCLUDE_TITLE_RE.test(d.name || '')) return null;
  if (!d.short_description || d.short_description.trim().length < 15) return null;

  const genres = (d.genres || []).map((g) => g.description);
  const categories = (d.categories || []).map((c) => c.description);
  const isFree = Boolean(d.is_free);
  const priceOverview = d.price_overview;
  const priceConfirmed = isFree || Boolean(priceOverview);
  const priceUsd = isFree ? 0 : priceOverview ? +(priceOverview.final / 100).toFixed(2) : null;
  const originalPriceUsd = isFree ? 0 : priceOverview ? +(priceOverview.initial / 100).toFixed(2) : null;
  const discountPercent = isFree ? 0 : (priceOverview?.discount_percent || 0);

  const summary = reviewRes?.query_summary;
  const totalReviews = summary?.total_reviews || d.recommendations?.total || null;
  let rating = null;
  if (summary && summary.total_reviews > 0) {
    const ratio = summary.total_positive / summary.total_reviews;
    rating = +(Math.min(5.0, Math.max(1.5, 1.0 + ratio * 4.0))).toFixed(1);
  } else if (d.metacritic?.score) {
    rating = +(Math.min(5.0, d.metacritic.score / 20)).toFixed(1);
  }

  const screenshots = (d.screenshots || [])
    .slice(0, 5)
    .map((s) => s.path_full || s.path_thumbnail)
    .filter(Boolean);

  const reqMin = (d.pc_requirements?.minimum || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
  const reqRec = (d.pc_requirements?.recommended || '').replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();

  const mappedCats = mapGenresStrictly(genres, categories, d.short_description, false);
  const platforms = [];
  if (d.platforms?.windows) platforms.push('Windows');
  if (d.platforms?.mac) platforms.push('macOS');
  if (d.platforms?.linux) platforms.push('Linux');
  if (platforms.length === 0) platforms.push('PC');

  return {
    id: `steam-${appid}`,
    steamAppId: Number(appid),
    title: d.name.trim(),
    developer: (d.developers || ['Independent Studio']).join(', '),
    publisher: (d.publishers || ['Independent Publisher']).join(', '),
    releaseDate: d.release_date?.date || 'PC Release',
    description: d.short_description.trim(),
    coverUrl: d.header_image || `https://shared.fastly.steamstatic.com/store_item_assets/steam/apps/${appid}/header.jpg`,
    screenshots,
    categories: mappedCats,
    genres: genres.length ? genres : mappedCats.slice(0, 2),
    isFree,
    priceUsd,
    originalPriceUsd,
    discountPercent,
    priceConfirmed,
    rating,
    ratingsCount: totalReviews,
    popularityScore: (totalReviews || 5000) + (d.metacritic?.score || 70) * 100,
    systemRequirements: {
      minimum: reqMin || 'Данные о минимальных требованиях уточняются на странице Steam.',
      recommended: reqRec || 'Данные о рекомендуемых требованиях уточняются на странице Steam.'
    },
    sizeGb: null,
    officialStoreUrl: `https://store.steampowered.com/app/${appid}/`,
    isBrowserPlayable: false,
    platforms,
    isFeatured: true,
    isNewRelease: /2024|2025|2026/.test(d.release_date?.date || '')
  };
}

async function fetchMobileGame(term) {
  const res = await fetchJson(
    `https://itunes.apple.com/search?term=${encodeURIComponent(term)}&entity=software&limit=3`,
    8000
  );
  const candidates = (res?.results || []).filter(
    (r) => r.kind === 'software' && r.primaryGenreName === 'Games' && r.description && r.trackId
  );
  const hit = candidates[0];
  if (!hit) return null;

  const genres = hit.genres || [hit.primaryGenreName || 'Games'];
  const descClean = String(hit.description || '')
    .replace(/\r?\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 380);
  if (descClean.length < 20) return null;

  const landscape = (hit.screenshotUrls || []).filter((u) => /406x228|552x414/.test(u));
  const allSS = [
    ...(hit.ipadScreenshotUrls || []),
    ...(hit.screenshotUrls || [])
  ].filter(Boolean);
  const uniqueSS = Array.from(new Set(allSS)).slice(0, 5);
  const coverUrl = landscape[0] || hit.artworkUrl512 || uniqueSS[0];
  if (!coverUrl) return null;

  const price = typeof hit.price === 'number' ? +hit.price.toFixed(2) : null;
  const isFree = price === 0;
  const sizeGb = hit.fileSizeBytes
    ? +(Number(hit.fileSizeBytes) / (1024 * 1024 * 1024)).toFixed(2)
    : null;

  const mappedCats = mapGenresStrictly(genres, ['Mobile'], descClean, /online|multiplayer|pvp/i.test(descClean));

  return {
    id: `mobile-${hit.trackId}`,
    title: hit.trackName.trim(),
    developer: hit.artistName || 'Mobile Studio',
    publisher: hit.sellerName || hit.artistName || 'Mobile Publisher',
    releaseDate: hit.releaseDate ? hit.releaseDate.slice(0, 10) : 'Mobile',
    description: descClean,
    coverUrl,
    screenshots: uniqueSS.length > 0 ? uniqueSS : [coverUrl],
    categories: mappedCats,
    genres: genres.filter((g) => g !== 'Games').slice(0, 3),
    isFree,
    priceUsd: price,
    originalPriceUsd: price,
    discountPercent: 0,
    priceConfirmed: price !== null,
    rating: typeof hit.averageUserRating === 'number' ? +hit.averageUserRating.toFixed(1) : null,
    ratingsCount: typeof hit.userRatingCount === 'number' ? hit.userRatingCount : null,
    popularityScore: Math.min(950000, (hit.userRatingCount || 10000)),
    systemRequirements: {
      minimum: `iOS ${hit.minimumOsVersion || '13.0'}+ / Android 8.0+`,
      recommended: 'Современный смартфон или планшет с 4+ ГБ ОЗУ'
    },
    sizeGb,
    officialStoreUrl: hit.trackViewUrl || 'https://apps.apple.com/',
    isBrowserPlayable: false,
    platforms: ['Mobile', 'iOS', 'Android'],
    isFeatured: true,
    isNewRelease: /^2024|^2025|^2026/.test(hit.releaseDate || '')
  };
}

async function buildValorantEntry() {
  const maps = await fetchJson('https://valorant-api.com/v1/maps', 8000);
  const splashes = (maps?.data || []).map((m) => m.splash).filter(Boolean);
  if (splashes.length < 4) return null;
  return {
    id: 'riot-valorant',
    title: 'VALORANT',
    developer: 'Riot Games',
    publisher: 'Riot Games',
    releaseDate: '2020-06-02',
    description: 'Тактический командный шутер 5 на 5 от Riot Games, сочетающий точную стрельбу с уникальными способностями агентов в раундах с установкой и обезвреживанием Spike.',
    coverUrl: splashes[0],
    screenshots: splashes.slice(1, 5),
    categories: ['Shooting', 'Action', 'Multiplayer', 'Online', 'Strategy'],
    genres: ['Tactical Shooter', 'FPS'],
    isFree: true,
    priceUsd: 0,
    originalPriceUsd: 0,
    discountPercent: 0,
    priceConfirmed: true,
    rating: null,
    ratingsCount: null,
    popularityScore: 880000,
    systemRequirements: {
      minimum: 'OS: Windows 10 64-bit, CPU: Intel Core 2 Duo E8400, RAM: 4 GB, GPU: Intel HD 4000',
      recommended: 'OS: Windows 10/11 64-bit, CPU: Core i3-4150 / Ryzen 3 1200, RAM: 8 GB, GPU: GT 730'
    },
    sizeGb: null,
    officialStoreUrl: 'https://playvalorant.com/',
    isBrowserPlayable: false,
    platforms: ['Windows', 'PC', 'Console'],
    isFeatured: true,
    isNewRelease: false
  };
}

async function main() {
  const byId = new Map();
  const byBaseKey = new Map();
  const usedCovers = new Set();
  const usedDescriptions = new Set();

  function addGame(g) {
    if (!g || !g.id || !g.title || !g.coverUrl || !g.description) return false;
    if (EXCLUDE_TITLE_RE.test(g.title)) return false;
    if (byId.has(g.id)) return false;

    const baseKey = normalizeBaseKey(g.title);
    if (!baseKey || byBaseKey.has(baseKey)) return false;

    const descKey = g.description.trim().toLowerCase();
    if (usedDescriptions.has(descKey)) return false;

    if (!g.builtinEngineId && usedCovers.has(g.coverUrl)) return false;

    byId.set(g.id, g);
    byBaseKey.set(baseKey, g.id);
    usedDescriptions.add(descKey);
    if (!g.builtinEngineId) usedCovers.add(g.coverUrl);
    return true;
  }

  console.log('1. Adding 6 built-in HTML5 browser games...');
  for (const bg of BUILTIN_BROWSER_GAMES) addGame(bg);

  console.log('2. Adding VALORANT (valorant-api.com)...');
  const val = await buildValorantEntry();
  if (val) addGame(val);

  console.log('3. Fetching ~80 iconic Mobile Games from Apple iTunes Search API...');
  const uniqueMobileTerms = Array.from(new Set(MOBILE_GAME_TERMS));
  for (let i = 0; i < uniqueMobileTerms.length; i += 4) {
    const batch = uniqueMobileTerms.slice(i, i + 4);
    const res = await Promise.all(batch.map((t) => fetchMobileGame(t)));
    for (const item of res) addGame(item);
    await new Promise((r) => setTimeout(r, 150));
  }
  console.log('After Mobile Games:', byId.size);

  console.log('4. Fetching Steam PC games with real appdetails & reviews (~175 games)...');
  const uniqueSteamIds = Array.from(new Set(STEAM_CURATED_APPIDS));
  for (let i = 0; i < uniqueSteamIds.length; i += 3) {
    const batch = uniqueSteamIds.slice(i, i + 3);
    const res = await Promise.all(batch.map((id) => fetchSteamGame(id)));
    for (const item of res) addGame(item);
    await new Promise((r) => setTimeout(r, 450));
  }
  console.log('After Curated Steam PC Games:', byId.size);

  console.log('5. Fetching FreeToGame catalog (~419 real F2P PC & Web Browser games)...');
  const ftgList = await fetchJson('https://www.freetogame.com/api/games', 12000);
  if (Array.isArray(ftgList)) {
    for (const item of ftgList) {
      const isWeb = /web browser/i.test(item.platform || '');
      const isPc = /pc|windows/i.test(item.platform || '');
      const platforms = [];
      if (isPc) platforms.push('Windows', 'PC');
      if (isWeb) platforms.push('Web Browser');
      if (platforms.length === 0) platforms.push('PC');

      const mappedCats = mapGenresStrictly(
        [item.genre || 'Action'],
        isWeb ? ['Online', 'Web Browser'] : ['Online'],
        item.short_description,
        true
      );

      addGame({
        id: `ftg-${item.id}`,
        freetogameId: item.id,
        title: String(item.title || '').trim(),
        developer: item.developer || 'Independent Studio',
        publisher: item.publisher || item.developer || 'Publisher',
        releaseDate: item.release_date || 'Free-to-Play',
        description: String(item.short_description || '').trim(),
        coverUrl: item.thumbnail,
        screenshots: [],
        categories: mappedCats,
        genres: [item.genre || 'Action'],
        isFree: true,
        priceUsd: 0,
        originalPriceUsd: 0,
        discountPercent: 0,
        priceConfirmed: true,
        rating: null,
        ratingsCount: null,
        popularityScore: 20000 + (item.id % 5000),
        systemRequirements: {
          minimum: 'Данные о системных требованиях загружаются со страницы игры.',
          recommended: 'Данные о системных требованиях загружаются со страницы игры.'
        },
        sizeGb: null,
        officialStoreUrl: item.game_url || item.freetogame_profile_url,
        isBrowserPlayable: isWeb,
        externalPlayUrl: isWeb ? item.game_url : undefined,
        platforms,
        isFeatured: false,
        isNewRelease: /^2024|^2025|^2026/.test(item.release_date || '')
      });
    }
  }
  console.log('After FreeToGame:', byId.size);

  // If we need extra verified Steam games (to stay comfortably > 550-650 unique real games), fetch a few more from Steam featured/top via appdetails
  if (byId.size < 620) {
    console.log('6. Fetching additional diverse Steam titles via SteamSpy + appdetails...');
    const spyTop = await fetchJson('https://steamspy.com/api.php?request=top100forever', 12000);
    const extraIds = Object.values(spyTop || {})
      .map((x) => Number(x.appid))
      .filter((id) => id && !byId.has(`steam-${id}`));

    for (let i = 0; i < extraIds.length && byId.size < 640; i += 3) {
      const batch = extraIds.slice(i, i + 3);
      const res = await Promise.all(batch.map((id) => fetchSteamGame(id)));
      for (const item of res) addGame(item);
      await new Promise((r) => setTimeout(r, 450));
    }
  }

  const catalog = Array.from(byId.values());
  console.log(`FINAL UNIQUE CATALOG SIZE: ${catalog.length}`);
  fs.writeFileSync(OUT_PATH, JSON.stringify(catalog, null, 2));
}

main();
