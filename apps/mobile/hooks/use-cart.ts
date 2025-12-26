import { useCallback, useEffect, useMemo, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import type { CartItem, DecimalString } from '@/constants/interfaces';

type CartState = {
  items: CartItem[];
  isLoading: boolean;
};

type CartItemInput = Omit<CartItem, 'id' | 'cartId' | 'quantity' | 'totalPrice' | 'isGift' | 'unitPrice'> & {
  unitPrice: DecimalString | number;
};

const CART_STORAGE_PREFIX = 'cart';

const coerceNumber = (value: unknown) => {
  if (typeof value === 'number') return value;
  if (typeof value === 'string') {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : 0;
  }
  return 0;
};

const toDecimalString = (value: unknown, fallback: DecimalString = '0'): DecimalString => {
  if (typeof value === 'string') return value;
  if (typeof value === 'number' && Number.isFinite(value)) return String(value);
  return fallback;
};

const buildCartItemId = (cartId: string, itemKey: string) => `${cartId}:${itemKey}`;

const normalizeCartItems = (value: string | null, fallbackCartId: string): CartItem[] => {
  if (!value) return [];

  try {
    const parsed = JSON.parse(value);
    if (!Array.isArray(parsed)) return [];

    return parsed
      .map((item) => {
        if (!item || (!item.menuItemId && !item.retailProductId)) {
          return null;
        }

        const menuItemId = typeof item.menuItemId === 'string' ? item.menuItemId : null;
        const retailProductId = typeof item.retailProductId === 'string' ? item.retailProductId : null;
        const quantity = Math.max(1, Math.floor(coerceNumber(item.quantity)));
        const legacyUnitPrice = item.unitPrice ?? item.price;
        const unitPrice = toDecimalString(legacyUnitPrice);
        const totalPrice = toDecimalString(
          item.totalPrice ?? coerceNumber(legacyUnitPrice) * quantity
        );
        const cartId = typeof item.cartId === 'string' ? item.cartId : fallbackCartId;
        const itemKey = menuItemId ?? retailProductId ?? String(quantity);

        return {
          id: typeof item.id === 'string' ? item.id : buildCartItemId(cartId, itemKey),
          cartId,
          menuItemId,
          retailProductId,
          quantity,
          unitPrice,
          totalPrice,
          notes: typeof item.notes === 'string' ? item.notes : null,
          itemName:
            typeof item.itemName === 'string'
              ? item.itemName
              : typeof item.name === 'string'
                ? item.name
                : null,
          itemImage:
            typeof item.itemImage === 'string'
              ? item.itemImage
              : typeof item.image === 'string'
                ? item.image
                : null,
          specialInstructions:
            typeof item.specialInstructions === 'string' ? item.specialInstructions : null,
          isGift: Boolean(item.isGift),
          giftMessage: typeof item.giftMessage === 'string' ? item.giftMessage : null,
        } satisfies CartItem;
      })
      .filter((item): item is CartItem => Boolean(item));
  } catch (error) {
    console.warn('Failed to parse cart items:', error);
    return [];
  }
};

export function useCart(userId?: string | null) {
  const storageKey = useMemo(
    () => (userId ? `${CART_STORAGE_PREFIX}:${userId}` : null),
    [userId]
  );
  const cartId = useMemo(
    () => (userId ? `${CART_STORAGE_PREFIX}-${userId}` : `${CART_STORAGE_PREFIX}-guest`),
    [userId]
  );
  const [state, setState] = useState<CartState>({ items: [], isLoading: true });

  const persistCart = useCallback(
    async (items: CartItem[]) => {
      if (!storageKey) return;
      try {
        await AsyncStorage.setItem(storageKey, JSON.stringify(items));
      } catch (error) {
        console.warn('Failed to save cart:', error);
      }
    },
    [storageKey]
  );

  const loadCart = useCallback(async () => {
    if (!storageKey) {
      setState({ items: [], isLoading: false });
      return;
    }

    try {
      const raw = await AsyncStorage.getItem(storageKey);
      const items = normalizeCartItems(raw, cartId);
      setState({ items, isLoading: false });
    } catch (error) {
      console.warn('Failed to load cart:', error);
      setState({ items: [], isLoading: false });
    }
  }, [cartId, storageKey]);

  useEffect(() => {
    loadCart();
  }, [loadCart]);

  const updateCart = useCallback(
    (updater: (items: CartItem[]) => CartItem[]) => {
      setState((prev) => {
        const nextItems = updater(prev.items);
        void persistCart(nextItems);
        return { items: nextItems, isLoading: false };
      });
    },
    [persistCart]
  );

  const addItem = useCallback(
    (item: CartItemInput, quantity = 1) => {
      if (!storageKey) return;

      const safeQuantity = Math.max(1, Math.floor(quantity));
      if (!item.menuItemId && !item.retailProductId) return;

      updateCart((items) => {
        const existing = items.find((entry) => {
          if (item.menuItemId) return entry.menuItemId === item.menuItemId;
          if (item.retailProductId) return entry.retailProductId === item.retailProductId;
          return false;
        });

        if (!existing) {
          const unitPrice = toDecimalString(item.unitPrice);
          const totalPrice = toDecimalString(coerceNumber(unitPrice) * safeQuantity);
          const itemKey = item.menuItemId ?? item.retailProductId ?? String(items.length + 1);

          return [
            ...items,
            {
              id: buildCartItemId(cartId, itemKey),
              cartId,
              menuItemId: item.menuItemId ?? null,
              retailProductId: item.retailProductId ?? null,
              quantity: safeQuantity,
              unitPrice,
              totalPrice,
              notes: item.notes ?? null,
              itemName: item.itemName ?? null,
              itemImage: item.itemImage ?? null,
              specialInstructions: item.specialInstructions ?? null,
              isGift: false,
              giftMessage: item.giftMessage ?? null,
            },
          ];
        }

        const nextQuantity = existing.quantity + safeQuantity;
        const unitPriceValue = coerceNumber(existing.unitPrice);
        const nextTotal = toDecimalString(unitPriceValue * nextQuantity);

        return items.map((entry) =>
          entry.id === existing.id
            ? { ...entry, quantity: nextQuantity, totalPrice: nextTotal }
            : entry
        );
      });
    },
    [cartId, storageKey, updateCart]
  );

  const updateItemQuantity = useCallback(
    (menuItemId: string, quantity: number) => {
      updateCart((items) => {
        const nextQuantity = Math.max(0, Math.floor(quantity));
        if (nextQuantity <= 0) {
          return items.filter((entry) => entry.menuItemId !== menuItemId);
        }

        return items.map((entry) =>
          entry.menuItemId === menuItemId
            ? {
                ...entry,
                quantity: nextQuantity,
                totalPrice: toDecimalString(coerceNumber(entry.unitPrice) * nextQuantity),
              }
            : entry
        );
      });
    },
    [updateCart]
  );

  const removeItem = useCallback(
    (menuItemId: string) => {
      updateCart((items) => items.filter((entry) => entry.menuItemId !== menuItemId));
    },
    [updateCart]
  );

  const updateItemInstructions = useCallback(
    (menuItemId: string, instructions: string) => {
      updateCart((items) =>
        items.map((entry) =>
          entry.menuItemId === menuItemId ? { ...entry, specialInstructions: instructions } : entry
        )
      );
    },
    [updateCart]
  );

  const clearCart = useCallback(async () => {
    if (!storageKey) return;
    try {
      await AsyncStorage.removeItem(storageKey);
    } catch (error) {
      console.warn('Failed to clear cart:', error);
    } finally {
      setState({ items: [], isLoading: false });
    }
  }, [storageKey]);

  return {
    items: state.items,
    isLoading: state.isLoading,
    addItem,
    updateItemQuantity,
    updateItemInstructions,
    removeItem,
    clearCart,
    reload: loadCart,
  };
}
