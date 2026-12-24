import { ArrowRight, Award, Layers, RefreshCw, ShieldCheck } from 'lucide-react';
import { useStorefront } from '../context/StorefrontContext';
import { PageRoute } from '../types/store';
import { SafeImage } from '../components/SafeImage';

interface AboutPageProps {
  onNavigate: (route: PageRoute) => void;
}

const ABOUT_ICONS = [Award, Layers, ShieldCheck, RefreshCw];

export function AboutPage({ onNavigate }: AboutPageProps) {
  const { settings } = useStorefront();
  const c = settings.content;

  return (
    <div className="bg-white">
      {/* White Header Intro */}
      <section className="bg-white text-[#0B0B0C] border-b border-[#E4E4E7]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12 lg:py-16">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-14 items-stretch">
            <div className="lg:col-span-6 flex flex-col justify-center space-y-4 sm:space-y-5">
              <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#71717A]">
                {c.aboutEyebrow}
              </p>
              <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#0B0B0C] leading-tight">
                {c.aboutHeading}
              </h1>
              <p className="text-sm sm:text-base text-[#52525B] leading-relaxed">
                {c.aboutDescription}
              </p>
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop', category: 'all' })}
                  className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-[44px] py-3 bg-[#0B0B0C] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] transition-colors cursor-pointer"
                >
                  <span>{c.aboutCtaLabel || 'Explore 925 Collections'}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="lg:col-span-6">
              <div className="aspect-[4/3] lg:aspect-auto lg:h-full border border-[#E4E4E7]">
                <SafeImage
                  src={c.aboutImageUrl}
                  alt="NovaJewels silversmith workbench and precision measurement tools"
                  className="w-full h-full"
                  loading="eager"
                  fallbackTitle="NovaJewels Atelier"
                />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Material Pillars on Pure White */}
      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-12 sm:py-16 lg:py-20">
        <div className="max-w-2xl mb-8 sm:mb-12 space-y-2.5 sm:space-y-3">
          <p className="text-xs font-medium tracking-[0.14em] uppercase text-[#71717A]">
            {c.materialEyebrow}
          </p>
          <h2 className="font-display text-3xl sm:text-4xl font-medium text-[#0B0B0C]">
            {c.materialHeading}
          </h2>
          <p className="text-sm sm:text-base text-[#52525B] leading-relaxed">
            {c.materialDescription}
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {(c.materialPillars || []).map((item, idx) => {
            const Icon = ABOUT_ICONS[idx % ABOUT_ICONS.length];
            return (
              <div key={item.title} className="p-5 sm:p-6 bg-[#F4F4F5] border border-[#E4E4E7] space-y-2.5 sm:space-y-3">
                <Icon className="w-5 h-5 text-[#0B0B0C]" strokeWidth={1.5} />
                <h3 className="font-sans text-base font-semibold text-[#0B0B0C]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#52525B] leading-relaxed">{item.text}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Editorial Care Guide on Soft Grey */}
      <section className="bg-[#F4F4F5] border-t border-[#E4E4E7] py-12 sm:py-16">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 items-center">
          <div className="lg:col-span-5">
            <div className="aspect-[16/10] border border-[#D4D4D8]">
              <SafeImage
                src={c.careImageUrl}
                alt="NovaJewels 925 sterling silver cuff, pendant, and solitaire ring"
                className="w-full h-full"
                fallbackTitle="925 Care Ritual"
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-4 sm:space-y-5">
            <h2 className="font-display text-3xl font-medium text-[#0B0B0C]">
              {c.careHeading}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm text-[#52525B]">
              {(c.careSteps || []).map((step) => (
                <div key={step.title} className="p-4 bg-white border border-[#E4E4E7]">
                  <p className="font-semibold text-[#0B0B0C] mb-1">{step.title}</p>
                  <p>{step.text}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
