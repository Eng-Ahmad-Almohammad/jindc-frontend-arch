'use client';

import { useMemo, useState } from 'react';
import * as LucideIcons from 'lucide-react';
import iconsData from '@/data/icons.json';

interface IconMeta {
  tags: string[];
  categories: string[];
}

function toComponentName(iconKey: string): string {
  return iconKey
    .split('-')
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
}

export default function IconPicker({
  onSelect,
  defaultSelected,
}: {
  onSelect?: (name: string) => void;
  defaultSelected?: string;
}) {
  const [query, setQuery] = useState('');
  const [selected, setSelected] = useState(defaultSelected || '');
  const [category, setCategory] = useState('All');

  const categories = useMemo(() => {
    const all = new Set<string>();
    Object.values(iconsData).forEach((meta: IconMeta) => {
      (meta.categories || []).forEach((c: string) => all.add(c));
    });
    return ['All', ...Array.from(all).sort()];
  }, []);

  const filteredIcons = useMemo(() => {
    const q = query.toLowerCase();
    return Object.entries(iconsData)
      .filter(([key, meta]: [string, IconMeta]) => {
        const tags = (meta.tags || []).join(' ').toLowerCase();
        const cats = (meta.categories || []).join(' ').toLowerCase();
        const matchesQuery =
          key.includes(q) || tags.includes(q) || cats.includes(q);
        const matchesCategory =
          category === 'All' ||
          (meta.categories || []).some(
            (c: string) => c.toLowerCase() === category.toLowerCase()
          );
        return matchesQuery && matchesCategory;
      })
      .slice(0, 200);
  }, [query, category]);

  return (
    <div className="flex flex-col gap-4">
      {/* Search and Filter */}
      <div className="flex flex-col sm:flex-row gap-3 items-center">
        <input
          type="text"
          placeholder="Search icons..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="border rounded-md px-3 py-2 w-full sm:w-2/3 focus:ring focus:ring-blue-100 outline-none"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="border rounded-md px-3 py-2 w-full sm:w-1/3"
        >
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </select>
      </div>

      {/* Icons Grid */}
      <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-2 sm:gap-4 max-h-[calc(85vh-200px)] sm:max-h-[calc(80vh-200px)] md:max-h-[calc(75vh-200px)] lg:max-h-[calc(70vh-200px)] overflow-y-auto p-2 border rounded-md">
        {filteredIcons.map(([key]) => {
          const Icon = (LucideIcons as unknown as Record<string, React.ElementType>)[
            toComponentName(key)
          ];
          if (!Icon) return null;

          const isSelected = selected === key;

          return (
            <button
              key={key}
              onClick={() => {
                setSelected(key);
                onSelect?.(key);
              }}
              className={`flex flex-col items-center justify-center gap-1 p-2 rounded-md transition-all border ${
                isSelected
                  ? 'bg-blue-50 border-blue-400 text-blue-600'
                  : 'border-transparent hover:bg-gray-100 text-gray-700'
              }`}
            >
              <Icon className="w-6 h-6" />
              <span className="text-[11px] break-words text-center leading-tight">
                {key}
              </span>
            </button>
          );
        })}
      </div>

      {filteredIcons.length === 0 && (
        <p className="text-sm text-gray-500 text-center mt-4">
          {`No icons found for "${query}".`}
        </p>
      )}
    </div>
  );
}
