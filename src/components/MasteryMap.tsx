import React from 'react';
import {
  Crown,
  Play,
  Sparkles,
  Clock,
  SearchCheck,
  Star,
  Timer,
  Lock,
} from 'lucide-react';
import type { MathMode, PracticeLog, SkillProgress } from '../types';
import {
  MASTERY_LEVELS,
  createDefaultSkillProgress,
  getSelfCheckRulesForMode,
  getStagesForMode,
  getTipForMode,
} from '../data/catalog';
import {
  getNextCrutchGoalText,
  getTableProgressPercent,
  skillProgressKey,
} from '../utils/practiceEngine';

interface MasteryMapProps {
  mathMode: MathMode;
  progressMap: Record<string, SkillProgress>;
  sessions: PracticeLog[];
  timeTrialsUnlocked: boolean;
  onPracticeTable: (tableNumber: number) => void;
  onOpenTimeTrials: () => void;
}

export const MasteryMap: React.FC<MasteryMapProps> = ({
  mathMode,
  progressMap,
  sessions,
  timeTrialsUnlocked,
  onPracticeTable,
  onOpenTimeTrials,
}) => {
  const stages = getStagesForMode(mathMode);
  const detectiveRules = getSelfCheckRulesForMode(mathMode);
  const formatTable = (t: number) => (mathMode === 'add' ? `+${t}` : `${t}×`);

  let masteredCount = 0;
  let giantStarCount = 0;
  for (let t = 1; t <= 12; t += 1) {
    const p = progressMap[skillProgressKey(mathMode, t)];
    if (p?.masteryLevel === 4) masteredCount += 1;
    if ((p?.roundsCompleted ?? 0) >= 5) giantStarCount += 1;
  }

  return (
    <div>
      <div className="section-header">
        <div>
          <h2 className="section-title">
            {mathMode === 'add'
              ? '+1 to +12 Addition Adventure Map'
              : '1–12 Multiplication Adventure Map'}
          </h2>
          <p className="section-sub">
            Complete a category once for a Small Star, 5 times for a Giant Star,
            and beat Starlight Summit ({formatTable(12)}) to unlock Time Trials!
          </p>
        </div>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <span className="coin-pill">
            <Crown size={18} /> {masteredCount} / 12 Mastered
          </span>
          {giantStarCount > 0 && (
            <span className="coin-pill">
              <Star size={20} className="cat-star-giant" /> {giantStarCount} Giant
            </span>
          )}
        </div>
      </div>

      <div className="stages-stack">
        {stages.map((stage) => {
          const minStageRounds = Math.min(
            ...stage.tables.map(
              (t) => progressMap[skillProgressKey(mathMode, t)]?.roundsCompleted ?? 0
            )
          );

          return (
            <section key={stage.id} className="stage-card">
              <div className="stage-head">
                <div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexWrap: 'wrap' }}>
                    <span
                      className="stage-pill"
                      style={{ backgroundColor: stage.badgeColor }}
                    >
                      <Sparkles size={15} /> {stage.name}
                    </span>
                    {minStageRounds >= 5 ? (
                      <span className="stage-star-badge" title="All tables in this stage completed 5+ times!">
                        <Star size={20} className="cat-star-giant" /> Stage Giant Star
                      </span>
                    ) : minStageRounds >= 1 ? (
                      <span className="stage-star-badge" title="All tables in this stage completed!">
                        <Star size={14} className="cat-star-small" /> Stage Complete
                      </span>
                    ) : null}
                  </div>
                  <p
                    style={{
                      margin: '6px 0 0',
                      fontSize: '0.9rem',
                      fontWeight: 700,
                      color: '#63574a',
                    }}
                  >
                    {stage.subtitle}
                  </p>
                </div>
              </div>

              <div className="tables-map-grid">
                {stage.tables.map((t) => {
                  const prog =
                    progressMap[skillProgressKey(mathMode, t)] ||
                    createDefaultSkillProgress(mathMode, t);
                  const rounds = prog.roundsCompleted ?? 0;
                  const lvlCfg = MASTERY_LEVELS[prog.masteryLevel];
                  const pct = getTableProgressPercent(prog);
                  const tip = getTipForMode(mathMode, t);

                  return (
                    <button
                      key={t}
                      id={`map-table-${mathMode}-${t}`}
                      type="button"
                      className="map-table-card"
                      onClick={() => onPracticeTable(t)}
                    >
                      <div className="map-table-top">
                        <span
                          className="map-table-num"
                          style={{ display: 'inline-flex', alignItems: 'center', gap: 7 }}
                        >
                          {formatTable(t)} {mathMode === 'add' ? 'Facts' : 'Table'}
                          {rounds >= 5 ? (
                            <Star
                              size={24}
                              className="cat-star-giant"
                              aria-label="Giant Star: completed 5 or more times"
                            />
                          ) : rounds >= 1 ? (
                            <Star
                              size={15}
                              className="cat-star-small"
                              aria-label="Small Star: completed"
                            />
                          ) : null}
                        </span>
                        <span
                          className="level-pill"
                          style={{
                            backgroundColor: lvlCfg.badgeBg,
                            color: lvlCfg.badgeColor,
                            fontSize: '0.76rem',
                            padding: '4px 9px',
                          }}
                        >
                          {prog.masteryLevel === 4 ? '👑 ' : ''}
                          {lvlCfg.shortLabel}
                        </span>
                      </div>

                      <div className="progress-bar-outer">
                        <div
                          className="progress-bar-inner"
                          style={{ width: `${pct}%` }}
                        />
                      </div>

                      <div
                        className="fact-dots-row"
                        title={`Fact mastery for ${mathMode === 'add' ? '+1 through +12' : '×1 through ×12'}`}
                      >
                        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((m) => {
                          const score = prog.factScores[String(m)] ?? 0;
                          const cls =
                            score >= 4
                              ? 'lvl-3'
                              : score >= 2
                                ? 'lvl-2'
                                : score >= 1
                                  ? 'lvl-1'
                                  : '';
                          return <span key={m} className={`fact-dot ${cls}`} />;
                        })}
                      </div>

                      <div
                        style={{
                          fontSize: '0.8rem',
                          fontWeight: 700,
                          color: '#63574a',
                        }}
                      >
                        {getNextCrutchGoalText(prog)}
                      </div>

                      <div
                        style={{
                          fontSize: '0.77rem',
                          fontWeight: 800,
                          color: rounds >= 5 ? '#b46906' : '#8a7e70',
                        }}
                      >
                        {rounds >= 5
                          ? `🌟 Giant Star (${rounds}×) · All Star Coins collected`
                          : rounds >= 1
                            ? `⭐ ${rounds}/5 rounds to Giant Star`
                            : 'Complete 1 round for a Small Star'}
                      </div>

                      {tip && (
                        <div
                          style={{
                            fontSize: '0.76rem',
                            fontWeight: 800,
                            color: '#8a7e70',
                          }}
                        >
                          Shortcut: {tip.title}
                        </div>
                      )}

                      <div
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: 5,
                          color: '#257347',
                          fontWeight: 900,
                          fontSize: '0.84rem',
                          marginTop: 'auto',
                        }}
                      >
                        <Play size={14} /> Practice {formatTable(t)}
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>
          );
        })}
      </div>

      {/* Time Trials Unlock Banner */}
      <section
        className="stage-card"
        style={{
          marginTop: 18,
          background: timeTrialsUnlocked
            ? 'linear-gradient(135deg, #fff9e6, #fff0c2)'
            : 'var(--bg-surface)',
          borderColor: timeTrialsUnlocked ? '#f4c450' : 'var(--border-soft)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 14,
          flexWrap: 'wrap',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          {timeTrialsUnlocked ? (
            <Timer size={28} color="#b45309" />
          ) : (
            <Lock size={26} color="#8a7e70" />
          )}
          <div>
            <h3 className="catalog-name" style={{ fontSize: '1.2rem' }}>
              {timeTrialsUnlocked
                ? '10-Question Time Trials Unlocked!'
                : 'Bonus Challenge: 10-Question Time Trials'}
            </h3>
            <p
              style={{
                margin: '2px 0 0',
                fontSize: '0.9rem',
                fontWeight: 700,
                color: '#63574a',
              }}
            >
              {timeTrialsUnlocked
                ? 'Race the stopwatch across 1–12 and climb the saved Leaderboard!'
                : `Beat Starlight Summit (${formatTable(12)}) to unlock Time Trials & Leaderboards!`}
            </p>
          </div>
        </div>
        <button
          type="button"
          className={`btn ${timeTrialsUnlocked ? 'btn-gold' : 'btn-soft'}`}
          onClick={() =>
            timeTrialsUnlocked ? onOpenTimeTrials() : onPracticeTable(12)
          }
        >
          {timeTrialsUnlocked ? (
            <>
              <Timer size={17} /> Start Time Trials
            </>
          ) : (
            <>
              <Play size={17} /> Play {formatTable(12)} Now
            </>
          )}
        </button>
      </section>

      {/* Math Detective: Ways to Check Your Own Work */}
      <section className="detective-panel" aria-label="Ways to Check Your Own Work">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: 'var(--font-display)',
            fontSize: '1.35rem',
            fontWeight: 700,
            color: '#2b241d',
          }}
        >
          <SearchCheck size={22} color="#2f7ec4" />{' '}
          {mathMode === 'add' ? 'Addition' : 'Multiplication'} Math Detective:
          Check Your Own Work
        </div>
        <p
          style={{
            margin: '4px 0 0',
            fontSize: '0.92rem',
            fontWeight: 700,
            color: '#63574a',
          }}
        >
          Use these super-smart clues to spot mistakes all by yourself — no
          answer key needed!
        </p>

        <div className="detective-rules-grid">
          {detectiveRules.map((item) => (
            <article key={item.id} className="detective-rule-card">
              <span
                className="detective-rule-badge"
                style={{ backgroundColor: item.accentColor }}
              >
                {item.badge}
              </span>
              <h3 className="detective-rule-title">{item.title}</h3>
              <p className="detective-rule-text">{item.rule}</p>
              <div className="detective-rule-example">{item.example}</div>
            </article>
          ))}
        </div>
      </section>

      {/* Recent Practice Log */}
      <section className="sessions-panel">
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            fontFamily: 'var(--font-display)',
            fontSize: '1.2rem',
            fontWeight: 700,
          }}
        >
          <Clock size={18} color="#2f7ec4" /> Recent Practice Rounds
        </div>
        {sessions.length === 0 ? (
          <p
            style={{
              margin: '8px 0 0',
              fontSize: '0.9rem',
              fontWeight: 700,
              color: '#8a7e70',
            }}
          >
            Finish a practice round to see your adventure log here!
          </p>
        ) : (
          <div className="sessions-list">
            {sessions.slice(0, 8).map((s, idx) => (
              <div key={s.id || idx} className="session-item">
                <div>
                  <div style={{ color: '#2b241d' }}>
                    {s.tableNumber === 0
                      ? `Grand Mix (${s.mode === 'add' ? '+' : '×'})`
                      : s.mode === 'add'
                        ? `+${s.tableNumber} Addition`
                        : `${s.tableNumber}× Table`}
                  </div>
                  <div style={{ fontSize: '0.78rem', color: '#8a7e70' }}>
                    {s.correctAnswers}/{s.totalQuestions} first try ·{' '}
                    {s.hintsUsed} hint{s.hintsUsed === 1 ? '' : 's'}
                  </div>
                </div>
                <span style={{ color: '#c97d0b', fontWeight: 900 }}>
                  +{s.starsEarned} ⭐
                </span>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
};
