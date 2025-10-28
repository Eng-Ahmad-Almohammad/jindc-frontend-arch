import  { useEffect } from 'react';
import { useDarkreader } from 'react-darkreader';

export const useDarkreaderHook = () => {
  // Get initial state from localStorage or default to false
  const getInitialDarkState = () => {
    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('isDarkMode');
      return saved ? JSON.parse(saved) : false;
    }
    return false;
  };

  const [isDark, { toggle }] = useDarkreader(getInitialDarkState());

  // Save to localStorage whenever isDark changes
  useEffect(() => {
    if (typeof window !== 'undefined') {
      localStorage.setItem('isDarkMode', JSON.stringify(isDark));
    }
  }, [isDark]);

  return { isDark, toggleDark: toggle };
};

export default useDarkreaderHook;
