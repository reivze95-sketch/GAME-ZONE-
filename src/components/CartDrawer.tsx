import React, { useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, AlertCircle, CheckCircle2 } from 'lucide-react';
import { useStore } from '../context/StoreContext';
import { GameArtwork } from './GameArtwork';

interface CartDrawerProps {
  onGoToPurchases: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onGoToPurchases }) => {
  const {
    cart,
    cartCount,
    cartTotal,
    cartSavings,
    cartDrawerOpen,
    setCartDrawerOpen,
    removeFromCart,
    updateCartQuantity,
    clearCart,
    paymentStatus,
    createOrder,
    user,
    setAuthModalOpen,
  } = useStore();

  const [checkingOut, setCheckingOut] = useState(false);
  const [checkoutResult, setCheckoutResult] = useState<string | null>(null);

  if (!cartDrawerOpen) return null;

  const hasFreeItems = cart.some((i) => i.isFree || i.priceUsd === 0);
  const hasPaidItems = cart.some((i) => !i.isFree && i.priceUsd > 0);

  const handleClaimFree = async () => {
    setCheckingOut(true);
    setCheckoutResult(null);
    try {
      const ord = await createOrder(true);
      if (ord) {
        setCheckoutResult(
          `Бесплатные игры оформлены (заказ ${ord.orderId}). Лицензии добавлены в историю покупок.`
        );
      }
    } finally {
      setCheckingOut(false);
    }
  };

  const handleReservePaidOrder = async () => {
    if (!user) {
      setAuthModalOpen(true);
      return;
    }
    setCheckingOut(true);
    setCheckoutResult(null);
    try {
      const ord = await createOrder(false);
      if (ord) {
        setCheckoutResult(
          paymentStatus.configured
            ? `Заказ ${ord.orderId} создан и передан в ${paymentStatus.provider}.`
            : `Заказ ${ord.orderId} сохранён со статусом «Ожидает оплаты». Оплата временно недоступна до подключения платёжного сервиса.`
        );
      }
    } finally {
      setCheckingOut(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/70 backdrop-blur-sm">
      <div className="w-full max-w-md bg-[#0D0F19] border-l border-white/10 h-full flex flex-col">
        <div className="p-5 border-b border-white/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-violet-400" />
            <h2 className="font-display text-lg font-bold text-white">
              Корзина ({cartCount})
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setCartDrawerOpen(false)}
            aria-label="Закрыть корзину"
            className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-white/5 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 space-y-4">
          {checkoutResult && (
            <div className="p-4 rounded-xl bg-blue-500/10 border border-blue-500/30 text-xs text-blue-200 space-y-2">
              <div className="flex items-center gap-2 font-semibold text-white">
                <CheckCircle2 className="w-4 h-4 text-blue-400" />
                Статус оформления
              </div>
              <p>{checkoutResult}</p>
              <button
                type="button"
                onClick={() => {
                  setCartDrawerOpen(false);
                  onGoToPurchases();
                }}
                className="text-violet-300 hover:text-white underline font-semibold cursor-pointer"
              >
                Открыть историю заказов и покупок
              </button>
            </div>
          )}

          {cart.length === 0 ? (
            <div className="py-16 text-center space-y-3">
              <ShoppingBag className="w-10 h-10 text-slate-600 mx-auto" />
              <p className="text-sm text-slate-400">Ваша корзина пока пуста</p>
            </div>
          ) : (
            cart.map((item) => (
              <div
                key={item.gameId}
                className="flex gap-3 p-3 rounded-xl bg-[#141726] border border-white/8"
              >
                <div className="w-24 shrink-0 rounded-lg overflow-hidden">
                  <GameArtwork
                    src={item.coverUrl}
                    alt={item.title}
                    title={item.title}
                    aspectClass="aspect-[16/9]"
                  />
                </div>
                <div className="flex-1 min-w-0 flex flex-col justify-between">
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="text-sm font-semibold text-white truncate">
                        {item.title}
                      </div>
                      <div className="text-[11px] text-slate-400 truncate">
                        {item.developer}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeFromCart(item.gameId)}
                      aria-label="Удалить товар"
                      className="text-slate-500 hover:text-rose-400 p-1 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between mt-2">
                    <div className="inline-flex items-center gap-1.5 bg-[#0D0F19] border border-white/10 rounded-lg px-1.5 py-0.5">
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.gameId, item.quantity - 1)}
                        className="p-1 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-mono tabular-nums px-1 text-white">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => updateCartQuantity(item.gameId, item.quantity + 1)}
                        className="p-1 text-slate-400 hover:text-white cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-sm font-bold tabular-nums text-white">
                      {item.isFree || item.priceUsd === 0
                        ? 'Бесплатно'
                        : `$${(item.priceUsd * item.quantity).toFixed(2)}`}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {cart.length > 0 && (
          <div className="p-5 border-t border-white/10 bg-[#0A0C14] space-y-4">
            <div className="space-y-1.5 text-sm">
              {cartSavings > 0 && (
                <div className="flex justify-between text-xs text-pink-400 tabular-nums">
                  <span>Скидка по акциям</span>
                  <span>-${cartSavings.toFixed(2)}</span>
                </div>
              )}
              <div className="flex justify-between text-base font-bold text-white tabular-nums">
                <span>Итого к оплате</span>
                <span>${cartTotal.toFixed(2)}</span>
              </div>
            </div>

            {hasPaidItems && !paymentStatus.configured && (
              <div className="p-3 rounded-xl bg-amber-500/10 border border-amber-500/30 text-xs text-amber-200 space-y-1">
                <div className="flex items-center gap-1.5 font-semibold">
                  <AlertCircle className="w-4 h-4 text-amber-400 shrink-0" />
                  {paymentStatus.message}
                </div>
                <p className="text-[11px] text-amber-200/80 leading-relaxed">
                  {paymentStatus.supportedNote} Мы не собираем данные банковских карт напрямую и не имитируем фиктивную оплату.
                </p>
              </div>
            )}

            <div className="space-y-2">
              {hasFreeItems && !hasPaidItems && (
                <button
                  type="button"
                  disabled={checkingOut}
                  onClick={handleClaimFree}
                  className="w-full py-3 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50"
                >
                  {checkingOut ? 'Оформление...' : 'Получить бесплатно в библиотеку'}
                </button>
              )}

              {hasPaidItems && (
                <>
                  {hasFreeItems && (
                    <button
                      type="button"
                      disabled={checkingOut}
                      onClick={handleClaimFree}
                      className="w-full py-2.5 rounded-xl bg-blue-600/20 hover:bg-blue-600/30 border border-blue-500/40 text-blue-200 text-xs font-semibold transition-colors cursor-pointer"
                    >
                      Забрать только бесплатные игры
                    </button>
                  )}
                  <button
                    type="button"
                    disabled={checkingOut}
                    onClick={handleReservePaidOrder}
                    className={`w-full py-3 rounded-xl text-sm font-semibold transition-colors cursor-pointer disabled:opacity-50 ${
                      paymentStatus.configured
                        ? 'bg-violet-600 hover:bg-violet-500 text-white'
                        : 'bg-white/10 hover:bg-white/15 text-slate-200 border border-white/15'
                    }`}
                  >
                    {paymentStatus.configured
                      ? `Перейти к оплате (${paymentStatus.provider})`
                      : 'Оплата временно недоступна — сохранить заказ'}
                  </button>
                </>
              )}

              <button
                type="button"
                onClick={clearCart}
                className="w-full py-2 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                Очистить корзину
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
