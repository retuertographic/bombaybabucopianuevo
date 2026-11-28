import Image from "next/image";
import Link from "next/link";
import { cn } from "@/lib/utils";
import { ArrowUpRightIcon } from "./icons";

const BTN_BASE =
  "inline-flex items-center justify-center gap-2 h-12 px-6 rounded-button border-[1.5px] font-semibold text-md leading-none whitespace-nowrap transition-[background-color,border-color,color,transform] duration-200 active:scale-[0.98] cursor-pointer disabled:opacity-[.38] disabled:pointer-events-none";

export const btn = {
  primary: `${BTN_BASE} bg-accent text-accent-fg border-transparent hover:bg-accent-hover`,
  primaryLg: `${BTN_BASE} bg-accent text-accent-fg border-transparent hover:bg-accent-hover h-14 px-8 max-sm:w-full` /* source: text-md wins over text-lg */,
  outline: `${BTN_BASE} bg-transparent text-arena-100 border-arena-600 hover:border-arena-500`,
  outlineAccent: `${BTN_BASE} bg-transparent text-accent-light border-accent-light hover:bg-accent/10`,
};

export const IMAGE_BG = "overflow-hidden bg-[linear-gradient(140deg,#3a4b53_0%,#22323a_42%,#131c20_100%)]";

/** Internal link (all routes are local; use href() from @/lib/routes). */
export function SiteLink({ href, className, children, ...rest }: React.ComponentProps<"a"> & { href: string }) {
  return (
    <Link href={href} className={className} {...rest}>
      {children}
    </Link>
  );
}

export function FillImage({
  src,
  alt,
  sizes,
  priority,
  className,
}: {
  src: string;
  alt: string;
  sizes: string;
  priority?: boolean;
  className?: string;
}) {
  return (
    <Image
      src={src}
      alt={alt}
      fill
      sizes={sizes}
      priority={priority}
      draggable={false}
      className={cn("object-cover", className)}
    />
  );
}

export function HoverArrow() {
  return (
    <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-pill border border-arena-100/30 text-arena-100 opacity-0 transition-opacity group-hover:opacity-100">
      <ArrowUpRightIcon />
    </span>
  );
}

/** Large photo card with "Plato destacado" label (home + menu dialog). */
export function FeaturedCard({
  href,
  image,
  title,
  eyebrow,
  className,
  sizes,
}: {
  href: string;
  image: string;
  title: string;
  eyebrow: string;
  className?: string;
  sizes: string;
}) {
  return (
    <SiteLink
      href={href}
      className={cn(
        "group relative block overflow-hidden rounded-card border border-arena-800 transition-[border-color,transform,box-shadow] duration-300 hover:-translate-y-1 hover:border-accent-light/60 hover:shadow-[0_18px_40px_-20px_rgba(0,0,0,.7)]",
        className,
      )}
    >
      <div className={cn(IMAGE_BG, "absolute inset-0 transition-transform duration-500 group-hover:scale-[1.03]")}>
        <FillImage src={image} alt={title} sizes={sizes} />
      </div>
      <div className="absolute inset-x-0 bottom-0 h-3/5 scrim-card" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-4 p-6 md:p-8">
        <div className="min-w-0">
          <p className="mb-1 text-2xs font-bold tracking-[.16em] text-accent-light uppercase">{eyebrow}</p>
          <h3 className="text-xl text-arena-50 md:text-2xl">{title}</h3>
        </div>
        <HoverArrow />
      </div>
    </SiteLink>
  );
}
