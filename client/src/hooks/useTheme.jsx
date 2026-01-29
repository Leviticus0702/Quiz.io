import { useState, useEffect, createContext, useContext } from 'react';

// Theme context
const ThemeContext = createContext();

// Available themes
export const THEMES = {
  SYSTEM: 'system',
  LIGHT: 'light',
  DARK: 'dark'
};

export const COLOR_SCHEMES = {
  DEFAULT: 'default',
  BLUE: 'blue',
  GREEN: 'green',
  PURPLE: 'purple',
  ORANGE: 'orange'
};

// Theme provider component
export const ThemeProvider = ({ children }) => {
  const [theme, setTheme] = useState(() => {
    // Get saved theme from localStorage or default to system
    return localStorage.getItem('theme') || THEMES.SYSTEM;
  });

  const [colorScheme, setColorScheme] = useState(() => {
    // Get saved color scheme from localStorage or default
    return localStorage.getItem('colorScheme') || COLOR_SCHEMES.DEFAULT;
  });

  // Apply theme to document
  useEffect(() => {
    const root = document.documentElement;
    
    // Remove existing theme classes
    root.removeAttribute('data-theme');
    root.removeAttribute('data-color-scheme');
    
    if (theme === THEMES.SYSTEM) {
      // Let CSS media queries handle system preference
      root.removeAttribute('data-theme');
    } else {
      // Apply manual theme
      root.setAttribute('data-theme', theme);
    }

    // Apply color scheme
    if (colorScheme !== COLOR_SCHEMES.DEFAULT) {
      root.setAttribute('data-color-scheme', colorScheme);
    }

    // Save to localStorage
    localStorage.setItem('theme', theme);
    localStorage.setItem('colorScheme', colorScheme);
  }, [theme, colorScheme]);

  // Toggle between light and dark
  const toggleTheme = () => {
    if (theme === THEMES.LIGHT) {
      setTheme(THEMES.DARK);
    } else if (theme === THEMES.DARK) {
      setTheme(THEMES.LIGHT);
    } else {
      // If system, check current preference and toggle opposite
      const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
      setTheme(prefersDark ? THEMES.LIGHT : THEMES.DARK);
    }
  };

  // Set specific theme
  const changeTheme = (newTheme) => {
    if (Object.values(THEMES).includes(newTheme)) {
      setTheme(newTheme);
    }
  };

  // Set specific color scheme
  const changeColorScheme = (newColorScheme) => {
    if (Object.values(COLOR_SCHEMES).includes(newColorScheme)) {
      setColorScheme(newColorScheme);
    }
  };

  // Get current resolved theme (useful for system theme)
  const getResolvedTheme = () => {
    if (theme === THEMES.SYSTEM) {
      return window.matchMedia('(prefers-color-scheme: dark)').matches ? THEMES.DARK : THEMES.LIGHT;
    }
    return theme;
  };

  const value = {
    theme,
    colorScheme,
    toggleTheme,
    changeTheme,
    changeColorScheme,
    getResolvedTheme,
    themes: THEMES,
    colorSchemes: COLOR_SCHEMES
  };

  return (
    <ThemeContext.Provider value={value}>
      {children}
    </ThemeContext.Provider>
  );
};

// Custom hook to use theme
export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
