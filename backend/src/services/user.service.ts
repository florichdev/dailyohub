import { prisma } from '../lib/prisma.js';
import { ErrorCode, createError } from '../types/errors.js';
import { isValidSlug } from '../utils/slug.js';

export interface UpdateProfileData {
  displayName?: string;
  slug?: string;
  isProfilePublic?: boolean;
}

class UserService {
  /**
   * Get user profile
   */
  async getProfile(userId: string) {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        username: true,
        slug: true,
        displayName: true,
        displayNameLastChanged: true,
        email: true,
        emailVerified: true,
        avatar: true,
        role: true,
        status: true,
        subscriptionStatus: true,
        isProfilePublic: true,
        createdAt: true,
        updatedAt: true,
        lastActiveAt: true,
      },
    });

    if (!user) {
      throw createError(
        ErrorCode.USER_NOT_FOUND,
        'Пользователь не найден',
        404
      );
    }

    return user;
  }

  /**
   * Get user profile by slug
   */
  async getProfileBySlug(slug: string) {
    const user = await prisma.user.findUnique({
      where: { slug },
      select: {
        id: true,
        username: true,
        slug: true,
        displayName: true,
        avatar: true,
        role: true,
        subscriptionStatus: true,
        createdAt: true,
        isProfilePublic: true,
      },
    });

    if (!user) {
      throw createError(
        ErrorCode.USER_NOT_FOUND,
        'Пользователь не найден',
        404
      );
    }

    // Check if profile is public
    if (!user.isProfilePublic) {
      throw createError(
        ErrorCode.UNAUTHORIZED,
        'Этот профиль приватный',
        403
      );
    }

    return user;
  }

  /**
   * Update user profile
   */
  async updateProfile(userId: string, data: UpdateProfileData) {
    const { displayName, slug, isProfilePublic } = data;

    const updateData: any = {};

    // Update display name with 14-day restriction
    if (displayName !== undefined) {
      // Get current user to check last change date
      const currentUser = await prisma.user.findUnique({
        where: { id: userId },
        select: { displayNameLastChanged: true, displayName: true },
      });

      // Check if displayName is actually changing
      if (currentUser && displayName !== currentUser.displayName) {
        // Check if 14 days have passed since last change
        if (currentUser.displayNameLastChanged) {
          const daysSinceLastChange = Math.floor(
            (Date.now() - new Date(currentUser.displayNameLastChanged).getTime()) / (1000 * 60 * 60 * 24)
          );

          if (daysSinceLastChange < 14) {
            const daysRemaining = 14 - daysSinceLastChange;
            const nextChangeDate = new Date(currentUser.displayNameLastChanged);
            nextChangeDate.setDate(nextChangeDate.getDate() + 14);
            
            throw createError(
              ErrorCode.VALIDATION_ERROR,
              `Вы сможете изменить имя снова через ${daysRemaining} дн. (${nextChangeDate.toLocaleDateString('ru-RU')})`,
              400
            );
          }
        }

        updateData.displayName = displayName;
        updateData.displayNameLastChanged = new Date();
      } else if (displayName === currentUser?.displayName) {
        // If displayName is not changing, don't update the timestamp
        updateData.displayName = displayName;
      }
    }

    // Update profile privacy
    if (isProfilePublic !== undefined) {
      updateData.isProfilePublic = isProfilePublic;
    }

    // Update slug
    if (slug) {
      // Validate slug format
      if (!isValidSlug(slug)) {
        throw createError(
          ErrorCode.VALIDATION_ERROR,
          'Slug должен быть 3-30 символов и содержать только строчные буквы, цифры и подчеркивания',
          400
        );
      }

      // Check if slug is taken
      const existingUser = await prisma.user.findFirst({
        where: {
          slug,
          NOT: { id: userId },
        },
      });

      if (existingUser) {
        throw createError(
          ErrorCode.EMAIL_ALREADY_EXISTS,
          'Этот slug уже занят',
          409
        );
      }

      updateData.slug = slug;
    }

    // Update user
    const updatedUser = await prisma.user.update({
      where: { id: userId },
      data: updateData,
      select: {
        id: true,
        username: true,
        slug: true,
        displayName: true,
        displayNameLastChanged: true,
        email: true,
        emailVerified: true,
        avatar: true,
        role: true,
        status: true,
        subscriptionStatus: true,
        isProfilePublic: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return updatedUser;
  }

  /**
   * Update user avatar
   */
  async updateAvatar(userId: string, avatarUrl: string) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { 
        avatar: avatarUrl,
        hasCustomAvatar: true,
      },
      select: {
        id: true,
        username: true,
        slug: true,
        displayName: true,
        displayNameLastChanged: true,
        email: true,
        emailVerified: true,
        avatar: true,
        role: true,
        status: true,
        subscriptionStatus: true,
        isProfilePublic: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }

  /**
   * Delete user avatar
   */
  async deleteAvatar(userId: string) {
    const user = await prisma.user.update({
      where: { id: userId },
      data: { 
        avatar: null,
        hasCustomAvatar: false,
      },
      select: {
        id: true,
        username: true,
        slug: true,
        displayName: true,
        displayNameLastChanged: true,
        email: true,
        emailVerified: true,
        avatar: true,
        role: true,
        status: true,
        subscriptionStatus: true,
        isProfilePublic: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return user;
  }
}

export const userService = new UserService();
