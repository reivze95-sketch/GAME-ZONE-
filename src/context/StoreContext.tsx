import React, { createContext, useContext, useEffect, useState, useCallback, useMemo } from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  collection,
  doc,
  getDoc,
  getDocs,
  setDoc,
  deleteDoc,
  updateDoc,
  query,
  orderBy,
  limit,
  where,
  serverTimestamp,
} from 'firebase/firestore';
import {
  auth,
  db,
  googleProvider,
  ADMIN_BOOTSTRAP_EMAIL,
  OperationType,
  handleFirestoreError,
  testFirestoreConnection,
  signInWithPopup,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  updateProfile,
  signOut,
  clampStr,
  sanitizeId,
} from '../lib/firebase';
import type {
  CartItem,
  GameItem,
  OrderRecord,
  PaymentStatusResponse,
  ReviewItem,
} from '../types/game';

interface FavoriteEntry {
  gameId: string;
  title: string;
  coverUrl: string;
  addedAtMs: number;
}

interface HistoryEntry {
  gameId: string;
  title: string;
  coverUrl: string;
  viewedAtMs: number;
}

interface StoreContextValue {
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  displayName: string;
  avatarUrl: string;
  cart: CartItem[];
  cartCount: number;
  cartTotal: number;
  cartSavings: number;
  favorites: FavoriteEntry[];
  history: HistoryEntry[];
  orders: OrderRecord[];
  customGames: GameItem[];
  hiddenGameIds: Set<string>;
  paymentStatus: PaymentStatusResponse;
  authModalOpen: boolean;
  cartDrawerOpen: boolean;
  toastMessage: string | null;
  setAuthModalOpen: (open: boolean) => void;
  setCartDrawerOpen: (open: boolean) => void;
  showToast: (msg: string) => void;
  signInWithGoogle: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  registerWithEmail: (email: string, password: string, name: string) => Promise<void>;
  updateUserProfileInfo: (name: string, avatar: string) => Promise<void>;
  logout: () => Promise<void>;
  addToCart: (game: GameItem) => void;
  removeFromCart: (gameId: string) => void;
  updateCartQuantity: (gameId: string, qty: number) => void;
  clearCart: () => void;
  toggleFavorite: (game: GameItem) => Promise<void>;
  isFavorite: (gameId: string) => boolean;
  recordGameView: (game: GameItem) => Promise<void>;
  createOrder: (onlyFree?: boolean) => Promise<OrderRecord | null>;
  refreshUserCollections: () => Promise<void>;
  refreshAdminOverrides: () => Promise<void>;
  loadReviewsForGame: (gameId: string) => Promise<ReviewItem[]>;
  submitReview: (gameId: string, rating: number, comment: string) => Promise<void>;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const LS_CART_KEY = 'gamezone_cart_v1';
const LS_FAV_KEY = 'gamezone_favorites_v1';
const LS_HIST_KEY = 'gamezone_history_v1';

function readLocalJson<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export const StoreProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdminDoc, setIsAdminDoc] = useState(false);

  const [cart, setCart] = useState<CartItem[]>(() => readLocalJson<CartItem[]>(LS_CART_KEY, []));
  const [favorites, setFavorites] = useState<FavoriteEntry[]>(() => readLocalJson<FavoriteEntry[]>(LS_FAV_KEY, []));
  const [history, setHistory] = useState<HistoryEntry[]>(() => readLocalJson<HistoryEntry[]>(LS_HIST_KEY, []));
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [customGames, setCustomGames] = useState<GameItem[]>([]);
  const [hiddenGameIds, setHiddenGameIds] = useState<Set<string>>(new Set());

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatusResponse>({
    configured: false,
    provider: null,
    message: 'Оплата временно недоступна',
    supportedNote: 'Для приёма платежей необходимо подключить платёжный сервис.',
  });

  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [cartDrawerOpen, setCartDrawerOpen] = useState(false);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showToast = useCallback((msg: string) => {
    setToastMessage(msg);
    window.setTimeout(() => {
      setToastMessage((prev) => (prev === msg ? null : prev));
    }, 3200);
  }, []);

  // Persist cart/favorites/history in LocalStorage
  useEffect(() => {
    try {
      localStorage.setItem(LS_CART_KEY, JSON.stringify(cart));
    } catch {
      // ignore storage quota errors
    }
  }, [cart]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_FAV_KEY, JSON.stringify(favorites));
    } catch {
      // ignore
    }
  }, [favorites]);

  useEffect(() => {
    try {
      localStorage.setItem(LS_HIST_KEY, JSON.stringify(history));
    } catch {
      // ignore
    }
  }, [history]);

  // Startup connection check & payment status fetch
  useEffect(() => {
    testFirestoreConnection();
    fetch('/api/payments/status')
      .then((r) => r.json())
      .then((data: PaymentStatusResponse) => setPaymentStatus(data))
      .catch(() => {});
  }, []);

  const refreshAdminOverrides = useCallback(async () => {
    try {
      const customSnap = await getDocs(
        query(collection(db, 'customGames'), where('isActive', '==', true), limit(100))
      );
      const list: GameItem[] = [];
      customSnap.forEach((docSnap) => {
        const d = docSnap.data();
        const priceUsd = Number(d.priceUsd || 0);
        const discountPercent = Number(d.discountPercent || 0);
        const originalPriceUsd =
          discountPercent > 0 && discountPercent < 99
            ? +(priceUsd / (1 - discountPercent / 100)).toFixed(2)
            : priceUsd;
        list.push({
          id: String(d.gameId || docSnap.id),
          title: String(d.title || 'Без названия'),
          developer: String(d.developer || 'Studio'),
          publisher: String(d.publisher || 'Publisher'),
          releaseDate: 'GAMEZONE Store',
          description: String(d.description || ''),
          coverUrl: String(d.coverUrl || ''),
          screenshots: Array.isArray(d.screenshots) ? d.screenshots : [],
          categories: Array.isArray(d.categories) ? d.categories : ['Action'],
          genres: Array.isArray(d.categories) ? d.categories.slice(0, 2) : ['Action'],
          isFree: Boolean(d.isFree),
          priceUsd,
          originalPriceUsd,
          discountPercent,
          rating: 4.8,
          ratingsCount: 120,
          popularityScore: 250000,
          systemRequirements: {
            minimum: 'OS: Windows 10 64-bit, CPU: Core i5, RAM: 8 GB, GPU: GTX 1050',
            recommended: 'OS: Windows 11 64-bit, CPU: Core i5 / Ryzen 5, RAM: 16 GB, GPU: RTX 2060',
          },
          sizeGb: 15,
          officialStoreUrl: String(d.officialStoreUrl || '#'),
          isBrowserPlayable: false,
          platforms: ['Windows', 'PC'],
          isFeatured: true,
          isNewRelease: true,
          isCustom: true,
        });
      });
      setCustomGames(list);

      const hiddenSnap = await getDocs(
        query(collection(db, 'hiddenGames'), where('hidden', '==', true), limit(200))
      );
      const hiddenSet = new Set<string>();
      hiddenSnap.forEach((docSnap) => {
        hiddenSet.add(docSnap.id);
      });
      setHiddenGameIds(hiddenSet);
    } catch {
      // Public overrides optional when offline
    }
  }, []);

  useEffect(() => {
    refreshAdminOverrides();
  }, [refreshAdminOverrides]);

  const refreshUserCollections = useCallback(async () => {
    const current = auth.currentUser;
    if (!current || !current.emailVerified) return;

    const uid = current.uid;

    try {
      const favPath = `users/${uid}/favorites`;
      const favSnap = await getDocs(
        query(collection(db, favPath), orderBy('addedAt', 'desc'), limit(100))
      );
      const remoteFavs: FavoriteEntry[] = [];
      favSnap.forEach((d) => {
        const data = d.data();
        remoteFavs.push({
          gameId: String(data.gameId || d.id),
          title: String(data.title || ''),
          coverUrl: String(data.coverUrl || ''),
          addedAtMs: data.addedAt?.toMillis?.() || Date.now(),
        });
      });
      if (remoteFavs.length > 0) {
        setFavorites(remoteFavs);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${uid}/favorites`);
    }

    try {
      const histPath = `users/${uid}/history`;
      const histSnap = await getDocs(
        query(collection(db, histPath), orderBy('viewedAt', 'desc'), limit(40))
      );
      const remoteHist: HistoryEntry[] = [];
      histSnap.forEach((d) => {
        const data = d.data();
        remoteHist.push({
          gameId: String(data.gameId || d.id),
          title: String(data.title || ''),
          coverUrl: String(data.coverUrl || ''),
          viewedAtMs: data.viewedAt?.toMillis?.() || Date.now(),
        });
      });
      if (remoteHist.length > 0) {
        setHistory(remoteHist);
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${uid}/history`);
    }

    try {
      const ordersPath = `users/${uid}/orders`;
      const orderSnap = await getDocs(
        query(collection(db, ordersPath), orderBy('createdAt', 'desc'), limit(50))
      );
      const remoteOrders: OrderRecord[] = [];
      orderSnap.forEach((d) => {
        const data = d.data();
        remoteOrders.push({
          orderId: String(data.orderId || d.id),
          userId: String(data.userId || uid),
          items: Array.isArray(data.items) ? data.items : [],
          totalAmount: Number(data.totalAmount || 0),
          currency: 'USD',
          status: data.status || 'pending_payment',
          paymentNote: String(data.paymentNote || ''),
          createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
        });
      });
      setOrders(remoteOrders);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, `users/${uid}/orders`);
    }
  }, []);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setIsAdminDoc(false);
        setOrders([]);
        return;
      }

      if (nextUser.emailVerified) {
        // Ensure user profile doc exists in Firestore
        const profilePath = `users/${nextUser.uid}`;
        try {
          const ref = doc(db, 'users', nextUser.uid);
          const snap = await getDoc(ref);
          if (!snap.exists()) {
            await setDoc(ref, {
              uid: nextUser.uid,
              email: clampStr(nextUser.email || 'user@gamezone.local', 200),
              displayName: clampStr(nextUser.displayName || nextUser.email?.split('@')[0] || 'Player', 80),
              avatarUrl: clampStr(nextUser.photoURL || '', 500),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          }
        } catch (err) {
          handleFirestoreError(err, OperationType.WRITE, profilePath);
        }

        // Check /admins/{uid}
        try {
          const adminSnap = await getDoc(doc(db, 'admins', nextUser.uid));
          setIsAdminDoc(adminSnap.exists());
        } catch {
          setIsAdminDoc(false);
        }

        await refreshUserCollections();
      }
    });
    return () => unsub();
  }, [refreshUserCollections]);

  const isAdmin = Boolean(
    user &&
      user.emailVerified &&
      (user.email === ADMIN_BOOTSTRAP_EMAIL || isAdminDoc)
  );

  const displayName = user?.displayName || user?.email?.split('@')[0] || 'Гость';
  const avatarUrl = user?.photoURL || '';

  const signInWithGoogle = async () => {
    await signInWithPopup(auth, googleProvider);
    setAuthModalOpen(false);
    showToast('Вы вошли в аккаунт GAMEZONE');
  };

  const signInWithEmail = async (email: string, password: string) => {
    const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
    if (!cred.user.emailVerified) {
      await sendEmailVerification(cred.user).catch(() => {});
      showToast('Письмо с подтверждением отправлено на ваш email.');
    } else {
      setAuthModalOpen(false);
      showToast('Добро пожаловать в GAMEZONE!');
    }
  };

  const registerWithEmail = async (email: string, password: string, name: string) => {
    const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
    await updateProfile(cred.user, {
      displayName: clampStr(name || email.split('@')[0], 80),
    });
    await sendEmailVerification(cred.user).catch(() => {});
    showToast('Аккаунт создан! Подтвердите email по ссылке из письма.');
  };

  const updateUserProfileInfo = async (name: string, avatar: string) => {
    const current = auth.currentUser;
    if (!current) throw new Error('Необходима авторизация');
    const safeName = clampStr(name, 80);
    const safeAvatar = clampStr(avatar, 500);
    await updateProfile(current, {
      displayName: safeName,
      photoURL: safeAvatar || null,
    });
    if (current.emailVerified) {
      const profilePath = `users/${current.uid}`;
      try {
        await updateDoc(doc(db, 'users', current.uid), {
          displayName: safeName,
          avatarUrl: safeAvatar,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.UPDATE, profilePath);
      }
    }
    setUser({ ...current });
    showToast('Профиль обновлён');
  };

  const logout = async () => {
    await signOut(auth);
    showToast('Вы вышли из аккаунта');
  };

  const addToCart = useCallback(
    (game: GameItem) => {
      if (!game.isFree && game.priceUsd === null) {
        showToast('Цена уточняется в официальном магазине игры');
        return;
      }
      const resolvedPrice = game.isFree ? 0 : (game.priceUsd ?? 0);
      const resolvedOrig = game.isFree ? 0 : (game.originalPriceUsd ?? resolvedPrice);

      setCart((prev) => {
        const existing = prev.find((i) => i.gameId === game.id);
        if (existing) {
          return prev.map((i) =>
            i.gameId === game.id ? { ...i, quantity: Math.min(10, i.quantity + 1) } : i
          );
        }
        return [
          ...prev,
          {
            gameId: game.id,
            title: game.title,
            developer: game.developer,
            coverUrl: game.coverUrl,
            priceUsd: resolvedPrice,
            originalPriceUsd: resolvedOrig,
            discountPercent: game.discountPercent,
            isFree: Boolean(game.isFree || resolvedPrice === 0),
            quantity: 1,
          },
        ];
      });
      showToast(`«${game.title}» добавлена в корзину`);
    },
    [showToast]
  );

  const removeFromCart = useCallback((gameId: string) => {
    setCart((prev) => prev.filter((i) => i.gameId !== gameId));
  }, []);

  const updateCartQuantity = useCallback((gameId: string, qty: number) => {
    if (qty <= 0) {
      setCart((prev) => prev.filter((i) => i.gameId !== gameId));
      return;
    }
    setCart((prev) =>
      prev.map((i) => (i.gameId === gameId ? { ...i, quantity: Math.min(10, qty) } : i))
    );
  }, []);

  const clearCart = useCallback(() => {
    setCart([]);
  }, []);

  const cartCount = useMemo(() => cart.reduce((acc, i) => acc + i.quantity, 0), [cart]);
  const cartTotal = useMemo(
    () => +cart.reduce((acc, i) => acc + i.priceUsd * i.quantity, 0).toFixed(2),
    [cart]
  );
  const cartSavings = useMemo(
    () =>
      +cart
        .reduce((acc, i) => acc + Math.max(0, i.originalPriceUsd - i.priceUsd) * i.quantity, 0)
        .toFixed(2),
    [cart]
  );

  const isFavorite = useCallback(
    (gameId: string) => favorites.some((f) => f.gameId === gameId),
    [favorites]
  );

  const toggleFavorite = useCallback(
    async (game: GameItem) => {
      const exists = favorites.some((f) => f.gameId === game.id);
      const safeId = sanitizeId(game.id);

      if (exists) {
        setFavorites((prev) => prev.filter((f) => f.gameId !== game.id));
        showToast(`Удалено из избранного: ${game.title}`);
        if (auth.currentUser?.emailVerified) {
          const p = `users/${auth.currentUser.uid}/favorites/${safeId}`;
          try {
            await deleteDoc(doc(db, 'users', auth.currentUser.uid, 'favorites', safeId));
          } catch (err) {
            handleFirestoreError(err, OperationType.DELETE, p);
          }
        }
      } else {
        const entry: FavoriteEntry = {
          gameId: game.id,
          title: game.title,
          coverUrl: game.coverUrl,
          addedAtMs: Date.now(),
        };
        setFavorites((prev) => [entry, ...prev.filter((f) => f.gameId !== game.id)]);
        showToast(`Добавлено в избранное: ${game.title}`);
        if (auth.currentUser?.emailVerified) {
          const p = `users/${auth.currentUser.uid}/favorites/${safeId}`;
          try {
            await setDoc(doc(db, 'users', auth.currentUser.uid, 'favorites', safeId), {
              gameId: safeId,
              title: clampStr(game.title, 180),
              coverUrl: clampStr(game.coverUrl, 500),
              addedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.WRITE, p);
          }
        }
      }
    },
    [favorites, showToast]
  );

  const recordGameView = useCallback(async (game: GameItem) => {
    const safeId = sanitizeId(game.id);
    setHistory((prev) => {
      const next = [
        { gameId: game.id, title: game.title, coverUrl: game.coverUrl, viewedAtMs: Date.now() },
        ...prev.filter((h) => h.gameId !== game.id),
      ].slice(0, 40);
      return next;
    });

    if (auth.currentUser?.emailVerified) {
      const p = `users/${auth.currentUser.uid}/history/${safeId}`;
      try {
        await setDoc(doc(db, 'users', auth.currentUser.uid, 'history', safeId), {
          gameId: safeId,
          title: clampStr(game.title, 180),
          coverUrl: clampStr(game.coverUrl, 500),
          viewedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, p);
      }
    }
  }, []);

  const createOrder = useCallback(
    async (onlyFree = false): Promise<OrderRecord | null> => {
      const current = auth.currentUser;
      if (!current || !current.emailVerified) {
        setAuthModalOpen(true);
        showToast('Войдите в подтверждённый аккаунт для оформления заказа');
        return null;
      }

      const targetItems = onlyFree ? cart.filter((i) => i.isFree || i.priceUsd === 0) : cart;
      if (targetItems.length === 0) return null;

      const totalAmount = +targetItems
        .reduce((acc, i) => acc + i.priceUsd * i.quantity, 0)
        .toFixed(2);
      const isAllFree = totalAmount === 0;

      // Never fake a paid checkout when payment gateway isn't connected
      if (!isAllFree && !paymentStatus.configured) {
        showToast('Оплата временно недоступна. Сохраняем заказ со статусом ожидания оплаты.');
      }

      const orderId = sanitizeId(`ord-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`);
      const status: OrderRecord['status'] = isAllFree ? 'free_claimed' : 'pending_payment';
      const paymentNote = isAllFree
        ? 'Бесплатная цифровая лицензия добавлена в библиотеку'
        : paymentStatus.configured
        ? `Ожидает подтверждения (${paymentStatus.provider})`
        : 'Оплата временно недоступна (платёжный шлюз не подключён)';

      const payloadItems = targetItems.slice(0, 25).map((i) => ({
        gameId: sanitizeId(i.gameId),
        title: clampStr(i.title, 180),
        priceUsd: Number(i.priceUsd),
        quantity: Number(i.quantity),
        isFree: Boolean(i.isFree),
      }));

      const path = `users/${current.uid}/orders/${orderId}`;
      try {
        await setDoc(doc(db, 'users', current.uid, 'orders', orderId), {
          orderId,
          userId: current.uid,
          items: payloadItems,
          totalAmount,
          currency: 'USD',
          status,
          paymentNote: clampStr(paymentNote, 250),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.CREATE, path);
      }

      const created: OrderRecord = {
        orderId,
        userId: current.uid,
        items: payloadItems,
        totalAmount,
        currency: 'USD',
        status,
        paymentNote,
        createdAtMs: Date.now(),
      };

      setOrders((prev) => [created, ...prev]);
      if (isAllFree) {
        setCart((prev) => prev.filter((i) => !(i.isFree || i.priceUsd === 0)));
        showToast('Бесплатные игры добавлены в ваши покупки!');
      } else {
        setCart([]);
      }
      return created;
    },
    [cart, paymentStatus, showToast]
  );

  const loadReviewsForGame = useCallback(async (gameId: string): Promise<ReviewItem[]> => {
    const safeId = sanitizeId(gameId);
    try {
      const q = query(
        collection(db, 'reviews'),
        where('gameId', '==', safeId),
        where('status', '==', 'published'),
        limit(50)
      );
      const snap = await getDocs(q);
      const list: ReviewItem[] = [];
      snap.forEach((d) => {
        const data = d.data();
        list.push({
          id: d.id,
          gameId: String(data.gameId),
          userId: String(data.userId),
          authorName: String(data.authorName || 'Player'),
          authorAvatar: String(data.authorAvatar || ''),
          rating: Number(data.rating || 5),
          comment: String(data.comment || ''),
          status: data.status || 'published',
          createdAtMs: data.createdAt?.toMillis?.() || Date.now(),
        });
      });
      return list.sort((a, b) => b.createdAtMs - a.createdAtMs);
    } catch (err) {
      handleFirestoreError(err, OperationType.LIST, 'reviews');
    }
  }, []);

  const submitReview = useCallback(
    async (gameId: string, rating: number, comment: string) => {
      const current = auth.currentUser;
      if (!current || !current.emailVerified) {
        setAuthModalOpen(true);
        throw new Error('Требуется вход в подтверждённый аккаунт');
      }
      const safeGameId = sanitizeId(gameId);
      const reviewId = sanitizeId(`rev-${safeGameId}-${current.uid}`);
      const safeComment = clampStr(comment, 1500);
      if (safeComment.length < 3) {
        throw new Error('Отзыв должен содержать минимум 3 символа');
      }

      const path = `reviews/${reviewId}`;
      try {
        await setDoc(doc(db, 'reviews', reviewId), {
          gameId: safeGameId,
          userId: current.uid,
          authorName: clampStr(current.displayName || current.email?.split('@')[0] || 'Player', 80),
          authorAvatar: clampStr(current.photoURL || '', 500),
          rating: Math.min(5, Math.max(1, Math.round(rating))),
          comment: safeComment,
          status: 'published',
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
        showToast('Отзыв опубликован!');
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    [showToast]
  );

  return (
    <StoreContext.Provider
      value={{
        user,
        authReady,
        isAdmin,
        displayName,
        avatarUrl,
        cart,
        cartCount,
        cartTotal,
        cartSavings,
        favorites,
        history,
        orders,
        customGames,
        hiddenGameIds,
        paymentStatus,
        authModalOpen,
        cartDrawerOpen,
        toastMessage,
        setAuthModalOpen,
        setCartDrawerOpen,
        showToast,
        signInWithGoogle,
        signInWithEmail,
        registerWithEmail,
        updateUserProfileInfo,
        logout,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        clearCart,
        toggleFavorite,
        isFavorite,
        recordGameView,
        createOrder,
        refreshUserCollections,
        refreshAdminOverrides,
        loadReviewsForGame,
        submitReview,
      }}
    >
      {children}
    </StoreContext.Provider>
  );
};

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore must be used inside StoreProvider');
  return ctx;
}
