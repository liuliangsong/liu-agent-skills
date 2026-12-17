import React, { createContext, useContext } from 'react';
import { getTheme, ThemeConfig, ThemeId } from './themes';

const ThemeContext = createContext<ThemeConfig>(getTheme('vision-glass'));

export const ThemeProvider: React.FC<{
  themeId?: ThemeId;
  children: React.ReactNode;
}> = ({ themeId, children }) => {
  const theme = getTheme(themeId);
  return <ThemeContext.Provider value={theme}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeConfig {
  return useContext(ThemeContext);
}
