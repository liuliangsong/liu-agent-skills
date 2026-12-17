import React, { createContext, useContext } from 'react';
import { getTheme, ThemeConfig, ThemeId } from './themes';

const ThemeContext = createContext<ThemeConfig>(getTheme('vision-glass'));
const SfxEnabledContext = createContext<boolean>(true);

export const ThemeProvider: React.FC<{
  themeId?: ThemeId;
  enableSfx?: boolean;
  children: React.ReactNode;
}> = ({ themeId, enableSfx = true, children }) => {
  const theme = getTheme(themeId);
  return (
    <ThemeContext.Provider value={theme}>
      <SfxEnabledContext.Provider value={enableSfx}>{children}</SfxEnabledContext.Provider>
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeConfig {
  return useContext(ThemeContext);
}

export function useSfxEnabled(): boolean {
  return useContext(SfxEnabledContext);
}
