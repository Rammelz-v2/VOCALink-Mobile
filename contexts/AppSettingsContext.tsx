import React, { createContext, useContext, useEffect, useState } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type SizeOption = 'small' | 'medium' | 'large';

interface AppSettingsContextType {
  textSize:    SizeOption;
  iconSize:    SizeOption;
  showText:    boolean;
  setTextSize: (v: SizeOption) => void;
  setIconSize: (v: SizeOption) => void;
  setShowText: (v: boolean) => void;
}

const AppSettingsContext = createContext<AppSettingsContextType>({
  textSize: 'medium', iconSize: 'medium', showText: true,
  setTextSize: () => {}, setIconSize: () => {}, setShowText: () => {},
});

const KEY = 'vocalink-app-settings';

export const AppSettingsProvider = ({ children }: { children: React.ReactNode }) => {
  const [textSize, setTS] = useState<SizeOption>('medium');
  const [iconSize, setIS] = useState<SizeOption>('medium');
  const [showText, setST] = useState(true);

  useEffect(() => {
    AsyncStorage.getItem(KEY).then(raw => {
      if (!raw) return;
      try {
        const s = JSON.parse(raw);
        if (s.textSize) setTS(s.textSize);
        if (s.iconSize) setIS(s.iconSize);
        if (typeof s.showText === 'boolean') setST(s.showText);
      } catch {}
    });
  }, []);

  const persist = (patch: Partial<{ textSize: SizeOption; iconSize: SizeOption; showText: boolean }>) =>
    AsyncStorage.setItem(KEY, JSON.stringify({ textSize, iconSize, showText, ...patch }));

  const setTextSize = (v: SizeOption) => { setTS(v); persist({ textSize: v }); };
  const setIconSize = (v: SizeOption) => { setIS(v); persist({ iconSize: v }); };
  const setShowText = (v: boolean)    => { setST(v); persist({ showText: v }); };

  return (
    <AppSettingsContext.Provider value={{ textSize, iconSize, showText, setTextSize, setIconSize, setShowText }}>
      {children}
    </AppSettingsContext.Provider>
  );
};

export const useAppSettings = () => useContext(AppSettingsContext);
