'use client';
import { useTranslation } from 'react-i18next';
import {
  Facebook,
  Youtube,
  Instagram,
  Twitter,
  Apple,
  Smartphone,
} from 'lucide-react';
import Image from 'next/image';
export default function Footer(): React.ReactElement {
  const { t } = useTranslation('layout');
  const toolsAndServices = [
    {
      name: t('footer.informationBank'),
      href: '/',
    },
    {
      name: t('footer.statisticalCalendar'),
      href: '/statistical-calendar',
    },
    {
      name: t('footer.economicIndicators'),
      href: '/economic-indicators',
    },
    {
      name: t('footer.mdgIndicators'),
      href: '/mdg-indicators',
    },
    {
      name: t('footer.rightToInformation'),
      href: '/right-to-information',
    },
  ];
  const usagePolicy = [
    {
      name: t('footer.publishingPolicy'),
      href: '/publishing-policy',
    },
    {
      name: t('footer.accessPolicy'),
      href: '/access-policy',
    },
    {
      name: t('footer.disclaimer'),
      href: '/disclaimer',
    },
    {
      name: t('footer.instructionsTerms'),
      href: '/instructions-terms',
    },
    {
      name: t('footer.privacy'),
      href: '/privacy',
    },
  ];
  const contactUs = [
    {
      name: t('footer.address'),
      value: t('footer.addressValue'),
    },
    {
      name: t('footer.phone'),
      value: t('footer.phoneValue'),
    },
    {
      name: t('footer.email'),
      value: t('footer.emailValue'),
    },
    {
      name: t('footer.workingHours'),
      value: t('footer.workingHoursValue'),
    },
    {
      name: t('footer.workingHoursDetail'),
      value: t('footer.workingHoursDetailValue'),
    },
  ];

  return (
    <footer
      className="bg-gradient-to-r from-brand-blue to-neutral-aqua text-white relative z-50"
      dir="rtl"
    >
      {/* Upper Section - Four Columns */}
      <div className="container mx-auto px-6 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Tools & Services */}
          <div>
            <h4 className="text-base font-bold mb-4 pb-2 border-b border-white/50">
              {t('footer.toolsAndServices')}
            </h4>
            <ul className="space-y-2">
              {toolsAndServices.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-white !font-light text-sm hover:text-gray-300 transition-colors"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 2: Usage Policy */}
          <div>
            <h4 className="text-base font-bold mb-4 pb-2 border-b border-white/50">
              {t('footer.usagePolicy')}
            </h4>
            <ul className="space-y-2">
              {usagePolicy.map((item) => (
                <li key={item.name}>
                  <a
                    href={item.href}
                    className="text-white !font-light text-sm hover:text-gray-300 transition-colors"
                  >
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Contact Us */}
          <div>
            <h4 className="text-base font-bold mb-4 pb-2 border-b border-white/50">
              {t('footer.contactUs')}
            </h4>
            <ul className="space-y-2 text-sm">
              {contactUs.map((item) => (
                <li key={item.name}>
                  <span className="!font-light text-sm">{item.name}:</span>{' '}
                  {item.value}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 4: Connect With Us */}
          <div>
            <h4 className="text-base font-bold mb-4 pb-2 border-b border-gray-200">
              {t('footer.connectWithUs')}
            </h4>
            <div className="flex flex-wrap gap-3">
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                aria-label="Apple App Store"
              >
                <Apple className="w-5 h-5 text-white" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                aria-label="Google Play Store"
              >
                <Smartphone className="w-5 h-5 text-white" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                aria-label="YouTube"
              >
                <Youtube className="w-5 h-5 text-white" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                aria-label="Instagram"
              >
                <Instagram className="w-5 h-5 text-white" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                aria-label="Twitter/X"
              >
                <Twitter className="w-5 h-5 text-white" />
              </a>
              <a
                href="#"
                className="w-10 h-10 rounded-full bg-white/10 flex items-center justify-center hover:bg-white/20 transition-colors"
                aria-label="Facebook"
              >
                <Facebook className="w-5 h-5 text-white" />
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Section - Logo and Copyright */}
      <div className="container mx-auto px-6 py-6">
        <div className="flex flex-col md:flex-row items-center justify-between gap-6">
          {/* Links and Copyright */}
          <div className="flex flex-col items-center justify-center md:items-start gap-3 text-sm">
            {/* Top Links */}
            <div className="flex flex-wrap items-center gap-5 justify-center md:justify-start">
              <a
                href="#"
                className="text-white font-light text-sm hover:text-gray-300 underline transition-colors"
              >
                {t('footer.faq')}
              </a>
              <a
                href="#"
                className="text-white font-light text-sm hover:text-gray-300 underline transition-colors"
              >
                {t('footer.sitemap')}
              </a>
              <a
                href="#"
                className="text-white font-light text-sm hover:text-gray-300 underline transition-colors"
              >
                {t('footer.contactUs')}
              </a>
              <a
                href="#"
                className="text-white font-light text-sm hover:text-gray-300 underline transition-colors"
              >
                {t('footer.relatedLinks')}
              </a>
            </div>

            {/* Copyright */}
            <div className="text-sm text-center md:text-right">
              {t('footer.copyright')}
            </div>

            {/* Bottom Links */}
            <div className="flex flex-wrap items-center gap-3 justify-center md:justify-end text-xs">
              <a
                href="#"
                className="text-white font-light text-sm hover:text-gray-300 transition-colors"
              >
                {t('footer.termsConditions')}
              </a>
              <a
                href="#"
                className="text-white font-light text-sm hover:text-gray-300 transition-colors"
              >
                {t('footer.privacyPolicy')}
              </a>
            </div>
          </div>

          {/* Logo Section */}
          <div className="flex items-center gap-4">
            {/* DOS Logo Placeholder - Replace with actual logo */}
            <div className="flex items-center gap-2">
              <Image
                src="/Final-Logo.svg"
                alt="logo"
                width={115}
                height={100}
              />
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
