import { prisma } from '../lib/prisma.js';

/**
 * Generate a URL-safe slug from text
 */
export function generateSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '') // Remove special characters
    .replace(/[\s_-]+/g, '_') // Replace spaces and hyphens with underscore
    .replace(/^-+|-+$/g, ''); // Remove leading/trailing hyphens
}

/**
 * Generate a unique slug for a user
 */
export async function generateUniqueSlug(baseSlug: string, excludeUserId?: string): Promise<string> {
  let slug = generateSlug(baseSlug);
  let counter = 1;
  let isUnique = false;

  while (!isUnique) {
    const existingUser = await prisma.user.findUnique({
      where: { slug },
      select: { id: true },
    });

    if (!existingUser || (excludeUserId && existingUser.id === excludeUserId)) {
      isUnique = true;
    } else {
      slug = `${generateSlug(baseSlug)}_${counter}`;
      counter++;
    }
  }

  return slug;
}

/**
 * Validate slug format
 */
export function isValidSlug(slug: string): boolean {
  // Only lowercase letters, numbers, and underscores
  // Must be 3-30 characters
  const slugRegex = /^[a-z0-9_]{3,30}$/;
  return slugRegex.test(slug);
}
