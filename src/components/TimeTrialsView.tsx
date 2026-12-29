import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Timer,
  Trophy,
  Lock,
  Play,
  RotateCcw,
  Check,
  Delete,
  Star,
  Zap,
  Users,
  User as UserIcon,
  Medal,
} from 'lucide-react';
import type {
  KidProfile,
  MathMode,
  PracticeQuestion,
  ProfilePet,
  TimeTrialScore,
} from '../types';
import {
  TIME_TRIAL_QUESTIONS,
  buildTimeTrialRound,
} from '../utils/practiceEngine';
import {
  playCorrectSound,
  playFanfareSound,
  playPersonalBestSound,
  playRetrySound,
  playSwitchSound,
  playTapSound,
  playTrialStartSound,
} from '../utils/sound';
import { AvatarSvg } from './AvatarSvg';
import { PetSvg } from './PetSvg';

interface TimeTrialsViewProps {
  mathMode: MathMode;
  profile: KidProfile;
  adoptedPets: ProfilePet[];
  isUnlocked: boolean;
  isSignedIn: boolean;
  isSaving: boolean;
  leaderboard: TimeTrialScore[];
  onGoToLastStage: () => void;
  onSaveTrialResult: (result: {
    mode: MathMode;
    correctCount: number;
    elapsedMs: number;
    starsAwarded: number;
  }) => Promise<void>;
  onSignInToSync: () => Promise<void>;
}

export function formatTimeMs(ms: number): string {
  const clamped = Math.max(0, ms);
  const totalSec = clamped / 1000;
  const mins = Math.floor(totalSec / 60);
  const secs = (totalSec % 60).toFixed(1).padStart(4, '0');
  return mins > 0 ? `${mins}:${secs}` : `${secs}s`;
}

export const TimeTrialsView: React.FC<TimeTrialsViewProps> = ({
  mathMode,
  profile,
  adoptedPets,
  isUnlocked,
  isSignedIn,
  isSaving,
  leaderboard,
  onGoToLastStage,
  onSaveTrialResult,
  onSignInToSync,
}) => {
  const opSymbol = mathMode === 'add' ? '+' : '×';
  const lastStageLabel = mathMode === 'add' ? '+12' : '12×';

  const [phase, setPhase] = useState<'ready' | 'running' | 'finished'>('ready');
  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [typedValue, setTypedValue] = useState('');
  const [correctCount, setCorrectCount] = useState(0);
  const [elapsedMs, setElapsedMs] = useState(0);
  const [flashState, setFlashState] = useState<'idle' | 'right' | 'wrong'>(
    'idle'
  );
  const [lastCorrection, setLastCorrection] = useState<string | null>(null);
  const [finalResult, setFinalResult] = useState<{
    correctCount: number;
    elapsedMs: number;
    starsAwarded: number;
    isNewBest: boolean;
  } | null>(null);
  const [boardScope, setBoardScope] = useState<'family' | 'mine'>('family');

  const startTimestampRef = useRef<number>(0);
  const advanceTimerRef = useRef<number | null>(null);

  const clearPendingAdvance = useCallback(() => {
    if (advanceTimerRef.current !== null) {
      window.clearTimeout(advanceTimerRef.current);
      advanceTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    return () => clearPendingAdvance();
  }, [clearPendingAdvance]);

  // Reset trial if mode or profile changes
  useEffect(() => {
    clearPendingAdvance();
    setPhase('ready');
    setQuestions([]);
    setQIndex(0);
    setTypedValue('');
    setCorrectCount(0);
    setElapsedMs(0);
    setFlashState('idle');
    setLastCorrection(null);
    setFinalResult(null);
  }, [mathMode, profile.profileId, clearPendingAdvance]);

  // Smooth ticking stopwatch during active run
  useEffect(() => {
    if (phase !== 'running') return;
    const id = window.setInterval(() => {
      setElapsedMs(Math.max(0, Math.round(performance.now() - startTimestampRef.current)));
    }, 100);
    return () => window.clearInterval(id);
  }, [phase]);

  const modeScores = leaderboard
    .filter((s) => s.mode === mathMode)
    .sort((a, b) => {
      if (b.correctCount !== a.correctCount) {
        return b.correctCount - a.correctCount;
      }
      return a.elapsedMs - b.elapsedMs;
    });

  const visibleScores =
    boardScope === 'mine'
      ? modeScores.filter((s) => s.profileId === profile.profileId)
      : modeScores;

  const personalBest = modeScores.find(
    (s) => s.profileId === profile.profileId
  );

  const activePet = adoptedPets.find((p) => p.speciesId === profile.activePetId);

  const startTrial = () => {
    clearPendingAdvance();
    playTrialStartSound(profile.soundEnabled);
    setQuestions(buildTimeTrialRound(mathMode));
    setQIndex(0);
    setTypedValue('');
    setCorrectCount(0);
    setElapsedMs(0);
    setFlashState('idle');
    setLastCorrection(null);
    setFinalResult(null);
    startTimestampRef.current = performance.now();
    setPhase('running');
  };

  const currentQuestion = questions[qIndex];

  const handleSubmitAnswer = useCallback(() => {
    if (
      phase !== 'running' ||
      !currentQuestion ||
      typedValue.length === 0 ||
      flashState !== 'idle'
    ) {
      return;
    }

    const guess = Number(typedValue);
    const isRight = guess === currentQuestion.answer;
    const nextCorrect = correctCount + (isRight ? 1 : 0);

    if (isRight) {
      playCorrectSound(profile.soundEnabled, nextCorrect);
      setFlashState('right');
      setLastCorrection(null);
      setCorrectCount(nextCorrect);
    } else {
      playRetrySound(profile.soundEnabled);
      setFlashState('wrong');
      setLastCorrection(
        `${currentQuestion.a} ${opSymbol} ${currentQuestion.b} = ${currentQuestion.answer}`
      );
    }

    const delayMs = isRight ? 320 : 860;
    clearPendingAdvance();
    advanceTimerRef.current = window.setTimeout(async () => {
      advanceTimerRef.current = null;
      if (qIndex + 1 < questions.length) {
        setQIndex((prev) => prev + 1);
        setTypedValue('');
        setFlashState('idle');
        setLastCorrection(null);
      } else {
        const finalMs = Math.min(
          600000,
          Math.max(1000, Math.round(performance.now() - startTimestampRef.current))
        );
        setElapsedMs(finalMs);
        setPhase('finished');
        setFlashState('idle');

        const isNewBest =
          !personalBest ||
          nextCorrect > personalBest.correctCount ||
          (nextCorrect === personalBest.correctCount &&
            finalMs < personalBest.elapsedMs);

        const starsAwarded =
          nextCorrect * 5 + 30 + (isNewBest && nextCorrect >= 7 ? 20 : 0);

        setFinalResult({
          correctCount: nextCorrect,
          elapsedMs: finalMs,
          starsAwarded,
          isNewBest,
        });

        if (isNewBest) {
          playPersonalBestSound(profile.soundEnabled);
        } else {
          playFanfareSound(profile.soundEnabled);
        }
        await onSaveTrialResult({
          mode: mathMode,
          correctCount: nextCorrect,
          elapsedMs: finalMs,
          starsAwarded,
        });
      }
    }, delayMs);
  }, [
    phase,
    currentQuestion,
    typedValue,
    flashState,
    correctCount,
    profile.soundEnabled,
    opSymbol,
    clearPendingAdvance,
    qIndex,
    questions.length,
    personalBest,
    onSaveTrialResult,
    mathMode,
  ]);

  // Physical keyboard support during active time trial
  useEffect(() => {
    if (phase !== 'running' || flashState !== 'idle') return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (
        e.target instanceof HTMLInputElement ||
        e.target instanceof HTMLTextAreaElement
      ) {
        return;
      }
      if (e.key >= '0' && e.key <= '9') {
        setTypedValue((prev) => (prev.length < 3 ? prev + e.key : prev));
      } else if (e.key === 'Backspace') {
        setTypedValue((prev) => prev.slice(0, -1));
      } else if (e.key === 'Enter' && typedValue.length > 0) {
        handleSubmitAnswer();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [phase, flashState, typedValue, handleSubmitAnswer]);

  return (
    <div className="trials-layout">
      {/* Left: Time Trial Arena */}
      <section className="math-card" aria-label="10-Question Time Trials">
        <div className="crutch-meter-bar">
          <span
            className="level-pill"
            style={{ backgroundColor: '#FEF3C7', color: '#B45309' }}
          >
            <Zap size={16} />{' '}
            {mathMode === 'add' ? 'Addition' : 'Multiplication'} Time Trials · 10
            Questions
          </span>

          {phase === 'running' && (
            <span className="trial-timer-pill" aria-live="off">
              <Timer size={18} /> {formatTimeMs(elapsedMs)}
            </span>
          )}
        </div>

        {!isUnlocked ? (
          <div className="trial-locked-card">
            <div className="trial-lock-badge">
              <Lock size={34} color="#b45309" />
            </div>
            <h2 className="summary-title">Beat the Last Stage to Unlock!</h2>
            <p className="intro-lead" style={{ maxWidth: 460 }}>
              Complete 1 round of <strong>Starlight Summit ({lastStageLabel})</strong>{' '}
              to unlock <strong>10-Question Time Trials</strong> and race for the
              top of the saved Leaderboard!
            </p>
            <button
              id="unlock-trials-go-12-btn"
              type="button"
              className="btn btn-gold"
              onClick={onGoToLastStage}
            >
              <Play size={18} /> Go Beat Starlight Summit ({lastStageLabel})
            </button>
          </div>
        ) : phase === 'ready' ? (
          <div className="round-summary-card">
            <div className="companion-stage" style={{ marginBottom: 4 }}>
              <AvatarSvg
                skin={profile.avatarSkin}
                hairStyle={profile.avatarHairStyle}
                hairColor={profile.avatarHairColor}
                hat={profile.equippedHat}
                outfit={profile.equippedOutfit}
                accessory={profile.equippedAccessory}
                background={profile.equippedBackground}
                mood="cheer"
                size={112}
              />
              {activePet && (
                <div className="buddy-mini-wrap">
                  <PetSvg
                    speciesId={activePet.speciesId}
                    mood="cheer"
                    size={76}
                    level={activePet.level}
                  />
                </div>
              )}
            </div>

            <h2 className="summary-title">Ready to Race the Clock?</h2>
            <p className="intro-lead" style={{ maxWidth: 460 }}>
              Answer <strong>10 {mathMode === 'add' ? 'addition' : 'multiplication'} questions</strong>{' '}
              from 1–12 as fast and accurately as you can. Your best runs are saved
              to the Leaderboard!
            </p>

            {personalBest && (
              <div className="milestone-strip">
                <span className="milestone-pill is-gold">
                  🏆 Personal Best: {personalBest.correctCount}/{TIME_TRIAL_QUESTIONS} in{' '}
                  {formatTimeMs(personalBest.elapsedMs)}
                </span>
              </div>
            )}

            <button
              id="start-time-trial-btn"
              type="button"
              className="btn btn-gold intro-cta-btn"
              onClick={startTrial}
            >
              <Timer size={20} /> Start 10-Question Time Trial!
            </button>
          </div>
        ) : phase === 'finished' && finalResult ? (
          <div className="round-summary-card">
            {finalResult.isNewBest && (
              <div className="confetti-burst" aria-hidden="true">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} className={`confetti-piece c-${i + 1}`} />
                ))}
              </div>
            )}
            <div className="summary-trophy-badge">
              <Trophy size={36} color="#d97706" />
            </div>
            <h2 className="summary-title">
              {finalResult.isNewBest
                ? 'New Personal Best!'
                : 'Time Trial Complete!'}
            </h2>

            {finalResult.isNewBest && (
              <div className="milestone-strip">
                <span className="milestone-pill is-gold">
                  ⚡ Fastest Record Claimed!
                </span>
              </div>
            )}

            <div className="summary-stats-row">
              <div className="summary-stat">
                <div className="summary-stat-val" style={{ color: '#257347' }}>
                  {finalResult.correctCount}/{TIME_TRIAL_QUESTIONS}
                </div>
                <div className="summary-stat-lbl">Score</div>
              </div>
              <div className="summary-stat">
                <div className="summary-stat-val" style={{ color: '#2f7ec4' }}>
                  {formatTimeMs(finalResult.elapsedMs)}
                </div>
                <div className="summary-stat-lbl">Time</div>
              </div>
              <div className="summary-stat">
                <div className="summary-stat-val" style={{ color: '#c97d0b' }}>
                  +{finalResult.starsAwarded} ⭐
                </div>
                <div className="summary-stat-lbl">Star Coins</div>
              </div>
            </div>

            {!isSignedIn ? (
              <button
                type="button"
                className="btn btn-gold"
                disabled={isSaving}
                onClick={() => onSignInToSync()}
              >
                <Star size={18} /> Sign in with Google to Save Leaderboard
              </button>
            ) : (
              <div className="saved-pill">
                ✓ Saved to Leaderboard!
              </div>
            )}

            <div className="summary-actions">
              <button
                id="retry-time-trial-btn"
                type="button"
                className="btn btn-primary"
                onClick={startTrial}
              >
                <RotateCcw size={18} /> Race Again
              </button>
            </div>
          </div>
        ) : currentQuestion ? (
          <>
            <div
              className="round-progress-track"
              aria-label={`Question ${qIndex + 1} of ${TIME_TRIAL_QUESTIONS}`}
            >
              {questions.map((q, idx) => (
                <div
                  key={q.id}
                  className={`round-pip ${
                    idx < qIndex
                      ? 'is-done'
                      : idx === qIndex
                        ? 'is-current'
                        : ''
                  }`}
                />
              ))}
            </div>

            <div className="equation-stage">
              <div
                style={{
                  fontSize: '0.86rem',
                  fontWeight: 900,
                  color: '#8a7e70',
                  marginBottom: 6,
                }}
              >
                Question {qIndex + 1} of {TIME_TRIAL_QUESTIONS} · Score:{' '}
                {correctCount}
              </div>
              <div className="equation-text">
                <span>{currentQuestion.a}</span>
                <span className="eq-op">{opSymbol}</span>
                <span>{currentQuestion.b}</span>
                <span>=</span>
                <span
                  className={`eq-blank ${
                    flashState === 'right'
                      ? 'is-correct'
                      : flashState === 'wrong'
                        ? 'is-wrong'
                        : ''
                  }`}
                >
                  {flashState === 'right'
                    ? currentQuestion.answer
                    : typedValue || '?'}
                </span>
              </div>
              {lastCorrection && (
                <div
                  style={{
                    marginTop: 10,
                    fontWeight: 900,
                    color: '#be3d2c',
                    fontSize: '1.05rem',
                  }}
                >
                  Answer: {lastCorrection}
                </div>
              )}
            </div>

            <div className="keypad-wrap">
              <div className="keypad-grid">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                  <button
                    key={digit}
                    type="button"
                    className="key-btn"
                    disabled={flashState !== 'idle'}
                    onClick={() => {
                      playTapSound(profile.soundEnabled);
                      setTypedValue((prev) =>
                        prev.length < 3 ? prev + digit : prev
                      );
                    }}
                  >
                    {digit}
                  </button>
                ))}
                <button
                  type="button"
                  className="key-btn key-btn-clear"
                  disabled={flashState !== 'idle' || typedValue.length === 0}
                  onClick={() => {
                    playTapSound(profile.soundEnabled);
                    setTypedValue((prev) => prev.slice(0, -1));
                  }}
                  aria-label="Backspace"
                >
                  <Delete size={20} />
                </button>
                <button
                  type="button"
                  className="key-btn"
                  disabled={flashState !== 'idle'}
                  onClick={() => {
                    playTapSound(profile.soundEnabled);
                    setTypedValue((prev) =>
                      prev.length < 3 ? prev + '0' : prev
                    );
                  }}
                >
                  0
                </button>
                <button
                  id="trial-keypad-go-btn"
                  type="button"
                  className="key-btn key-btn-go"
                  disabled={flashState !== 'idle' || typedValue.length === 0}
                  onClick={handleSubmitAnswer}
                >
                  <Check size={20} /> Go
                </button>
              </div>
            </div>
          </>
        ) : null}
      </section>

      {/* Right: Saved Leaderboard */}
      <aside className="leaderboard-card" aria-label="Time Trials Leaderboard">
        <div className="leaderboard-head">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Trophy size={22} color="#f5a623" />
            <h2 className="section-title" style={{ fontSize: '1.35rem' }}>
              {mathMode === 'add' ? 'Addition' : 'Multiplication'} Leaderboard
            </h2>
          </div>

          <div className="leaderboard-scope-row">
            <button
              type="button"
              className={`wardrobe-chip ${boardScope === 'family' ? 'is-equipped' : ''}`}
              onClick={() => {
                playSwitchSound(profile.soundEnabled);
                setBoardScope('family');
              }}
            >
              <Users size={13} /> All Profiles
            </button>
            <button
              type="button"
              className={`wardrobe-chip ${boardScope === 'mine' ? 'is-equipped' : ''}`}
              onClick={() => {
                playSwitchSound(profile.soundEnabled);
                setBoardScope('mine');
              }}
            >
              <UserIcon size={13} /> {profile.displayName}
            </button>
          </div>
        </div>

        <p
          style={{
            margin: '4px 0 14px',
            fontSize: '0.84rem',
            fontWeight: 700,
            color: '#63574a',
          }}
        >
          Ranked by highest score out of 10, then fastest time!
        </p>

        {visibleScores.length === 0 ? (
          <div className="leaderboard-empty">
            <Medal size={34} color="#c97d0b" />
            <p style={{ margin: '6px 0 0', fontWeight: 700, color: '#63574a' }}>
              No saved runs yet — finish a 10-question Time Trial to claim the
              #1 spot!
            </p>
          </div>
        ) : (
          <ol className="leaderboard-list">
            {visibleScores.slice(0, 12).map((entry, idx) => {
              const rank = idx + 1;
              const isMe = entry.profileId === profile.profileId;
              return (
                <li
                  key={entry.id || `${entry.profileId}-${idx}`}
                  className={`leaderboard-row ${rank <= 3 ? `rank-${rank}` : ''} ${
                    isMe ? 'is-me' : ''
                  }`}
                >
                  <span className="rank-badge">
                    {rank === 1
                      ? '🥇'
                      : rank === 2
                        ? '🥈'
                        : rank === 3
                          ? '🥉'
                          : `#${rank}`}
                  </span>
                  <div className="lb-player">
                    <strong>{entry.playerName}</strong>
                    <span className="lb-score">
                      {entry.correctCount}/{entry.totalQuestions} right
                    </span>
                  </div>
                  <span className="lb-time">
                    {formatTimeMs(entry.elapsedMs)}
                  </span>
                </li>
              );
            })}
          </ol>
        )}
      </aside>
    </div>
  );
};
