import { createContext, useContext } from 'react';

const AppContext = createContext({
  appName: import.meta.env.VITE_APP_NAME || 'ShopSphere',
});

export function AppProvider({ children }) {
  const value = {
    appName: import.meta.env.VITE_APP_NAME || 'ShopSphere',
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  return useContext(AppContext);
}
