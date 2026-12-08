import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';

import { getActiveJourney, getMeta, setMeta } from '../db/repo';
import type { Journey } from '../db/types';
import { type Lang, LANGUAGES, type StringKey, translate } from '../i18n';

/** Keys in the `meta` table. Kept together so nothing drifts. */
const KEY = {
  lang: 'lang',
  botToken: 'tg_bot_token',
  chatId: 'tg_chat_id',
  tileUrl: 'tile_url',
} as const;

/**
 * Standard OpenStreetMap raster tiles — no API key, no account. Heavy automated
 * use is against OSM's tile policy, but a single family's pilgrimage is well
 * within fair use. The URL is editable in Settings so a different provider can
 * be dropped in without a new build.
 */
export const DEFAULT_TILE_URL =
  'https://tile.openstreetmap.org/{z}/{x}/{y}.png';

export type TelegramSettings = { botToken: string; chatId: string };

type AppContextValue = {
  /** False until the database is open and settings are loaded. */
  ready: boolean;
  lang: Lang;
  setLang: (lang: Lang) => Promise<void>;
  t: (key: StringKey, vars?: Record<string, string | number>) => string;

  journey: Journey | null;
  reloadJourney: () => Promise<void>;

  telegram: TelegramSettings;
  saveTelegram: (settings: TelegramSettings) => Promise<void>;

  tileUrl: string;
  saveTileUrl: (url: string) => Promise<void>;

  /**
   * Incremented whenever entries or photos change. Screens depend on it to
   * refetch, which keeps the data flow obvious — there is no cache to go stale.
   */
  dataVersion: number;
  invalidate: () => void;
};

const AppContext = createContext<AppContextValue | null>(null);

function isLang(value: string | null): value is Lang {
  return value != null && (LANGUAGES as readonly string[]).includes(value);
}

export function AppProvider({ children }: { children: ReactNode }) {
  const [ready, setReady] = useState(false);
  const [lang, setLangState] = useState<Lang>('mr');
  const [journey, setJourney] = useState<Journey | null>(null);
  const [telegram, setTelegramState] = useState<TelegramSettings>({
    botToken: '',
    chatId: '',
  });
  const [tileUrl, setTileUrlState] = useState(DEFAULT_TILE_URL);
  const [dataVersion, setDataVersion] = useState(0);

  useEffect(() => {
    let cancelled = false;

    (async () => {
      try {
        const [storedLang, botToken, chatId, storedTileUrl, activeJourney] =
          await Promise.all([
            getMeta(KEY.lang),
            getMeta(KEY.botToken),
            getMeta(KEY.chatId),
            getMeta(KEY.tileUrl),
            getActiveJourney(),
          ]);

        if (cancelled) return;
        if (isLang(storedLang)) setLangState(storedLang);
        setTelegramState({ botToken: botToken ?? '', chatId: chatId ?? '' });
        setTileUrlState(storedTileUrl?.trim() || DEFAULT_TILE_URL);
        setJourney(activeJourney);
      } finally {
        // Even on failure the app must become usable; screens handle a null
        // journey by routing to setup.
        if (!cancelled) setReady(true);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, []);

  const setLang = useCallback(async (next: Lang) => {
    setLangState(next);
    await setMeta(KEY.lang, next);
  }, []);

  const reloadJourney = useCallback(async () => {
    setJourney(await getActiveJourney());
  }, []);

  const saveTelegram = useCallback(async (next: TelegramSettings) => {
    const trimmed = {
      botToken: next.botToken.trim(),
      chatId: next.chatId.trim(),
    };
    setTelegramState(trimmed);
    await Promise.all([
      setMeta(KEY.botToken, trimmed.botToken),
      setMeta(KEY.chatId, trimmed.chatId),
    ]);
  }, []);

  const saveTileUrl = useCallback(async (url: string) => {
    const next = url.trim() || DEFAULT_TILE_URL;
    setTileUrlState(next);
    await setMeta(KEY.tileUrl, next);
  }, []);

  const invalidate = useCallback(() => {
    setDataVersion((version) => version + 1);
  }, []);

  const t = useCallback(
    (key: StringKey, vars?: Record<string, string | number>) =>
      translate(lang, key, vars),
    [lang],
  );

  const value = useMemo<AppContextValue>(
    () => ({
      ready,
      lang,
      setLang,
      t,
      journey,
      reloadJourney,
      telegram,
      saveTelegram,
      tileUrl,
      saveTileUrl,
      dataVersion,
      invalidate,
    }),
    [
      ready,
      lang,
      setLang,
      t,
      journey,
      reloadJourney,
      telegram,
      saveTelegram,
      tileUrl,
      saveTileUrl,
      dataVersion,
      invalidate,
    ],
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp(): AppContextValue {
  const context = useContext(AppContext);
  if (!context) throw new Error('useApp must be used inside AppProvider');
  return context;
}
