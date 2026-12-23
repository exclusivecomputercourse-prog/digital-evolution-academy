import { useEffect, useState } from 'react';

export interface IdsLabFeatureFlags {
  competencyPassport: boolean;
  learningSystem: boolean;
  virtualLab: boolean;
  foundationHelp: boolean;
}

export type IdsLabFeatureFlagKey = keyof IdsLabFeatureFlags;

export interface StorageReadWriteLike {
  getItem: (key: string) => string | null;
  setItem: (key: string, value: string) => void;
  removeItem: (key: string) => void;
}

export const FEATURE_FLAGS_STORAGE_KEY = 'ids_lab_feature_flags_v1';
const FEATURE_FLAGS_EVENT = 'ids-lab-feature-flags-changed';

export const DEFAULT_PRODUCTION_FEATURE_FLAGS: IdsLabFeatureFlags = {
  competencyPassport: false,
  learningSystem: false,
  virtualLab: false,
  foundationHelp: false,
};

function parseEnvFlag(value: unknown): boolean | undefined {
  if (typeof value !== 'string') return undefined;
  const norm = value.trim().toLowerCase();
  if (norm === 'true' || norm === '1' || norm === 'on') return true;
  if (norm === 'false' || norm === '0' || norm === 'off') return false;
  return undefined;
}

function readEnvFeatureFlags(): Partial<IdsLabFeatureFlags> {
  const env =
    typeof import.meta !== 'undefined' &&
    (import.meta as unknown as { env?: Record<string, unknown> }).env
      ? (import.meta as unknown as { env: Record<string, unknown> }).env
      : {};
  const out: Partial<IdsLabFeatureFlags> = {};
  const passport = parseEnvFlag(env.VITE_FEATURE_PASSPORT);
  const learning = parseEnvFlag(env.VITE_FEATURE_LEARNING);
  const vlab = parseEnvFlag(env.VITE_FEATURE_VIRTUAL_LAB);
  const foundation = parseEnvFlag(env.VITE_FEATURE_FOUNDATION);
  if (passport !== undefined) out.competencyPassport = passport;
  if (learning !== undefined) out.learningSystem = learning;
  if (vlab !== undefined) out.virtualLab = vlab;
  if (foundation !== undefined) out.foundationHelp = foundation;
  return out;
}

function isLocalOverrideAllowed(): boolean {
  if (typeof window === 'undefined') return true;
  const host = window.location?.hostname ?? '';
  const isLocalHost =
    host === 'localhost' ||
    host === '127.0.0.1' ||
    host === '::1' ||
    host.endsWith('.local');
  const metaEnv =
    typeof import.meta !== 'undefined'
      ? (import.meta as unknown as { env?: { DEV?: boolean } }).env
      : undefined;
  return Boolean(metaEnv?.DEV) || isLocalHost;
}

function readStoredFeatureFlags(
  storage?: StorageReadWriteLike | null
): Partial<IdsLabFeatureFlags> {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!store) return {};
  try {
    const raw = store.getItem(FEATURE_FLAGS_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') return {};
    const out: Partial<IdsLabFeatureFlags> = {};
    if (typeof parsed.competencyPassport === 'boolean') {
      out.competencyPassport = parsed.competencyPassport;
    }
    if (typeof parsed.learningSystem === 'boolean') {
      out.learningSystem = parsed.learningSystem;
    }
    if (typeof parsed.virtualLab === 'boolean') {
      out.virtualLab = parsed.virtualLab;
    }
    if (typeof parsed.foundationHelp === 'boolean') {
      out.foundationHelp = parsed.foundationHelp;
    }
    return out;
  } catch {
    return {};
  }
}

/**
 * Resolves the three independent IDS Lab feature switches.
 * Production builds keep all three flags disabled by default unless explicitly configured.
 * Local testers can toggle flags independently via localStorage or VITE_FEATURE_* env vars.
 */
export function getFeatureFlags(
  storage?: StorageReadWriteLike | null
): IdsLabFeatureFlags {
  const envOverrides = readEnvFeatureFlags();
  const localOverrides =
    storage !== undefined || isLocalOverrideAllowed()
      ? readStoredFeatureFlags(storage)
      : {};
  return {
    ...DEFAULT_PRODUCTION_FEATURE_FLAGS,
    ...envOverrides,
    ...localOverrides,
  };
}

export function setLocalFeatureFlags(
  partial: Partial<IdsLabFeatureFlags>,
  storage?: StorageReadWriteLike | null
): IdsLabFeatureFlags {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  const current = readStoredFeatureFlags(store);
  const next: Partial<IdsLabFeatureFlags> = {
    ...current,
    ...partial,
  };
  if (store) {
    try {
      store.setItem(FEATURE_FLAGS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage quota errors
    }
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(FEATURE_FLAGS_EVENT));
  }
  return getFeatureFlags(store);
}

export function resetLocalFeatureFlags(
  storage?: StorageReadWriteLike | null
): IdsLabFeatureFlags {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (store) {
    try {
      store.removeItem(FEATURE_FLAGS_STORAGE_KEY);
    } catch {
      // Ignore storage errors
    }
  }
  if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function') {
    window.dispatchEvent(new CustomEvent(FEATURE_FLAGS_EVENT));
  }
  return getFeatureFlags(store);
}

export function useFeatureFlags(): IdsLabFeatureFlags {
  const [flags, setFlags] = useState<IdsLabFeatureFlags>(() =>
    getFeatureFlags()
  );

  useEffect(() => {
    const sync = () => setFlags(getFeatureFlags());
    window.addEventListener(FEATURE_FLAGS_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(FEATURE_FLAGS_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  return flags;
}
