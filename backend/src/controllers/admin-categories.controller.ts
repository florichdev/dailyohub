import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { logAdminAction } from '../services/admin-log.service.js';

export const adminCategoriesController = {
  // Получить все категории
  async getAll(req: Request, res: Response) {
    try {
      const categories = await prisma.category.findMany({
        include: {
          _count: {
            select: { tools: true }
          }
        },
        orderBy: { order: 'asc' }
      });

      const categoriesWithCount = categories.map(cat => ({
        ...cat,
        toolsCount: cat._count.tools
      }));

      res.json({
        success: true,
        data: categoriesWithCount
      });
    } catch (error) {
      console.error('Error fetching categories:', error);
      res.status(500).json({
        success: false,
        error: { message: 'Failed to fetch categories' }
      });
    }
  },

  // Получить одну категорию
  async getOne(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const category = await prisma.category.findUnique({
        where: { id },
        include: {
          tools: true,
          _count: {
            select: { tools: true }
          }
        }
      });

      if (!category) {
        return res.status(404).json({
          success: false,
          error: { message: 'Category not found' }
        });
      }

      res.json({
        success: true,
        data: {
          ...category,
          toolsCount: category._count.tools
        }
      });
    } catch (error) {
      console.error('Error fetching category:', error);
      res.status(500).json({
        success: false,
        error: { message: 'Failed to fetch category' }
      });
    }
  },

  // Создать категорию
  async create(req: Request, res: Response) {
    try {
      const { slug, title, description, icon, color, order } = req.body;
      const adminId = (req.user as any)?.id;

      const category = await prisma.category.create({
        data: {
          slug,
          title,
          description,
          icon,
          color,
          order: order || 0
        }
      });

      // Логируем действие
      if (adminId) {
        await logAdminAction({
          adminId,
          action: 'CREATE_CATEGORY',
          targetId: category.id,
          details: { title, slug }
        });
      }

      res.status(201).json({
        success: true,
        data: category
      });
    } catch (error: any) {
      console.error('Error creating category:', error);
      
      if (error.code === 'P2002') {
        return res.status(400).json({
          success: false,
          error: { message: 'Category with this slug already exists' }
        });
      }

      res.status(500).json({
        success: false,
        error: { message: 'Failed to create category' }
      });
    }
  },

  // Обновить категорию
  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { slug, title, description, icon, color, order, isActive } = req.body;
      const adminId = (req.user as any)?.id;

      const data: Record<string, unknown> = {};
      if (slug !== undefined) data.slug = slug;
      if (title !== undefined) data.title = title;
      if (description !== undefined) data.description = description;
      if (icon !== undefined) data.icon = icon;
      if (color !== undefined) data.color = color;
      if (order !== undefined) data.order = order;
      if (isActive !== undefined) data.isActive = isActive;

      const category = await prisma.category.update({
        where: { id },
        data,
      });

      // Логируем действие
      if (adminId) {
        await logAdminAction({
          adminId,
          action: 'UPDATE_CATEGORY',
          targetId: category.id,
          details: { title, slug }
        });
      }

      res.json({
        success: true,
        data: category
      });
    } catch (error: any) {
      console.error('Error updating category:', error);

      if (error.code === 'P2025') {
        return res.status(404).json({
          success: false,
          error: { message: 'Category not found' }
        });
      }

      if (error.code === 'P2002') {
        return res.status(400).json({
          success: false,
          error: { message: 'Category with this slug already exists' }
        });
      }

      res.status(500).json({
        success: false,
        error: { message: 'Failed to update category' }
      });
    }
  },

  // Удалить категорию
  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const adminId = (req.user as any)?.id;

      const category = await prisma.category.findUnique({
        where: { id },
        include: { _count: { select: { tools: true } } }
      });

      if (!category) {
        return res.status(404).json({
          success: false,
          error: { message: 'Category not found' }
        });
      }

      if (category._count.tools > 0) {
        return res.status(400).json({
          success: false,
          error: { message: 'Cannot delete category with tools. Delete tools first.' }
        });
      }

      await prisma.category.delete({
        where: { id }
      });

      // Логируем действие
      if (adminId) {
        await logAdminAction({
          adminId,
          action: 'DELETE_CATEGORY',
          targetId: id,
          details: { title: category.title }
        });
      }

      res.json({
        success: true,
        message: 'Category deleted successfully'
      });
    } catch (error: any) {
      console.error('Error deleting category:', error);

      if (error.code === 'P2025') {
        return res.status(404).json({
          success: false,
          error: { message: 'Category not found' }
        });
      }

      res.status(500).json({
        success: false,
        error: { message: 'Failed to delete category' }
      });
    }
  }
};
