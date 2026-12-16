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
  hp: 'border-[#111110]/15 bg-[#F1F0EC] text-[#111110]',
  tablet: 'border-[#111110]/15 bg-[#EAE9E4] text-[#111110]',
  laptop: 'border-[#111110]/20 bg-white text-[#111110]',
};

export const CATEGORY_SLUGS = Object.keys(CATEGORIES) as GadgetCategory[];

export function isGadgetCategory(value: string): value is GadgetCategory {
  return (CATEGORY_SLUGS as string[]).includes(value);
}
