import { CookieBanner, LocationPicker } from "@/components/sites/bombaybabu/dialogs";
import { Footer, MobileDock } from "@/components/sites/bombaybabu/footer";
import { Header } from "@/components/sites/bombaybabu/header";
import {
  Cartas,
  Cupon,
  Hero,
  Pedir,
  PlatoDestacado,
  Resenas,
  Reservar,
  Restaurantes,
} from "@/components/sites/bombaybabu/sections";
import { RevealObserver } from "@/components/sites/bombaybabu/reveal";
import { SiteStateProvider } from "@/components/sites/bombaybabu/site-state";

export default function Home() {
  return (
    <SiteStateProvider>
      <div className="flex min-h-screen flex-col">
        <main className="flex-1">
          <Header />
          <Hero />
          <Cartas />
          <Restaurantes />
          <PlatoDestacado />
          <Resenas />
          <Cupon />
          <Pedir />
          <Reservar />
        </main>
        <Footer />
      </div>
      <MobileDock />
      <CookieBanner />
      <LocationPicker />
      <RevealObserver />
    </SiteStateProvider>
  );
}
