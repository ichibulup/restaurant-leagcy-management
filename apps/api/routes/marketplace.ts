import { Router } from 'express';
import {
  // Retail Product Controllers
  createRetailProduct,
  getRetailProductById,
  getRetailProducts,
  updateRetailProduct,
  deleteRetailProduct,
  // Cart Controllers
  createCart,
  getCartById,
  getCarts,
  updateCart,
  deleteCart,
  clearCart,
  // Cart Item Controllers
  createCartItem,
  getCartItemById,
  getCartItems,
  updateCartItem,
  deleteCartItem,
  addToCart,
  // Cart Item Option Controllers
  createCartItemOption,
  getCartItemOptionById,
  getCartItemOptions,
  updateCartItemOption,
  deleteCartItemOption,
} from '@/controllers/marketplace';

const router = Router();

// =========================
// RETAIL PRODUCT ROUTES
// =========================

/**
 * @route   GET /api/marketplace/retail-products
 * @desc    Get all retail products with filtering and pagination
 * @access  Public
 */
router.get('/retail-products', getRetailProducts);

/**
 * @route   GET /api/marketplace/retail-products/:id
 * @desc    Get retail product by ID
 * @access  Public
 */
router.get('/retail-products/:id', getRetailProductById);

/**
 * @route   POST /api/marketplace/retail-products
 * @desc    Create new retail product
 * @access  Private/Admin
 */
router.post('/retail-products', createRetailProduct);

/**
 * @route   PUT /api/marketplace/retail-products/:id
 * @desc    Update retail product by ID
 * @access  Private/Admin
 */
router.put('/retail-products/:id', updateRetailProduct);

/**
 * @route   DELETE /api/marketplace/retail-products/:id
 * @desc    Delete retail product by ID
 * @access  Private/Admin
 */
router.delete('/retail-products/:id', deleteRetailProduct);

// =========================
// CART ROUTES
// =========================

/**
 * @route   GET /api/marketplace/carts
 * @desc    Get all carts with filtering and pagination
 * @access  Private
 */
router.get('/carts', getCarts);

/**
 * @route   GET /api/marketplace/carts/:id
 * @desc    Get cart by ID with items
 * @access  Private
 */
router.get('/carts/:id', getCartById);

/**
 * @route   POST /api/marketplace/carts
 * @desc    Create new cart
 * @access  Private
 */
router.post('/carts', createCart);

/**
 * @route   PUT /api/marketplace/carts/:id
 * @desc    Update cart by ID
 * @access  Private
 */
router.put('/carts/:id', updateCart);

/**
 * @route   DELETE /api/marketplace/carts/:id
 * @desc    Delete cart by ID
 * @access  Private
 */
router.delete('/carts/:id', deleteCart);

/**
 * @route   DELETE /api/marketplace/carts/:id/clear
 * @desc    Clear all items from cart
 * @access  Private
 */
router.delete('/carts/:id/clear', clearCart);

// =========================
// CART ITEM ROUTES
// =========================

/**
 * @route   GET /api/marketplace/cart-items
 * @desc    Get all cart items with filtering and pagination
 * @access  Private
 */
router.get('/cart-items', getCartItems);

/**
 * @route   GET /api/marketplace/cart-items/:id
 * @desc    Get cart item by ID
 * @access  Private
 */
router.get('/cart-items/:id', getCartItemById);

/**
 * @route   POST /api/marketplace/cart-items
 * @desc    Create new cart item
 * @access  Private
 */
router.post('/cart-items', createCartItem);

/**
 * @route   POST /api/marketplace/cart-items/add
 * @desc    Add item to cart with duplicate detection
 * @access  Private
 */
router.post('/cart-items/add', addToCart);

/**
 * @route   PUT /api/marketplace/cart-items/:id
 * @desc    Update cart item by ID
 * @access  Private
 */
router.put('/cart-items/:id', updateCartItem);

/**
 * @route   DELETE /api/marketplace/cart-items/:id
 * @desc    Delete cart item by ID
 * @access  Private
 */
router.delete('/cart-items/:id', deleteCartItem);

// =========================
// CART ITEM OPTION ROUTES
// =========================

/**
 * @route   GET /api/marketplace/cart-item-options
 * @desc    Get all cart item options with filtering and pagination
 * @access  Private
 */
router.get('/cart-item-options', getCartItemOptions);

/**
 * @route   GET /api/marketplace/cart-item-options/:id
 * @desc    Get cart item option by ID
 * @access  Private
 */
router.get('/cart-item-options/:id', getCartItemOptionById);

/**
 * @route   POST /api/marketplace/cart-item-options
 * @desc    Create new cart item option
 * @access  Private
 */
router.post('/cart-item-options', createCartItemOption);

/**
 * @route   PUT /api/marketplace/cart-item-options/:id
 * @desc    Update cart item option by ID
 * @access  Private
 */
router.put('/cart-item-options/:id', updateCartItemOption);

/**
 * @route   DELETE /api/marketplace/cart-item-options/:id
 * @desc    Delete cart item option by ID
 * @access  Private
 */
router.delete('/cart-item-options/:id', deleteCartItemOption);

export default router;
