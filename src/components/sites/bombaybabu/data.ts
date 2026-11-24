// Content extracted from https://website-bombaybabu-nextjs.vercel.app/ (home, es).

export const SOURCE_ORIGIN = "https://website-bombaybabu-nextjs.vercel.app";
const IMG = "/sites/bombaybabu/img";

/** Routes outside the cloned scope keep pointing at the live source site. */
export function sourceHref(path: string): string {
  if (path === "/") return "/";
  return `${SOURCE_ORIGIN}${path}`;
}

export const LOGO = { src: `${IMG}/logo-light.png`, width: 359, height: 220 };

export const HERO = {
  src: `${IMG}/hero.jpg`,
  alt: "Cazuela de pollo tikka masala, parrilla de tandoori y naan recién hecho",
  title: "Mejor restaurante de comida india en Tenerife",
};

export type Restaurant = {
  slug: string;
  short: string;
  name: string;
  area: string;
  town: string;
  image: string;
};

export const RESTAURANTS: Restaurant[] = [
  { slug: "torviscas", short: "Torviscas", name: "Bombay Babu Torviscas", area: "Torviscas", town: "Costa Adeje", image: `${IMG}/rest-torviscas.jpg` },
  { slug: "the-duke-shops", short: "The Duke Shops", name: "Bombay Babu The Duke Shops", area: "The Duke Shops", town: "Costa Adeje", image: `${IMG}/rest-the-duke-shops.jpg` },
  { slug: "playa-paraiso", short: "Playa Paraíso", name: "Bombay Babu Playa Paraíso", area: "Playa Paraíso", town: "Costa Adeje", image: `${IMG}/rest-playa-paraiso.jpg` },
  { slug: "callao-salvaje", short: "Callao Salvaje", name: "Bombay Babu Callao Salvaje", area: "Callao Salvaje", town: "Costa Adeje", image: `${IMG}/rest-callao-salvaje.jpg` },
  { slug: "playa-la-arena", short: "Playa La Arena", name: "Bombay Babu Playa La Arena", area: "Playa La Arena", town: "Puerto Santiago", image: `${IMG}/rest-playa-la-arena.jpg` },
  { slug: "la-tejita", short: "La Tejita", name: "Bombay Babu La Tejita", area: "La Tejita", town: "Granadilla de Abona", image: `${IMG}/rest-la-tejita.jpg` },
  { slug: "mencey", short: "Mencey", name: "Bombay Babu Mencey", area: "Mencey", town: "Santa Cruz de Tenerife", image: `${IMG}/rest-mencey.jpg` },
  { slug: "la-gran-manzana", short: "Las Chafiras", name: "Bombay Babu La Gran Manzana", area: "Las Chafiras", town: "San Miguel de Abona", image: `${IMG}/rest-la-gran-manzana.jpg` },
];

export const CARTAS = [
  { label: "Principal", href: "/carta/principal", image: `${IMG}/carta-principal.jpg`, alt: "Pollo tikka masala en cazuela de cobre" },
  { label: "Bebidas", href: "/carta/bebidas", image: `${IMG}/carta-bebidas.jpg`, alt: "Lassi de mango, caña fría y cóctel" },
  { label: "Kebabs", href: "/carta/kebabs", image: `${IMG}/carta-kebabs.jpg`, alt: "Wrap cortado y servido en el plato", badge: "Novedad" },
  { label: "Vegana", href: "/carta/vegano", image: `${IMG}/carta-vegano.jpg`, alt: "Chana masala y tarka dhal con arroz pilau y chapati" },
];

export const FEATURED_DISH = {
  name: "Butter Masala",
  href: "/carta/principal?dish=butter-masala#curry",
  image: `${IMG}/butter-masala.jpg`,
};

export const PROMOS = {
  cupon: { image: `${IMG}/cupon.jpg`, alt: "Cena para dos con una caja de regalo" },
  pedir: { image: `${IMG}/pedir.jpg`, alt: "Curry y arroz en envases para llevar" },
};

export const NAV = [
  { label: "Inicio", href: "/" },
  { label: "Cartas y menús", href: "/cartas" },
  { label: "Nuestros restaurantes", href: "/restaurantes" },
  { label: "Reservar mesa", href: "/reservar" },
  { label: "Pedir a domicilio", href: "/pedir" },
  { label: "Cupón regalo", href: "/cupon" },
  { label: "Sobre nosotros", href: "/nosotros" },
  { label: "Contacto", href: "/contacto" },
];

export const FOOTER_CARTAS = [
  { label: "Principal", href: "/carta/principal" },
  { label: "Bebidas", href: "/carta/bebidas" },
  { label: "Kebabs", href: "/carta/kebabs" },
  { label: "Infantil", href: "/carta/infantil" },
  { label: "Vegana", href: "/carta/vegano" },
  { label: "Sin gluten", href: "/carta/sin-gluten" },
];

export const FOOTER_ACTIONS = [
  { label: "Reservar mesa", href: "/reservar" },
  { label: "Pedir a domicilio", href: "/pedir" },
  { label: "Comprar un cupón regalo", href: "/cupon" },
  { label: "Nuestros restaurantes", href: "/restaurantes" },
  { label: "Origen de la carne", href: "/halal" },
  { label: "Sobre nosotros", href: "/nosotros" },
  { label: "Contacto", href: "/contacto" },
];

export const LEGAL = [
  { label: "Legal", href: "/legal" },
  { label: "Términos", href: "/terminos" },
  { label: "Privacidad", href: "/privacidad" },
  { label: "Cookies", href: "/cookies" },
];

export const SOCIAL = [
  { name: "Instagram", href: "https://www.instagram.com/bombaybabutenerife/" },
  { name: "Facebook", href: "https://www.facebook.com/bombaybabutenerife/" },
  { name: "TikTok", href: "https://www.tiktok.com/@bombaybaburestaurante" },
  { name: "YouTube", href: "https://www.youtube.com/channel/UCZyZOKX7wfdFafZ__e7S_Kw" },
] as const;

export type Review = { name: string; place: string; text: string };
