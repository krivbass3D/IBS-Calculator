
import { ConsultationLanguage } from './types';

export const BASE_PRICE = 4; // 4€/hour
export const EXAM_PRICE = 6; // 6€/hour
export const WEEKS_PER_MONTH = 4;

export const LEVELS = ['A1', 'A2', 'B1', 'B2', 'C1', 'C2'] as const;

export const LANGUAGES: ConsultationLanguage[] = [
  { code: 'DE', name: 'Deutsch', flag: '🇩🇪' },
  { code: 'EN', name: 'English', flag: '🇬🇧' },
  { code: 'UA', name: 'Українська', flag: '🇺🇦' },
  { code: 'RU', name: 'Русский', flag: '🇷🇺' },
  { code: 'ES', name: 'Español', flag: '🇪🇸' },
  { code: 'AR', name: 'العربية', flag: '🇸🇦' },
];

export const TIME_SLOTS = [
  { value: 'morning', label: 'Утро (09:00 - 12:00)', icon: '☀️' },
  { value: 'afternoon', label: 'День (12:00 - 17:00)', icon: '⛅' },
  { value: 'evening', label: 'Вечер (17:00 - 21:00)', icon: '🌙' },
];
