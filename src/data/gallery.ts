import { readdir } from "node:fs/promises";
import path from "node:path";

export type Photo = { src: string; caption: string };

const FOLDER = path.join(process.cwd(), "public/images/gallery");
const IMAGE = /\.(jpe?g|png|webp|avif)$/i;

// "02-german-class_2026.jpg" → "German class 2026" (a leading number only sets the order)
const toCaption = (file: string) => {
  const words = file.replace(IMAGE, "").replace(/^\d+[-_ ]*/, "").replace(/[-_]+/g, " ").trim();
  return words.charAt(0).toUpperCase() + words.slice(1);
};

// Every photo in public/images/gallery, in file-name order. Read when the site is built.
export async function getGalleryPhotos(): Promise<Photo[]> {
  const files = await readdir(FOLDER).catch(() => [] as string[]);
  return files
    .filter((f) => IMAGE.test(f))
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }))
    .map((f) => ({ src: `/images/gallery/${encodeURIComponent(f)}`, caption: toCaption(f) }));
}
