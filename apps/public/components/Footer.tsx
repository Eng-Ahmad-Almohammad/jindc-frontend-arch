'use client';
import { useTranslation } from 'react-i18next';
import { Facebook, Twitter, Linkedin } from 'lucide-react';
import Image from 'next/image';
export default function Footer(): React.ReactElement {
  const { t } = useTranslation('layout');
  const relatedLinks = [
    {
      name: t('footer.contactUs'),
    },
    {
      name: t('footer.sitemap'),
    },
    {
      name: t('footer.faq'),
    },
    {
      name: t('footer.privacyPolicy'),
    },
    {
      name: t('footer.termsConditions'),
    },
  ];
  const toolsAndServices = [
    {
      name: t('footer.informationBank'),
    },
    {
      name: t('footer.statisticalCalendar'),
    },
    {
      name: t('footer.economicIndicators'),
    },
    {
      name: t('footer.mdgIndicators'),
    },
    {
      name: t('footer.rightToInformation'),
    },
  ];
  const usagePolicy = [
    {
      name: t('footer.usagePolicy'),
    },
    {
      name: t('footer.publishingPolicy'),
    },
    {
      name: t('footer.accessPolicy'),
    },
    {
      name: t('footer.disclaimer'),
    },
    {
      name: t('footer.instructionsTerms'),
    },
    {
      name: t('footer.privacy'),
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
    },
  ];

  return (
    <footer className="bg-gradient-to-r from-brand-blue to-neutral-aqua dark:bg-none dark:bg-background text-white relative z-50 dark:border-border-primary dark:border-t-2 dark:shadow-drop-shadow">
      {/* Upper Section - Four Columns */}
      <div className=" !w-full px-5 py-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Column 1: Related Links */}
          <div>
            <h4 className="text-base font-bold mb-4 pb-2 border-b border-white/50">
              {t('footer.relatedLinks')}
            </h4>
            <ul className="space-y-5">
              {relatedLinks.map((item) => (
                <li key={item.name}>
                  <a className="text-white !font-light text-md hover:text-gray-300 transition-colors">
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {/* Column 2: Contact Us */}
          <div>
            <h4 className="text-base font-bold mb-4 pb-2 border-b border-white/50">
              {t('footer.contactUs')}
            </h4>
            <ul className="space-y-5 ">
              {contactUs.map((item) => (
                <li key={item.name} className="!font-light text-md">
                  <span className="!font-light text-md">{item.name}:</span>{' '}
                  {item.value}
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Usage Policy */}

          <div>
            <h4 className="text-base font-bold mb-4 pb-2 border-b border-white/50">
              {t('footer.usagePolicy')}
            </h4>
            <ul className="space-y-5">
              {usagePolicy.map((item) => (
                <li key={item.name}>
                  <a className="text-white !font-light text-md hover:text-gray-300 transition-colors">
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
          {/* column 4: tools and services */}
          <div>
            <h4 className="text-base font-bold mb-4 pb-2 border-b border-white/50">
              {t('footer.toolsAndServices')}
            </h4>
            <ul className="space-y-5">
              {toolsAndServices.map((item) => (
                <li key={item.name}>
                  <a className="text-white !font-light text-md hover:text-gray-300 transition-colors">
                    {item.name}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>

      {/* Bottom Section - Logo and Copyright */}
      <div className=" px-6 py-6">
        <div className="w-full">
          {/* Links and Copyright */}

          <div className="flex flex-col items-center justify-center gap-3 text-sm">
            {/* Bottom */}
            <div>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#"
                  className="p-3 rounded-lg bg-white/10 dark:border-1 dark:border-border-primary flex items-center justify-center hover:bg-white/20 dark:hover:bg-border-primary transition-colors"
                  aria-label="Apple App Store"
                >
                  <Twitter className="w-5 h-5 text-white" />
                </a>
                <a
                  href="#"
                  className="p-3 rounded-lg dark:border-1 bg-white/10 dark:border-border-primary hover:bg-white/20 dark:hover:bg-border-primary transition-colors"
                  aria-label="Google Play Store"
                >
                  <Linkedin className="w-5 h-5 text-white" />
                </a>

                <a
                  href="#"
                  className="p-3 rounded-lg bg-white/10 dark:border-1 dark:border-border-primary   flex items-center justify-center hover:bg-white/20 dark:hover:bg-border-primary transition-colors"
                  aria-label="Facebook"
                >
                  <Facebook className="w-5 h-5 text-white" />
                </a>
              </div>
            </div>
            <div className="flex align-start border-t-1 w-full border-white/10  justify-end gap-3">
              <div className="flex flex-col w-[90%] items-center justify-start gap-3">
                {/* Copyright */}
                <div className="text-lg font-light text-center md:text-right">
                  {t('footer.copyright')}
                </div>
                <div className="text-lg font-light text-center text-white/40 md:text-right">
                  {t('footer.developedBy')}
                </div>
              </div>
              {/* Logo Section */}
              <div className="flex items-center gap-4">
                {/* DOS Logo Placeholder - Replace with actual logo */}
                <div className="flex items-center gap-2">
                  <Image
                    src="/Final-Logo.svg"
                    alt="logo"
                    width={80}
                    height={80}
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
