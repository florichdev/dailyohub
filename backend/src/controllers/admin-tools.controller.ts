import { Request, Response } from 'express';
import { prisma } from '../lib/prisma.js';
import { logAdminAction } from '../services/admin-log.service.js';

export const adminToolsController = {
  // Получить все инструменты
  async getAll(req: Request, res: Response) {
    try {
      const { categoryId } = req.query;

      const where = categoryId ? { categoryId: categoryId as string } : {};

      const tools = await prisma.tool.findMany({
        where,
        include: {
          category: {
            select: {
              id: true,
              title: true,
              slug: true
            }
          }
        },
        orderBy: [
          { categoryId: 'asc' },
          { order: 'asc' }
        ]
      });

      const toolsWithCategory = tools.map(tool => ({
        ...tool,
        categoryTitle: tool.category.title
      }));

      res.json({
        success: true,
        data: toolsWithCategory
      });
    } catch (error) {
      console.error('Error fetching tools:', error);
      res.status(500).json({
        success: false,
        error: { message: 'Failed to fetch tools' }
      });
    }
  },

  // Получить один инструмент
  async getOne(req: Request, res: Response) {
    try {
      const { id } = req.params;

      const tool = await prisma.tool.findUnique({
        where: { id },
        include: {
          category: true
        }
      });

      if (!tool) {
        return res.status(404).json({
          success: false,
          error: { message: 'Tool not found' }
        });
      }

      res.json({
        success: true,
        data: tool
      });
    } catch (error) {
      console.error('Error fetching tool:', error);
      res.status(500).json({
        success: false,
        error: { message: 'Failed to fetch tool' }
      });
    }
  },

  // Создать инструмент
  async create(req: Request, res: Response) {
    try {
      const { slug, title, description, icon, path, categoryId, order } = req.body;
      const adminId = (req.user as any)?.id;

      // Проверяем существование категории
      const category = await prisma.category.findUnique({
        where: { id: categoryId }
      });

      if (!category) {
        return res.status(400).json({
          success: false,
          error: { message: 'Category not found' }
        });
      }

      const tool = await prisma.tool.create({
        data: {
          slug,
          title,
          description,
          icon,
          path,
          categoryId,
          order: order || 0
        },
        include: {
          category: true
        }
      });

      // Логируем действие
      if (adminId) {
        await logAdminAction({
          adminId,
          action: 'CREATE_TOOL',
          targetId: tool.id,
          details: { title, slug, category: category.title }
        });
      }

      res.status(201).json({
        success: true,
        data: tool
      });
    } catch (error: any) {
      console.error('Error creating tool:', error);

      if (error.code === 'P2002') {
        return res.status(400).json({
          success: false,
          error: { message: 'Tool with this slug already exists' }
        });
      }

      res.status(500).json({
        success: false,
        error: { message: 'Failed to create tool' }
      });
    }
  },

  // Обновить инструмент
  async update(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { slug, title, description, icon, path, categoryId, order, isActive } = req.body;
      const adminId = (req.user as any)?.id;

      // Если меняется категория, проверяем её существование
      if (categoryId) {
        const category = await prisma.category.findUnique({
          where: { id: categoryId }
        });

        if (!category) {
          return res.status(400).json({
            success: false,
            error: { message: 'Category not found' }
          });
        }
      }

      const data: Record<string, unknown> = {};
      if (slug !== undefined) data.slug = slug;
      if (title !== undefined) data.title = title;
      if (description !== undefined) data.description = description;
      if (icon !== undefined) data.icon = icon;
      if (path !== undefined) data.path = path;
      if (categoryId !== undefined) data.categoryId = categoryId;
      if (order !== undefined) data.order = order;
      if (isActive !== undefined) data.isActive = isActive;

      const tool = await prisma.tool.update({
        where: { id },
        data,
        include: {
          category: true
        }
      });

      // Логируем действие
      if (adminId) {
        await logAdminAction({
          adminId,
          action: 'UPDATE_TOOL',
          targetId: tool.id,
          details: { title, slug }
        });
      }

      res.json({
        success: true,
        data: tool
      });
    } catch (error: any) {
      console.error('Error updating tool:', error);

      if (error.code === 'P2025') {
        return res.status(404).json({
          success: false,
          error: { message: 'Tool not found' }
        });
      }

      if (error.code === 'P2002') {
        return res.status(400).json({
          success: false,
          error: { message: 'Tool with this slug already exists' }
        });
      }

      res.status(500).json({
        success: false,
        error: { message: 'Failed to update tool' }
      });
    }
  },

  // Удалить инструмент
  async delete(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const adminId = (req.user as any)?.id;

      const tool = await prisma.tool.findUnique({
        where: { id }
      });

      if (!tool) {
        return res.status(404).json({
          success: false,
          error: { message: 'Tool not found' }
        });
      }

      await prisma.tool.delete({
        where: { id }
      });

      // Логируем действие
      if (adminId) {
        await logAdminAction({
          adminId,
          action: 'DELETE_TOOL',
          targetId: id,
          details: { title: tool.title }
        });
      }

      res.json({
        success: true,
        message: 'Tool deleted successfully'
      });
    } catch (error: any) {
      console.error('Error deleting tool:', error);

      if (error.code === 'P2025') {
        return res.status(404).json({
          success: false,
          error: { message: 'Tool not found' }
        });
      }

      res.status(500).json({
        success: false,
        error: { message: 'Failed to delete tool' }
      });
    }
  }
};
