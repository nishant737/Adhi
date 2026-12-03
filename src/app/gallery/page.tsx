import type { Metadata } from "next";
import Link from "next/link";
import GalleryGrid from "@/components/GalleryGrid";
import PageHeader from "@/components/PageHeader";
import { getGalleryPhotos } from "@/data/gallery";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Photos from Aadhi Consulting Services: our Moodbidri office, training sessions and candidates on their way to jobs abroad.",
  alternates: { canonical: "/gallery" },
};

export default async function GalleryPage() {
  const photos = await getGalleryPhotos();

  return (
    <main className="relative flex-1">
      <PageHeader
        eyebrow="Gallery"
        title="Moments from"
        accent="our journey."
        intro="Our office, training sessions, and candidates on their way to new jobs in India and abroad."
      />
      <section className="relative z-10 bg-white text-[#0d2142]">
        <div className="mx-auto max-w-7xl px-5 py-14 sm:px-10 sm:py-20">
          {photos.length ? (
            <GalleryGrid photos={photos} />
          ) : (
            <div className="rounded-[1.75rem] border border-dashed border-[#0d2142]/15 px-6 py-16 text-center">
              <p className="text-xl font-medium tracking-tight">Photos coming soon.</p>
              <p className="mx-auto mt-2 max-w-sm text-[#0d2142]/60">
                In the meantime, see our{" "}
                <Link href="/careers" className="font-medium text-[#0d2142] underline decoration-[#3f74b5]/40 underline-offset-4 hover:decoration-[#3f74b5]">
                  current openings
                </Link>
                .
              </p>
            </div>
          )}
        </div>
      </section>
    </main>
  );
}
