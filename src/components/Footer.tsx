import { useStorefront } from '../context/StorefrontContext';
import { CategorySlug, PageRoute } from '../types/store';
import { NovaLogo } from './NovaLogo';

interface FooterProps {
  onNavigate: (route: PageRoute) => void;
}

export function Footer({ onNavigate }: FooterProps) {
  const { categories, settings, buildWhatsAppUrl } = useStorefront();
  const whatsappHref = buildWhatsAppUrl(
    settings.contact.whatsappGreetingMessage ||
      'Hello NovaJewels Concierge, I would like assistance choosing a 925 Sterling Silver piece.'
  );

  return (
    <footer className="bg-white text-[#0B0B0C] border-t border-[#E4E4E7]">
      <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-12 lg:py-16">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 sm:gap-10 lg:gap-12">
          {/* Brand Summary */}
          <div className="space-y-4">
            <button
              type="button"
              onClick={() => onNavigate({ page: 'home' })}
              className="cursor-pointer focus-visible:outline-2 focus-visible:outline-[#0B0B0C]"
            >
              <NovaLogo
                tone="dark"
                logoUrl={settings.branding.logoUrl}
                wordmark={settings.branding.headerWordmark}
              />
            </button>
            <p className="text-sm text-[#52525B] leading-relaxed max-w-xs">
              {settings.branding.footerSummary}
            </p>
            <p className="text-xs text-[#71717A]">{settings.branding.footerTrustLine}</p>
          </div>

          {/* 925 Collections */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold tracking-widest uppercase text-[#71717A]">
              Collections
            </h4>
            <ul className="space-y-1.5 sm:space-y-2.5">
              {categories.map((cat) => (
                <li key={cat.slug}>
                  <button
                    type="button"
                    onClick={() =>
                      onNavigate({ page: 'shop', category: cat.slug as CategorySlug })
                    }
                    className="text-sm text-[#3F3F46] hover:text-[#0B0B0C] transition-colors cursor-pointer text-left py-1 sm:py-0"
                  >
                    {cat.name}
                  </button>
                </li>
              ))}
            </ul>
          </div>

          {/* Maison */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold tracking-widest uppercase text-[#71717A]">
              QUICK LINKS
            </h4>
            <ul className="space-y-1.5 sm:space-y-2.5">
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'about' })}
                  className="text-sm text-[#3F3F46] hover:text-[#0B0B0C] transition-colors cursor-pointer py-1 sm:py-0"
                >
                  About {settings.branding.brandName}
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'shop', category: 'all' })}
                  className="text-sm text-[#3F3F46] hover:text-[#0B0B0C] transition-colors cursor-pointer py-1 sm:py-0"
                >
                  Full 925 Catalog
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'wishlist' })}
                  className="text-sm text-[#3F3F46] hover:text-[#0B0B0C] transition-colors cursor-pointer py-1 sm:py-0"
                >
                  Saved Wishlist
                </button>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => onNavigate({ page: 'contact' })}
                  className="text-sm text-[#3F3F46] hover:text-[#0B0B0C] transition-colors cursor-pointer py-1 sm:py-0"
                >
                  Contact &amp; Ring Size Guide
                </button>
              </li>
            </ul>
          </div>

          {/* Concierge & Contact */}
          <div className="space-y-3.5">
            <h4 className="text-xs font-semibold tracking-widest uppercase text-[#71717A]">
              Client Customization
            </h4>
            <div className="space-y-2 text-sm text-[#3F3F46]">
              <a
                href={`mailto:${settings.contact.email}`}
                className="block break-words hover:text-[#0B0B0C] transition-colors"
              >
                {settings.contact.email}
              </a>
              <p className="text-xs text-[#71717A]">{settings.contact.businessHours}</p>
            </div>
            <div className="pt-2">
              <a
                href={whatsappHref}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center px-4 min-h-[40px] py-2.5 border border-[#0B0B0C] text-xs font-medium text-[#0B0B0C] hover:bg-[#0B0B0C] hover:text-white transition-colors whitespace-nowrap"
              >
                {settings.contact.whatsappButtonLabel || 'Chat on WhatsApp'}
              </a>
            </div>
          </div>
        </div>

        <div className="mt-10 sm:mt-12 pt-6 sm:pt-8 border-t border-[#E4E4E7] flex flex-col sm:flex-row items-center justify-between gap-3 sm:gap-4 text-xs text-[#71717A] text-center sm:text-left">
          <p>{settings.branding.copyrightLine}</p>
          <p>{settings.branding.footerStandardsLine}</p>
        </div>
      </div>
    </footer>
  );
}
