export type GameCategory =
  | 'Action'
  | 'Adventure'
  | 'Racing'
  | 'Horror'
  | 'Shooting'
  | 'Simulator'
  | 'Sports'
  | 'Strategy'
  | 'RPG'
  | 'Multiplayer'
  | 'Offline'
  | 'Online'
  | 'Puzzle'
  | 'Arcade'
  | 'Survival'
  | 'Open World'
  | 'Sandbox';

export const ALL_GAME_CATEGORIES: GameCategory[] = [
  'Action',
  'Adventure',
  'Racing',
  'Horror',
  'Shooting',
  'Simulator',
  'Sports',
  'Strategy',
  'RPG',
  'Multiplayer',
  'Offline',
  'Online',
  'Puzzle',
  'Arcade',
  'Survival',
  'Open World',
  'Sandbox',
];

export const CATEGORY_LABELS_RU: Record<GameCategory, string> = {
  Action: 'Экшен',
  Adventure: 'Приключения',
  Racing: 'Гонки',
  Horror: 'Хоррор',
  Shooting: 'Шутеры',
  Simulator: 'Симуляторы',
  Sports: 'Спорт',
  Strategy: 'Стратегии',
  RPG: 'Ролевые (RPG)',
  Multiplayer: 'Мультиплеер',
  Offline: 'Оффлайн',
  Online: 'Онлайн',
  Puzzle: 'Головоломки',
  Arcade: 'Аркады',
  Survival: 'Выживание',
  'Open World': 'Открытый мир',
  Sandbox: 'Песочница',
};

export interface SystemRequirements {
  minimum: string;
  recommended: string;
}

export interface GameItem {
  id: string;
  steamAppId?: number;
  freetogameId?: number;
  builtinEngineId?: string;
  title: string;
  developer: string;
  publisher: string;
  releaseDate: string;
  description: string;
  coverUrl: string;
  screenshots: string[];
  categories: string[];
  genres: string[];
  isFree: boolean;
  priceUsd: number | null;
  originalPriceUsd: number | null;
  discountPercent: number;
  priceConfirmed?: boolean;
  rating: number | null;
  ratingsCount: number | null;
  popularityScore: number;
  systemRequirements: SystemRequirements;
  sizeGb: number | null;
  officialStoreUrl: string;
  isBrowserPlayable: boolean;
  externalPlayUrl?: string;
  platforms: string[];
  isFeatured?: boolean;
  isNewRelease?: boolean;
  isCustom?: boolean;
}

export interface CatalogResponse {
  items: GameItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  categoryCounts: Record<string, number>;
}

export interface GameDetailResponse {
  game: GameItem;
  similar: GameItem[];
}

export interface NewsItem {
  id: string;
  appId: number;
  gameTitle: string;
  title: string;
  url: string;
  author: string;
  feedLabel: string;
  summary: string;
  dateUnix: number;
  imageUrl: string;
  category: 'news' | 'update' | 'esports';
}

export interface EsportsResponse {
  liveApiConnected: boolean;
  providerNote: string;
  disciplines: {
    gameId: string;
    appId: number;
    name: string;
    circuit: string;
    officialPortal: string;
    coverUrl: string;
  }[];
  announcements: NewsItem[];
}

export interface PaymentStatusResponse {
  configured: boolean;
  provider: string | null;
  message: string;
  supportedNote: string;
}

export interface CartItem {
  gameId: string;
  title: string;
  developer: string;
  coverUrl: string;
  priceUsd: number;
  originalPriceUsd: number;
  discountPercent: number;
  isFree: boolean;
  quantity: number;
}

export interface ReviewItem {
  id: string;
  gameId: string;
  userId: string;
  authorName: string;
  authorAvatar: string;
  rating: number;
  comment: string;
  status: 'published' | 'hidden';
  createdAtMs: number;
}

export interface OrderRecord {
  orderId: string;
  userId: string;
  items: {
    gameId: string;
    title: string;
    priceUsd: number;
    quantity: number;
    isFree: boolean;
  }[];
  totalAmount: number;
  currency: 'USD';
  status: 'pending_payment' | 'free_claimed' | 'cancelled';
  paymentNote: string;
  createdAtMs: number;
}

export type AppCategory =
  | 'Социальные сети'
  | 'Общение'
  | 'Музыка'
  | 'Видео'
  | 'Фотография'
  | 'Редактирование видео'
  | 'Образование'
  | 'Искусственный интеллект'
  | 'Продуктивность'
  | 'Безопасность'
  | 'Финансы'
  | 'Инструменты'
  | 'Спорт'
  | 'Развлечения';

export const APP_CATEGORIES: AppCategory[] = [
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

export type SearchScope = 'all' | 'games' | 'apps';

export interface AppItem {
  id: string;
  itemType: 'app';
  title: string;
  developer: string;
  publisher: string;
  releaseDate: string;
  description: string;
  iconUrl: string;
  coverUrl: string;
  screenshots: string[];
  categories: string[];
  genres: string[];
  isFree: boolean;
  priceUsd: number | null;
  originalPriceUsd: number | null;
  discountPercent: number;
  rating: number | null;
  ratingsCount: number | null;
  popularityScore: number;
  sizeMb: number | null;
  compatibility: string;
  platforms: string[];
  officialWebsiteUrl: string;
  downloadUrl: string;
  googlePlayUrl: string;
  appStoreUrl: string;
  version?: string;
  isFeatured?: boolean;
}

export interface AppsResponse {
  items: AppItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
  categoryCounts: Record<string, number>;
}

export interface AppDetailResponse {
  app: AppItem;
  similar: AppItem[];
}

export type UnifiedCatalogEntry =
  | (GameItem & { itemType?: 'game' })
  | AppItem;

export interface UnifiedSearchResponse {
  items: UnifiedCatalogEntry[];
  total: number;
  gamesTotal: number;
  appsTotal: number;
  page: number;
  limit: number;
  totalPages: number;
}

