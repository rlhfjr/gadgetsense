import type { GadgetSpecs } from '@/types/gadget';

/** Urutan dan label baris spesifikasi yang dipakai di seluruh situs. */
export const SPEC_FIELDS: ReadonlyArray<{ key: keyof GadgetSpecs; label: string }> = [
  { key: 'display', label: 'Layar' },
  { key: 'processor', label: 'Prosesor' },
  { key: 'ramStorage', label: 'RAM / Memori' },
  { key: 'batteryCharging', label: 'Baterai & Charging' },
  { key: 'cameraOrPort', label: 'Kamera / Port' },
  { key: 'weight', label: 'Bobot' },
];
