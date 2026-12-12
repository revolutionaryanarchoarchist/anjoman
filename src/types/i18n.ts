export type Lang = 'en' | 'fa';

export type Theme = 'light' | 'dark';

export type Page = 'home' | 'faculty' | 'blog' | 'admin' | 'life';

export interface BilingualText {
  en: string;
  fa: string;
}

export interface EventItem {
  id: string;
  date: BilingualText;
  title: BilingualText;
  body: BilingualText;
}
