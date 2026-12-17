import Image from "next/image";

type ProjectShotProps = {
  src: string;
  alt: string;
  sizes: string;
  className?: string;
};

/**
 * A project screenshot, cropped to 16:10 from the top so screenshots of any
 * size line up.
 */
export function ProjectShot({
  src,
  alt,
  sizes,
  className = "",
}: ProjectShotProps) {
  return (
    <div
      className={`relative aspect-[16/10] overflow-hidden rounded-lg border border-border bg-surface-muted ${className}`}
    >
      <Image
        src={src}
        alt={alt}
        fill
        sizes={sizes}
        className="object-cover object-top"
      />
    </div>
  );
}
