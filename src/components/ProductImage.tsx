// Serves the WebP size that fits the slot instead of the 2400 px original.
// `image` in the database is the original path, e.g. /images/lentil-dal.jpg.
type Props = { image: string; alt: string; sizes: string; priority?: boolean; className?: string };

export default function ProductImage({ image, alt, sizes, priority = false, className }: Props) {
  const base = image.replace(/\.(jpe?g|png|webp)$/i, "");
  const srcSet = [480, 800, 1200].map((w) => `${base}-${w}.webp ${w}w`).join(", ");
  return (
    // eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP, works the same on any host
    <img
      src={`${base}-800.webp`}
      srcSet={srcSet}
      sizes={sizes}
      width={1200}
      height={900}
      alt={alt}
      className={className}
      loading={priority ? "eager" : "lazy"}
      fetchPriority={priority ? "high" : "auto"}
      decoding="async"
    />
  );
}
