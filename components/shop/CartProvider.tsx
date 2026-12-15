"use client";

import {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
  type ReactNode,
} from "react";
import { ShoppingCart } from "lucide-react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { cartSchema, type Cart } from "@/lib/shop";

const storageKey = "everknitting.cart.v1";
const CartContext = createContext<{
  cart: Cart;
  ready: boolean;
  total: number;
  saveCart: (value: Cart) => void;
} | null>(null);

export function CartProvider({ children }: { children: ReactNode }) {
  const [cart, setCart] = useState<Cart>([]);
  const [ready, setReady] = useState(false);
  useEffect(() => {
    function restore() {
      try {
        setCart(
          cartSchema.parse(
            JSON.parse(localStorage.getItem(storageKey) || "[]"),
          ),
        );
      } catch {
        setCart([]);
      }
      setReady(true);
    }
    restore();
    function sync(event: StorageEvent) {
      if (event.key === storageKey || event.key === null) restore();
    }
    window.addEventListener("storage", sync);
    return () => window.removeEventListener("storage", sync);
  }, []);
  const saveCart = useCallback((items: Cart) => {
    const next = cartSchema.parse(items);
    setCart(next);
    try {
      localStorage.setItem(storageKey, JSON.stringify(next));
    } catch {
      /* Same-tab navigation still works. */
    }
  }, []);
  return (
    <CartContext.Provider
      value={{
        cart,
        ready,
        total: cart.reduce((n, item) => n + item.quantity, 0),
        saveCart,
      }}
    >
      {children}
    </CartContext.Provider>
  );
}

export function useCart() {
  const value = useContext(CartContext);
  if (!value) throw new Error("Missing cart provider");
  return value;
}

export function CartLink() {
  const { total } = useCart();
  const t = useTranslations("shop");
  return (
    <Link
      href="/cart"
      aria-label={t("cart") + " (" + total + ")"}
      title={t("cart")}
      className="relative inline-flex size-11 shrink-0 items-center justify-center rounded-full hover:bg-muted focus-visible:ring-2 focus-visible:ring-ring"
    >
      <ShoppingCart size={22} strokeWidth={1.7} />
      {total > 0 && (
        <span
          aria-hidden="true"
          className="absolute top-0 -right-0.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-[#724326] px-1 text-[11px] font-semibold tabular-nums text-white"
        >
          {total > 99 ? "99+" : total}
        </span>
      )}
    </Link>
  );
}
