import type { Request, Response } from 'express';
import { validate } from 'uuid';
import {
  createAddress as createAddressService,
  getAddressById as getAddressByIdService,
  getAddresses as getAddressesService,
  updateAddress as updateAddressService,
  deleteAddress as deleteAddressService,
  setDefaultAddress as setDefaultAddressService,
  getDefaultAddress as getDefaultAddressService,
} from '@/services/user';
import {
  CreateAddressSchema,
  UpdateAddressSchema,
  AddressQuerySchema,
} from '@/schemas/user';

// =========================
// ADDRESS CONTROLLERS
// =========================

/**
 * @route POST /api/customer/addresses
 * @desc Create a new address
 * @access Private
 */
export const createAddress = async (req: Request, res: Response) => {
  try {
    // Validate request body
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Request body is required',
      });
    }

    const validation = CreateAddressSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.error.issues,
      });
    }

    const address = await createAddressService(validation.data);

    return res.status(201).json({
      success: true,
      message: 'Address created successfully',
      data: address,
    });
  } catch (error: any) {
    console.error('Error in createAddress controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

/**
 * @route GET /api/customer/addresses/:id
 * @desc Get address by ID
 * @access Private
 */
export const getAddressById = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validate UUID
    if (!id || !validate(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID',
      });
    }

    const address = await getAddressByIdService(id);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Address not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: address,
    });
  } catch (error: any) {
    console.error('Error in getAddressById controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

/**
 * @route GET /api/customer/addresses
 * @desc Get all addresses with filtering and pagination
 * @access Private
 */
export const getAddresses = async (req: Request, res: Response) => {
  try {
    const validation = AddressQuerySchema.safeParse(req.query);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Invalid query parameters',
        errors: validation.error.issues,
      });
    }

    const result = await getAddressesService(validation.data);

    return res.status(200).json({
      success: true,
      message: 'Addresses retrieved successfully',
      data: result.data,
      pagination: result.pagination,
    });
  } catch (error: any) {
    console.error('Error in getAddresses controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

/**
 * @route PUT /api/customer/addresses/:id
 * @desc Update address by ID
 * @access Private
 */
export const updateAddress = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validate UUID
    if (!id || !validate(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID',
      });
    }

    // Validate request body
    if (!req.body || Object.keys(req.body).length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Request body is required',
      });
    }

    const validation = UpdateAddressSchema.safeParse(req.body);

    if (!validation.success) {
      return res.status(400).json({
        success: false,
        message: 'Validation failed',
        errors: validation.error.issues,
      });
    }

    const address = await updateAddressService(id, validation.data);

    return res.status(200).json({
      success: true,
      message: 'Address updated successfully',
      data: address,
    });
  } catch (error: any) {
    console.error('Error in updateAddress controller:', error);

    if (error.message === 'Address not found') {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

/**
 * @route DELETE /api/customer/addresses/:id
 * @desc Delete address by ID
 * @access Private
 */
export const deleteAddress = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validate UUID
    if (!id || !validate(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID',
      });
    }

    await deleteAddressService(id);

    return res.status(200).json({
      success: true,
      message: 'Address deleted successfully',
    });
  } catch (error: any) {
    console.error('Error in deleteAddress controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

/**
 * @route PUT /api/customer/addresses/:id/set-default
 * @desc Set address as default
 * @access Private
 */
export const setDefaultAddress = async (req: Request, res: Response) => {
  try {
    const { id } = req.params;

    // Validate UUID
    if (!id || !validate(id)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid address ID',
      });
    }

    const address = await setDefaultAddressService(id);

    return res.status(200).json({
      success: true,
      message: 'Default address set successfully',
      data: address,
    });
  } catch (error: any) {
    console.error('Error in setDefaultAddress controller:', error);

    if (error.message === 'Address not found') {
      return res.status(404).json({
        success: false,
        message: error.message,
      });
    }

    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};

/**
 * @route GET /api/customer/users/:userId/default-address
 * @desc Get user's default address
 * @access Private
 */
export const getDefaultAddress = async (req: Request, res: Response) => {
  try {
    const { userId } = req.params;

    // Validate UUID
    if (!userId || !validate(userId)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid user ID',
      });
    }

    const address = await getDefaultAddressService(userId);

    if (!address) {
      return res.status(404).json({
        success: false,
        message: 'Default address not found',
      });
    }

    return res.status(200).json({
      success: true,
      data: address,
    });
  } catch (error: any) {
    console.error('Error in getDefaultAddress controller:', error);
    return res.status(500).json({
      success: false,
      message: 'Internal server error',
      error: error.message,
    });
  }
};
