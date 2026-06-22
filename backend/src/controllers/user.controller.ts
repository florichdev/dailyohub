import { Request, Response, NextFunction } from 'express';
import { userService } from '../services/user.service.js';
import { successResponse } from '../types/responses.js';
import { ErrorCode, createError } from '../types/errors.js';
import multer from 'multer';
import path from 'path';
import { env } from '../config/env.js';
import fs from 'fs/promises';

// Configure multer for avatar upload
const storage = multer.diskStorage({
  destination: async (req, file, cb) => {
    const uploadDir = env.UPLOAD_DIR;
    try {
      await fs.mkdir(uploadDir, { recursive: true });
      cb(null, uploadDir);
    } catch (error) {
      cb(error as Error, uploadDir);
    }
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `avatar-${req.user?.userId}-${uniqueSuffix}${ext}`);
  },
});

const fileFilter = (req: any, file: Express.Multer.File, cb: multer.FileFilterCallback) => {
  const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  
  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(createError(
      ErrorCode.INVALID_FILE_TYPE,
      'Only JPEG, PNG, and WebP images are allowed',
      400
    ));
  }
};

export const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: env.MAX_FILE_SIZE, // 5MB
  },
});

export class UserController {
  /**
   * Get user profile
   * GET /api/user/profile
   */
  async getProfile(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw createError(
          ErrorCode.UNAUTHORIZED,
          'Authentication required',
          401
        );
      }

      const profile = await userService.getProfile(req.user.userId);

      res.json(successResponse(profile));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Get user profile by slug
   * GET /api/user/:slug
   */
  async getProfileBySlug(req: Request, res: Response, next: NextFunction) {
    try {
      const { slug } = req.params;

      const profile = await userService.getProfileBySlug(slug);

      res.json(successResponse(profile));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Update user profile
   * PUT /api/user/profile
   */
  async updateProfile(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw createError(
          ErrorCode.UNAUTHORIZED,
          'Authentication required',
          401
        );
      }

      const { displayName, slug, isProfilePublic } = req.body;

      const updatedProfile = await userService.updateProfile(req.user.userId, {
        displayName,
        slug,
        isProfilePublic,
      });

      res.json(successResponse(updatedProfile, 'Profile updated successfully'));
    } catch (error) {
      next(error);
    }
  }

  /**
   * Upload avatar
   * POST /api/user/avatar
   */
  async uploadAvatar(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw createError(
          ErrorCode.UNAUTHORIZED,
          'Authentication required',
          401
        );
      }

      if (!req.file) {
        throw createError(
          ErrorCode.REQUIRED_FIELD_MISSING,
          'No file uploaded',
          400
        );
      }

      // Generate avatar URL
      const avatarUrl = `${env.API_URL}/uploads/${req.file.filename}`;

      const updatedProfile = await userService.updateAvatar(req.user.userId, avatarUrl);

      res.json(successResponse(
        { avatar: updatedProfile.avatar },
        'Avatar uploaded successfully'
      ));
    } catch (error) {
      // Delete uploaded file if error occurs
      if (req.file) {
        try {
          await fs.unlink(req.file.path);
        } catch (unlinkError) {
          console.error('Failed to delete uploaded file:', unlinkError);
        }
      }
      next(error);
    }
  }

  /**
   * Delete avatar
   * DELETE /api/user/avatar
   */
  async deleteAvatar(req: Request, res: Response, next: NextFunction) {
    try {
      if (!req.user) {
        throw createError(
          ErrorCode.UNAUTHORIZED,
          'Authentication required',
          401
        );
      }

      const updatedProfile = await userService.deleteAvatar(req.user.userId);

      res.json(successResponse(null, 'Avatar deleted successfully'));
    } catch (error) {
      next(error);
    }
  }
}

export const userController = new UserController();
