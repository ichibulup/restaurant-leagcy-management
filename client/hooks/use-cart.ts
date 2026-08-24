'use client'

import { useCallback, useEffect, useRef, useState } from 'react';
import type { CartItem, DecimalString } from '@/lib/interfaces';
import {
  areCartItemsEqual,
  buildCartItemSignature,
  coerceNumber,
  isValidImageUrl,
  normalizeCartItem,
  normalizeCartItems,
  toDecimalString,
} from '@/lib/utils/formatters';
import {
  useAddToCartMutation,
  useClearCartMutation,
  useCreateCartMutation,
  useDeleteCartItemMutation,
  useLazyGetCartByIdQuery,
  useLazyGetCartsQuery,
  useUpdateCartItemMutation,
} from '@/state/api';

type CartState = {
  cartId: string | null;
  items: CartItem[];
  isLoading: boolean;
};

type LoadCartOptions = {
  silent?: boolean;
};

type CartItemInput = Omit<
  CartItem,
  'id' | 'cartId' | 'quantity' | 'totalPrice' | 'isGift' | 'unitPrice'
> & {
  unitPrice: DecimalString | number;
};

export function useCart(userId?: string | null) {
  const [state, setState] = useState<CartState>({
    cartId: null,
    items: [],
    isLoading: true,
  });

  const [fetchCarts] = useLazyGetCartsQuery();
  const [fetchCartById] = useLazyGetCartByIdQuery();
  const [createCartMutation] = useCreateCartMutation();
  const [addToCartMutation] = useAddToCartMutation();
  const [updateCartItemMutation] = useUpdateCartItemMutation();
  const [deleteCartItemMutation] = useDeleteCartItemMutation();
  const [clearCartMutation] = useClearCartMutation();

  const fetchCartsRef = useRef(fetchCarts);
  const fetchCartByIdRef = useRef(fetchCartById);
  const createCartRef = useRef(createCartMutation);
  const hasLoadedRef = useRef(false);

  useEffect(() => {
    fetchCartsRef.current = fetchCarts;
    fetchCartByIdRef.current = fetchCartById;
    createCartRef.current = createCartMutation;
  }, [fetchCarts, fetchCartById, createCartMutation]);

  const loadCart = useCallback(async (options?: LoadCartOptions) => {
    if (!userId) {
      setState((prev) => {
        if (!prev.cartId && prev.items.length === 0 && prev.isLoading === false) {
          return prev;
        }
        return { cartId: null, items: [], isLoading: false };
      });
      return null;
    }

    const shouldShowLoading = !options?.silent && !hasLoadedRef.current;
    if (shouldShowLoading) {
      setState((prev) => ({ ...prev, isLoading: true }));
    }

    try {
      const carts = await fetchCartsRef.current({
        userId,
        limit: 1,
        sortBy: 'lastActivity',
        sortOrder: 'desc',
      }).unwrap();

      let cart = Array.isArray(carts) ? carts[0] : null;

      if (!cart) {
        cart = await createCartRef.current({ userId }).unwrap();
      }

      const cartId = cart?.id ?? null;
      let items: CartItem[] = [];

      if (cartId) {
        try {
          const detailed = await fetchCartByIdRef.current(cartId).unwrap();
          items = normalizeCartItems(detailed?.items ?? cart?.items ?? [], cartId);
        } catch (error) {
          console.warn('Failed to fetch cart details, using cached items:', error);
          items = normalizeCartItems(cart?.items ?? [], cartId);
        }
      }

      setState((prev) => {
        const nextState = { cartId, items, isLoading: false };
        if (
          prev.cartId === nextState.cartId &&
          prev.isLoading === nextState.isLoading &&
          areCartItemsEqual(prev.items, nextState.items)
        ) {
          return prev;
        }
        return nextState;
      });
      hasLoadedRef.current = true;
      return cartId;
    } catch (error) {
      console.warn('Failed to load cart:', error);
      setState((prev) => {
        if (!prev.cartId && prev.items.length === 0 && prev.isLoading === false) {
          return prev;
        }
        return { cartId: null, items: [], isLoading: false };
      });
      return null;
    }
  }, [userId]);

  useEffect(() => {
    void loadCart();
  }, [loadCart]);

  const addItem = useCallback(
    async (item: CartItemInput, quantity = 1) => {
      if (!userId) return false;

      const safeQuantity = Math.max(1, Math.floor(quantity));
      if (!item.menuItemId && !item.retailProductId) return false;

      const cartId = state.cartId ?? (await loadCart());
      if (!cartId) return false;

      const unitPrice = toDecimalString(item.unitPrice);
      const totalPrice = toDecimalString(coerceNumber(unitPrice) * safeQuantity);

      try {
        const cartItem = await addToCartMutation({
          cartId,
          menuItemId: item.menuItemId ?? undefined,
          retailProductId: item.retailProductId ?? undefined,
          quantity: safeQuantity,
          unitPrice: coerceNumber(unitPrice),
          totalPrice: coerceNumber(totalPrice),
          notes: item.notes ?? undefined,
          itemName: item.itemName ?? undefined,
          itemImage: isValidImageUrl(item.itemImage) ? item.itemImage ?? undefined : undefined,
          specialInstructions: item.specialInstructions ?? undefined,
          isGift: false,
          giftMessage: item.giftMessage ?? undefined,
          userId,
        }).unwrap();

        const normalized = normalizeCartItem(cartItem, cartId);
        if (!normalized) return false;

        setState((prev) => {
          const existingIndex = prev.items.findIndex((entry) => {
            if (normalized.menuItemId) return entry.menuItemId === normalized.menuItemId;
            if (normalized.retailProductId) {
              return entry.retailProductId === normalized.retailProductId;
            }
            return entry.id === normalized.id;
          });

          if (existingIndex >= 0) {
            const nextItems = [...prev.items];
            nextItems[existingIndex] = normalized;
            return { ...prev, items: nextItems };
          }

          return { ...prev, items: [...prev.items, normalized] };
        });

        return true;
      } catch (error) {
        console.warn('Failed to add item to cart:', error);
        return false;
      }
    },
    [addToCartMutation, loadCart, state.cartId, userId]
  );

  const removeItem = useCallback(
    async (menuItemId: string) => {
      const target = state.items.find((entry) => entry.menuItemId === menuItemId);
      if (!target) return;

      try {
        await deleteCartItemMutation(target.id).unwrap();
        setState((prev) => ({
          ...prev,
          items: prev.items.filter((entry) => entry.id !== target.id),
        }));
      } catch (error) {
        console.warn('Failed to remove cart item:', error);
      }
    },
    [deleteCartItemMutation, state.items]
  );

  const updateItemQuantity = useCallback(
    async (menuItemId: string, quantity: number) => {
      const target = state.items.find((entry) => entry.menuItemId === menuItemId);
      if (!target) return;

      const nextQuantity = Math.max(0, Math.floor(quantity));
      if (nextQuantity <= 0) {
        await removeItem(menuItemId);
        return;
      }

      const unitPriceValue = coerceNumber(target.unitPrice);
      const nextTotal = coerceNumber(unitPriceValue * nextQuantity);

      try {
        const updated = await updateCartItemMutation({
          id: target.id,
          quantity: nextQuantity,
          totalPrice: nextTotal,
        }).unwrap();

        const normalized = normalizeCartItem(updated, target.cartId);
        if (!normalized) return;

        setState((prev) => ({
          ...prev,
          items: prev.items.map((entry) => (entry.id === target.id ? normalized : entry)),
        }));
      } catch (error) {
        console.warn('Failed to update cart item quantity:', error);
      }
    },
    [removeItem, state.items, updateCartItemMutation]
  );

  const updateItemInstructions = useCallback(
    async (menuItemId: string, instructions: string) => {
      const target = state.items.find((entry) => entry.menuItemId === menuItemId);
      if (!target) return;

      try {
        const updated = await updateCartItemMutation({
          id: target.id,
          specialInstructions: instructions,
        }).unwrap();

        const normalized = normalizeCartItem(updated, target.cartId);
        if (!normalized) return;

        setState((prev) => ({
          ...prev,
          items: prev.items.map((entry) => (entry.id === target.id ? normalized : entry)),
        }));
      } catch (error) {
        console.warn('Failed to update cart item instructions:', error);
      }
    },
    [state.items, updateCartItemMutation]
  );

  const clearCart = useCallback(async () => {
    if (!state.cartId) return;

    try {
      await clearCartMutation(state.cartId).unwrap();
    } catch (error) {
      console.warn('Failed to clear cart:', error);
    } finally {
      setState((prev) => ({ ...prev, items: [], isLoading: false }));
    }
  }, [clearCartMutation, state.cartId]);

  return {
    cartId: state.cartId,
    items: state.items,
    isLoading: state.isLoading,
    addItem,
    updateItemQuantity,
    updateItemInstructions,
    removeItem,
    clearCart,
    reload: (options?: LoadCartOptions) => loadCart(options),
  };
}
