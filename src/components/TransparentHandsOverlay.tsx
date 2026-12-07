import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  FINGER_META,
  FingerId,
  KB_HEIGHT,
  KB_WIDTH,
  KEY_COORD_MAP,
  KeyMatchInfo,
} from '../data/typingData';

interface TransparentHandsOverlayProps {
  activeKeyInfo: KeyMatchInfo | null;
  isPressing: boolean;
}

type HandFingerSlot =
  | 'L5'
  | 'L4'
  | 'L3'
  | 'L2'
  | 'L1'
  | 'R1'
  | 'R2'
  | 'R3'
  | 'R4'
  | 'R5';

interface FingerSlotConfig {
  slot: HandFingerSlot;
  fingerId: FingerId;
  hand: 'left' | 'right';
  baseX: number;
  baseY: number;
  homeX: number;
  homeY: number;
  width: number;
}

const FINGER_SLOTS: FingerSlotConfig[] = [
  {
    slot: 'L5',
    fingerId: 'left-pinky',
    hand: 'left',
    baseX: 88,
    baseY: 212,
    homeX: KEY_COORD_MAP['a'].cx,
    homeY: KEY_COORD_MAP['a'].cy,
    width: 15,
  },
  {
    slot: 'L4',
    fingerId: 'left-ring',
    hand: 'left',
    baseX: 136,
    baseY: 204,
    homeX: KEY_COORD_MAP['s'].cx,
    homeY: KEY_COORD_MAP['s'].cy,
    width: 16,
  },
  {
    slot: 'L3',
    fingerId: 'left-middle',
    hand: 'left',
    baseX: 186,
    baseY: 200,
    homeX: KEY_COORD_MAP['d'].cx,
    homeY: KEY_COORD_MAP['d'].cy,
    width: 17,
  },
  {
    slot: 'L2',
    fingerId: 'left-index',
    hand: 'left',
    baseX: 236,
    baseY: 206,
    homeX: KEY_COORD_MAP['f'].cx,
    homeY: KEY_COORD_MAP['f'].cy,
    width: 17,
  },
  {
    slot: 'L1',
    fingerId: 'thumb',
    hand: 'left',
    baseX: 248,
    baseY: 236,
    homeX: 264,
    homeY: 206,
    width: 20,
  },
  {
    slot: 'R1',
    fingerId: 'thumb',
    hand: 'right',
    baseX: 392,
    baseY: 236,
    homeX: 376,
    homeY: 206,
    width: 20,
  },
  {
    slot: 'R2',
    fingerId: 'right-index',
    hand: 'right',
    baseX: 414,
    baseY: 206,
    homeX: KEY_COORD_MAP['j'].cx,
    homeY: KEY_COORD_MAP['j'].cy,
    width: 17,
  },
  {
    slot: 'R3',
    fingerId: 'right-middle',
    hand: 'right',
    baseX: 464,
    baseY: 200,
    homeX: KEY_COORD_MAP['k'].cx,
    homeY: KEY_COORD_MAP['k'].cy,
    width: 17,
  },
  {
    slot: 'R4',
    fingerId: 'right-ring',
    hand: 'right',
    baseX: 514,
    baseY: 204,
    homeX: KEY_COORD_MAP['l'].cx,
    homeY: KEY_COORD_MAP['l'].cy,
    width: 16,
  },
  {
    slot: 'R5',
    fingerId: 'right-pinky',
    hand: 'right',
    baseX: 562,
    baseY: 212,
    homeX: KEY_COORD_MAP[';'].cx,
    homeY: KEY_COORD_MAP[';'].cy,
    width: 15,
  },
];

type PointMap = Record<HandFingerSlot, { x: number; y: number }>;

function buildHomePointMap(): PointMap {
  const map = {} as PointMap;
  for (const cfg of FINGER_SLOTS) {
    map[cfg.slot] = { x: cfg.homeX, y: cfg.homeY };
  }
  return map;
}

function getSlotForFinger(fingerId: FingerId): HandFingerSlot {
  switch (fingerId) {
    case 'left-pinky':
      return 'L5';
    case 'left-ring':
      return 'L4';
    case 'left-middle':
      return 'L3';
    case 'left-index':
      return 'L2';
    case 'thumb':
      return 'R1';
    case 'right-index':
      return 'R2';
    case 'right-middle':
      return 'R3';
    case 'right-ring':
      return 'R4';
    case 'right-pinky':
      return 'R5';
  }
}

export const TransparentHandsOverlay: React.FC<TransparentHandsOverlayProps> = ({
  activeKeyInfo,
  isPressing,
}) => {
  const [positions, setPositions] = useState<PointMap>(buildHomePointMap);
  const currentRef = useRef<PointMap>(buildHomePointMap());

  const activeMapping = useMemo(() => {
    const targets = buildHomePointMap();
    const activeSlots = new Set<HandFingerSlot>();

    if (activeKeyInfo) {
      const targetKey = KEY_COORD_MAP[activeKeyInfo.keyId];
      if (targetKey) {
        const primarySlot = getSlotForFinger(activeKeyInfo.finger);
        targets[primarySlot] = {
          x: targetKey.cx,
          y: targetKey.cy + (isPressing ? 3 : 0),
        };
        activeSlots.add(primarySlot);
      }

      if (activeKeyInfo.shiftKeyId) {
        const shiftKey = KEY_COORD_MAP[activeKeyInfo.shiftKeyId];
        if (shiftKey) {
          const shiftSlot: HandFingerSlot =
            activeKeyInfo.shiftKeyId === 'shift-left' ? 'L5' : 'R5';
          targets[shiftSlot] = {
            x: shiftKey.cx,
            y: shiftKey.cy + (isPressing ? 3 : 0),
          };
          activeSlots.add(shiftSlot);
        }
      }
    }

    return { targets, activeSlots };
  }, [activeKeyInfo, isPressing]);

  useEffect(() => {
    let rafId = 0;

    const animate = () => {
      let moved = false;
      const next = {} as PointMap;

      for (const cfg of FINGER_SLOTS) {
        const cur = currentRef.current[cfg.slot];
        const tgt = activeMapping.targets[cfg.slot];
        const dx = tgt.x - cur.x;
        const dy = tgt.y - cur.y;

        if (Math.abs(dx) > 0.35 || Math.abs(dy) > 0.35) {
          moved = true;
          next[cfg.slot] = {
            x: cur.x + dx * 0.28,
            y: cur.y + dy * 0.28,
          };
        } else {
          next[cfg.slot] = { x: tgt.x, y: tgt.y };
        }
      }

      currentRef.current = next;
      setPositions(next);

      if (moved) {
        rafId = window.requestAnimationFrame(animate);
      }
    };

    rafId = window.requestAnimationFrame(animate);
    return () => window.cancelAnimationFrame(rafId);
  }, [activeMapping]);

  return (
    <svg
      viewBox={`0 0 ${KB_WIDTH} ${KB_HEIGHT}`}
      className="absolute inset-0 w-full h-full pointer-events-none overflow-visible z-10"
      aria-hidden="true"
    >
      {/* Translucent Left Palm Silhouette */}
      <path
        d="M 74 214 C 74 195, 244 192, 250 214 L 258 242 C 258 258, 82 258, 76 240 Z"
        fill="rgba(148, 163, 184, 0.12)"
        stroke="rgba(100, 116, 139, 0.28)"
        strokeWidth="1.25"
      />

      {/* Translucent Right Palm Silhouette */}
      <path
        d="M 390 214 C 396 192, 566 195, 566 214 L 564 240 C 558 258, 382 258, 382 242 Z"
        fill="rgba(148, 163, 184, 0.12)"
        stroke="rgba(100, 116, 139, 0.28)"
        strokeWidth="1.25"
      />

      {/* 10 Animated Translucent Fingers */}
      {FINGER_SLOTS.map((cfg) => {
        const tip = positions[cfg.slot];
        const isActive = activeMapping.activeSlots.has(cfg.slot);
        const meta = FINGER_META[cfg.fingerId];

        // Gentle natural curve control point between knuckle base and key tip
        const ctrlX = (cfg.baseX + tip.x) / 2 + (cfg.hand === 'left' ? -4 : 4);
        const ctrlY = Math.min(cfg.baseY, tip.y) + Math.abs(cfg.baseY - tip.y) * 0.35;
        const pathD = `M ${cfg.baseX} ${cfg.baseY} Q ${ctrlX} ${ctrlY} ${tip.x} ${tip.y}`;

        const fillStrokeColor = isActive
          ? meta.handFillRgba
          : 'rgba(148, 163, 184, 0.16)';
        const borderColor = isActive
          ? meta.handStrokeRgba
          : 'rgba(100, 116, 139, 0.42)';

        return (
          <g key={cfg.slot}>
            {/* Active Fingertip Halo Pulse */}
            {isActive && (
              <circle
                cx={tip.x}
                cy={tip.y}
                r={isPressing ? 14 : 18}
                fill={meta.handFillRgba}
                stroke={meta.handStrokeRgba}
                strokeWidth="1.5"
                strokeDasharray="3 2"
                className="transition-all duration-100"
              />
            )}

            {/* Translucent Finger Body (keeps key labels underneath legible) */}
            <path
              d={pathD}
              fill="none"
              stroke={fillStrokeColor}
              strokeWidth={cfg.width}
              strokeLinecap="round"
            />

            {/* Subtle Finger Center Guide */}
            <path
              d={pathD}
              fill="none"
              stroke={borderColor}
              strokeWidth="1"
              strokeDasharray="2 3"
              opacity={isActive ? 0.65 : 0.3}
            />

            {/* Fingertip Glass Ring & Touch Pad */}
            <circle
              cx={tip.x}
              cy={tip.y}
              r={cfg.width * 0.48}
              fill="none"
              stroke={borderColor}
              strokeWidth={isActive ? 1.75 : 1.15}
            />
            <circle
              cx={tip.x}
              cy={tip.y}
              r={cfg.width * 0.24}
              fill={isActive ? meta.handStrokeRgba : 'rgba(148, 163, 184, 0.45)'}
              opacity={isActive ? 0.9 : 0.55}
            />
          </g>
        );
      })}
    </svg>
  );
};
