import React, { useEffect, useMemo, useState } from 'react';
import {
  AlignCenter,
  AlignLeft,
  AlignRight,
  Bold,
  ChevronDown,
  DollarSign,
  Eye,
  FileSpreadsheet,
  Grid3x3,
  Italic,
  Lock,
  Menu,
  PaintBucket,
  Percent,
  Plus,
  Printer,
  Redo2,
  Sigma,
  Sparkles,
  Undo2,
  WrapText,
} from 'lucide-react';

export type SheetCellFormatTag =
  | 'Bold'
  | 'Italic'
  | 'Fill'
  | 'All Borders'
  | 'Date'
  | 'Time'
  | 'Currency Rp'
  | 'Wrap'
  | 'Align Center'
  | 'Align Right';

export interface SampleSheetCell {
  row: number; // 1-indexed
  col: number; // 0-indexed (0 = A)
  displayValue: string;
  formula?: string;
  note?: string;
  formatTags?: SheetCellFormatTag[];
  bold?: boolean;
  italic?: boolean;
  headerFill?: boolean;
  align?: 'left' | 'center' | 'right';
  highlightFormula?: boolean;
}

export interface SampleSheetTab {
  id: string;
  name: string;
  colCount: number;
  rowCount: number;
  colWidths?: Record<number, number>;
  initialSelected?: { row: number; col: number };
  cells: SampleSheetCell[];
  visualSummaryNote?: string;
}

export interface GoogleSheetsSampleWorkbook {
  fileName: string;
  subtitle: string;
  tabs: SampleSheetTab[];
}

function colIndexToLetter(col: number): string {
  return String.fromCharCode(65 + col);
}

interface GoogleSheetsSampleViewerProps {
  workbook: GoogleSheetsSampleWorkbook;
}

/**
 * Interactive 100%-authentic Google Sheets preview.
 * Students click any cell to inspect its formula in the `fx` bar and active toolbar states,
 * while copy/selection on the `fx` bar is disabled so students type & imitate formulas themselves.
 */
export const GoogleSheetsSampleViewer: React.FC<GoogleSheetsSampleViewerProps> = ({
  workbook,
}) => {
  const [activeTabId, setActiveTabId] = useState<string>(
    workbook.tabs[0]?.id ?? ''
  );

  const activeTab = useMemo(
    () => workbook.tabs.find((t) => t.id === activeTabId) ?? workbook.tabs[0],
    [workbook.tabs, activeTabId]
  );

  const [selectedCell, setSelectedCell] = useState<{ row: number; col: number }>(
    activeTab?.initialSelected ?? { row: 2, col: 1 }
  );

  useEffect(() => {
    const firstTab = workbook.tabs[0];
    if (firstTab) {
      setActiveTabId(firstTab.id);
      setSelectedCell(firstTab.initialSelected ?? { row: 2, col: 1 });
    }
  }, [workbook.fileName]);

  const handleSelectTab = (tab: SampleSheetTab) => {
    setActiveTabId(tab.id);
    setSelectedCell(tab.initialSelected ?? { row: 2, col: 1 });
  };

  const cellMap = useMemo(() => {
    const map = new Map<string, SampleSheetCell>();
    for (const c of activeTab?.cells ?? []) {
      map.set(`${c.row}:${c.col}`, c);
    }
    return map;
  }, [activeTab]);

  const currentCell = cellMap.get(`${selectedCell.row}:${selectedCell.col}`);
  const cellAddress = `${colIndexToLetter(selectedCell.col)}${selectedCell.row}`;
  const fxText = currentCell?.formula ?? currentCell?.displayValue ?? '';
  const activeTags = currentCell?.formatTags ?? [];

  const isBoldActive = Boolean(currentCell?.bold || activeTags.includes('Bold'));
  const isItalicActive = Boolean(currentCell?.italic || activeTags.includes('Italic'));
  const isFillActive = Boolean(currentCell?.headerFill || activeTags.includes('Fill'));
  const isCurrencyActive = activeTags.includes('Currency Rp');
  const isWrapActive = activeTags.includes('Wrap');
  const activeAlign =
    currentCell?.align ??
    (activeTags.includes('Align Center')
      ? 'center'
      : activeTags.includes('Align Right')
        ? 'right'
        : 'left');

  const formulaCells = useMemo(
    () => (activeTab?.cells ?? []).filter((c) => Boolean(c.formula)),
    [activeTab]
  );

  const preventCopy = (e: React.ClipboardEvent | React.MouseEvent) => {
    e.preventDefault();
  };

  if (!activeTab) return null;

  return (
    <div className="rounded-xl border border-[#DADCE0] bg-[#F9FBFD] text-[#1F1F1F] overflow-hidden shadow-sm select-none">
      {/* 1. Google Sheets Top App Header */}
      <div className="px-3 py-2 bg-[#F9FBFD] border-b border-[#E1E3E1] flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="w-8 h-8 rounded-lg bg-[#0F9D58] text-white flex items-center justify-center shrink-0 shadow-2xs">
            <FileSpreadsheet className="w-4 h-4" />
          </div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-[13px] font-medium text-[#1F1F1F] truncate">
                {workbook.fileName}
              </span>
              <span className="px-2 py-0.5 rounded-full bg-[#E8F0FE] text-[#1967D2] text-[10px] font-semibold inline-flex items-center gap-1">
                <Eye className="w-3 h-3" />
                <span>Sample Identik · Klik Sel &amp; Lihat fx</span>
              </span>
            </div>
            <div className="flex items-center gap-2.5 text-[11px] text-[#444746] overflow-x-auto whitespace-nowrap">
              <span>File</span>
              <span>Edit</span>
              <span>View</span>
              <span>Insert</span>
              <span className="font-semibold text-[#0F9D58]">Format</span>
              <span>Data</span>
              <span>Tools</span>
              <span>Help</span>
            </div>
          </div>
        </div>

        <div className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FEF7E0] border border-[#F9AB00]/40 text-[#B06000] text-[10px] font-semibold">
          <Lock className="w-3 h-3" />
          <span>Mode Lihat &amp; Ketik Sendiri (Anti-Salin)</span>
        </div>
      </div>

      {/* 2. Authentic Google Sheets Toolbar (Highlights Active Cell Formatting) */}
      <div className="px-2.5 py-1.5 bg-[#EDF2FA] border-b border-[#E1E3E1] flex flex-wrap items-center gap-1 text-[#444746] text-[11px]">
        <span className="p-1 rounded hover:bg-black/5" title="Undo"><Undo2 className="w-3.5 h-3.5" /></span>
        <span className="p-1 rounded hover:bg-black/5" title="Redo"><Redo2 className="w-3.5 h-3.5" /></span>
        <span className="p-1 rounded hover:bg-black/5" title="Print"><Printer className="w-3.5 h-3.5" /></span>
        <span className="h-4 w-px bg-[#C7C7C7] mx-0.5" />

        <span
          className={`px-1.5 py-0.5 rounded font-semibold inline-flex items-center gap-0.5 ${
            isCurrencyActive ? 'bg-[#D3E3FD] text-[#0B57D0]' : ''
          }`}
          title="Format as Currency (Rp)"
        >
          <DollarSign className="w-3 h-3" />
          <span className="text-[10px]">Rp</span>
        </span>
        <span className="p-1 rounded" title="Percent"><Percent className="w-3.5 h-3.5" /></span>
        <span className="px-1.5 py-0.5 rounded text-[10px] font-medium inline-flex items-center gap-0.5 border border-transparent">
          <span>123</span>
          <ChevronDown className="w-3 h-3" />
        </span>

        <span className="h-4 w-px bg-[#C7C7C7] mx-0.5" />
        <span className="px-2 py-0.5 rounded bg-white/70 border border-[#DADCE0] text-[10px] inline-flex items-center gap-1">
          <span>Arial</span>
          <ChevronDown className="w-2.5 h-2.5" />
        </span>
        <span className="px-1.5 py-0.5 rounded bg-white/70 border border-[#DADCE0] text-[10px] font-mono">
          10
        </span>

        <span className="h-4 w-px bg-[#C7C7C7] mx-0.5" />
        <span
          className={`p-1 rounded ${
            isBoldActive ? 'bg-[#D3E3FD] text-[#0B57D0]' : ''
          }`}
          title="Bold (Ctrl+B)"
        >
          <Bold className="w-3.5 h-3.5" />
        </span>
        <span
          className={`p-1 rounded ${
            isItalicActive ? 'bg-[#D3E3FD] text-[#0B57D0]' : ''
          }`}
          title="Italic (Ctrl+I)"
        >
          <Italic className="w-3.5 h-3.5" />
        </span>
        <span
          className={`p-1 rounded ${
            isFillActive ? 'bg-[#D3E3FD] text-[#0B57D0]' : ''
          }`}
          title="Fill Color"
        >
          <PaintBucket className="w-3.5 h-3.5" />
        </span>
        <span
          className={`p-1 rounded ${
            activeTags.includes('All Borders') ? 'bg-[#D3E3FD] text-[#0B57D0]' : ''
          }`}
          title="Borders (All Borders)"
        >
          <Grid3x3 className="w-3.5 h-3.5" />
        </span>

        <span className="h-4 w-px bg-[#C7C7C7] mx-0.5" />
        <span
          className={`p-1 rounded ${
            activeAlign === 'left'
              ? 'bg-[#D3E3FD] text-[#0B57D0]'
              : ''
          }`}
          title="Align"
        >
          {activeAlign === 'center' ? (
            <AlignCenter className="w-3.5 h-3.5" />
          ) : activeAlign === 'right' ? (
            <AlignRight className="w-3.5 h-3.5" />
          ) : (
            <AlignLeft className="w-3.5 h-3.5" />
          )}
        </span>
        <span
          className={`p-1 rounded ${
            isWrapActive ? 'bg-[#D3E3FD] text-[#0B57D0]' : ''
          }`}
          title="Text Wrapping"
        >
          <WrapText className="w-3.5 h-3.5" />
        </span>
        <span
          className={`p-1 rounded ${
            currentCell?.formula ? 'bg-[#D3E3FD] text-[#0B57D0]' : ''
          }`}
          title="Functions (fx)"
        >
          <Sigma className="w-3.5 h-3.5" />
        </span>
      </div>

      {/* 3. Authentic Google Sheets Formula Bar (Name Box | fx | Anti-Copy Formula) */}
      <div className="flex items-stretch bg-white border-b border-[#DADCE0] text-xs">
        <div
          aria-label="Active cell address"
          className="w-16 px-2.5 py-1.5 border-r border-[#DADCE0] font-mono font-semibold text-[11px] text-[#1F1F1F] flex items-center justify-between bg-white shrink-0"
        >
          <span>{cellAddress}</span>
          <ChevronDown className="w-3 h-3 text-[#5F6368]" />
        </div>
        <div className="px-2.5 py-1.5 border-r border-[#E8EAED] flex items-center justify-center bg-white shrink-0">
          <span className="font-serif italic font-bold text-[13px] text-[#5F6368]">
            fx
          </span>
        </div>
        <div
          onCopy={preventCopy}
          onCut={preventCopy}
          onContextMenu={preventCopy}
          aria-label="Formula bar fx read-only"
          className="flex-1 px-3 py-1.5 font-mono text-[12px] flex items-center justify-between gap-2 overflow-x-auto whitespace-nowrap bg-white select-none"
        >
          <span
            className={
              currentCell?.formula
                ? 'font-bold text-[#0F9D58]'
                : 'text-[#1F1F1F]'
            }
          >
            {fxText || '(Sel kosong)'}
          </span>
          {currentCell?.formula && (
            <span className="px-2 py-0.5 rounded bg-[#E6F4EA] text-[#137333] text-[10px] font-sans font-semibold shrink-0">
              Ketik rumus ini di Google Sheets
            </span>
          )}
        </div>
      </div>

      {/* Quick clickable formula cells jump bar */}
      {formulaCells.length > 0 && (
        <div className="px-3 py-1.5 bg-[#F8F9FA] border-b border-[#E1E3E1] flex flex-wrap items-center gap-1.5 text-[10px]">
          <span className="font-semibold text-[#5F6368] inline-flex items-center gap-1">
            <Sparkles className="w-3 h-3 text-[#1A73E8]" />
            <span>Klik sel ber-rumus untuk lihat fx:</span>
          </span>
          {formulaCells.map((fc) => {
            const addr = `${colIndexToLetter(fc.col)}${fc.row}`;
            const isSel =
              selectedCell.row === fc.row && selectedCell.col === fc.col;
            return (
              <button
                key={`jump-${activeTab.id}-${addr}`}
                type="button"
                onClick={() => setSelectedCell({ row: fc.row, col: fc.col })}
                className={`px-2 py-0.5 rounded font-mono font-bold transition-colors cursor-pointer ${
                  isSel
                    ? 'bg-[#1A73E8] text-white'
                    : 'bg-white border border-[#DADCE0] text-[#1967D2] hover:bg-[#E8F0FE]'
                }`}
              >
                {addr}
              </button>
            );
          })}
        </div>
      )}

      {/* 4. Spreadsheet Grid (A, B, C... & 1, 2, 3...) */}
      <div className="overflow-x-auto bg-white">
        <table className="w-full border-collapse text-[11px] font-sans">
          <thead>
            <tr className="bg-[#F8F9FA]">
              <th className="w-10 min-w-[40px] h-6 border-b border-r border-[#C4C7C5] bg-[#F8F9FA]" />
              {Array.from({ length: activeTab.colCount }, (_, cIdx) => {
                const isColSelected = selectedCell.col === cIdx;
                const widthPx = activeTab.colWidths?.[cIdx] ?? 120;
                return (
                  <th
                    key={`col-${cIdx}`}
                    style={{ minWidth: widthPx }}
                    className={`h-6 px-2 border-b border-r border-[#C4C7C5] text-center font-medium text-[11px] ${
                      isColSelected
                        ? 'bg-[#D3E3FD] text-[#0B57D0] font-bold'
                        : 'bg-[#F8F9FA] text-[#444746]'
                    }`}
                  >
                    {colIndexToLetter(cIdx)}
                  </th>
                );
              })}
            </tr>
          </thead>
          <tbody>
            {Array.from({ length: activeTab.rowCount }, (_, rOffset) => {
              const rNum = rOffset + 1;
              const isRowSelected = selectedCell.row === rNum;
              return (
                <tr key={`row-${rNum}`}>
                  <td
                    className={`w-10 min-w-[40px] h-7 px-1.5 border-b border-r border-[#C4C7C5] text-center font-mono text-[10px] ${
                      isRowSelected
                        ? 'bg-[#D3E3FD] text-[#0B57D0] font-bold'
                        : 'bg-[#F8F9FA] text-[#444746]'
                    }`}
                  >
                    {rNum}
                  </td>
                  {Array.from({ length: activeTab.colCount }, (_, cIdx) => {
                    const cell = cellMap.get(`${rNum}:${cIdx}`);
                    const isSelected =
                      selectedCell.row === rNum && selectedCell.col === cIdx;
                    const alignClass =
                      cell?.align === 'center'
                        ? 'text-center'
                        : cell?.align === 'right'
                          ? 'text-right'
                          : 'text-left';
                    const hasAllBorders =
                      cell?.formatTags?.includes('All Borders') ||
                      Boolean(cell?.headerFill);
                    return (
                      <td
                        key={`cell-${rNum}-${cIdx}`}
                        onClick={() =>
                          setSelectedCell({ row: rNum, col: cIdx })
                        }
                        className={`relative h-7 px-2 py-1 cursor-pointer transition-colors ${alignClass} ${
                          cell?.headerFill
                            ? 'bg-[#D9EAD3] text-[#134F5C]'
                            : cell?.formula || cell?.highlightFormula
                              ? 'bg-[#F4FBF7]'
                              : 'bg-white'
                        } ${cell?.bold ? 'font-bold' : ''} ${
                          cell?.italic ? 'italic text-[#5F6368]' : 'text-[#1F1F1F]'
                        } ${
                          hasAllBorders
                            ? 'border border-[#7F8C8D]'
                            : 'border-b border-r border-[#E2E3E3]'
                        } ${
                          isSelected
                            ? 'outline-2 outline-[#1A73E8] -outline-offset-2 z-10'
                            : 'hover:bg-[#F1F3F4]'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-1">
                          <span className="flex-1 truncate">
                            {cell?.displayValue ?? ''}
                          </span>
                          {cell?.formula && (
                            <span
                              title="Sel berisi rumus — klik untuk melihat fx"
                              className="px-1 rounded bg-[#E6F4EA] text-[#137333] font-serif italic font-bold text-[9px] shrink-0"
                            >
                              fx
                            </span>
                          )}
                        </div>
                        {isSelected && (
                          <span
                            aria-hidden="true"
                            className="absolute -bottom-[3px] -right-[3px] w-2 h-2 bg-[#1A73E8] border border-white"
                          />
                        )}
                      </td>
                    );
                  })}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* 5. Selected Cell Coaching Strip (Shows Active Toolbar Formats + Note) */}
      <div className="px-3 py-2 bg-[#F8F9FA] border-t border-[#E1E3E1] flex flex-wrap items-center justify-between gap-2 text-[11px]">
        <div className="text-[#3C4043]">
          <strong className="text-[#1967D2] font-mono">Sel {cellAddress}:</strong>{' '}
          {currentCell?.note ??
            (currentCell?.formula
              ? 'Lihat rumus di bar fx di atas, lalu ketikkan secara manual di sel yang sama pada Google Sheets kamu.'
              : 'Klik sel bertanda fx (hijau) untuk melihat dan meniru rumusnya.')}
        </div>
        {activeTags.length > 0 && (
          <div className="flex flex-wrap items-center gap-1">
            {activeTags.map((tag) => (
              <span
                key={`tag-${tag}`}
                className="px-2 py-0.5 rounded-full bg-white border border-[#DADCE0] text-[10px] font-semibold text-[#1967D2]"
              >
                {tag}
              </span>
            ))}
          </div>
        )}
      </div>

      {activeTab.visualSummaryNote && (
        <div className="px-3 py-1.5 bg-[#E8F0FE] border-t border-[#D2E3FC] text-[11px] text-[#174EA6]">
          {activeTab.visualSummaryNote}
        </div>
      )}

      {/* 6. Authentic Google Sheets Bottom Sheet Tabs */}
      <div className="px-2 py-1.5 bg-[#F1F3F4] border-t border-[#DADCE0] flex items-center gap-1.5 overflow-x-auto text-[11px]">
        <span className="p-1 text-[#5F6368]" title="Add sheet"><Plus className="w-3.5 h-3.5" /></span>
        <span className="p-1 text-[#5F6368]" title="All sheets"><Menu className="w-3.5 h-3.5" /></span>
        {workbook.tabs.map((tab) => {
          const isActive = tab.id === activeTab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => handleSelectTab(tab)}
              className={`px-3 py-1 rounded-t-md font-medium whitespace-nowrap transition-colors cursor-pointer ${
                isActive
                  ? 'bg-white text-[#0F9D58] font-bold border-b-2 border-[#0F9D58] shadow-2xs'
                  : 'text-[#444746] hover:bg-black/5'
              }`}
            >
              {tab.name}
            </button>
          );
        })}
      </div>
    </div>
  );
};
