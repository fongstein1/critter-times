import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Lightbulb,
  Sparkles,
  Check,
  Delete,
  ArrowRight,
  RotateCcw,
  Crown,
  Shuffle,
  Star,
  Award,
  ShoppingBag,
  Zap,
  SearchCheck,
  Timer,
} from 'lucide-react';
import type {
  AnswerEvent,
  KidProfile,
  MasteryLevel,
  MathMode,
  PracticeQuestion,
  ProfilePet,
  RoundOutcome,
  SkillProgress,
} from '../types';
import {
  MASTERY_LEVELS,
  MAX_STAR_ROUNDS_PER_CATEGORY,
  PET_SPECIES,
  createDefaultSkillProgress,
  getDetectiveClueForGuess,
  getShortcutForMode,
} from '../data/catalog';
import {
  QUESTIONS_PER_ROUND,
  buildPracticeRound,
  getNextCrutchGoalText,
  skillProgressKey,
} from '../utils/practiceEngine';
import {
  playCorrectSound,
  playFanfareSound,
  playLevelUpSound,
  playRetrySound,
  playTapSound,
} from '../utils/sound';
import { AvatarSvg } from './AvatarSvg';
import { PetSvg } from './PetSvg';
import { VisualHint } from './VisualHint';

interface PracticeArenaProps {
  mathMode: MathMode;
  profile: KidProfile;
  progressMap: Record<string, SkillProgress>;
  adoptedPets: ProfilePet[];
  selectedTable: number;
  isSignedIn: boolean;
  isSaving: boolean;
  onSelectTable: (table: number) => void;
  onAnswerRecorded: (event: AnswerEvent) => Promise<{
    newMasteryLevel: MasteryLevel;
    leveledUp: boolean;
  }>;
  onRoundFinished: (outcome: RoundOutcome) => Promise<void>;
  onSignInToSync: () => Promise<void>;
  onOpenShop: () => void;
  onOpenTimeTrials: () => void;
}

const CHEER_LINES = [
  'Awesome job! Keep going!',
  'Boom! Your math brain is glowing!',
  'Super star thinking!',
  'Way to go, Math Explorer!',
  'You made that look easy!',
];

export const PracticeArena: React.FC<PracticeArenaProps> = ({
  mathMode,
  profile,
  progressMap,
  adoptedPets,
  selectedTable,
  isSignedIn,
  isSaving,
  onSelectTable,
  onAnswerRecorded,
  onRoundFinished,
  onSignInToSync,
  onOpenShop,
  onOpenTimeTrials,
}) => {
  const opSymbol = mathMode === 'add' ? '+' : '×';
  const formatTable = (n: number) => (mathMode === 'add' ? `+${n}` : `${n}×`);

  const currentProgress: SkillProgress =
    selectedTable === 0
      ? {
          ownerId: profile.ownerId,
          profileId: profile.profileId,
          mode: mathMode,
          tableNumber: 1,
          masteryLevel: 2,
          correctCount: 0,
          attemptCount: 0,
          cleanStreak: 0,
          roundsCompleted: 0,
          factScores: {},
        }
      : progressMap[skillProgressKey(mathMode, selectedTable)] ||
        createDefaultSkillProgress(
          mathMode,
          selectedTable,
          profile.ownerId,
          profile.profileId
        );

  const [roundLevel, setRoundLevel] = useState<MasteryLevel>(
    selectedTable === 0 ? 2 : currentProgress.masteryLevel
  );
  const levelConfig = MASTERY_LEVELS[roundLevel];

  const [questions, setQuestions] = useState<PracticeQuestion[]>([]);
  const [qIndex, setQIndex] = useState(0);
  const [hintOpen, setHintOpen] = useState(levelConfig.autoOpenHint);
  const [usedHintOnCurrent, setUsedHintOnCurrent] = useState(false);
  const [missedCurrent, setMissedCurrent] = useState(false);
  const [typedValue, setTypedValue] = useState('');
  const [selectedWrongChoice, setSelectedWrongChoice] = useState<number | null>(
    null
  );
  const [detectiveClue, setDetectiveClue] = useState<string | null>(null);
  const [status, setStatus] = useState<'answering' | 'correct' | 'wrong'>(
    'answering'
  );
  const [floatingReward, setFloatingReward] = useState<string | null>(null);
  const [speechText, setSpeechText] = useState<string>(
    'Pick a table and earn Star Coins for pets & cool outfits!'
  );

  // Per-round summary tracking (actual stars & mastery save immediately per answer!)
  const [roundCorrectFirstTry, setRoundCorrectFirstTry] = useState(0);
  const [roundHintsUsed, setRoundHintsUsed] = useState(0);
  const [roundStars, setRoundStars] = useState(0);
  const [roundStreak, setRoundStreak] = useState(0);
  const [bestRoundStreak, setBestRoundStreak] = useState(0);
  const [leveledUpInRound, setLeveledUpInRound] = useState(false);
  const [latestMasteryLevel, setLatestMasteryLevel] =
    useState<MasteryLevel>(roundLevel);
  const [roundIsStarCapped, setRoundIsStarCapped] = useState(false);
  const [pendingOutcome, setPendingOutcome] = useState<RoundOutcome | null>(
    null
  );

  const activePet = adoptedPets.find((p) => p.speciesId === profile.activePetId);
  const activePetMeta = activePet
    ? PET_SPECIES.find((s) => s.id === activePet.speciesId)
    : null;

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

  const startFreshRound = useCallback(
    (mode: MathMode, tableNum: number, levelOverride?: MasteryLevel) => {
      clearPendingAdvance();
      const prog =
        tableNum === 0
          ? undefined
          : progressMap[skillProgressKey(mode, tableNum)] ||
            createDefaultSkillProgress(mode, tableNum);
      const lvl: MasteryLevel =
        levelOverride ?? (tableNum === 0 ? 2 : prog?.masteryLevel ?? 1);
      const cfg = MASTERY_LEVELS[lvl];
      const capped =
        tableNum > 0 && (prog?.roundsCompleted ?? 0) >= MAX_STAR_ROUNDS_PER_CATEGORY;

      setRoundLevel(lvl);
      setLatestMasteryLevel(lvl);
      setLeveledUpInRound(false);
      setRoundIsStarCapped(capped);
      setQuestions(buildPracticeRound(mode, tableNum, progressMap, lvl));
      setQIndex(0);
      setHintOpen(cfg.autoOpenHint);
      setUsedHintOnCurrent(cfg.autoOpenHint);
      setMissedCurrent(false);
      setTypedValue('');
      setSelectedWrongChoice(null);
      setDetectiveClue(null);
      setStatus('answering');
      setFloatingReward(null);
      setRoundCorrectFirstTry(0);
      setRoundHintsUsed(0);
      setRoundStars(0);
      setRoundStreak(0);
      setBestRoundStreak(0);
      setPendingOutcome(null);
      const tblLabel = mode === 'add' ? `+${tableNum}` : `${tableNum}×`;
      setSpeechText(
        tableNum === 0
          ? `Grand Mix ${mode === 'add' ? 'Addition' : 'Multiplication'}! Every right answer saves right away!`
          : capped
            ? `You already earned the Giant Star on ${tblLabel}! Great for review — pick another table to earn more Star Coins!`
            : `Let’s practice ${tblLabel}! ${cfg.shortLabel} mode is ready.`
      );
    },
    [progressMap, clearPendingAdvance]
  );

  // Start a fresh round when mode, selectedTable, or active profile changes
  useEffect(() => {
    startFreshRound(mathMode, selectedTable);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mathMode, selectedTable, profile.profileId]);

  const currentQuestion = questions[qIndex];

  const handleAnswerSubmit = useCallback(
    (numericGuess: number) => {
      if (!currentQuestion || status === 'correct' || pendingOutcome) return;

      const isRight = numericGuess === currentQuestion.answer;
      const partnerNumber =
        currentQuestion.a === currentQuestion.tableNumber
          ? currentQuestion.b
          : currentQuestion.a;

      if (isRight) {
        const cleanThisQuestion = !usedHintOnCurrent && !missedCurrent;
        const nextStreak = cleanThisQuestion ? roundStreak + 1 : 0;
        playCorrectSound(profile.soundEnabled, Math.max(1, nextStreak));
        setStatus('correct');
        setSelectedWrongChoice(null);
        setDetectiveClue(null);

        const streakBonus = nextStreak >= 3 ? 5 : 0;
        const earned = roundIsStarCapped
          ? 0
          : (usedHintOnCurrent ? levelConfig.hintStars : levelConfig.cleanStars) +
            streakBonus;

        setFloatingReward(
          roundIsStarCapped
            ? '✓ Great review!'
            : streakBonus > 0
              ? `+${earned} ⭐ Streak!`
              : `+${earned} ⭐`
        );
        setRoundStars((prev) => prev + earned);
        setRoundStreak(nextStreak);
        const nextBestStreak = Math.max(bestRoundStreak, nextStreak);
        setBestRoundStreak(nextBestStreak);

        const nextCorrectFirst = roundCorrectFirstTry + (missedCurrent ? 0 : 1);
        if (!missedCurrent) {
          setRoundCorrectFirstTry(nextCorrectFirst);
        }
        const countedPeek = usedHintOnCurrent && !levelConfig.autoOpenHint;
        const nextHintsUsed = roundHintsUsed + (countedPeek ? 1 : 0);
        if (countedPeek) {
          setRoundHintsUsed(nextHintsUsed);
        }

        // Save THIS answer immediately (persists across tabs, tables, and refreshes!)
        const answerPromise = onAnswerRecorded({
          mode: mathMode,
          tableNumber: currentQuestion.tableNumber,
          partnerNumber,
          correctFirstTry: !missedCurrent,
          usedHint: usedHintOnCurrent && roundLevel >= 2,
          starsEarned: earned,
          newRoundStreak: nextStreak,
          isGrandMix: selectedTable === 0,
        });

        let updatedLvl = latestMasteryLevel;
        let didLevelUp = leveledUpInRound;
        answerPromise.then((res) => {
          updatedLvl = res.newMasteryLevel;
          if (res.leveledUp) {
            didLevelUp = true;
            setLeveledUpInRound(true);
            setLatestMasteryLevel(res.newMasteryLevel);
          }
        });

        const cheer = activePetMeta
          ? `${activePet?.nickname || activePetMeta.name}: "${activePetMeta.cheerLine}"`
          : CHEER_LINES[Math.floor(Math.random() * CHEER_LINES.length)];
        setSpeechText(cheer);

        clearPendingAdvance();
        advanceTimerRef.current = window.setTimeout(async () => {
          advanceTimerRef.current = null;
          const latestRes = await answerPromise;
          if (latestRes.leveledUp) {
            didLevelUp = true;
            updatedLvl = latestRes.newMasteryLevel;
          } else if (selectedTable > 0) {
            updatedLvl = latestRes.newMasteryLevel;
          }

          if (qIndex + 1 < questions.length) {
            setQIndex((prev) => prev + 1);
            setStatus('answering');
            setTypedValue('');
            setMissedCurrent(false);
            setSelectedWrongChoice(null);
            setDetectiveClue(null);
            setFloatingReward(null);
            setHintOpen(levelConfig.autoOpenHint);
            setUsedHintOnCurrent(levelConfig.autoOpenHint);
          } else {
            const roundBonus = roundIsStarCapped ? 0 : 20;
            const totalRoundStars = roundStars + earned + roundBonus;
            const outcome: RoundOutcome = {
              mode: mathMode,
              tableNumber: selectedTable,
              masteryLevelAtStart: roundLevel,
              newMasteryLevel: selectedTable === 0 ? 2 : updatedLvl,
              leveledUp: selectedTable > 0 && didLevelUp,
              correctAnswers: nextCorrectFirst,
              totalQuestions: questions.length,
              hintsUsed: nextHintsUsed,
              starsEarned: totalRoundStars,
              roundBonusStars: roundBonus,
              streakBestInRound: nextBestStreak,
            };

            if (outcome.leveledUp) {
              playLevelUpSound(profile.soundEnabled);
            } else {
              playFanfareSound(profile.soundEnabled);
            }
            setPendingOutcome(outcome);
            setSpeechText(
              roundIsStarCapped
                ? `Awesome review! You already collected all 5 rounds of Star Coins on ${formatTable(selectedTable)} — try another table for more!`
                : outcome.leveledUp
                  ? `LEVEL UP! You unlocked ${MASTERY_LEVELS[outcome.newMasteryLevel].shortLabel} and a new math shortcut!`
                  : `Round complete! Check out your ${selectedTable === 0 ? 'Grand Mix' : formatTable(selectedTable)} shortcut & self-check!`
            );
            await onRoundFinished(outcome);
          }
        }, 720);
      } else {
        playRetrySound(profile.soundEnabled);
        setStatus('wrong');
        setMissedCurrent(true);
        setSelectedWrongChoice(numericGuess);
        setRoundStreak(0);
        setTypedValue('');
        const clue = getDetectiveClueForGuess(
          mathMode,
          currentQuestion.a,
          currentQuestion.b,
          numericGuess
        );
        setDetectiveClue(clue);
        setSpeechText(
          clue ||
            (mathMode === 'add'
              ? `Almost! Count on from ${Math.max(currentQuestion.a, currentQuestion.b)} using the Ten-Frame!`
              : `Almost! Take a peek at the groups of ${Math.max(currentQuestion.a, currentQuestion.b)} and try again.`)
        );
      }
    },
    [
      currentQuestion,
      status,
      pendingOutcome,
      profile.soundEnabled,
      usedHintOnCurrent,
      missedCurrent,
      roundStreak,
      roundIsStarCapped,
      levelConfig,
      bestRoundStreak,
      roundCorrectFirstTry,
      roundHintsUsed,
      onAnswerRecorded,
      mathMode,
      roundLevel,
      latestMasteryLevel,
      leveledUpInRound,
      activePetMeta,
      activePet,
      clearPendingAdvance,
      qIndex,
      questions.length,
      roundStars,
      selectedTable,
      onRoundFinished,
    ]
  );

  useEffect(() => {
    if (
      levelConfig.inputMode !== 'keypad' ||
      status === 'correct' ||
      pendingOutcome
    ) {
      return;
    }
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
        handleAnswerSubmit(Number(typedValue));
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [
    levelConfig.inputMode,
    status,
    pendingOutcome,
    typedValue,
    handleAnswerSubmit,
  ]);

  const handleOpenPeekHint = () => {
    playTapSound(profile.soundEnabled);
    setHintOpen(true);
    setUsedHintOnCurrent(true);
  };

  const avatarMood: 'happy' | 'cheer' | 'thinking' =
    status === 'correct' || pendingOutcome
      ? 'cheer'
      : status === 'wrong'
        ? 'thinking'
        : 'happy';

  return (
    <div className="practice-layout">
      {/* Left Companion & Quick Table Picker */}
      <aside className="companion-panel">
        <div className="companion-stage">
          <AvatarSvg
            skin={profile.avatarSkin}
            hairStyle={profile.avatarHairStyle}
            hairColor={profile.avatarHairColor}
            hat={profile.equippedHat}
            outfit={profile.equippedOutfit}
            accessory={profile.equippedAccessory}
            background={profile.equippedBackground}
            mood={avatarMood}
            size={128}
          />
          {activePet && (
            <div
              className="buddy-mini-wrap"
              title={`${activePet.nickname} (Lv.${activePet.level}) is cheering you on!`}
            >
              <PetSvg
                speciesId={activePet.speciesId}
                mood={avatarMood === 'cheer' ? 'cheer' : 'idle'}
                size={80}
                level={activePet.level}
              />
            </div>
          )}
        </div>

        <div className="speech-bubble">{speechText}</div>

        <div className="table-picker-panel">
          <div className="picker-title">
            {mathMode === 'add'
              ? 'Choose Addition (+1 to +12)'
              : 'Choose a Table (1× to 12×)'}
          </div>
          <div className="table-chip-grid">
            {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((num) => {
              const prog = progressMap[skillProgressKey(mathMode, num)];
              const lvl = prog?.masteryLevel ?? 1;
              const rounds = prog?.roundsCompleted ?? 0;
              return (
                <button
                  key={num}
                  id={`pick-table-${mathMode}-${num}`}
                  type="button"
                  className={`table-chip ${selectedTable === num ? 'is-selected' : ''} ${
                    rounds >= 5 ? 'has-giant-star' : ''
                  }`}
                  title={
                    rounds >= 5
                      ? `Giant Star! Completed ${rounds} times (all Star Coins collected)`
                      : rounds >= 1
                        ? `Completed ${rounds} time${rounds === 1 ? '' : 's'} — ${5 - rounds} more for a Giant Star!`
                        : `Practice ${formatTable(num)}`
                  }
                  onClick={() => {
                    playTapSound(profile.soundEnabled);
                    onSelectTable(num);
                  }}
                >
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    {formatTable(num)}
                    {rounds >= 5 ? (
                      <Star size={19} className="cat-star-giant" aria-label="Giant Star" />
                    ) : rounds >= 1 ? (
                      <Star size={12} className="cat-star-small" aria-label="Small Star" />
                    ) : null}
                  </span>
                  <span className="table-chip-level">
                    {lvl === 4 ? '👑' : `Lv.${lvl}`}
                  </span>
                </button>
              );
            })}
          </div>
          <button
            id={`pick-table-${mathMode}-mix`}
            type="button"
            className={`mix-chip ${selectedTable === 0 ? 'is-selected' : ''}`}
            onClick={() => {
              playTapSound(profile.soundEnabled);
              onSelectTable(0);
            }}
          >
            <Shuffle size={16} /> Grand Mix (
            {mathMode === 'add' ? '+1 to +12' : '1–12×'})
          </button>
        </div>
      </aside>

      {/* Right Main Math Card */}
      <section className="math-card" aria-label="Math Practice">
        <div className="crutch-meter-bar">
          <span
            className="level-pill"
            style={{
              backgroundColor: levelConfig.badgeBg,
              color: levelConfig.badgeColor,
            }}
          >
            {roundLevel === 4 ? <Crown size={16} /> : <Sparkles size={16} />}
            {selectedTable === 0
              ? `Grand Mix ${mathMode === 'add' ? 'Addition' : 'Times'} · Peek Hints`
              : `${formatTable(selectedTable)} ${mathMode === 'add' ? 'Addition' : 'Table'} · ${levelConfig.label}`}
          </span>

          {selectedTable > 0 && (
            <div className="crutch-steps" title="Crutch-removal mastery steps">
              {[1, 2, 3, 4].map((step) => (
                <span
                  key={step}
                  className={`crutch-dot ${currentProgress.masteryLevel >= step ? 'is-filled' : ''}`}
                />
              ))}
            </div>
          )}
        </div>

        <div className="crutch-caption">
          <span className="crutch-desc-text">{levelConfig.crutchDescription}</span>
          {selectedTable > 0 && (
            <strong style={{ color: '#257347' }}>
              {getNextCrutchGoalText(currentProgress)}
            </strong>
          )}
        </div>

        {roundIsStarCapped && (
          <div className="star-cap-banner" role="status">
            <Star size={20} className="cat-star-giant" />
            <span>
              Giant Star Complete (5/5)! All Star Coins have been collected from{' '}
              <strong>{formatTable(selectedTable)}</strong> — great for review,
              or pick another table / Time Trials to earn more Star Coins!
            </span>
          </div>
        )}

        {pendingOutcome ? (
          <div className="round-summary-card">
            {(pendingOutcome.leveledUp ||
              (pendingOutcome.tableNumber > 0 &&
                (currentProgress.roundsCompleted ?? 0) === 5) ||
              pendingOutcome.tableNumber === 12) && (
              <div className="confetti-burst" aria-hidden="true">
                {Array.from({ length: 12 }).map((_, i) => (
                  <span key={i} className={`confetti-piece c-${i + 1}`} />
                ))}
              </div>
            )}

            <div className="summary-trophy-badge">
              <Award size={36} color="#d97706" />
            </div>
            <h2 className="summary-title">
              {pendingOutcome.leveledUp
                ? 'Level Up! Crutch Removed!'
                : 'Round Complete!'}
            </h2>

            {(pendingOutcome.leveledUp ||
              (pendingOutcome.tableNumber > 0 &&
                (currentProgress.roundsCompleted ?? 0) === 5) ||
              pendingOutcome.tableNumber === 12) && (
              <div className="milestone-strip">
                {pendingOutcome.leveledUp && (
                  <span className="milestone-pill is-green">
                    ✨ {formatTable(pendingOutcome.tableNumber)} →{' '}
                    {MASTERY_LEVELS[pendingOutcome.newMasteryLevel].shortLabel}
                  </span>
                )}
                {pendingOutcome.tableNumber > 0 &&
                  (currentProgress.roundsCompleted ?? 0) === 5 && (
                    <span className="milestone-pill is-gold">
                      🌟 Giant Star Earned (5/5)
                    </span>
                  )}
                {pendingOutcome.tableNumber === 12 && (
                  <button
                    type="button"
                    className="milestone-pill is-action"
                    onClick={onOpenTimeTrials}
                  >
                    <Timer size={14} /> Time Trials Unlocked · Launch Race →
                  </button>
                )}
              </div>
            )}

            <div className="summary-stats-row">
              <div className="summary-stat">
                <div className="summary-stat-val" style={{ color: '#c97d0b' }}>
                  +{pendingOutcome.starsEarned} ⭐
                </div>
                <div className="summary-stat-lbl">Star Coins</div>
              </div>
              <div className="summary-stat">
                <div className="summary-stat-val" style={{ color: '#257347' }}>
                  {pendingOutcome.correctAnswers}/{pendingOutcome.totalQuestions}
                </div>
                <div className="summary-stat-lbl">First Try</div>
              </div>
              <div className="summary-stat">
                <div className="summary-stat-val" style={{ color: '#2f7ec4' }}>
                  {pendingOutcome.hintsUsed}
                </div>
                <div className="summary-stat-lbl">Peek Hints</div>
              </div>
            </div>

            {(() => {
              const shortcut = getShortcutForMode(
                pendingOutcome.mode,
                pendingOutcome.tableNumber
              );
              return (
                <div className="shortcut-spotlight-grid">
                  <div className="shortcut-card">
                    <span className="shortcut-eyebrow">
                      <Zap size={14} /> Secret Shortcut Unlocked
                    </span>
                    <h3 className="shortcut-heading">{shortcut.title}</h3>
                    <p className="shortcut-body">{shortcut.shortcutRule}</p>
                    <div className="shortcut-example">
                      {shortcut.workedExample}
                    </div>
                  </div>
                  <div className="shortcut-card is-detective">
                    <span className="shortcut-eyebrow">
                      <SearchCheck size={14} /> Check Your Own Work
                    </span>
                    <h3 className="shortcut-heading">
                      {shortcut.selfCheckTitle}
                    </h3>
                    <p className="shortcut-body">{shortcut.selfCheckRule}</p>
                  </div>
                </div>
              );
            })()}

            {!isSignedIn ? (
              <button
                id="claim-stars-signin-btn"
                type="button"
                className="btn btn-gold"
                disabled={isSaving}
                onClick={() => onSignInToSync()}
              >
                <Star size={18} />
                {isSaving
                  ? 'Saving...'
                  : 'Sign in with Google to Back Up Your Progress'}
              </button>
            ) : (
              <div className="saved-pill">
                ✓ Saved to {profile.displayName}&apos;s profile!
              </div>
            )}

            <div className="summary-actions">
              <button
                id="play-next-round-btn"
                type="button"
                className="btn btn-primary"
                onClick={() =>
                  startFreshRound(
                    mathMode,
                    selectedTable,
                    pendingOutcome.newMasteryLevel
                  )
                }
              >
                <RotateCcw size={18} /> Play Another Round
              </button>
              <button
                id="go-shop-after-round-btn"
                type="button"
                className="btn btn-soft"
                onClick={onOpenShop}
              >
                <ShoppingBag size={18} /> Spend Star Coins
              </button>
            </div>
          </div>
        ) : currentQuestion ? (
          <>
            <div
              className="round-progress-track"
              aria-label={`Question ${qIndex + 1} of ${QUESTIONS_PER_ROUND}`}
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
              {floatingReward && (
                <div className="floating-points">{floatingReward}</div>
              )}
              <div className="equation-text">
                <span>{currentQuestion.a}</span>
                <span className="eq-op">{opSymbol}</span>
                <span>{currentQuestion.b}</span>
                <span>=</span>
                <span
                  className={`eq-blank ${
                    status === 'correct'
                      ? 'is-correct'
                      : status === 'wrong'
                        ? 'is-wrong'
                        : ''
                  }`}
                >
                  {status === 'correct'
                    ? currentQuestion.answer
                    : levelConfig.inputMode === 'keypad'
                      ? typedValue || '?'
                      : '?'}
                </span>
              </div>
            </div>

            {levelConfig.allowHints &&
              !levelConfig.autoOpenHint &&
              !hintOpen &&
              status !== 'wrong' && (
                <div className="hint-toggle-row">
                  <button
                    id="peek-hint-btn"
                    type="button"
                    className="peek-hint-btn"
                    onClick={handleOpenPeekHint}
                  >
                    <Lightbulb size={16} /> Peek at Visual Hint (+
                    {levelConfig.hintStars} ⭐ instead of +
                    {levelConfig.cleanStars} ⭐)
                  </button>
                </div>
              )}

            {(hintOpen || status === 'wrong') && (
              <VisualHint
                mathMode={mathMode}
                a={currentQuestion.a}
                b={currentQuestion.b}
                tableNumber={currentQuestion.tableNumber}
                mode={status === 'wrong' ? 'teach-after-miss' : 'hint'}
              />
            )}

            {levelConfig.inputMode === 'choices' ? (
              <div className="choices-grid">
                {currentQuestion.choices.map((choice) => {
                  const isCorrectChoice =
                    status === 'correct' && choice === currentQuestion.answer;
                  const isWrongChoice =
                    status === 'wrong' && choice === selectedWrongChoice;
                  return (
                    <button
                      key={choice}
                      type="button"
                      className={`choice-btn ${
                        isCorrectChoice
                          ? 'is-correct'
                          : isWrongChoice
                            ? 'is-wrong'
                            : ''
                      }`}
                      disabled={status === 'correct'}
                      onClick={() => handleAnswerSubmit(choice)}
                    >
                      {choice}
                    </button>
                  );
                })}
              </div>
            ) : (
              <div className="keypad-wrap">
                <div className="keypad-grid">
                  {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((digit) => (
                    <button
                      key={digit}
                      type="button"
                      className="key-btn"
                      disabled={status === 'correct'}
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
                    disabled={status === 'correct' || typedValue.length === 0}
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
                    disabled={status === 'correct'}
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
                    id="keypad-submit-btn"
                    type="button"
                    className="key-btn key-btn-go"
                    disabled={status === 'correct' || typedValue.length === 0}
                    onClick={() => handleAnswerSubmit(Number(typedValue))}
                  >
                    <Check size={20} /> Go
                  </button>
                </div>
              </div>
            )}

            {status === 'wrong' && detectiveClue && (
              <div className="detective-clue-box" role="status">
                <SearchCheck size={20} style={{ flexShrink: 0, marginTop: 1 }} />
                <span>{detectiveClue}</span>
              </div>
            )}

            {status === 'wrong' && (
              <div className="feedback-banner is-retry">
                <span>
                  Nice try! Use the visual helper above, then try again.
                </span>
                <ArrowRight size={18} />
              </div>
            )}
          </>
        ) : null}
      </section>
    </div>
  );
};
