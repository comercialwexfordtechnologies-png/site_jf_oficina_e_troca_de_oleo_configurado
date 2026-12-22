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
      <OficinaGallery />
      <ServicesSection />
      <PillarsSection />
      <ProcessSection />
      <ContactSection />
      <SectionIndicator />
    </>
  );
}
