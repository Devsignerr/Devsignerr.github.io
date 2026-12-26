import type { ImageMetadata } from 'astro';

export interface Career {
  period: string;
  dateFrom: string;
  game: string;
  company: string;
  role: string;
  summary: string;
  image: ImageMetadata;
  imageAlt: string;
  imageCredit: string;
  details: string[];
}

export interface Project {
  title: string;
  description: string;
  tags: string[];
  thumbnail?: string;
  date: Date;
  featured: boolean;
  slug: string;
}
