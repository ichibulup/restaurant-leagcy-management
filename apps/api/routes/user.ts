import { Router } from 'express';
import {
  getDefaultAddress,
  createUser,
  deleteUser,
  getUser,
  getUserById,
  updateUser,
  updateUserActivity,
  updateUserStatus,
  syncUser,
  syncUserDbToAuth,
  syncUserAuthToDb,
  resetUser
} from "@/controllers/user";

const router = Router();

// =========================
// ADDRESS ROUTES
// =========================

/**
 * @route   GET /api/customer/addresses
 * @desc    Get all addresses with filtering and pagination
 * @access  Private
 */
// router.get('/addresses', getAddresses);

/**
 * @route   GET /api/customer/addresses/:id
 * @desc    Get address by ID
 * @access  Private
 */
// router.get('/addresses/:id', getAddressById);

/**
 * @route   POST /api/customer/addresses
 * @desc    Create new address
 * @access  Private
 */
// router.post('/addresses', createAddress);

/**
 * @route   PUT /api/customer/addresses/:id
 * @desc    Update address by ID
 * @access  Private
 */
// router.put('/addresses/:id', updateAddress);

/**
 * @route   DELETE /api/customer/addresses/:id
 * @desc    Delete address by ID
 * @access  Private
 */
// router.delete('/addresses/:id', deleteAddress);

/**
 * @route   PUT /api/customer/addresses/:id/set-default
 * @desc    Set address as default for user
 * @access  Private
 */
// router.put('/addresses/:id/set-default', setDefaultAddress);

/**
 * @route   GET /api/customer/users/:userId/default-address
 * @desc    Get user's default address
 * @access  Private
 */
router.get('/default-address/:userId', getDefaultAddress);

// =========================
// USER ROUTES
// =========================

/**
 * @route   POST /user/sync
 * @desc    Create new user
 * @access  Private (Admin)
 */
router.post("/sync", syncUser);

/**
 * @route   POST /user/sync/db-to-auth
 * @desc    Sync user from Database to Supabase Auth
 * @access  Private (Admin)
 */
router.post("/sync/db-to-auth", syncUserDbToAuth);

/**
 * @route   POST /user/sync/auth-to-db
 * @desc    Sync user from Supabase Auth to Database
 * @access  Private (Admin)
 */
router.post("/sync/auth-to-db", syncUserAuthToDb);

/**
 * @route   POST /user/:id/reset
 * @desc    Reset user/app metadata in Supabase Auth
 * @access  Private (Admin)
 */
router.post("/reset/:id", resetUser);

/**
 * @route   GET /user
 * @desc    Get all users with filtering and pagination
 * @access  Private (Admin/Manager)
 */
router.get("/", getUser);

/**
 * @route   GET /user/:id
 * @desc    Get user by ID
 * @access  Private
 */
router.get("/:id", getUserById);

/**
 * @route   POST /user
 * @desc    Create new user
 * @access  Private (Admin)
 */
router.post("/", createUser);

/**
 * @route   PUT /user/:id
 * @desc    Update user by ID
 * @access  Private
 */
router.put("/:id", updateUser);

/**
 * @route   PATCH /user/:id/status
 * @desc    Update user status
 * @access  Private (Admin/Manager)
 */
router.patch("/:id/status", updateUserStatus);

/**
 * @route   PATCH /user/:id/activity
 * @desc    Update user activity status
 * @access  Private
 */
router.patch("/:id/activity", updateUserActivity);

/**
 * @route   DELETE /user/:id
 * @desc    Delete user (soft delete)
 * @access  Private (Admin)
 */
router.delete("/:id", deleteUser);

export default router;
