import { useCallback, useEffect, useState } from 'react';
import { StorageLike } from '../../utils/projectDraftStorage';
import {
  FoundationDepthMode,
  FoundationHelpMode,
  FoundationHelpPreference,
} from './types';

export const DEFAULT_HELP_PREFERENCE: FoundationHelpPreference = {
  mode: 'pandu',
  depth: 'fundamental',
};

export function getHelpPreferenceStorageKey(studentScopeKey: string): string {
  return `ids_lab_foundation_help_pref_v1:${studentScopeKey}`;
}

export function loadHelpPreference(
  studentScopeKey: string,
  storage?: StorageLike | null
): { preference: FoundationHelpPreference; storageError?: string } {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!store) {
    return {
      preference: { ...DEFAULT_HELP_PREFERENCE },
    };
  }
  try {
    const raw = store.getItem(getHelpPreferenceStorageKey(studentScopeKey));
    if (!raw) {
      return { preference: { ...DEFAULT_HELP_PREFERENCE } };
    }
    const parsed = JSON.parse(raw) as Partial<FoundationHelpPreference>;
    const mode: FoundationHelpMode =
      parsed.mode === 'pandu' ||
      parsed.mode === 'contoh' ||
      parsed.mode === 'langsung'
        ? parsed.mode
        : DEFAULT_HELP_PREFERENCE.mode;
    const depth: FoundationDepthMode =
      parsed.depth === 'fundamental' || parsed.depth === 'standard'
        ? parsed.depth
        : DEFAULT_HELP_PREFERENCE.depth;
    const mentorSuggestedMode =
      parsed.mentorSuggestedMode === 'pandu' ||
      parsed.mentorSuggestedMode === 'contoh' ||
      parsed.mentorSuggestedMode === 'langsung'
        ? parsed.mentorSuggestedMode
        : undefined;
    return {
      preference: {
        mode,
        depth,
        ...(mentorSuggestedMode ? { mentorSuggestedMode } : {}),
        updatedAt: parsed.updatedAt,
      },
    };
  } catch {
    return {
      preference: { ...DEFAULT_HELP_PREFERENCE },
      storageError:
        'Pengaturan mode bantuan tidak terbaca; memakai mode Pandu saya sebagai default aman.',
    };
  }
}

export function saveHelpPreference(
  studentScopeKey: string,
  pref: FoundationHelpPreference,
  storage?: StorageLike | null
): { ok: boolean; errorMessage?: string } {
  const store =
    storage ?? (typeof window !== 'undefined' ? window.localStorage : null);
  if (!store) {
    return {
      ok: false,
      errorMessage: 'Penyimpanan browser tidak tersedia — pilihan berlaku untuk sesi ini.',
    };
  }
  try {
    const next: FoundationHelpPreference = {
      mode: pref.mode,
      depth: pref.depth,
      ...(pref.mentorSuggestedMode
        ? { mentorSuggestedMode: pref.mentorSuggestedMode }
        : {}),
      updatedAt: new Date().toISOString(),
    };
    store.setItem(
      getHelpPreferenceStorageKey(studentScopeKey),
      JSON.stringify(next)
    );
    return { ok: true };
  } catch {
    return {
      ok: false,
      errorMessage:
        'Memori browser penuh; mode bantuan tetap aktif untuk sesi ini.',
    };
  }
}

export function useHelpPreference(studentScopeKey: string) {
  const [state, setState] = useState<{
    preference: FoundationHelpPreference;
    storageWarning?: string;
  }>(() => {
    const loaded = loadHelpPreference(studentScopeKey);
    return {
      preference: loaded.preference,
      storageWarning: loaded.storageError,
    };
  });

  useEffect(() => {
    const loaded = loadHelpPreference(studentScopeKey);
    setState({
      preference: loaded.preference,
      storageWarning: loaded.storageError,
    });
  }, [studentScopeKey]);

  const updatePreference = useCallback(
    (
      updater: (
        prev: FoundationHelpPreference
      ) => FoundationHelpPreference
    ) => {
      setState((prev) => {
        const nextPref = updater(prev.preference);
        const res = saveHelpPreference(studentScopeKey, nextPref);
        return {
          preference: nextPref,
          storageWarning: res.ok ? undefined : res.errorMessage,
        };
      });
    },
    [studentScopeKey]
  );

  return {
    preference: state.preference,
    storageWarning: state.storageWarning,
    updatePreference,
  };
}

export function isStaticSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof SpeechSynthesisUtterance !== 'undefined'
  );
}

export function stopStaticFoundationSpeech(): void {
  if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors cleanly
  }
}

/**
 * Speaks ONLY static Indonesian explanation text via the browser's built-in Speech Synthesis.
 * Never sends student answers or PII to any speech endpoint. Automatically cancels when closed.
 */
export function useFoundationSpeech() {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const supported = isStaticSpeechSupported();

  const stop = useCallback(() => {
    stopStaticFoundationSpeech();
    setIsSpeaking(false);
  }, []);

  const speak = useCallback(
    (staticIndonesianText: string) => {
      if (!supported) return;
      stopStaticFoundationSpeech();
      try {
        const utterance = new SpeechSynthesisUtterance(staticIndonesianText);
        utterance.lang = 'id-ID';
        utterance.rate = 0.96;
        utterance.onend = () => setIsSpeaking(false);
        utterance.onerror = () => setIsSpeaking(false);
        setIsSpeaking(true);
        window.speechSynthesis.speak(utterance);
      } catch {
        setIsSpeaking(false);
      }
    },
    [supported]
  );

  useEffect(() => {
    return () => {
      stopStaticFoundationSpeech();
    };
  }, []);

  return { supported, isSpeaking, speak, stop };
}
