'use client';

import LanguageChanger from '@/components/LanguageChanger';

export default function NavBar(): React.ReactElement {
  return (
    <nav className="w-full border-b bg-background/60 backdrop-blur supports-[backdrop-filter]:bg-background/40">
      <div className="mx-auto max-w-7xl px-4 py-3 flex items-center justify-between">
        <div className="text-base font-semibold">Admin</div>
        <LanguageChanger />
      </div>
    </nav>
  );
}
