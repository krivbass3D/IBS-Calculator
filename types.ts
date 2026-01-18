
export type Level = 'A1' | 'A2' | 'B1' | 'B2' | 'C1' | 'C2';
export type CourseType = 'general' | 'exam';
export type TimePreference = 'morning' | 'afternoon' | 'evening';

export interface ConsultationLanguage {
  code: string;
  name: string;
  flag: string;
}

export interface AppState {
  level: Level | null;
  courseType: CourseType;
  hoursPerWeek: number;
  language: string | null;
  name: string;
  timePreference: TimePreference;
}

export enum AppStep {
  Level = 0,
  Type = 1,
  Intensity = 2,
  Language = 3,
  Contact = 4,
  Success = 5
}
