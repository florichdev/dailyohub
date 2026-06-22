import { prisma } from '../lib/prisma.js';

const FEATURED_SLUGS = new Set([
  'percentage',
  'currency',
  'bmi',
  'pomodoro',
  'periodic-table',
  'nickname-generator',
  'speed-test',
  'typing-speed',
]);

function buildKeywords(slug: string, title: string, description: string): string[] {
  const raw = `${title} ${description} ${slug}`
    .toLowerCase()
    .split(/[\s,./\-_]+/)
    .map((w) => w.replace(/[^a-zа-яё0-9]/gi, ''))
    .filter((w) => w.length > 2);

  return [...new Set(raw)].slice(0, 12);
}

class CatalogService {
  async getCatalog() {
    const categories = await prisma.category.findMany({
      where: { isActive: true },
      orderBy: { order: 'asc' },
      include: {
        tools: {
          where: { isActive: true },
          orderBy: { order: 'asc' },
        },
      },
    });

    return categories.map((cat) => ({
      id: cat.slug,
      title: cat.title,
      description: cat.description,
      icon: cat.icon,
      color: cat.color,
      tools: cat.tools.map((tool) => ({
        id: tool.slug,
        title: tool.title,
        description: tool.description,
        category: cat.slug,
        icon: tool.icon,
        path: tool.path,
        keywords: buildKeywords(tool.slug, tool.title, tool.description),
        featured: FEATURED_SLUGS.has(tool.slug),
      })),
    }));
  }
}

export const catalogService = new CatalogService();
