import type { GadgetCategory } from '@/types/gadget';

interface CategoryMeta {
  label: string;
  title: string;
  description: string;
}

export const CATEGORIES: Readonly<Record<GadgetCategory, CategoryMeta>> = {
  hp: {
    label: 'HP',
    title: 'HP & Smartphone',
    description: 'Ulasan dan perbandingan HP Android dari kelas entry sampai flagship.',
  },
  tablet: {
    label: 'Tablet',
    title: 'Tablet',
    description: 'Tablet untuk belajar, kerja ringan, menggambar, dan hiburan.',
  },
  laptop: {
    label: 'Laptop',
    title: 'Laptop',
    description: 'Laptop untuk kuliah, kerja kantor, dan kreator konten.',
  },
};

export const CATEGORY_BADGE_CLASS: Readonly<Record<GadgetCategory, string>> = {
  hp: 'border-[#00F0FF]/40 bg-[#00F0FF]/10 text-[#00F0FF]',
  tablet: 'border-[#39FF14]/40 bg-[#39FF14]/10 text-[#39FF14]',
  laptop: 'border-[#FF9E00]/40 bg-[#FF9E00]/10 text-[#FF9E00]',
};

export const CATEGORY_SLUGS = Object.keys(CATEGORIES) as GadgetCategory[];

export function isGadgetCategory(value: string): value is GadgetCategory {
  return (CATEGORY_SLUGS as string[]).includes(value);
}
