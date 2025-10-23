// @ts-ignore
import { PrismaClient } from "@prisma/client";
import {
  CreateCategory,
  UpdateCategory,
  CategoryQuery,
} from '@/schemas/category';

const prisma = new PrismaClient();

const formatCategory = (c: any) => ({
  ...c,
  menuItemsCount: c._count?.menuItems ?? 0,
});

export const getAllCategories = async () => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        parent: true,
        children: { orderBy: { displayOrder: 'asc' } },
        _count: { select: { menuItems: true } },
      },
    });
    return { data: categories.map(formatCategory), total: categories.length };
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to get categories: ${error.message}`);
    throw new Error('Failed to get categories');
  }
};

export const createCategory = async (data: CreateCategory) => {
  try {
    const exists = await prisma.category.findUnique({ where: { slug: data.slug } });
    if (exists) throw new Error('Category slug already exists');

    if (data.parentId) {
      const parent = await prisma.category.findUnique({ where: { id: data.parentId } });
      if (!parent) throw new Error('Parent category not found');
    }

    let displayOrder = data.displayOrder ?? 0;
    if (displayOrder === 0) {
      const max = await prisma.category.aggregate({
        where: { parentId: data.parentId ?? undefined },
        _max: { displayOrder: true },
      });
      displayOrder = (max._max.displayOrder ?? 0) + 1;
    }

    const category = await prisma.category.create({
      data: {
        name: data.name,
        slug: data.slug,
        description: data.description ?? null,
        imageUrl: data.imageUrl ?? null,
        displayOrder,
        isActive: data.isActive ?? true,
        parentId: data.parentId ?? null,
      },
      include: {
        parent: true,
        children: true,
        _count: { select: { menuItems: true } },
      },
    });

    return formatCategory(category);
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to create category: ${error.message}`);
    throw new Error('Failed to create category');
  }
};

export const getCategoryById = async (id: string) => {
  try {
    const category = await prisma.category.findUnique({
      where: { id },
      include: {
        parent: true,
        children: { orderBy: { displayOrder: 'asc' } },
        _count: { select: { menuItems: true } },
      },
    });
    if (!category) return null;
    return formatCategory(category);
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to get category: ${error.message}`);
    throw new Error('Failed to get category');
  }
};

export const getCategoryBySlug = async (slug: string) => {
  try {
    const category = await prisma.category.findUnique({
      where: { slug },
      include: {
        parent: true,
        children: { orderBy: { displayOrder: 'asc' } },
        _count: { select: { menuItems: true } },
      },
    });
    if (!category) return null;
    return formatCategory(category);
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to get category by slug: ${error.message}`);
    throw new Error('Failed to get category by slug');
  }
};

export const getCategories = async (query: CategoryQuery) => {
  try {
    const {
      parentId,
      isActive,
      name,
      slug,
      page = 1,
      limit = 10,
      sortBy = 'displayOrder',
      sortOrder = 'asc',
    } = query;

    const where: any = {};
    if (parentId !== undefined) where.parentId = parentId;
    if (isActive !== undefined) where.isActive = isActive;
    if (name) where.name = { contains: name, mode: 'insensitive' };
    if (slug) where.slug = { contains: slug, mode: 'insensitive' };

    const total = await prisma.category.count({ where });
    const categories = await prisma.category.findMany({
      where,
      include: {
        parent: true,
        children: { orderBy: { displayOrder: 'asc' } },
        _count: { select: { menuItems: true } },
      },
      orderBy: { [sortBy]: sortOrder },
      skip: (page - 1) * limit,
      take: limit,
    });

    return {
      categories: categories.map(formatCategory),
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    };
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to get categories: ${error.message}`);
    throw new Error('Failed to get categories');
  }
};

export const updateCategory = async (id: string, data: UpdateCategory) => {
  try {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) throw new Error('Category not found');

    if (data.slug && data.slug !== existing.slug) {
      const slugExists = await prisma.category.findUnique({ where: { slug: data.slug } });
      if (slugExists) throw new Error('Category slug already exists');
    }

    if (data.parentId !== undefined && data.parentId) {
      if (data.parentId === id) throw new Error('Category cannot be its own parent');
      const parent = await prisma.category.findUnique({ where: { id: data.parentId } });
      if (!parent) throw new Error('Parent category not found');
    }

    const category = await prisma.category.update({
      where: { id },
      data: {
        name: data.name ?? undefined,
        slug: data.slug ?? undefined,
        description: data.description ?? undefined,
        imageUrl: data.imageUrl ?? undefined,
        displayOrder: data.displayOrder ?? undefined,
        isActive: data.isActive ?? undefined,
        parentId: data.parentId ?? undefined,
        updatedAt: new Date(),
      },
      include: {
        parent: true,
        children: true,
        _count: { select: { menuItems: true } },
      },
    });

    return formatCategory(category);
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to update category: ${error.message}`);
    throw new Error('Failed to update category');
  }
};

export const updateStatusCategory = async (id: string, data: { isActive: boolean }) => {
  try {
    const existing = await prisma.category.findUnique({ where: { id } });
    if (!existing) throw new Error('Category not found');

    const category = await prisma.category.update({
      where: { id },
      data: { isActive: data.isActive, updatedAt: new Date() },
      include: {
        parent: true,
        children: true,
        _count: { select: { menuItems: true } },
      },
    });
    return formatCategory(category);
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to update category: ${error.message}`);
    throw new Error('Failed to update category');
  }
};

export const deleteCategory = async (id: string): Promise<void> => {
  try {
    const existing = await prisma.category.findUnique({
      where: { id },
      include: {
        children: true,
        _count: { select: { menuItems: true } },
      },
    });
    if (!existing) throw new Error('Category not found');

    const activeChildren = existing.children.filter((c: any) => c.isActive);
    if (activeChildren.length > 0)
      throw new Error('Cannot delete category with active subcategories. Please delete or move subcategories first.');

    if (existing._count.menuItems > 0)
      throw new Error('Cannot delete category with menu items. Please move or delete menu items first.');

    await prisma.category.update({
      where: { id },
      data: { isActive: false, updatedAt: new Date() },
    });
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to delete category: ${error.message}`);
    throw new Error('Failed to delete category');
  }
};

export const hardDeleteCategory = async (id: string): Promise<void> => {
  try {
    const existing = await prisma.category.findUnique({
      where: { id },
      include: {
        children: true,
        _count: { select: { menuItems: true } },
      },
    });
    if (!existing) throw new Error('Category not found');
    if (existing.children.length > 0)
      throw new Error('Cannot delete category with subcategories. Please delete subcategories first.');
    if (existing._count.menuItems > 0)
      throw new Error('Cannot delete category with menu items. Please delete menu items first.');

    await prisma.category.delete({ where: { id } });
  } catch (error) {
    if (error instanceof Error) throw new Error(`Failed to hard delete category: ${error.message}`);
    throw new Error('Failed to hard delete category');
  }
};
