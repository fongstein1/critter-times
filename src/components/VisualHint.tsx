import React, { useState, useEffect } from 'react';
import { getTipForMode } from '../data/catalog';
import type { MathMode } from '../types';
import { Lightbulb, Sparkles } from 'lucide-react';

interface VisualHintProps {
  mathMode: MathMode;
  a: number;
  b: number;
  tableNumber: number;
  mode: 'hint' | 'teach-after-miss';
}

const DOT_PALETTE = [
  '#E86A33',
  '#3FA36C',
  '#3B82C4',
  '#E59819',
  '#D9534F',
  '#2EA89E',
];

export const VisualHint: React.FC<VisualHintProps> = ({
  mathMode,
  a,
  b,
  tableNumber,
  mode,
}) => {
  const tip = getTipForMode(mathMode, tableNumber) || getTipForMode(mathMode, a);

  // Multiplication state: counted groups
  const groups = Math.min(a, b);
  const perGroup = Math.max(a, b);
  const [countedGroups, setCountedGroups] = useState<number>(0);

  // Addition state: count-on hops from bigger addend
  const bigger = Math.max(a, b);
  const smaller = Math.min(a, b);
  const [hoppedCount, setHoppedCount] = useState<number>(0);

  useEffect(() => {
    setCountedGroups(mode === 'teach-after-miss' ? groups : 0);
    setHoppedCount(mode === 'teach-after-miss' ? smaller : 0);
  }, [mathMode, a, b, mode, groups, smaller]);

  if (mathMode === 'add') {
    const total = a + b;
    const frameCount = total <= 10 ? 1 : total <= 20 ? 2 : 3;
    const slots = Array.from({ length: frameCount * 10 }, (_, idx) => {
      if (idx < bigger) return 'first';
      if (idx < total) return 'second';
      return 'empty';
    });

    const hops = Array.from({ length: smaller }, (_, i) => bigger + i + 1);

    return (
      <div
        className={`visual-hint-box ${mode === 'teach-after-miss' ? 'is-teaching' : ''}`}
        aria-live="polite"
      >
        <div className="visual-hint-header">
          <span className="hint-badge">
            {mode === 'teach-after-miss' ? (
              <>
                <Sparkles size={15} /> Let&apos;s see why!
              </>
            ) : (
              <>
                <Lightbulb size={15} /> Ten-Frame &amp; Count-On Helper
              </>
            )}
          </span>
          <span className="hint-summary">
            Start at <strong>{bigger}</strong> (coral), then add{' '}
            <strong>{smaller}</strong> (blue)
          </span>
        </div>

        {/* Ten-Frames showing Make-a-10 visually */}
        <div className="ten-frames-row">
          {Array.from({ length: frameCount }).map((_, fIdx) => (
            <div key={fIdx} className="ten-frame" aria-label={`Ten-frame ${fIdx + 1}`}>
              {slots.slice(fIdx * 10, fIdx * 10 + 10).map((kind, sIdx) => (
                <div key={sIdx} className="ten-frame-cell">
                  {kind !== 'empty' && (
                    <span
                      className={`ten-frame-dot ${
                        kind === 'first' ? 'is-first' : 'is-second'
                      }`}
                    />
                  )}
                </div>
              ))}
            </div>
          ))}
        </div>

        {/* Count-On Hopping Stones */}
        <div className="skip-count-row">
          <span className="skip-label">Start at {bigger}, hop +{smaller}:</span>
          <div className="skip-stones">
            <span className="skip-stone is-start">{bigger}</span>
            {hops.map((val, idx) => {
              const revealed =
                mode === 'teach-after-miss' || idx < hoppedCount;
              return (
                <button
                  key={idx}
                  type="button"
                  className={`skip-stone ${revealed ? 'is-revealed' : ''}`}
                  onClick={() => setHoppedCount(idx + 1)}
                >
                  {revealed ? val : '+1'}
                </button>
              );
            })}
          </div>
        </div>

        {tip && (
          <div className="hint-tip-line">
            <strong>{tip.title}:</strong> {tip.tip}
          </div>
        )}
      </div>
    );
  }

  // Multiplication visual helper: color-coded dot groups & skip-counting
  const skipNumbers: number[] = [];
  for (let i = 1; i <= groups; i += 1) {
    skipNumbers.push(i * perGroup);
  }

  const handleGroupTap = (index: number) => {
    setCountedGroups((prev) => (prev === index + 1 ? index : index + 1));
  };

  return (
    <div
      className={`visual-hint-box ${mode === 'teach-after-miss' ? 'is-teaching' : ''}`}
      aria-live="polite"
    >
      <div className="visual-hint-header">
        <span className="hint-badge">
          {mode === 'teach-after-miss' ? (
            <>
              <Sparkles size={15} /> Let&apos;s see why!
            </>
          ) : (
            <>
              <Lightbulb size={15} /> Visual Helper
            </>
          )}
        </span>
        <span className="hint-summary">
          <strong>{groups}</strong> {groups === 1 ? 'group' : 'groups'} of{' '}
          <strong>{perGroup}</strong>
          {mode === 'hint' ? ' — tap groups to skip-count!' : ''}
        </span>
      </div>

      <div className="dot-groups-grid">
        {Array.from({ length: groups }).map((_, gIdx) => {
          const isCounted = gIdx < countedGroups;
          const color = DOT_PALETTE[gIdx % DOT_PALETTE.length];
          return (
            <button
              key={gIdx}
              type="button"
              className={`dot-tray ${isCounted ? 'is-counted' : ''}`}
              onClick={() => handleGroupTap(gIdx)}
              title={`Group ${gIdx + 1}: ${perGroup} dots`}
            >
              <div className="dots-cluster">
                {Array.from({ length: perGroup }).map((__, dIdx) => (
                  <span
                    key={dIdx}
                    className="hint-dot"
                    style={{ backgroundColor: color }}
                  />
                ))}
              </div>
              <span className="tray-count-tag">
                {isCounted ? (gIdx + 1) * perGroup : `+${perGroup}`}
              </span>
            </button>
          );
        })}
      </div>

      <div className="skip-count-row">
        <span className="skip-label">Skip count:</span>
        <div className="skip-stones">
          {skipNumbers.map((val, idx) => {
            const revealed =
              mode === 'teach-after-miss' || idx < countedGroups || idx < 2;
            return (
              <button
                key={idx}
                type="button"
                className={`skip-stone ${revealed ? 'is-revealed' : ''}`}
                onClick={() => setCountedGroups(idx + 1)}
              >
                {revealed ? val : '?'}
              </button>
            );
          })}
        </div>
      </div>

      {tip && (
        <div className="hint-tip-line">
          <strong>{tip.title}:</strong> {tip.tip}
        </div>
      )}
    </div>
  );
};
