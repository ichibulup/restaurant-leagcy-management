import { Router } from 'express';
import {
  createAddress,
  getAddressById,
  getAddresses,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
  getDefaultAddress,
} from '@/controllers/user';

const router = Router();

// =========================
// ADDRESS ROUTES
// =========================

/**
 * @route   GET /api/customer/addresses
 * @desc    Get all addresses with filtering and pagination
 * @access  Private
 */
router.get('/addresses', getAddresses);

/**
 * @route   GET /api/customer/addresses/:id
 * @desc    Get address by ID
 * @access  Private
 */
router.get('/addresses/:id', getAddressById);

/**
 * @route   POST /api/customer/addresses
 * @desc    Create new address
 * @access  Private
 */
router.post('/addresses', createAddress);

/**
 * @route   PUT /api/customer/addresses/:id
 * @desc    Update address by ID
 * @access  Private
 */
router.put('/addresses/:id', updateAddress);

/**
 * @route   DELETE /api/customer/addresses/:id
 * @desc    Delete address by ID
 * @access  Private
 */
router.delete('/addresses/:id', deleteAddress);

/**
 * @route   PUT /api/customer/addresses/:id/set-default
 * @desc    Set address as default for user
 * @access  Private
 */
router.put('/addresses/:id/set-default', setDefaultAddress);

/**
 * @route   GET /api/customer/users/:userId/default-address
 * @desc    Get user's default address
 * @access  Private
 */
router.get('/users/:userId/default-address', getDefaultAddress);

export default router;
