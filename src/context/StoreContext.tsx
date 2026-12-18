"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { STORE_CONFIG } from "@/config/store";
import type { CartItem, Product } from "@/types/store";

interface ToastMessage {
  id: string;
  title: string;
  description?: string;
}

interface StoreContextValue {
  cart: CartItem[];
  wishlist: string[];
  compareIds: string[];
  promoCode: string;
  isCartOpen: boolean;
  isWishlistOpen: boolean;
  isSearchOpen: boolean;
  isCompareOpen: boolean;
  setCartOpen: (open: boolean) => void;
  setWishlistOpen: (open: boolean) => void;
  setSearchOpen: (open: boolean) => void;
  setCompareOpen: (open: boolean) => void;
  addToCart: (item: CartItem, openDrawer?: boolean) => void;
  removeFromCart: (variantKey: string) => void;
  updateQuantity: (variantKey: string, delta: number) => void;
  updateCartVariant: (
    oldKey: string,
    product: Product,
    newVariantId: string,
    newColorName?: string
  ) => void;
  clearCart: () => void;
  toggleWishlist: (productId: string, label?: string) => void;
  isWishlisted: (productId: string) => boolean;
  toggleCompare: (productId: string, label?: string) => void;
  isCompared: (productId: string) => boolean;
  clearCompare: () => void;
  applyPromoCode: (code: string) => { ok: boolean; message: string };
  clearPromoCode: () => void;
  cartCount: number;
  subtotal: number;
  discountAmount: number;
  finalTotal: number;
  toasts: ToastMessage[];
  dismissToast: (id: string) => void;
  pushToast: (title: string, description?: string) => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const CART_STORAGE_KEY = "srimobiles_cart_v1";
const WISHLIST_STORAGE_KEY = "srimobiles_wishlist_v1";
const PROMO_STORAGE_KEY = "srimobiles_promo_v1";

export function getCartItemKey(item: Pick<CartItem, "productId" | "variantId" | "colorName">): string {
  return `${item.productId}::${item.variantId}::${item.colorName}`;
}

export function StoreProvider({ children }: { children: React.ReactNode }) {
  const [cart, setCart] = useState<CartItem[]>([]);
  const [wishlist, setWishlist] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [promoCode, setPromoCode] = useState<string>("");
  const [hydrated, setHydrated] = useState(false);

  const [isCartOpen, setCartOpen] = useState(false);
  const [isWishlistOpen, setWishlistOpen] = useState(false);
  const [isSearchOpen, setSearchOpen] = useState(false);
  const [isCompareOpen, setCompareOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastMessage[]>([]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      try {
        const savedCart = localStorage.getItem(CART_STORAGE_KEY);
        const savedWishlist = localStorage.getItem(WISHLIST_STORAGE_KEY);
        const savedPromo = localStorage.getItem(PROMO_STORAGE_KEY);
        if (savedCart) setCart(JSON.parse(savedCart));
        if (savedWishlist) setWishlist(JSON.parse(savedWishlist));
        if (savedPromo) setPromoCode(savedPromo);
      } catch {
        // Ignore corrupt localStorage
      } finally {
        setHydrated(true);
      }
    }, 0);
    return () => window.clearTimeout(timer);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(cart));
    } catch {
      // Ignore quota issues
    }
  }, [cart, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(WISHLIST_STORAGE_KEY, JSON.stringify(wishlist));
    } catch {
      // Ignore quota issues
    }
  }, [wishlist, hydrated]);

  useEffect(() => {
    if (!hydrated) return;
    try {
      localStorage.setItem(PROMO_STORAGE_KEY, promoCode);
    } catch {
      // Ignore quota issues
    }
  }, [promoCode, hydrated]);

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const pushToast = useCallback((title: string, description?: string) => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
    setToasts((prev) => [...prev.slice(-2), { id, title, description }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  const addToCart = useCallback(
    (item: CartItem, openDrawer = true) => {
      setCart((prev) => {
        const key = getCartItemKey(item);
        const existingIndex = prev.findIndex((c) => getCartItemKey(c) === key);
        if (existingIndex >= 0) {
          const updated = [...prev];
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: updated[existingIndex].quantity + item.quantity,
          };
          return updated;
        }
        return [...prev, item];
      });
      pushToast("Added to your bag", `${item.brand} ${item.model} (${item.storage})`);
      if (openDrawer) {
        setCartOpen(true);
      }
    },
    [pushToast]
  );

  const removeFromCart = useCallback(
    (variantKey: string) => {
      setCart((prev) => prev.filter((item) => getCartItemKey(item) !== variantKey));
      pushToast("Removed from bag");
    },
    [pushToast]
  );

  const updateQuantity = useCallback((variantKey: string, delta: number) => {
    setCart((prev) =>
      prev
        .map((item) => {
          if (getCartItemKey(item) !== variantKey) return item;
          const nextQty = item.quantity + delta;
          return nextQty > 0 ? { ...item, quantity: Math.min(nextQty, 10) } : null;
        })
        .filter((x): x is CartItem => x !== null)
    );
  }, []);

  const updateCartVariant = useCallback(
    (oldKey: string, product: Product, newVariantId: string, newColorName?: string) => {
      const nextVariant = product.variants.find((v) => v.id === newVariantId);
      if (!nextVariant) return;

      setCart((prev) => {
        const target = prev.find((i) => getCartItemKey(i) === oldKey);
        if (!target) return prev;
        const nextColor =
          product.colors.find((c) => c.name === (newColorName ?? target.colorName)) ??
          product.colors[0];

        const updatedItem: CartItem = {
          ...target,
          variantId: nextVariant.id,
          ram: nextVariant.ram,
          storage: nextVariant.storage,
          unitPrice: nextVariant.discountedPrice,
          originalUnitPrice: nextVariant.originalPrice,
          colorName: nextColor?.name ?? target.colorName,
          colorHex: nextColor?.hex ?? target.colorHex,
        };

        const filtered = prev.filter((i) => getCartItemKey(i) !== oldKey);
        const dupIdx = filtered.findIndex(
          (i) => getCartItemKey(i) === getCartItemKey(updatedItem)
        );
        if (dupIdx >= 0) {
          filtered[dupIdx] = {
            ...filtered[dupIdx],
            quantity: filtered[dupIdx].quantity + updatedItem.quantity,
          };
          return filtered;
        }
        return [...filtered, updatedItem];
      });
      pushToast("Variant updated", `${product.model} · ${nextVariant.ram} / ${nextVariant.storage}`);
    },
    [pushToast]
  );

  const clearCart = useCallback(() => {
    setCart([]);
    setPromoCode("");
  }, []);

  const toggleWishlist = useCallback(
    (productId: string, label?: string) => {
      setWishlist((prev) => {
        const exists = prev.includes(productId);
        if (exists) {
          pushToast("Removed from wishlist", label);
          return prev.filter((id) => id !== productId);
        }
        pushToast("Saved to wishlist", label);
        return [...prev, productId];
      });
    },
    [pushToast]
  );

  const isWishlisted = useCallback(
    (productId: string) => wishlist.includes(productId),
    [wishlist]
  );

  const toggleCompare = useCallback(
    (productId: string, label?: string) => {
      setCompareIds((prev) => {
        if (prev.includes(productId)) {
          pushToast("Removed from compare", label);
          return prev.filter((id) => id !== productId);
        }
        if (prev.length >= 3) {
          pushToast("Compare limit reached", "You can compare up to 3 models at a time.");
          return prev;
        }
        pushToast("Added to compare", label);
        return [...prev, productId];
      });
    },
    [pushToast]
  );

  const isCompared = useCallback(
    (productId: string) => compareIds.includes(productId),
    [compareIds]
  );

  const clearCompare = useCallback(() => {
    setCompareIds([]);
    setCompareOpen(false);
  }, []);

  const subtotal = useMemo(
    () => cart.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [cart]
  );

  const discountAmount = useMemo(() => {
    if (!promoCode) return 0;
    const matched = STORE_CONFIG.demoPromoCodes.find(
      (p) => p.code === promoCode && subtotal >= p.minOrder
    );
    return matched ? matched.discountFlat : 0;
  }, [promoCode, subtotal]);

  const finalTotal = Math.max(0, subtotal - discountAmount);

  const applyPromoCode = useCallback(
    (code: string) => {
      const normalized = code.trim().toUpperCase();
      if (!normalized) {
        return { ok: false, message: "Enter a sample promo code (e.g. SRI500)." };
      }
      const matched = STORE_CONFIG.demoPromoCodes.find((p) => p.code === normalized);
      if (!matched) {
        return {
          ok: false,
          message: "Invalid code. Try sample codes SRI500 or JAGTIAL1000.",
        };
      }
      if (subtotal < matched.minOrder) {
        return {
          ok: false,
          message: `Code ${matched.code} requires a minimum subtotal of ₹${matched.minOrder.toLocaleString("en-IN")}.`,
        };
      }
      setPromoCode(matched.code);
      pushToast(`Applied ${matched.code}`, `Saved ₹${matched.discountFlat.toLocaleString("en-IN")}`);
      return { ok: true, message: matched.label };
    },
    [subtotal, pushToast]
  );

  const clearPromoCode = useCallback(() => {
    setPromoCode("");
  }, []);

  const cartCount = useMemo(
    () => cart.reduce((sum, item) => sum + item.quantity, 0),
    [cart]
  );

  const value: StoreContextValue = {
    cart,
    wishlist,
    compareIds,
    promoCode,
    isCartOpen,
    isWishlistOpen,
    isSearchOpen,
    isCompareOpen,
    setCartOpen,
    setWishlistOpen,
    setSearchOpen,
    setCompareOpen,
    addToCart,
    removeFromCart,
    updateQuantity,
    updateCartVariant,
    clearCart,
    toggleWishlist,
    isWishlisted,
    toggleCompare,
    isCompared,
    clearCompare,
    applyPromoCode,
    clearPromoCode,
    cartCount,
    subtotal,
    discountAmount,
    finalTotal,
    toasts,
    dismissToast,
    pushToast,
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) {
    throw new Error("useStore must be used inside StoreProvider");
  }
  return ctx;
}
