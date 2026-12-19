import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  Lock,
  MessageSquare,
  Send,
  ShieldCheck,
  Sparkles,
  Trash2,
  Users,
} from 'lucide-react';
import { TEST_ACCOUNT } from '../data/mockData';
import {
  AuthUser,
  ChatRoomMessage,
  StudentRecord,
} from '../types/lms';

interface ChatRoomViewProps {
  user: AuthUser;
  currentStudent: StudentRecord | null;
  students: StudentRecord[];
  messages: ChatRoomMessage[];
  onSendMessage: (roomId: string, text: string) => void;
  onDeleteMessage: (messageId: string) => void;
  onClearRoom?: (roomId: string) => void;
  compactMobile?: boolean;
  compactDocked?: boolean;
}

const QUICK_PROMPTS = [
  'Halo teman-teman, selamat belajar hari ini!',
  'Ada yang sudah sampai tugas Spreadsheet?',
  'Izin bertanya ke teman 1 batch atau Mentor.',
];

function getInitials(name: string): string {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((p) => p[0]?.toUpperCase() ?? '')
    .join('');
}

function formatChatTime(iso: string): string {
  try {
    return new Date(iso).toLocaleTimeString('id-ID', {
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return '';
  }
}

export const ChatRoomView: React.FC<ChatRoomViewProps> = ({
  user,
  currentStudent,
  students,
  messages,
  onSendMessage,
  onDeleteMessage,
  onClearRoom,
  compactMobile = false,
  compactDocked = false,
}) => {
  const isMentor = user.role === 'mentor';
  const isTestBatch10 =
    user.batch === 'test' ||
    user.batch === 10 ||
    user.email.toLowerCase() === TEST_ACCOUNT.email.toLowerCase();
  const isRegisteredStudent = Boolean(currentStudent);
  const canAccessChat = isMentor || isRegisteredStudent || isTestBatch10;

  const [draft, setDraft] = useState('');
  const bottomRef = useRef<HTMLDivElement | null>(null);

  const roomMessages = useMemo(
    () => [...messages].sort((a, b) => a.createdAt.localeCompare(b.createdAt)),
    [messages]
  );

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [roomMessages.length]);

  const roomMembers = students;

  if (!canAccessChat) {
    return (
      <div className="max-w-xl mx-auto bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-8 text-center space-y-3">
        <span className="w-12 h-12 mx-auto rounded-2xl bg-amber-100 dark:bg-[#E5B94C]/15 text-[#B45309] dark:text-[#E5B94C] flex items-center justify-center">
          <Lock className="w-5 h-5" />
        </span>
        <h1 className="text-lg font-bold text-[#1E293B] dark:text-white">
          Chat Room Khusus Siswa Terdaftar
        </h1>
        <p className="text-xs sm:text-sm text-slate-500 dark:text-neutral-400 leading-relaxed">
          Menu Chat Room hanya dapat diakses oleh siswa yang sudah teregister resmi di IDS Lab, Siswa Uji Batch 10, dan Mentor.
        </p>
      </div>
    );
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = draft.trim();
    if (!cleaned) return;
    onSendMessage('all', cleaned);
    setDraft('');
  };

  const activeRoomLabel = 'Chat Room Bersama · Seluruh Siswa Terdaftar IDS Lab';

  if (compactDocked) {
    return (
      <section className="h-full flex flex-col bg-white dark:bg-[#1A1E26] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] overflow-hidden shadow-xs">
        <div className="px-4 py-3.5 border-b border-slate-200/70 dark:border-white/[0.07] flex items-center justify-between gap-2 bg-slate-50/70 dark:bg-[#131314]/70 shrink-0">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <h2 className="text-xs font-bold text-[#1E293B] dark:text-white truncate">
                Chat Room · Siswa &amp; Mentor
              </h2>
            </div>
            <p className="text-[10px] text-slate-500 dark:text-neutral-400 mt-0.5">
              {roomMembers.length} Siswa Terdaftar
            </p>
          </div>
          {isMentor && roomMessages.length > 0 && onClearRoom && (
            <button
              type="button"
              onClick={() => onClearRoom('all')}
              title="Bersihkan Room"
              className="text-slate-400 hover:text-[#C81E1E] cursor-pointer"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex-1 overflow-y-auto p-3.5 space-y-3 min-h-0">
          {roomMessages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center px-3 space-y-1.5">
              <MessageSquare className="w-6 h-6 text-slate-300 dark:text-neutral-600" />
              <p className="text-xs font-semibold text-slate-500 dark:text-neutral-400">
                Belum ada pesan. Sapa teman atau Mentor!
              </p>
            </div>
          ) : (
            roomMessages.map((msg) => {
              const activeSenderId =
                isTestBatch10 && !user.studentRecordId
                  ? user.id
                  : (currentStudent?.id ?? user.id);
              const isMine = msg.senderId === activeSenderId;
              const isMsgMentor = msg.senderRole === 'mentor';
              const canDelete = isMentor || isMine;

              return (
                <div
                  key={msg.id}
                  className={`flex items-end gap-2 ${
                    isMine ? 'justify-end' : 'justify-start'
                  }`}
                >
                  {!isMine &&
                    (msg.senderPhotoUrl ? (
                      <img
                        src={msg.senderPhotoUrl}
                        alt={msg.senderName}
                        referrerPolicy="no-referrer"
                        className="w-7 h-7 rounded-lg object-cover border border-slate-200 dark:border-white/10 shrink-0"
                      />
                    ) : (
                      <div className="w-7 h-7 rounded-lg bg-slate-100 dark:bg-[#131314] text-[10px] font-bold text-slate-600 dark:text-neutral-300 flex items-center justify-center shrink-0">
                        {getInitials(msg.senderName)}
                      </div>
                    ))}
                  <div
                    className={`max-w-[85%] space-y-0.5 ${
                      isMine ? 'items-end flex flex-col' : ''
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-[10px] text-slate-500 dark:text-neutral-400">
                      <span className="font-semibold text-[#1E293B] dark:text-neutral-200 truncate max-w-[130px]">
                        {isMine ? 'Anda' : msg.senderName}
                      </span>
                      <span className="font-mono opacity-75">
                        {formatChatTime(msg.createdAt)}
                      </span>
                      {canDelete && (
                        <button
                          type="button"
                          onClick={() => onDeleteMessage(msg.id)}
                          title="Hapus pesan"
                          className="text-slate-400 hover:text-[#C81E1E] cursor-pointer"
                        >
                          <Trash2 className="w-2.5 h-2.5" />
                        </button>
                      )}
                    </div>
                    <div
                      className={`rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap break-words ${
                        isMine
                          ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] rounded-br-xs'
                          : isMsgMentor
                            ? 'bg-amber-50 dark:bg-[#E5B94C]/[0.12] border border-amber-300/70 dark:border-[#E5B94C]/35 text-[#1E293B] dark:text-white rounded-bl-xs'
                            : 'bg-slate-100 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.08] text-[#1E293B] dark:text-[#E3E3E3] rounded-bl-xs'
                      }`}
                    >
                      {msg.text}
                    </div>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form
          onSubmit={handleSubmit}
          className="p-3 border-t border-slate-200/70 dark:border-white/[0.07] bg-slate-50/70 dark:bg-[#131314]/70 flex items-center gap-2 shrink-0"
        >
          <input
            type="text"
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ketik pesan..."
            className="flex-1 min-w-0 h-9 px-3 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1A1E26] text-xs text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
          />
          <button
            type="submit"
            disabled={!draft.trim()}
            aria-label="Kirim pesan"
            className="w-9 h-9 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/[0.08] text-white dark:text-[#131314] flex items-center justify-center shrink-0 cursor-pointer disabled:cursor-not-allowed"
          >
            <Send className="w-3.5 h-3.5" />
          </button>
        </form>
      </section>
    );
  }

  return (
    <div className={compactMobile ? 'space-y-3.5' : 'space-y-6'}>
      {/* Page Header */}
      <header
        className={`flex justify-between gap-3 ${
          compactMobile
            ? 'flex-col rounded-[22px] bg-white/95 dark:bg-[#101A24]/90 border border-black/[0.06] dark:border-white/[0.12] p-4 shadow-sm'
            : 'flex-col sm:flex-row sm:items-end gap-4'
        }`}
      >
        <div>
          <p className="text-[11px] font-mono uppercase tracking-wider text-[#B45309] dark:text-[#E5B94C]">
            Komunitas Belajar
          </p>
          <h1
            className={`mt-1 font-bold tracking-tight text-[#1E293B] dark:text-white ${
              compactMobile ? 'text-lg' : 'text-2xl sm:text-3xl'
            }`}
          >
            Chat Room Siswa
          </h1>
          <p className="mt-1 text-xs sm:text-sm text-slate-500 dark:text-neutral-400">
            Seluruh siswa terdaftar dan Mentor tergabung di satu ruang diskusi bersama.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 dark:bg-[#131314] border border-slate-200/80 dark:border-white/[0.08] text-xs font-medium text-slate-600 dark:text-neutral-300 self-start">
          <Users className="w-3.5 h-3.5 text-[#C81E1E] dark:text-[#E5B94C]" />
          <span>{roomMembers.length} siswa terdaftar tergabung</span>
        </div>
      </header>

      {/* Main Split: Chat Box + Registered Members Sidebar */}
      <div
        className={`grid gap-4 items-start ${
          compactMobile ? 'grid-cols-1' : 'grid-cols-1 lg:grid-cols-[1fr_290px] gap-6'
        }`}
      >
        {/* Chat Thread */}
        <section
          className={`bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] overflow-hidden flex flex-col ${
            compactMobile ? 'h-[62dvh] min-h-[380px]' : 'h-[580px]'
          }`}
        >
          <div className="px-5 py-3.5 border-b border-slate-200/70 dark:border-white/[0.07] flex items-center justify-between gap-3 bg-slate-50/70 dark:bg-[#131314]/60">
            <div className="flex items-center gap-2 min-w-0">
              <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
              <h2 className="text-sm font-bold text-[#1E293B] dark:text-white truncate">
                {activeRoomLabel}
              </h2>
            </div>

            {isMentor && roomMessages.length > 0 && onClearRoom && (
              <button
                type="button"
                onClick={() => onClearRoom('all')}
                className="text-[11px] font-semibold text-slate-500 hover:text-[#C81E1E] dark:text-neutral-400 dark:hover:text-[#FCA5A5] inline-flex items-center gap-1 cursor-pointer shrink-0"
              >
                <Trash2 className="w-3 h-3" />
                <span>Bersihkan Room</span>
              </button>
            )}
          </div>

          <div className="flex-1 overflow-y-auto p-4 sm:p-5 space-y-3.5">
            {roomMessages.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center px-4 space-y-2">
                <span className="w-11 h-11 rounded-2xl bg-slate-100 dark:bg-[#131314] text-slate-400 dark:text-neutral-500 flex items-center justify-center">
                  <MessageSquare className="w-5 h-5" />
                </span>
                <p className="text-sm font-bold text-[#1E293B] dark:text-white">
                  Belum ada percakapan di {activeRoomLabel}
                </p>
                <p className="text-xs text-slate-500 dark:text-neutral-400 max-w-sm">
                  Sapa teman satu batch atau diskusikan langkah tugas dan rumus bersama Mentor di sini.
                </p>
              </div>
            ) : (
              roomMessages.map((msg) => {
                const activeSenderId =
                  isTestBatch10 && !user.studentRecordId
                    ? user.id
                    : (currentStudent?.id ?? user.id);
                const isMine = msg.senderId === activeSenderId;
                const isMsgMentor = msg.senderRole === 'mentor';
                const canDelete = isMentor || isMine;

                return (
                  <div
                    key={msg.id}
                    className={`flex items-end gap-2.5 ${
                      isMine ? 'justify-end' : 'justify-start'
                    }`}
                  >
                    {!isMine && (
                      msg.senderPhotoUrl ? (
                        <img
                          src={msg.senderPhotoUrl}
                          alt={msg.senderName}
                          referrerPolicy="no-referrer"
                          className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-white/10 shrink-0"
                        />
                      ) : (
                        <div className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-[#131314] border border-slate-200/80 dark:border-white/10 text-[11px] font-bold text-slate-600 dark:text-neutral-300 flex items-center justify-center shrink-0">
                          {getInitials(msg.senderName)}
                        </div>
                      )
                    )}

                    <div
                      className={`max-w-[82%] sm:max-w-[72%] space-y-1 ${
                        isMine ? 'items-end flex flex-col' : ''
                      }`}
                    >
                      <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-slate-500 dark:text-neutral-400">
                        <span className="font-semibold text-[#1E293B] dark:text-neutral-200">
                          {isMine ? 'Anda' : msg.senderName}
                        </span>
                        {isMsgMentor ? (
                          <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-amber-100 dark:bg-[#E5B94C]/20 text-[#B45309] dark:text-[#E5B94C] text-[10px] font-bold">
                            <ShieldCheck className="w-2.5 h-2.5" />
                            <span>Mentor</span>
                          </span>
                        ) : (
                          <>
                            {msg.senderBatch !== undefined && (
                              <span className="font-mono text-[10px] text-slate-400">
                                {msg.senderBatch === 'test'
                                  ? 'Batch 10'
                                  : `Batch ${msg.senderBatch}`}
                              </span>
                            )}
                            {msg.senderPc !== undefined && (
                              <span className="font-mono text-[10px] text-slate-400">
                                · PC-{String(msg.senderPc).padStart(2, '0')}
                              </span>
                            )}
                            {msg.senderLevel !== undefined && (
                              <span className="font-mono text-[10px] px-1.5 py-0.2 rounded bg-slate-100 dark:bg-white/[0.06] text-slate-500 dark:text-neutral-400">
                                L{msg.senderLevel}
                              </span>
                            )}
                          </>
                        )}
                        <span className="font-mono text-[10px] opacity-75">
                          {formatChatTime(msg.createdAt)}
                        </span>
                        {canDelete && (
                          <button
                            type="button"
                            onClick={() => onDeleteMessage(msg.id)}
                            title="Hapus pesan"
                            className="text-slate-400 hover:text-[#C81E1E] dark:hover:text-[#FCA5A5] cursor-pointer"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                      </div>

                      <div
                        className={`rounded-2xl px-3.5 py-2.5 text-xs sm:text-sm leading-relaxed whitespace-pre-wrap break-words ${
                          isMine
                            ? 'bg-[#C81E1E] dark:bg-[#E5B94C] text-white dark:text-[#131314] rounded-br-sm'
                            : isMsgMentor
                              ? 'bg-amber-50 dark:bg-[#E5B94C]/[0.12] border border-amber-300/70 dark:border-[#E5B94C]/35 text-[#1E293B] dark:text-white rounded-bl-sm'
                              : 'bg-slate-100 dark:bg-[#131314] border border-slate-200/70 dark:border-white/[0.08] text-[#1E293B] dark:text-[#E3E3E3] rounded-bl-sm'
                        }`}
                      >
                        {msg.text}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
            <div ref={bottomRef} />
          </div>

          {/* Quick Starters & Input Bar */}
          <div className="border-t border-slate-200/70 dark:border-white/[0.07] bg-slate-50/70 dark:bg-[#131314]/60 p-3.5 space-y-2.5">
            <div className="flex flex-wrap items-center gap-1.5">
              <span className="text-[10px] font-semibold text-slate-400 inline-flex items-center gap-1 mr-1">
                <Sparkles className="w-3 h-3 text-[#C81E1E] dark:text-[#E5B94C]" />
                <span>Sapaan cepat:</span>
              </span>
              {QUICK_PROMPTS.map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setDraft(q)}
                  className="text-[11px] px-2.5 py-1 rounded-lg border border-slate-200 dark:border-white/10 bg-white dark:bg-[#1E1F20] text-slate-600 dark:text-neutral-300 hover:border-[#C81E1E] dark:hover:border-[#E5B94C] cursor-pointer transition-colors"
                >
                  {q}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={draft}
                onChange={(e) => setDraft(e.target.value)}
                placeholder={`Tulis pesan sopan ke ${activeRoomLabel}...`}
                className="flex-1 h-10 px-3.5 rounded-xl border border-slate-200 dark:border-white/15 bg-white dark:bg-[#1E1F20] text-xs sm:text-sm text-[#1E293B] dark:text-white focus:outline-none focus:border-[#C81E1E] dark:focus:border-[#E5B94C]"
              />
              <button
                type="submit"
                disabled={!draft.trim()}
                className="h-10 px-4 rounded-xl bg-[#C81E1E] hover:bg-[#B01818] dark:bg-[#E5B94C] dark:hover:bg-[#D4A73A] disabled:bg-slate-200 disabled:text-slate-400 dark:disabled:bg-white/[0.08] dark:disabled:text-neutral-500 text-white dark:text-[#131314] text-xs font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                <span>Kirim</span>
              </button>
            </form>
          </div>
        </section>

        {/* Registered Members Sidebar */}
        <aside className="bg-white dark:bg-[#1E1F20] rounded-2xl border border-slate-200/80 dark:border-white/[0.08] p-4 space-y-3">
          <div className="flex items-center justify-between gap-2 pb-2.5 border-b border-slate-200/70 dark:border-white/[0.07]">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-neutral-400">
              Siswa Terdaftar ({roomMembers.length})
            </h3>
            <span className="text-[10px] text-slate-400">Klik nama untuk @sebut</span>
          </div>

          {roomMembers.length === 0 ? (
            <p className="text-xs text-slate-400 dark:text-neutral-500 py-4 text-center">
              Belum ada siswa terdaftar pada batch ini.
            </p>
          ) : (
            <div className="space-y-2 max-h-[450px] overflow-y-auto pr-1">
              {roomMembers.map((stu) => (
                <button
                  key={stu.id}
                  type="button"
                  onClick={() =>
                    setDraft((prev) =>
                      prev.trim() ? `${prev.trim()} @${stu.name} ` : `@${stu.name} `
                    )
                  }
                  className="w-full text-left rounded-xl border border-slate-200/70 dark:border-white/[0.06] bg-slate-50/70 dark:bg-[#131314] hover:border-[#C81E1E]/40 dark:hover:border-[#E5B94C]/40 p-2.5 flex items-center gap-2.5 cursor-pointer transition-colors"
                >
                  {stu.photoDataUrl ? (
                    <img
                      src={stu.photoDataUrl}
                      alt={stu.name}
                      referrerPolicy="no-referrer"
                      className="w-8 h-8 rounded-lg object-cover border border-slate-200 dark:border-white/10 shrink-0"
                    />
                  ) : (
                    <div className="w-8 h-8 rounded-lg bg-white dark:bg-[#1E1F20] border border-slate-200/80 dark:border-white/10 text-[11px] font-bold text-slate-600 dark:text-neutral-300 flex items-center justify-center shrink-0">
                      {getInitials(stu.name)}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-semibold text-[#1E293B] dark:text-white truncate">
                      {stu.name}
                    </p>
                    <p className="text-[10px] font-mono text-slate-500 dark:text-neutral-400">
                      PC-{String(stu.pcNumber).padStart(2, '0')} · Batch {stu.batch} · L{stu.level}
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </aside>
      </div>
    </div>
  );
};
