import { Router } from 'express';
import {
  // Menu controllers
  createMenu,
  getMenuById,
  getMenus,
  updateMenu,
  deleteMenu,
  
  // Menu item controllers
  createMenuItem,
  getMenuItemById,
  getMenuItems,
  updateMenuItem,
  deleteMenuItem,
  hardDeleteMenuItem,
  
  // Recipe controllers
  createRecipe,
  getRecipeById,
  updateRecipe,
  deleteRecipe,
  
  // Recipe ingredient controllers
  createRecipeIngredient,
  updateRecipeIngredient,
  deleteRecipeIngredient,
  
  // Option group controllers
  createOptionGroup,
  getOptionGroupById,
  updateOptionGroup,
  deleteOptionGroup,
  
  // Option controllers
  createOption,
  updateOption,
  deleteOption,
  
  // Menu item option group controllers
  createMenuItemOptionGroup,
  updateMenuItemOptionGroup,
  deleteMenuItemOptionGroup,
  
  // Bulk operation controllers
  bulkUpdateMenuItems,
  bulkToggleAvailability,
  getFeaturedItems,
} from '@/controllers/menu';

const router = Router();

// =========================
// MENU ROUTES
// =========================

// Create a new menu
router.post('/menus', createMenu);

// Get all menus with filtering and pagination
router.get('/menus', getMenus);

// Get menu by ID
router.get('/menus/:id', getMenuById);

// Update menu
router.put('/menus/:id', updateMenu);

// Delete menu
router.delete('/menus/:id', deleteMenu);

// =========================
// MENU ITEM ROUTES
// =========================

// Create a new menu item
router.post('/menu-items', createMenuItem);

// Get all menu items with filtering and pagination
router.get('/menu-items', getMenuItems);

// Get menu item by ID
router.get('/menu-items/:id', getMenuItemById);

// Update menu item
router.put('/menu-items/:id', updateMenuItem);

// Delete menu item (soft delete)
router.delete('/menu-items/:id', deleteMenuItem);

// Hard delete menu item
router.delete('/menu-items/:id/hard', hardDeleteMenuItem);

// =========================
// RECIPE ROUTES
// =========================

// Create a new recipe
router.post('/recipes', createRecipe);

// Get recipe by ID
router.get('/recipes/:id', getRecipeById);

// Update recipe
router.put('/recipes/:id', updateRecipe);

// Delete recipe
router.delete('/recipes/:id', deleteRecipe);

// =========================
// RECIPE INGREDIENT ROUTES
// =========================

// Create a new recipe ingredient
router.post('/recipe-ingredients', createRecipeIngredient);

// Update recipe ingredient
router.put('/recipe-ingredients/:id', updateRecipeIngredient);

// Delete recipe ingredient
router.delete('/recipe-ingredients/:id', deleteRecipeIngredient);

// =========================
// OPTION GROUP ROUTES
// =========================

// Create a new option group
router.post('/option-groups', createOptionGroup);

// Get option group by ID
router.get('/option-groups/:id', getOptionGroupById);

// Update option group
router.put('/option-groups/:id', updateOptionGroup);

// Delete option group
router.delete('/option-groups/:id', deleteOptionGroup);

// =========================
// OPTION ROUTES
// =========================

// Create a new option
router.post('/options', createOption);

// Update option
router.put('/options/:id', updateOption);

// Delete option
router.delete('/options/:id', deleteOption);

// =========================
// MENU ITEM OPTION GROUP ROUTES
// =========================

// Create a new menu item option group link
router.post('/menu-item-option-groups', createMenuItemOptionGroup);

// Update menu item option group
router.put('/menu-item-option-groups/:id', updateMenuItemOptionGroup);

// Delete menu item option group
router.delete('/menu-item-option-groups/:id', deleteMenuItemOptionGroup);

// =========================
// BULK OPERATION ROUTES
// =========================

// Bulk update menu items
router.patch('/menu-items/bulk-update', bulkUpdateMenuItems);

// Bulk toggle availability
router.patch('/menu-items/bulk-toggle-availability', bulkToggleAvailability);

// Get featured items
router.get('/menu-items/featured', getFeaturedItems);

export default router;