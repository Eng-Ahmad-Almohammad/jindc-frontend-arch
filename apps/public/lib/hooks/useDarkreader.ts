import { useEffect, useState } from 'react';

export const useDarkreaderHook = () => {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  // Mount check to prevent hydration mismatch
  useEffect(() => {
    setMounted(true);
    // Get initial state from localStorage after mount
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('isDarkMode');
      setIsDark(saved ? JSON.parse(saved) : false);
    }
  }, []);

  // Save to localStorage whenever isDark changes
  useEffect(() => {
    if (mounted && typeof window !== 'undefined') {
      localStorage.setItem('isDarkMode', JSON.stringify(isDark));
    }
  }, [isDark, mounted]);

  // Apply/remove dark mode using darkreader dynamically
  useEffect(() => {
    if (!mounted) return;

    const applyDarkMode = async () => {
      if (typeof window === 'undefined') return;

      try {
        // Dynamic import to avoid SSR issues
        // @ts-expect-error - darkreader is available at runtime as a transitive dependency
        const darkreader = await import('darkreader');

        if (isDark) {
          darkreader.enable({
            brightness: 100,
            contrast: 90,
            sepia: 10,
          });
        } else {
          darkreader.disable();
        }
      } catch (error) {
        console.error('Failed to load darkreader:', error);
      }
    };

    applyDarkMode();
  }, [isDark, mounted]);

  const toggleDark = () => {
    setIsDark((prev) => !prev);
  };

  return { isDark, toggleDark };
};

export default useDarkreaderHook;
