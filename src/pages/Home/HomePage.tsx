import { Suspense } from 'react';
import { HeroSection } from '@/features/hero/HeroSection';
// Etapa 1 (prévia): oficina em vídeo controlado pela rolagem.
// A versão em 3D em tempo real continua em '@/features/journey/JourneySection' (fora de uso).
import { OficinaGallery } from '@/features/oficina/OficinaGallery';
import { SectionIndicator } from '@/components/layout/SectionIndicator';
import { ServicesSection } from './sections/ServicesSection';
import { PillarsSection } from './sections/PillarsSection';
import { ProcessSection } from './sections/ProcessSection';
import { ContactSection } from './sections/ContactSection';
import { useSeo } from '@/components/seo/useSeo';

export function HomePage() {
  useSeo();
  return (
    <>
      <HeroSection />
      {/* Cada <Suspense> vira uma etapa separada da hidratação: o React assume uma seção por vez,
          liberando o navegador entre elas (menos travamento no carregamento). O HTML não muda. */}
      <Suspense fallback={null}>
        <OficinaGallery />
      </Suspense>
      <Suspense fallback={null}>
        <ServicesSection />
      </Suspense>
      <Suspense fallback={null}>
        <PillarsSection />
      </Suspense>
      <Suspense fallback={null}>
        <ProcessSection />
      </Suspense>
      <Suspense fallback={null}>
        <ContactSection />
      </Suspense>
      <Suspense fallback={null}>
        <SectionIndicator />
      </Suspense>
    </>
  );
}
