// Every photograph on the site and its licence. Generated alongside public/images/*.webp;
// credits render on /credits and are listed in docs/research/image-credits.md.
import credits from "./image-credits.json";

export type SiteImage = {
  src: string;
  alt: string;
  title: string;
  creator: string;
  license: string;
  license_url: string;
  source: string;
  modified: boolean;
};

export const IMG = credits as Record<string, SiteImage>;
