// =========================
// HELPER FUNCTIONS
// =========================

import { prisma } from "@/lib/prisma";
import { httpError } from "@/middlewares/error";

/**
 * Check if user exists
 */
export const checkUserExists = async (id: string): Promise<boolean> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id, },
      select: { id: true }
    });

    const supabaseUser = await prisma.user.findUnique({
      where: { supabaseUserId: id, },
      select: { supabaseUserId: true }
    });

    return !!user || !!supabaseUser;
  } catch (error) {
    console.error('Error checking user existence:', error);
    throw error;
  }
};

/**
 * Check if organization exists
 */
export const checkOrganizationExists = async (id: string) => {
  try {
    const organization = await prisma.organization.findUnique({
      where: { id },
      // select: { id: true },
    });
    return !!organization;
  } catch (error) {
    console.error('Error checking organization existence:', error);
    return false;
  }
};

/**
 * Check if restaurant exists
 */
export const checkRestaurantExists = async (id: string): Promise<boolean> => {
  try {
    const restaurant = await prisma.restaurant.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!restaurant;
  } catch (error) {
    return false;
  }
};

/**
 * Check if supplier exists
 */
export const checkSupplierExists = async (id: string): Promise<boolean> => {
  try {
    const supplier = await prisma.supplier.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!supplier;
  } catch (error) {
    console.error('Error checking supplier existence:', error);
    return false;
  }
};

/**
 * Check if warehouse exists
 */
export const checkWarehouseExists = async (id: string): Promise<boolean> => {
  try {
    const warehouse = await prisma.warehouse.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!warehouse;
  } catch (error) {
    console.error('Error checking warehouse existence:', error);
    return false;
  }
};

/**
 * Check if inventory item exists
 */
export const checkInventoryItemExists = async (id: string): Promise<boolean> => {
  try {
    const item = await prisma.inventoryItem.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!item;
  } catch (error) {
    console.error('Error checking inventory item existence:', error);
    return false;
  }
};

/**
 * Check if menu item exists
 */
export const checkMenuItemExists = async (id: string): Promise<boolean> => {
  try {
    const menuItem = await prisma.menuItem.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!menuItem;
  } catch (error) {
    console.error('Error checking menu item existence:', error);
    return false;
  }
};

/**
 * Check if menu exists
 */
export const checkMenuExists = async (id: string): Promise<boolean> => {
  try {
    const menu = await prisma.menu.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!menu;
  } catch (error) {
    console.error('Error checking menu existence:', error);
    return false;
  }
};

/**
 * Check if category exists
 */
export const checkCategoryExists = async (id: string): Promise<boolean> => {
  try {
    const category = await prisma.category.findUnique({
      where: { id },
      select: { id: true },
    });
    return !!category;
  } catch (error) {
    console.error('Error checking category existence:', error);
    return false;
  }
};
