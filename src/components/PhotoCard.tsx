import Link from "next/link";
import Image from "next/image";
import type { PhotoWithCategory } from "@/lib/types";

export default function PhotoCard({ photo }: { photo: PhotoWithCategory }) {
  const date = new Date(photo.created_at).toLocaleDateString(undefined, {
    month: "short",
    day: "2-digit",
    year: "numeric",
  });

  return (
    <Link
      href={`/photo/${photo.id}`}
      className="group relative flex flex-col bg-surface-container-lowest rounded-lg overflow-hidden shadow-card border border-outline-variant/20 hover:-translate-y-1 transition-all duration-300"
    >
      <div className="relative w-full aspect-[3/4] overflow-hidden bg-surface-container">
        <Image
          src={photo.url}
          alt={photo.caption}
          fill
          sizes="(max-width: 768px) 50vw, 300px"
          className="object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {photo.category && (
          <span className="absolute top-sm right-sm px-sm py-1 bg-surface-container-low/80 backdrop-blur-sm rounded-full text-label-sm text-secondary">
            {photo.category.name}
          </span>
        )}
      </div>
      <div className="p-sm">
        <p className="text-body-md text-on-surface line-clamp-1">{photo.caption || "Untitled"}</p>
        <p className="text-label-sm text-on-surface-variant mt-0.5">{date}</p>
      </div>
    </Link>
  );
}
