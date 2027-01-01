'use client';

import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import { createFormat, type Format, type Lang } from '@/lib/format';
import type { Preferences } from '@/lib/preferences';
import { savePreference } from '@/lib/preferences-actions';

type Kelan = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  /** The Spanish or the English text, by the chosen language. */
  t: (es: string, en: string) => string;
  format: Format;
  railCollapsed: boolean;
  toggleRail: () => void;
  panelOpen: boolean;
  setPanelOpen: (open: boolean) => void;
  panelWidth: number;
  setPanelWidth: (width: number) => void;
  savePanelWidth: (width: number) => void;
};

const Context = createContext<Kelan | null>(null);

export function useKelan(): Kelan {
  const value = useContext(Context);
  if (!value) throw new Error('KelanProvider is missing');
  return value;
}

export function KelanProvider({ initial, children }: { initial: Preferences; children: ReactNode }) {
  const [lang, setLangState] = useState(initial.lang);
  const [railCollapsed, setRailCollapsed] = useState(initial.railCollapsed);
  const [panelWidth, setPanelWidth] = useState(initial.panelWidth);
  const [panelOpen, setPanelOpen] = useState(false);

  useEffect(() => {
    document.documentElement.lang = lang;
  }, [lang]);

  const value = useMemo<Kelan>(
    () => ({
      lang,
      setLang: (next) => {
        setLangState(next);
        void savePreference('kelan_lang', next);
      },
      t: (es, en) => (lang === 'es' ? es : en),
      format: createFormat(lang),
      railCollapsed,
      toggleRail: () => {
        setRailCollapsed(!railCollapsed);
        void savePreference('kelan_rail', railCollapsed ? '0' : '1');
      },
      panelOpen,
      setPanelOpen,
      panelWidth,
      setPanelWidth,
      savePanelWidth: (width) => void savePreference('kelan_panel', String(Math.round(width))),
    }),
    [lang, railCollapsed, panelOpen, panelWidth],
  );

  return <Context.Provider value={value}>{children}</Context.Provider>;
}
