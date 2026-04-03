import { createContext, useContext, useState, useEffect, type ReactNode } from 'react';

interface LargeTextContextType {
  isLargeText: boolean;
  toggleLargeText: () => void;
}

const LargeTextContext = createContext<LargeTextContextType>({
  isLargeText: false,
  toggleLargeText: () => {},
});

export function LargeTextProvider({ children }: { children: ReactNode }) {
  const [isLargeText, setIsLargeText] = useState<boolean>(() => {
    const saved = localStorage.getItem('huimai-large-text');
    return saved === 'true';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (isLargeText) {
      root.setAttribute('data-large-text', 'true');
    } else {
      root.removeAttribute('data-large-text');
    }
    localStorage.setItem('huimai-large-text', String(isLargeText));
  }, [isLargeText]);

  const toggleLargeText = () => {
    setIsLargeText(prev => !prev);
  };

  return (
    <LargeTextContext.Provider value={{ isLargeText, toggleLargeText }}>
      {children}
    </LargeTextContext.Provider>
  );
}

export function useLargeText() {
  const context = useContext(LargeTextContext);
  if (!context) {
    throw new Error('useLargeText must be used within a LargeTextProvider');
  }
  return context;
}
