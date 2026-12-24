import { useState } from 'react';
import { CheckCircle2, Mail, MapPin, MessageCircle, Phone } from 'lucide-react';
import { useStorefront } from '../context/StorefrontContext';

export function ContactPage() {
  const { settings, buildWhatsAppUrl } = useStorefront();
  const c = settings.contact;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [topic, setTopic] = useState('Sizing & Product Inquiry');
  const [message, setMessage] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const whatsappDirectUrl = buildWhatsAppUrl(
    c.whatsappGreetingMessage ||
      'Hello NovaJewels Concierge, I would like to inquire about your 925 Sterling Silver Jewelry.'
  );

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitted(true);
  };

  return (
    <div className="bg-white">
      <section className="bg-white text-[#0B0B0C] border-b border-[#E4E4E7]">
        <div className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12 lg:py-16">
          <p className="text-xs font-medium tracking-[0.16em] uppercase text-[#71717A] mb-2">
            {c.contactEyebrow}
          </p>
          <h1 className="font-display text-3xl sm:text-5xl font-medium text-[#0B0B0C] max-w-2xl">
            {c.contactHeading}
          </h1>
          <p className="text-sm sm:text-base text-[#52525B] mt-3 max-w-xl leading-relaxed">
            {c.contactDescription}
          </p>
        </div>
      </section>

      <section className="max-w-[1320px] mx-auto px-4 sm:px-6 lg:px-10 py-10 sm:py-12 lg:py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 sm:gap-10 lg:gap-12">
          {/* Left: Direct WhatsApp & Contact Details */}
          <div className="lg:col-span-5 space-y-6">
            {/* White WhatsApp Concierge Card */}
            <div className="bg-[#FAFAFA] text-[#0B0B0C] p-5 sm:p-7 space-y-4 border border-[#E4E4E7]">
              <div className="flex items-center gap-2.5 text-xs uppercase tracking-widest text-[#71717A]">
                <MessageCircle className="w-4 h-4 text-[#0B0B0C]" />
                <span>Instant Messaging</span>
              </div>
              <h2 className="font-display text-2xl font-medium text-[#0B0B0C]">
                {c.whatsappCardHeading}
              </h2>
              <p className="text-sm text-[#52525B] leading-relaxed">
                {c.whatsappCardDescription}
              </p>
              <a
                href={whatsappDirectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-[44px] py-3 bg-[#0B0B0C] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] transition-colors text-center"
              >
                <MessageCircle className="w-4 h-4 shrink-0" />
                <span>Message NovaJewels on WhatsApp</span>
              </a>
            </div>

            {/* Contact Info List */}
            <div className="bg-white border border-[#E4E4E7] p-5 sm:p-6 space-y-5">
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[#71717A]">
                Contact & Details
              </h3>

              <div className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Mail className="w-4 h-4 text-[#0B0B0C] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-[#0B0B0C]">Email</p>
                    <a
                      href={`mailto:${c.email}`}
                      className="text-[#52525B] hover:text-[#0B0B0C] transition-colors break-all sm:break-normal"
                    >
                      {c.email}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <Phone className="w-4 h-4 text-[#0B0B0C] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-[#0B0B0C]">Phone</p>
                    <a
                      href={`tel:${c.phoneDisplay.replace(/[^+\d]/g, '')}`}
                      className="text-[#52525B] hover:text-[#0B0B0C] transition-colors tabular-nums"
                    >
                      {c.phoneDisplay}
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#0B0B0C] mt-0.5 shrink-0" />
                  <div className="min-w-0">
                    <p className="font-medium text-[#0B0B0C]">Address</p>
                    <p className="text-[#52525B]">{c.address}</p>
                  </div>
                </div>
              </div>

              {/* Social Media Links */}
              <div className="pt-4 border-t border-[#E4E4E7]">
                <p className="text-xs font-semibold uppercase tracking-wider text-[#71717A] mb-3">
                  Follow NovaJewels
                </p>
                <div className="flex flex-wrap gap-2.5 sm:gap-3">
                  {(c.socialLinks || []).map((social) => (
                    <a
                      key={social.name}
                      href={social.href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center px-4 min-h-[38px] py-2 border border-[#E4E4E7] bg-[#F4F4F5] text-xs font-medium text-[#0B0B0C] hover:border-[#0B0B0C] transition-colors"
                    >
                      {social.name}
                    </a>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Right: Inquiry Form */}
          <div className="lg:col-span-7 bg-white border border-[#E4E4E7] p-5 sm:p-8">
            {submitted ? (
              <div className="h-full flex flex-col items-center justify-center text-center py-10 sm:py-12 space-y-4">
                <CheckCircle2 className="w-10 h-10 text-[#0B0B0C]" strokeWidth={1.5} />
                <h2 className="font-display text-3xl font-medium text-[#0B0B0C]">
                  Inquiry Received
                </h2>
                <p className="text-sm text-[#52525B] max-w-md">
                  Thank you, {name}. A NovaJewels 925 sterling specialist will reply to{' '}
                  <span className="font-medium text-[#0B0B0C] break-all">{email}</span> within one
                  business day.
                </p>
                <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                  <a
                    href={buildWhatsAppUrl(
                      `Hello NovaJewels, my name is ${name}. Inquiry (${topic}): ${message}`
                    )}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 min-h-[42px] py-2.5 bg-[#0B0B0C] text-white text-xs font-semibold tracking-wider uppercase hover:bg-[#27272A] transition-colors"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Send via WhatsApp Now</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => {
                      setSubmitted(false);
                      setName('');
                      setEmail('');
                      setMessage('');
                    }}
                    className="w-full sm:w-auto px-6 min-h-[42px] py-2.5 border border-[#0B0B0C] text-xs font-medium text-[#0B0B0C] hover:bg-[#F4F4F5] transition-colors cursor-pointer"
                  >
                    Send Another Inquiry
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                <div>
                  <h2 className="font-display text-2xl font-medium text-[#0B0B0C]">
                    Send a Concierge Inquiry
                  </h2>
                  <p className="text-xs text-[#71717A] mt-1">
                    Prefer instant assistance? Use the WhatsApp Concierge button alongside.
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="contact-name" className="block text-xs font-medium text-[#3F3F46] mb-1.5">
                      Your Name
                    </label>
                    <input
                      id="contact-name"
                      type="text"
                      autoComplete="name"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Elena Rostova"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-[#D4D4D8] focus:border-[#0B0B0C] focus:outline-none"
                    />
                  </div>
                  <div>
                    <label htmlFor="contact-email" className="block text-xs font-medium text-[#3F3F46] mb-1.5">
                      Email Address
                    </label>
                    <input
                      id="contact-email"
                      type="email"
                      autoComplete="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="elena@example.com"
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-[#D4D4D8] focus:border-[#0B0B0C] focus:outline-none"
                    />
                  </div>
                </div>

                <div>
                  <label htmlFor="contact-topic" className="block text-xs font-medium text-[#3F3F46] mb-1.5">
                    Topic
                  </label>
                  <select
                    id="contact-topic"
                    value={topic}
                    onChange={(e) => setTopic(e.target.value)}
                    className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-[#D4D4D8] bg-white focus:border-[#0B0B0C] focus:outline-none"
                  >
                    <option>Sizing & Product Inquiry</option>
                    <option>Bridal & Gift Jewelry Sets</option>
                    <option>Corporate / Wholesale Gifting</option>
                    <option>Order Status & Care Service</option>
                  </select>
                </div>

                <div>
                  <label htmlFor="contact-message" className="block text-xs font-medium text-[#3F3F46] mb-1.5">
                    Message
                  </label>
                  <textarea
                    id="contact-message"
                    required
                    rows={5}
                    value={message}
                    onChange={(e) => setMessage(e.target.value)}
                    placeholder="Share the piece SKU, desired ring size, or gifting date..."
                    className="w-full px-3.5 py-2.5 text-base sm:text-sm border border-[#D4D4D8] focus:border-[#0B0B0C] focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full sm:w-auto px-7 min-h-[46px] py-3.5 bg-[#0B0B0C] text-white text-xs font-medium tracking-wider uppercase hover:bg-[#27272A] transition-colors cursor-pointer"
                >
                  Submit Inquiry
                </button>
              </form>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
