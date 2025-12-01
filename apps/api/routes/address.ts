import { Router } from 'express';
import {
  createAddress,
  getAddressById,
  getAddresses,
  updateAddress,
  deleteAddress,
  setDefaultAddress,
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
router.get('/', getAddresses);

/**
 * @route   GET /api/customer/addresses/:id
 * @desc    Get address by ID
 * @access  Private
 */
router.get('/:id', getAddressById);

/**
 * @route   POST /api/customer/addresses
 * @desc    Create new address
 * @access  Private
 */
router.post('/', createAddress);

/**
 * @route   PUT /api/customer/addresses/:id
 * @desc    Update address by ID
 * @access  Private
 */
router.put('/:id', updateAddress);

/**
 * @route   DELETE /api/customer/addresses/:id
 * @desc    Delete address by ID
 * @access  Private
 */
router.delete('/:id', deleteAddress);

/**
 * @route   PUT /api/customer/addresses/:id/set-default
 * @desc    Set address as default for user
 * @access  Private
 */
router.put('/set-default/:id', setDefaultAddress);

export default router;
