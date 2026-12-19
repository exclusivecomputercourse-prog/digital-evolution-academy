import React, { useEffect, useMemo, useState } from 'react';
import {
  Check,
  CheckCircle2,
  Copy,
  Eye,
  EyeOff,
  Languages,
  MessageCircle,
  Search,
  Volume2,
} from 'lucide-react';
import {
  DAILY_ENGLISH_CONVERSATIONS,
  ENGLISH_TOPICS,
  EnglishConversationItem,
  EnglishTopicCategory,
} from '../data/englishConversationsData';

const MASTERED_STORAGE_KEY = 'ids_lab_english_mastered_v1';

function loadMasteredIds(): number[] {
  try {
    const raw = window.localStorage.getItem(MASTERED_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed)
      ? parsed.filter((n): n is number => typeof n === 'number')
      : [];
  } catch {
    return [];
  }
}

interface EnglishViewProps {
  compactMobile?: boolean;
  onMasteryChange?: (masteredCount: number, scorePct: number) => void;
}

export const EnglishView: React.FC<EnglishViewProps> = ({
  compactMobile = false,
  onMasteryChange,
}) => {
  const [selectedTopic, setSelectedTopic] = useState<
    EnglishTopicCategory | 'Semua'
  >('Semua');
  const [query, setQuery] = useState('');
  const [hideTranslations, setHideTranslations] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<number, boolean>>({});
  const [slowVoice, setSlowVoice] = useState(false);
  const [speakingKey, setSpeakingKey] = useState<string | null>(null);
  const [copiedId, setCopiedId] = useState<number | null>(null);
  const [masteredIds, setMasteredIds] = useState<number[]>(loadMasteredIds);
  const [onlyUnmastered, setOnlyUnmastered] = useState(false);

  const speechSupported =
    typeof window !== 'undefined' && 'speechSynthesis' in window;

  useEffect(() => {
    try {
      window.localStorage.setItem(
        MASTERED_STORAGE_KEY,
        JSON.stringify(masteredIds)
      );
    } catch {
      // Ignore storage quota errors
    }
  }, [masteredIds]);

  useEffect(() => {
    return () => {
      if (speechSupported) {
        window.speechSynthesis.cancel();
      }
    };
  }, [speechSupported]);

  const masteredSet = useMemo(() => new Set(masteredIds), [masteredIds]);

  const topicCounts = useMemo(() => {
    const counts: Record<string, number> = {
      Semua: DAILY_ENGLISH_CONVERSATIONS.length,
    };
    for (const item of DAILY_ENGLISH_CONVERSATIONS) {
      counts[item.category] = (counts[item.category] ?? 0) + 1;
    }
    return counts;
  }, []);

  const filteredConversations = useMemo(() => {
    const q = query.trim().toLowerCase();
    return DAILY_ENGLISH_CONVERSATIONS.filter((item) => {
      if (selectedTopic !== 'Semua' && item.category !== selectedTopic) {
        return false;
      }
      if (onlyUnmastered && masteredSet.has(item.id)) {
        return false;
      }
      if (!q) return true;
      return (
        String(item.id) === q ||
        item.english.toLowerCase().includes(q) ||
        item.indonesian.toLowerCase().includes(q) ||
        item.replyEnglish.toLowerCase().includes(q) ||
        item.replyIndonesian.toLowerCase().includes(q) ||
        item.category.toLowerCase().includes(q)
      );
    });
  }, [selectedTopic, onlyUnmastered, masteredSet, query]);

  const speakEnglish = (key: string, text: string) => {
    if (!speechSupported) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.lang = 'en-US';
    utter.rate = slowVoice ? 0.75 : 0.96;
    utter.onend = () =>
      setSpeakingKey((prev) => (prev === key ? null : prev));
    utter.onerror = () =>
      setSpeakingKey((prev) => (prev === key ? null : prev));
    setSpeakingKey(key);
    window.speechSynthesis.speak(utter);
  };

  const handleCopyItem = async (item: EnglishConversationItem) => {
    const text = `A: ${item.english}\n   (${item.indonesian})\nB: ${item.replyEnglish}\n   (${item.replyIndonesian})`;
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(item.id);
      window.setTimeout(() => {
        setCopiedId((prev) => (prev === item.id ? null : prev));
      }, 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const toggleMastered = (id: number) => {
    setMasteredIds((prev) => {
      const next = prev.includes(id)
        ? prev.filter((x) => x !== id)
        : [...prev, id];
      const nextPct = Math.round(
        (next.length / DAILY_ENGLISH_CONVERSATIONS.length) * 100
      );
      onMasteryChange?.(next.length, nextPct);
      return next;
    });
  };

  const toggleRevealItem = (id: number) => {
    setRevealedIds((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const progressPct = Math.round(
    (masteredIds.length / DAILY_ENGLISH_CONVERSATIONS.length) * 100
  );

  return (
    <div className={compactMobile ? 'space-y-4' : 'space-y-6'}>
      {/* Header */}
      <header
        className={`flex justify-between gap-4 ${
          compactMobile
            ? 'flex-col rounded-[22px] bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/[0.08] p-4'
            : 'flex-col md:flex-row md:items-end'
        }`}
      >
        <div className="space-y-1.5">
          <div className="inline-flex items-center gap-2 text-xs font-semibold text-[#B45309] dark:text-[#E5B94C]">
            <Languages className="w-4 h-4" />
            <span>English Daily Practice</span>
          </div>
          <h1
            className={`font-bold tracking-tight text-[#1E293B] dark:text-white ${
              compactMobile ? 'text-lg' : 'text-2xl sm:text-3xl'
            }`}
          >
            100 Percakapan Bahasa Inggris Sehari-hari
          </h1>
          <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 max-w-2xl">
            Kumpulan 100 dialog sederhana bahasa Inggris beserta artinya untuk
            membiasakan berbicara percaya diri di sekolah, lab, dan keseharian.
          </p>
        </div>

        {/* Progres Dikuasai */}
        <div className="px-4 py-3 rounded-2xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] shrink-0 min-w-[200px] space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold">
            <span className="text-slate-500 dark:text-neutral-400">
              Target Dikuasai
            </span>
            <span className="font-mono text-[#C81E1E] dark:text-[#E5B94C]">
              {masteredIds.length} / {DAILY_ENGLISH_CONVERSATIONS.length}
            </span>
          </div>
          <div className="h-2 rounded-full bg-slate-100 dark:bg-[#131314] overflow-hidden">
            <div
              className="h-full bg-[#C81E1E] dark:bg-[#E5B94C] transition-all"
              style={{ width: `${progressPct}%` }}
            />
          </div>
        </div>
      </header>

      {/* Controls & Filter Bar */}
      <section
        className={`bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] space-y-4 ${
          compactMobile ? 'p-4' : 'p-5'
        }`}
      >
        <div
          className={`flex justify-between gap-3 ${
            compactMobile ? 'flex-col' : 'flex-col lg:flex-row lg:items-center'
          }`}
        >
          <div className={compactMobile ? 'relative w-full' : 'relative w-full lg:w-80'}>
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Cari kalimat English, arti, atau nomor (1-100)..."
              className="w-full h-9 pl-9 pr-3 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200 dark:border-white/10 text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {speechSupported && (
              <button
                type="button"
                onClick={() => setSlowVoice((prev) => !prev)}
                className={`h-9 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                  slowVoice
                    ? 'bg-[#0D274A] text-white border-transparent'
                    : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/10'
                }`}
              >
                {slowVoice ? 'Kecepatan Suara: Pelan (0.75x)' : 'Kecepatan Suara: Normal'}
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setHideTranslations((prev) => !prev);
                setRevealedIds({});
              }}
              className={`h-9 px-3 rounded-xl text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                hideTranslations
                  ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] border-transparent'
                  : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/10'
              }`}
            >
              {hideTranslations ? (
                <>
                  <Eye className="w-3.5 h-3.5" />
                  <span>Mode Uji: Arti Disembunyikan</span>
                </>
              ) : (
                <>
                  <EyeOff className="w-3.5 h-3.5" />
                  <span>Sembunyikan Arti (Latihan)</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => setOnlyUnmastered((prev) => !prev)}
              className={`h-9 px-3 rounded-xl text-xs font-semibold border transition-colors cursor-pointer ${
                onlyUnmastered
                  ? 'bg-emerald-600 text-white border-transparent'
                  : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/10'
              }`}
            >
              {onlyUnmastered ? 'Hanya Belum Dikuasai' : 'Semua Status'}
            </button>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
          {ENGLISH_TOPICS.map((topic) => {
            const active = selectedTopic === topic;
            return (
              <button
                key={topic}
                type="button"
                onClick={() => setSelectedTopic(topic)}
                className={`h-8 px-3 rounded-lg text-xs font-semibold border inline-flex items-center gap-1.5 transition-colors cursor-pointer ${
                  active
                    ? 'bg-slate-900 dark:bg-white text-white dark:text-[#131314] border-transparent'
                    : 'bg-slate-50 dark:bg-[#131314] text-slate-600 dark:text-neutral-300 border-slate-200/80 dark:border-white/10'
                }`}
              >
                <span>{topic}</span>
                <span className="text-[10px] font-mono opacity-70">
                  ({topicCounts[topic] ?? 0})
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* List of 100 Conversations */}
      {filteredConversations.length === 0 ? (
        <div className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-10 text-center text-sm text-slate-500 dark:text-neutral-400">
          Tidak ada percakapan yang cocok dengan filter saat ini.
        </div>
      ) : (
        <div
          className={`grid gap-4 ${
            compactMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-2'
          }`}
        >
          {filteredConversations.map((item) => {
            const isMastered = masteredSet.has(item.id);
            const showMeaning =
              !hideTranslations || Boolean(revealedIds[item.id]);
            const promptSpeakKey = `p-${item.id}`;
            const replySpeakKey = `r-${item.id}`;

            return (
              <article
                key={item.id}
                className={`bg-white dark:bg-[#1E1F20] rounded-2xl border p-5 flex flex-col justify-between gap-4 transition-colors ${
                  isMastered
                    ? 'border-emerald-300/80 dark:border-emerald-500/35'
                    : 'border-slate-200/80 dark:border-white/[0.08]'
                }`}
              >
                <div className="space-y-3.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <span className="w-7 h-7 rounded-lg bg-[#C81E1E]/[0.09] dark:bg-[#E5B94C]/[0.15] text-[#B91C1C] dark:text-[#E5B94C] text-xs font-mono font-bold inline-flex items-center justify-center">
                        {item.id}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-md bg-slate-100 dark:bg-[#131314] text-[11px] font-semibold text-slate-600 dark:text-neutral-300">
                        {item.category}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => toggleMastered(item.id)}
                      className={`h-7 px-2.5 rounded-lg text-[11px] font-semibold border inline-flex items-center gap-1 transition-colors cursor-pointer ${
                        isMastered
                          ? 'bg-emerald-50 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-300 border-emerald-200 dark:border-emerald-500/30'
                          : 'bg-slate-50 dark:bg-[#131314] text-slate-500 dark:text-neutral-400 border-slate-200/80 dark:border-white/10 hover:text-emerald-600'
                      }`}
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>{isMastered ? 'Sudah Hafal' : 'Tandai Hafal'}</span>
                    </button>
                  </div>

                  {/* Kalimat Utama (A) */}
                  <div className="p-3.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.06] space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-bold text-[#1E293B] dark:text-white leading-snug">
                        <span className="text-[11px] font-mono text-[#C81E1E] dark:text-[#E5B94C] mr-1.5">
                          A:
                        </span>
                        {item.english}
                      </p>
                      {speechSupported && (
                        <button
                          type="button"
                          onClick={() =>
                            speakEnglish(promptSpeakKey, item.english)
                          }
                          title="Dengarkan pengucapan"
                          className={`h-7 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors ${
                            speakingKey === promptSpeakKey
                              ? 'bg-[#C81E1E] text-white dark:bg-[#E5B94C] dark:text-[#131314]'
                              : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border border-slate-200 dark:border-white/10'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Dengar</span>
                        </button>
                      )}
                    </div>
                    {showMeaning && (
                      <p className="text-xs text-slate-500 dark:text-neutral-400 pl-5">
                        {item.indonesian}
                      </p>
                    )}
                  </div>

                  {/* Balasan (B) */}
                  <div className="p-3.5 rounded-xl bg-sky-50/50 dark:bg-sky-950/15 border border-sky-200/60 dark:border-sky-500/20 space-y-1.5">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold text-[#1E293B] dark:text-neutral-100 leading-snug">
                        <span className="text-[11px] font-mono text-sky-700 dark:text-sky-400 mr-1.5">
                          B:
                        </span>
                        {item.replyEnglish}
                      </p>
                      {speechSupported && (
                        <button
                          type="button"
                          onClick={() =>
                            speakEnglish(replySpeakKey, item.replyEnglish)
                          }
                          title="Dengarkan balasan"
                          className={`h-7 px-2 rounded-lg text-[11px] font-semibold inline-flex items-center gap-1 shrink-0 cursor-pointer transition-colors ${
                            speakingKey === replySpeakKey
                              ? 'bg-sky-600 text-white'
                              : 'bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 border border-slate-200 dark:border-white/10'
                          }`}
                        >
                          <Volume2 className="w-3.5 h-3.5" />
                          <span>Dengar</span>
                        </button>
                      )}
                    </div>
                    {showMeaning && (
                      <p className="text-xs text-slate-500 dark:text-neutral-400 pl-5">
                        {item.replyIndonesian}
                      </p>
                    )}
                  </div>
                </div>

                {/* Footer Actions */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-100 dark:border-white/[0.06]">
                  <div className="flex items-center gap-2">
                    {hideTranslations && (
                      <button
                        type="button"
                        onClick={() => toggleRevealItem(item.id)}
                        className="h-8 px-3 rounded-lg border border-slate-200 dark:border-white/10 text-xs font-semibold text-[#C81E1E] dark:text-[#E5B94C] inline-flex items-center gap-1.5 cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>
                          {showMeaning ? 'Tutup Arti' : 'Lihat Arti'}
                        </span>
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCopyItem(item)}
                    className="h-8 px-3 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-white/[0.08] dark:hover:bg-white/[0.14] text-slate-700 dark:text-neutral-200 text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    {copiedId === item.id ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Tersalin</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5" />
                        <span>Salin Dialog</span>
                      </>
                    )}
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
};
