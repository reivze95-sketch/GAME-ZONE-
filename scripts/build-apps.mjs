import fs from 'fs';
import path from 'path';

const OUT_PATH = path.resolve('server/data/apps.json');
fs.mkdirSync(path.dirname(OUT_PATH), { recursive: true });

export const APP_CATEGORIES = [
  'Социальные сети',
  'Общение',
  'Музыка',
  'Видео',
  'Фотография',
  'Редактирование видео',
  'Образование',
  'Искусственный интеллект',
  'Продуктивность',
  'Безопасность',
  'Финансы',
  'Инструменты',
  'Спорт',
  'Развлечения',
];

// Curated metadata for iconic real apps: official website, Google Play package ID, official download page, and guaranteed category mapping
const CURATED_APPS = [
  // 20 Explicitly Requested Popular Apps
  {
    term: 'Telegram Messenger',
    matchRegex: /^telegram/i,
    categories: ['Общение', 'Социальные сети'],
    officialWebsiteUrl: 'https://telegram.org/',
    downloadUrl: 'https://telegram.org/apps',
    googlePlayId: 'org.telegram.messenger',
    popularityBoost: 1850000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Linux', 'Web'],
  },
  {
    term: 'WhatsApp Messenger',
    matchRegex: /^whatsapp/i,
    categories: ['Общение', 'Социальные сети'],
    officialWebsiteUrl: 'https://www.whatsapp.com/',
    downloadUrl: 'https://www.whatsapp.com/download',
    googlePlayId: 'com.whatsapp',
    popularityBoost: 990000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Web'],
  },
  {
    term: 'Instagram',
    matchRegex: /^instagram$/i,
    categories: ['Социальные сети', 'Фотография', 'Видео'],
    officialWebsiteUrl: 'https://www.instagram.com/',
    downloadUrl: 'https://www.instagram.com/',
    googlePlayId: 'com.instagram.android',
    popularityBoost: 985000,
    compatibilityExtra: ['Android', 'iOS', 'Web'],
  },
  {
    term: 'TikTok',
    matchRegex: /^tiktok/i,
    categories: ['Социальные сети', 'Видео', 'Развлечения'],
    officialWebsiteUrl: 'https://www.tiktok.com/',
    downloadUrl: 'https://www.tiktok.com/download',
    googlePlayId: 'com.zhiliaoapp.musically',
    popularityBoost: 980000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'Web'],
  },
  {
    term: 'YouTube',
    matchRegex: /^youtube$/i,
    categories: ['Видео', 'Развлечения', 'Музыка'],
    officialWebsiteUrl: 'https://www.youtube.com/',
    downloadUrl: 'https://www.youtube.com/',
    googlePlayId: 'com.google.android.youtube',
    popularityBoost: 975000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Smart TV', 'Web'],
  },
  {
    term: 'Spotify Music and Podcasts',
    matchRegex: /^spotify/i,
    categories: ['Музыка', 'Развлечения'],
    officialWebsiteUrl: 'https://open.spotify.com/',
    downloadUrl: 'https://www.spotify.com/download/',
    googlePlayId: 'com.spotify.music',
    popularityBoost: 970000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Linux', 'Web'],
  },
  {
    term: 'Discord',
    matchRegex: /^discord/i,
    categories: ['Общение', 'Социальные сети'],
    officialWebsiteUrl: 'https://discord.com/',
    downloadUrl: 'https://discord.com/download',
    googlePlayId: 'com.discord',
    popularityBoost: 965000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Linux', 'Web'],
  },
  {
    term: 'Google Maps',
    matchRegex: /^google maps/i,
    categories: ['Инструменты', 'Продуктивность'],
    officialWebsiteUrl: 'https://maps.google.com/',
    downloadUrl: 'https://www.google.com/maps/about/',
    googlePlayId: 'com.google.android.apps.maps',
    popularityBoost: 960000,
    compatibilityExtra: ['Android', 'iOS', 'Web'],
  },
  {
    term: 'Google Chrome',
    matchRegex: /^google chrome/i,
    categories: ['Инструменты', 'Продуктивность', 'Безопасность'],
    officialWebsiteUrl: 'https://www.google.com/chrome/',
    downloadUrl: 'https://www.google.com/chrome/',
    googlePlayId: 'com.android.chrome',
    popularityBoost: 955000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Linux'],
  },
  {
    term: 'Canva',
    matchRegex: /^canva/i,
    categories: ['Фотография', 'Продуктивность', 'Редактирование видео', 'Искусственный интеллект'],
    officialWebsiteUrl: 'https://www.canva.com/',
    downloadUrl: 'https://www.canva.com/download/windows/',
    googlePlayId: 'com.canva.editor',
    popularityBoost: 950000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Web'],
  },
  {
    term: 'CapCut',
    matchRegex: /^capcut/i,
    categories: ['Редактирование видео', 'Видео', 'Фотография'],
    officialWebsiteUrl: 'https://www.capcut.com/',
    downloadUrl: 'https://www.capcut.com/tools/desktop-video-editor',
    googlePlayId: 'com.lemon.lvoverseas',
    popularityBoost: 945000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Web'],
  },
  {
    term: 'ChatGPT',
    matchRegex: /^chatgpt$/i,
    categories: ['Искусственный интеллект', 'Продуктивность', 'Образование'],
    officialWebsiteUrl: 'https://chatgpt.com/',
    downloadUrl: 'https://openai.com/chatgpt/download/',
    googlePlayId: 'com.openai.chatgpt',
    popularityBoost: 940000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Web'],
  },
  {
    term: 'Pinterest',
    matchRegex: /^pinterest/i,
    categories: ['Социальные сети', 'Фотография', 'Развлечения'],
    officialWebsiteUrl: 'https://www.pinterest.com/',
    downloadUrl: 'https://www.pinterest.com/',
    googlePlayId: 'com.pinterest',
    popularityBoost: 935000,
    compatibilityExtra: ['Android', 'iOS', 'Web'],
  },
  {
    term: 'Snapchat',
    matchRegex: /^snapchat/i,
    categories: ['Социальные сети', 'Общение', 'Фотография'],
    officialWebsiteUrl: 'https://www.snapchat.com/',
    downloadUrl: 'https://www.snapchat.com/download',
    googlePlayId: 'com.snapchat.android',
    popularityBoost: 930000,
    compatibilityExtra: ['Android', 'iOS', 'Web'],
  },
  {
    term: 'Zoom Workplace',
    matchRegex: /^zoom/i,
    categories: ['Общение', 'Продуктивность', 'Образование'],
    officialWebsiteUrl: 'https://zoom.us/',
    downloadUrl: 'https://zoom.us/download',
    googlePlayId: 'us.zoom.videomeetings',
    popularityBoost: 925000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Linux', 'Web'],
  },
  {
    term: 'Microsoft Word',
    matchRegex: /^microsoft word/i,
    categories: ['Продуктивность', 'Образование', 'Инструменты'],
    officialWebsiteUrl: 'https://www.microsoft.com/microsoft-365/word',
    downloadUrl: 'https://www.microsoft.com/microsoft-365/word',
    googlePlayId: 'com.microsoft.office.word',
    popularityBoost: 920000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Web'],
  },
  {
    term: 'Microsoft Excel',
    matchRegex: /^microsoft excel/i,
    categories: ['Продуктивность', 'Финансы', 'Инструменты'],
    officialWebsiteUrl: 'https://www.microsoft.com/microsoft-365/excel',
    downloadUrl: 'https://www.microsoft.com/microsoft-365/excel',
    googlePlayId: 'com.microsoft.office.excel',
    popularityBoost: 915000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Web'],
  },
  {
    term: 'Google Drive',
    matchRegex: /^google drive/i,
    categories: ['Продуктивность', 'Инструменты', 'Безопасность'],
    officialWebsiteUrl: 'https://drive.google.com/',
    downloadUrl: 'https://www.google.com/drive/download/',
    googlePlayId: 'com.google.android.apps.docs',
    popularityBoost: 910000,
    compatibilityExtra: ['Android', 'iOS', 'Windows', 'macOS', 'Web'],
  },
  {
    term: 'Duolingo',
    matchRegex: /^duolingo/i,
    categories: ['Образование', 'Развлечения'],
    officialWebsiteUrl: 'https://www.duolingo.com/',
    downloadUrl: 'https://www.duolingo.com/',
    googlePlayId: 'com.duolingo',
    popularityBoost: 905000,
    compatibilityExtra: ['Android', 'iOS', 'Web'],
  },
  {
    term: 'Shazam',
    matchRegex: /^shazam/i,
    categories: ['Музыка', 'Инструменты', 'Развлечения'],
    officialWebsiteUrl: 'https://www.shazam.com/',
    downloadUrl: 'https://www.shazam.com/apps',
    googlePlayId: 'com.shazam.android',
    popularityBoost: 900000,
    compatibilityExtra: ['Android', 'iOS', 'macOS', 'Web'],
  },

  // Additional Popular Real Apps across all 14 Categories
  // AI
  {
    term: 'Claude by Anthropic',
    matchRegex: /^claude/i,
    categories: ['Искусственный интеллект', 'Продуктивность', 'Образование'],
    officialWebsiteUrl: 'https://claude.ai/',
    downloadUrl: 'https://claude.ai/download',
    googlePlayId: 'com.anthropic.claude',
  },
  {
    term: 'Google Gemini',
    matchRegex: /gemini/i,
    categories: ['Искусственный интеллект', 'Продуктивность'],
    officialWebsiteUrl: 'https://gemini.google.com/',
    downloadUrl: 'https://gemini.google.com/',
    googlePlayId: 'com.google.android.apps.bard',
  },
  {
    term: 'Perplexity Ask Anything',
    matchRegex: /^perplexity/i,
    categories: ['Искусственный интеллект', 'Образование', 'Инструменты'],
    officialWebsiteUrl: 'https://www.perplexity.ai/',
    downloadUrl: 'https://www.perplexity.ai/hub/getting-started',
    googlePlayId: 'ai.perplexity.app.android',
  },
  {
    term: 'Microsoft Copilot',
    matchRegex: /copilot/i,
    categories: ['Искусственный интеллект', 'Продуктивность'],
    officialWebsiteUrl: 'https://copilot.microsoft.com/',
    downloadUrl: 'https://copilot.microsoft.com/',
    googlePlayId: 'com.microsoft.copilot',
  },
  {
    term: 'Character AI',
    matchRegex: /character/i,
    categories: ['Искусственный интеллект', 'Развлечения', 'Общение'],
    officialWebsiteUrl: 'https://character.ai/',
    downloadUrl: 'https://character.ai/',
    googlePlayId: 'ai.character.app',
  },

  // Social & Communication
  {
    term: 'Reddit',
    matchRegex: /^reddit$/i,
    categories: ['Социальные сети', 'Развлечения', 'Общение'],
    officialWebsiteUrl: 'https://www.reddit.com/',
    downloadUrl: 'https://www.reddit.com/',
    googlePlayId: 'com.reddit.frontpage',
  },
  {
    term: 'Threads Instagram',
    matchRegex: /^threads/i,
    categories: ['Социальные сети', 'Общение'],
    officialWebsiteUrl: 'https://www.threads.net/',
    downloadUrl: 'https://www.threads.net/',
    googlePlayId: 'com.instagram.barcelona',
  },
  {
    term: 'Signal Private Messenger',
    matchRegex: /^signal/i,
    categories: ['Общение', 'Безопасность'],
    officialWebsiteUrl: 'https://signal.org/',
    downloadUrl: 'https://signal.org/download/',
    googlePlayId: 'org.thoughtcrime.securesms',
  },
  {
    term: 'Slack',
    matchRegex: /^slack$/i,
    categories: ['Общение', 'Продуктивность'],
    officialWebsiteUrl: 'https://slack.com/',
    downloadUrl: 'https://slack.com/downloads/',
    googlePlayId: 'com.Slack',
  },
  {
    term: 'Microsoft Teams',
    matchRegex: /^microsoft teams/i,
    categories: ['Общение', 'Продуктивность'],
    officialWebsiteUrl: 'https://www.microsoft.com/microsoft-teams/',
    downloadUrl: 'https://www.microsoft.com/microsoft-teams/download-app',
    googlePlayId: 'com.microsoft.teams',
  },
  {
    term: 'Viber',
    matchRegex: /viber/i,
    categories: ['Общение', 'Социальные сети'],
    officialWebsiteUrl: 'https://www.viber.com/',
    downloadUrl: 'https://www.viber.com/download/',
    googlePlayId: 'com.viber.voip',
  },
  {
    term: 'LinkedIn',
    matchRegex: /^linkedin/i,
    categories: ['Социальные сети', 'Продуктивность'],
    officialWebsiteUrl: 'https://www.linkedin.com/',
    downloadUrl: 'https://www.linkedin.com/',
    googlePlayId: 'com.linkedin.android',
  },

  // Music
  {
    term: 'SoundCloud',
    matchRegex: /^soundcloud/i,
    categories: ['Музыка', 'Развлечения'],
    officialWebsiteUrl: 'https://soundcloud.com/',
    downloadUrl: 'https://soundcloud.com/',
    googlePlayId: 'com.soundcloud.android',
  },
  {
    term: 'YouTube Music',
    matchRegex: /^youtube music/i,
    categories: ['Музыка', 'Развлечения'],
    officialWebsiteUrl: 'https://music.youtube.com/',
    downloadUrl: 'https://music.youtube.com/',
    googlePlayId: 'com.google.android.apps.youtube.music',
  },
  {
    term: 'Deezer Music Player',
    matchRegex: /^deezer/i,
    categories: ['Музыка', 'Развлечения'],
    officialWebsiteUrl: 'https://www.deezer.com/',
    downloadUrl: 'https://www.deezer.com/download',
    googlePlayId: 'deezer.android.app',
  },
  {
    term: 'BandLab Music Making',
    matchRegex: /^bandlab/i,
    categories: ['Музыка', 'Инструменты'],
    officialWebsiteUrl: 'https://www.bandlab.com/',
    downloadUrl: 'https://www.bandlab.com/',
    googlePlayId: 'com.bandlab.bandlab',
  },

  // Video & Entertainment
  {
    term: 'Netflix',
    matchRegex: /^netflix$/i,
    categories: ['Видео', 'Развлечения'],
    officialWebsiteUrl: 'https://www.netflix.com/',
    downloadUrl: 'https://www.netflix.com/',
    googlePlayId: 'com.netflix.mediaclient',
  },
  {
    term: 'Twitch Live Streaming',
    matchRegex: /^twitch/i,
    categories: ['Видео', 'Развлечения', 'Социальные сети'],
    officialWebsiteUrl: 'https://www.twitch.tv/',
    downloadUrl: 'https://www.twitch.tv/downloads',
    googlePlayId: 'tv.twitch.android.app',
  },
  {
    term: 'Amazon Prime Video',
    matchRegex: /prime video/i,
    categories: ['Видео', 'Развлечения'],
    officialWebsiteUrl: 'https://www.primevideo.com/',
    downloadUrl: 'https://www.primevideo.com/',
    googlePlayId: 'com.amazon.avod.thirdpartyclient',
  },
  {
    term: 'Crunchyroll',
    matchRegex: /^crunchyroll/i,
    categories: ['Видео', 'Развлечения'],
    officialWebsiteUrl: 'https://www.crunchyroll.com/',
    downloadUrl: 'https://www.crunchyroll.com/',
    googlePlayId: 'com.crunchyroll.crunchyroid',
  },
  {
    term: 'VLC media player',
    matchRegex: /^vlc/i,
    categories: ['Видео', 'Инструменты'],
    officialWebsiteUrl: 'https://www.videolan.org/vlc/',
    downloadUrl: 'https://www.videolan.org/vlc/',
    googlePlayId: 'org.videolan.vlc',
  },
  {
    term: 'Plex Movies TV',
    matchRegex: /^plex/i,
    categories: ['Видео', 'Развлечения'],
    officialWebsiteUrl: 'https://www.plex.tv/',
    downloadUrl: 'https://www.plex.tv/media-server-downloads/',
    googlePlayId: 'com.plexapp.android',
  },

  // Photography & Video Editing
  {
    term: 'Adobe Lightroom',
    matchRegex: /lightroom/i,
    categories: ['Фотография', 'Инструменты'],
    officialWebsiteUrl: 'https://lightroom.adobe.com/',
    downloadUrl: 'https://www.adobe.com/products/photoshop-lightroom.html',
    googlePlayId: 'com.adobe.lrmobile',
  },
  {
    term: 'Snapseed',
    matchRegex: /^snapseed/i,
    categories: ['Фотография', 'Инструменты'],
    officialWebsiteUrl: 'https://support.google.com/snapseed/',
    downloadUrl: 'https://play.google.com/store/apps/details?id=com.niksoftware.snapseed',
    googlePlayId: 'com.niksoftware.snapseed',
  },
  {
    term: 'VSCO Photo Video Editor',
    matchRegex: /^vsco/i,
    categories: ['Фотография', 'Редактирование видео'],
    officialWebsiteUrl: 'https://www.vsco.co/',
    downloadUrl: 'https://www.vsco.co/',
    googlePlayId: 'com.vsco.cam',
  },
  {
    term: 'Picsart AI Photo Editor',
    matchRegex: /^picsart/i,
    categories: ['Фотография', 'Искусственный интеллект', 'Редактирование видео'],
    officialWebsiteUrl: 'https://picsart.com/',
    downloadUrl: 'https://picsart.com/apps',
    googlePlayId: 'com.picsart.studio',
  },
  {
    term: 'InShot Video Editor',
    matchRegex: /^inshot/i,
    categories: ['Редактирование видео', 'Видео', 'Фотография'],
    officialWebsiteUrl: 'https://inshot.com/',
    downloadUrl: 'https://inshot.com/',
    googlePlayId: 'com.camerasideas.instashot',
  },
  {
    term: 'VN Video Editor',
    matchRegex: /^vn video editor/i,
    categories: ['Редактирование видео', 'Видео'],
    officialWebsiteUrl: 'https://www.vlognow.me/',
    downloadUrl: 'https://www.vlognow.me/',
    googlePlayId: 'com.frontrow.vlog',
  },
  {
    term: 'Remini AI Photo Enhancer',
    matchRegex: /^remini/i,
    categories: ['Фотография', 'Искусственный интеллект'],
    officialWebsiteUrl: 'https://remini.ai/',
    downloadUrl: 'https://remini.ai/',
    googlePlayId: 'com.bigwinepot.nwdn.international',
  },

  // Education
  {
    term: 'Khan Academy',
    matchRegex: /^khan academy$/i,
    categories: ['Образование'],
    officialWebsiteUrl: 'https://www.khanacademy.org/',
    downloadUrl: 'https://www.khanacademy.org/downloads',
    googlePlayId: 'org.khanacademy.android',
  },
  {
    term: 'Coursera Learn new skills',
    matchRegex: /^coursera/i,
    categories: ['Образование', 'Продуктивность'],
    officialWebsiteUrl: 'https://www.coursera.org/',
    downloadUrl: 'https://www.coursera.org/',
    googlePlayId: 'org.coursera.android',
  },
  {
    term: 'Quizlet',
    matchRegex: /^quizlet/i,
    categories: ['Образование', 'Продуктивность'],
    officialWebsiteUrl: 'https://quizlet.com/',
    downloadUrl: 'https://quizlet.com/',
    googlePlayId: 'com.quizlet.quizletandroid',
  },
  {
    term: 'Photomath',
    matchRegex: /^photomath/i,
    categories: ['Образование', 'Инструменты'],
    officialWebsiteUrl: 'https://photomath.com/',
    downloadUrl: 'https://photomath.com/',
    googlePlayId: 'com.microblink.photomath',
  },
  {
    term: 'Memrise Learn Languages',
    matchRegex: /^memrise/i,
    categories: ['Образование'],
    officialWebsiteUrl: 'https://www.memrise.com/',
    downloadUrl: 'https://www.memrise.com/',
    googlePlayId: 'com.memrise.android.memrisecompanion',
  },

  // Productivity & Tools
  {
    term: 'Notion Notes Tasks Wikis',
    matchRegex: /^notion/i,
    categories: ['Продуктивность', 'Инструменты'],
    officialWebsiteUrl: 'https://www.notion.so/',
    downloadUrl: 'https://www.notion.so/desktop',
    googlePlayId: 'notion.id',
  },
  {
    term: 'Obsidian Connected Notes',
    matchRegex: /^obsidian/i,
    categories: ['Продуктивность', 'Инструменты'],
    officialWebsiteUrl: 'https://obsidian.md/',
    downloadUrl: 'https://obsidian.md/download',
    googlePlayId: 'md.obsidian',
  },
  {
    term: 'Todoist To Do List',
    matchRegex: /^todoist/i,
    categories: ['Продуктивность'],
    officialWebsiteUrl: 'https://todoist.com/',
    downloadUrl: 'https://todoist.com/downloads',
    googlePlayId: 'com.todoist',
  },
  {
    term: 'Google Translate',
    matchRegex: /^google translate/i,
    categories: ['Инструменты', 'Образование'],
    officialWebsiteUrl: 'https://translate.google.com/',
    downloadUrl: 'https://translate.google.com/',
    googlePlayId: 'com.google.android.apps.translate',
  },
  {
    term: 'Speedtest by Ookla',
    matchRegex: /^speedtest by ookla/i,
    categories: ['Инструменты', 'Безопасность'],
    officialWebsiteUrl: 'https://www.speedtest.net/',
    downloadUrl: 'https://www.speedtest.net/apps',
    googlePlayId: 'org.zwanoo.android.speedtest',
  },
  {
    term: 'Adobe Acrobat Reader',
    matchRegex: /adobe acrobat/i,
    categories: ['Продуктивность', 'Инструменты'],
    officialWebsiteUrl: 'https://www.adobe.com/acrobat/pdf-reader.html',
    downloadUrl: 'https://get.adobe.com/reader/',
    googlePlayId: 'com.adobe.reader',
  },
  {
    term: 'Dropbox Cloud Storage',
    matchRegex: /^dropbox/i,
    categories: ['Продуктивность', 'Инструменты'],
    officialWebsiteUrl: 'https://www.dropbox.com/',
    downloadUrl: 'https://www.dropbox.com/downloading',
    googlePlayId: 'com.dropbox.android',
  },
  {
    term: 'Microsoft OneDrive',
    matchRegex: /onedrive/i,
    categories: ['Продуктивность', 'Инструменты'],
    officialWebsiteUrl: 'https://onedrive.live.com/',
    downloadUrl: 'https://www.microsoft.com/microsoft-365/onedrive/download',
    googlePlayId: 'com.microsoft.skydrive',
  },
  {
    term: 'Grammarly Writing Assistant',
    matchRegex: /^grammarly/i,
    categories: ['Продуктивность', 'Образование', 'Искусственный интеллект'],
    officialWebsiteUrl: 'https://www.grammarly.com/',
    downloadUrl: 'https://www.grammarly.com/desktop',
    googlePlayId: 'com.grammarly.android.keyboard',
  },
  {
    term: 'Firefox Private Web Browser',
    matchRegex: /^firefox/i,
    categories: ['Инструменты', 'Безопасность'],
    officialWebsiteUrl: 'https://www.mozilla.org/firefox/',
    downloadUrl: 'https://www.mozilla.org/firefox/new/',
    googlePlayId: 'org.mozilla.firefox',
  },

  // Security
  {
    term: 'Bitwarden Password Manager',
    matchRegex: /^bitwarden/i,
    categories: ['Безопасность', 'Инструменты'],
    officialWebsiteUrl: 'https://bitwarden.com/',
    downloadUrl: 'https://bitwarden.com/download/',
    googlePlayId: 'com.x8bit.bitwarden',
  },
  {
    term: '1Password Password Manager',
    matchRegex: /^1password/i,
    categories: ['Безопасность', 'Продуктивность'],
    officialWebsiteUrl: 'https://1password.com/',
    downloadUrl: 'https://1password.com/downloads/',
    googlePlayId: 'com.1password.android',
  },
  {
    term: 'Proton VPN Fast Secure',
    matchRegex: /^proton vpn/i,
    categories: ['Безопасность', 'Инструменты'],
    officialWebsiteUrl: 'https://protonvpn.com/',
    downloadUrl: 'https://protonvpn.com/download',
    googlePlayId: 'ch.protonvpn.android',
  },
  {
    term: 'Google Authenticator',
    matchRegex: /^google authenticator/i,
    categories: ['Безопасность', 'Инструменты'],
    officialWebsiteUrl: 'https://safety.google/',
    downloadUrl: 'https://safety.google/',
    googlePlayId: 'com.google.android.apps.authenticator2',
  },
  {
    term: 'Malwarebytes Mobile Security',
    matchRegex: /^malwarebytes/i,
    categories: ['Безопасность'],
    officialWebsiteUrl: 'https://www.malwarebytes.com/',
    downloadUrl: 'https://www.malwarebytes.com/mwb-download',
    googlePlayId: 'org.malwarebytes.antimalware',
  },
  {
    term: 'NordVPN VPN Fast Secure',
    matchRegex: /^nordvpn/i,
    categories: ['Безопасность', 'Инструменты'],
    officialWebsiteUrl: 'https://nordvpn.com/',
    downloadUrl: 'https://nordvpn.com/download/',
    googlePlayId: 'com.nordvpn.android',
  },

  // Finance
  {
    term: 'PayPal Send Shop Manage',
    matchRegex: /^paypal/i,
    categories: ['Финансы', 'Инструменты'],
    officialWebsiteUrl: 'https://www.paypal.com/',
    downloadUrl: 'https://www.paypal.com/',
    googlePlayId: 'com.paypal.android.p2pmobile',
  },
  {
    term: 'Revolut',
    matchRegex: /^revolut/i,
    categories: ['Финансы'],
    officialWebsiteUrl: 'https://www.revolut.com/',
    downloadUrl: 'https://www.revolut.com/',
    googlePlayId: 'com.revolut.revolut',
  },
  {
    term: 'Wise ex TransferWise',
    matchRegex: /^wise/i,
    categories: ['Финансы'],
    officialWebsiteUrl: 'https://wise.com/',
    downloadUrl: 'https://wise.com/',
    googlePlayId: 'com.transferwise.android',
  },
  {
    term: 'TradingView Track All Markets',
    matchRegex: /^tradingview/i,
    categories: ['Финансы', 'Инструменты'],
    officialWebsiteUrl: 'https://www.tradingview.com/',
    downloadUrl: 'https://www.tradingview.com/desktop/',
    googlePlayId: 'com.tradingview.tradingviewapp',
  },
  {
    term: 'Splitwise',
    matchRegex: /^splitwise/i,
    categories: ['Финансы', 'Продуктивность'],
    officialWebsiteUrl: 'https://www.splitwise.com/',
    downloadUrl: 'https://www.splitwise.com/',
    googlePlayId: 'com.Splitwise.SplitwiseMobile',
  },

  // Sports
  {
    term: 'Strava Run Bike Hike',
    matchRegex: /^strava/i,
    categories: ['Спорт', 'Инструменты'],
    officialWebsiteUrl: 'https://www.strava.com/',
    downloadUrl: 'https://www.strava.com/',
    googlePlayId: 'com.strava',
  },
  {
    term: 'Nike Run Club Running Coach',
    matchRegex: /^nike run club/i,
    categories: ['Спорт'],
    officialWebsiteUrl: 'https://www.nike.com/nrc-app',
    downloadUrl: 'https://www.nike.com/nrc-app',
    googlePlayId: 'com.nike.plusgps',
  },
  {
    term: 'Flashscore live scores',
    matchRegex: /^flashscore/i,
    categories: ['Спорт', 'Развлечения'],
    officialWebsiteUrl: 'https://www.flashscore.com/',
    downloadUrl: 'https://www.flashscore.com/mobile/',
    googlePlayId: 'eu.livesport.FlashScore_com',
  },
  {
    term: 'Sofascore Live Sports Scores',
    matchRegex: /^sofascore/i,
    categories: ['Спорт'],
    officialWebsiteUrl: 'https://www.sofascore.com/',
    downloadUrl: 'https://www.sofascore.com/',
    googlePlayId: 'com.sofascore.results',
  },
  {
    term: 'adidas Running',
    matchRegex: /^adidas running/i,
    categories: ['Спорт'],
    officialWebsiteUrl: 'https://www.runtastic.com/',
    downloadUrl: 'https://www.runtastic.com/',
    googlePlayId: 'com.runtastic.android',
  },
];

async function fetchJson(url, timeoutMs = 9000) {
  for (let attempt = 0; attempt < 3; attempt++) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (res.status === 429 || res.status === 403) {
        clearTimeout(timer);
        await new Promise((r) => setTimeout(r, 1200 * (attempt + 1)));
        continue;
      }
      if (!res.ok) return null;
      return await res.json();
    } catch {
      if (attempt === 2) return null;
      await new Promise((r) => setTimeout(r, 700));
    } finally {
      clearTimeout(timer);
    }
  }
  return null;
}

async function resolveApp(spec) {
  const url = `https://itunes.apple.com/search?term=${encodeURIComponent(spec.term)}&entity=software&limit=5`;
  const res = await fetchJson(url, 9000);
  const results = (res?.results || []).filter(
    (r) => r.kind === 'software' && r.primaryGenreName !== 'Games' && r.trackId && r.description
  );
  if (results.length === 0) return null;

  const hit =
    results.find((r) => spec.matchRegex && spec.matchRegex.test(r.trackName || '')) ||
    results[0];

  const iconUrl = hit.artworkUrl512 || hit.artworkUrl100;
  if (!iconUrl) return null;

  const screenshots = Array.from(
    new Set([...(hit.screenshotUrls || []), ...(hit.ipadScreenshotUrls || [])])
  )
    .filter(Boolean)
    .slice(0, 5);

  const desc = String(hit.description || '')
    .replace(/\r?\n+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 480);

  if (desc.length < 20) return null;

  const sizeBytes = hit.fileSizeBytes ? Number(hit.fileSizeBytes) : null;
  const sizeMb = sizeBytes ? +(sizeBytes / (1024 * 1024)).toFixed(1) : null;
  const priceUsd = typeof hit.price === 'number' ? +hit.price.toFixed(2) : null;
  const isFree = priceUsd === 0;

  const platforms = spec.compatibilityExtra
    ? spec.compatibilityExtra
    : ['Android', 'iOS'];

  const minIos = hit.minimumOsVersion ? `iOS ${hit.minimumOsVersion}+` : 'iOS 14.0+';
  const compatibility = `${platforms.join(', ')} (${minIos} / Android 8.0+)`;

  const googlePlayUrl = spec.googlePlayId
    ? `https://play.google.com/store/apps/details?id=${spec.googlePlayId}`
    : `https://play.google.com/store/search?q=${encodeURIComponent(hit.trackName)}&c=apps`;

  const officialWebsiteUrl =
    spec.officialWebsiteUrl ||
    (hit.sellerUrl && hit.sellerUrl.startsWith('https://') ? hit.sellerUrl : hit.trackViewUrl);

  const basePop = hit.userRatingCount || 25000;
  const popularityScore = (spec.popularityBoost || 0) + Math.min(800000, basePop);

  return {
    id: `app-${hit.trackId}`,
    itemType: 'app',
    title: hit.trackName.trim(),
    developer: hit.artistName || 'Official Developer',
    publisher: hit.sellerName || hit.artistName || 'Official Publisher',
    releaseDate: hit.releaseDate ? hit.releaseDate.slice(0, 10) : 'Official Release',
    description: desc,
    iconUrl,
    coverUrl: screenshots[0] || iconUrl,
    screenshots,
    categories: spec.categories,
    genres: Array.isArray(hit.genres) ? hit.genres.slice(0, 3) : spec.categories.slice(0, 2),
    isFree,
    priceUsd,
    originalPriceUsd: priceUsd,
    discountPercent: 0,
    rating: typeof hit.averageUserRating === 'number' ? +hit.averageUserRating.toFixed(1) : null,
    ratingsCount: typeof hit.userRatingCount === 'number' ? hit.userRatingCount : null,
    popularityScore,
    sizeMb,
    compatibility,
    platforms,
    officialWebsiteUrl,
    downloadUrl: spec.downloadUrl || officialWebsiteUrl,
    googlePlayUrl,
    appStoreUrl: hit.trackViewUrl,
    version: hit.version || undefined,
    isFeatured: Boolean(spec.popularityBoost),
  };
}

async function main() {
  const byId = new Map();
  const byTitle = new Set();
  const usedIcons = new Set();

  for (let i = 0; i < CURATED_APPS.length; i += 3) {
    const batch = CURATED_APPS.slice(i, i + 3);
    const items = await Promise.all(batch.map((spec) => resolveApp(spec)));
    for (const app of items) {
      if (!app) continue;
      const tKey = app.title.toLowerCase();
      if (byId.has(app.id) || byTitle.has(tKey) || usedIcons.has(app.iconUrl)) continue;
      byId.set(app.id, app);
      byTitle.add(tKey);
      usedIcons.add(app.iconUrl);
    }
    await new Promise((r) => setTimeout(r, 350));
  }

  const apps = Array.from(byId.values()).sort((a, b) => b.popularityScore - a.popularityScore);
  console.log(`Built ${apps.length} unique real apps!`);

  const catCounts = {};
  for (const c of APP_CATEGORIES) catCounts[c] = 0;
  for (const a of apps) {
    for (const c of a.categories) catCounts[c] = (catCounts[c] || 0) + 1;
  }
  console.log('App category coverage:', catCounts);

  fs.writeFileSync(OUT_PATH, JSON.stringify(apps, null, 2));
}

main();
