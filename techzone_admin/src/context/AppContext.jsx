import { createContext, useCallback, useContext, useRef, useState } from 'react';

const AppContext = createContext(null);

export function AppProvider({ children }) {
  const [toastMessage, setToastMessage] = useState(null);
  const timerRef = useRef(null);

  const showToast = useCallback((msg) => {
    if (timerRef.current) clearTimeout(timerRef.current);
    setToastMessage(msg);
    timerRef.current = setTimeout(() => setToastMessage(null), 3000);
  }, []);

  return (
    <AppContext.Provider value={{ toastMessage, showToast }}>
      {children}
    </AppContext.Provider>
  );
}

export function useApp() {
  return useContext(AppContext);
}
