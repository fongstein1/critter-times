import {
  Suspense,
  lazy,
  useEffect,
  useState,
  useCallback,
  useRef,
  useMemo,
  type ReactNode,
} from 'react';
import { onAuthStateChanged, type User } from 'firebase/auth';
import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDocs,
  onSnapshot,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
  type DocumentReference,
  type Unsubscribe,
} from 'firebase/firestore';
import {
  Flame,
  Gamepad2,
  Map as MapIcon,
  ShoppingBag,
  Sparkles,
  Star,
  Volume2,
  VolumeX,
  LogIn,
  ExternalLink,
  PawPrint,
  HelpCircle,
  Users,
  Plus,
  X as MultiplyIcon,
  Timer,
  Lock,
} from 'lucide-react';
import {
  OperationType,
  auth,
  db,
  getStandaloneUrl,
  handleFirestoreError,
  isEmbeddedIframe,
  signInWithGoogle,
  signOutUser,
} from './firebase';
import type {
  AnswerEvent,
  AvatarHairColorKey,
  AvatarHairStyleKey,
  AvatarItem,
  AvatarSkinKey,
  KidProfile,
  MasteryLevel,
  MathMode,
  PetSpecies,
  PracticeLog,
  ProfilePet,
  RoundOutcome,
  SkillProgress,
  TimeTrialScore,
} from './types';
import {
  MAX_STAR_ROUNDS_PER_CATEGORY,
  PET_MAX_LEVEL,
  PET_XP_PER_LEVEL,
  computePetLevelFromCare,
  createDefaultProfile,
  createDefaultSkillProgress,
} from './data/catalog';
import {
  applySingleAnswerToProgress,
  skillProgressKey,
} from './utils/practiceEngine';
import {
  playFanfareSound,
  playLevelUpSound,
  playShopChime,
  playSwitchSound,
  playZooChorusSound,
} from './utils/sound';
import { PracticeArena } from './components/PracticeArena';
import { AvatarSvg } from './components/AvatarSvg';

const MasteryMap = lazy(() =>
  import('./components/MasteryMap').then((m) => ({ default: m.MasteryMap }))
);
const ShopView = lazy(() =>
  import('./components/ShopView').then((m) => ({ default: m.ShopView }))
);
const SanctuaryView = lazy(() =>
  import('./components/SanctuaryView').then((m) => ({ default: m.SanctuaryView }))
);
const WelcomeIntro = lazy(() =>
  import('./components/WelcomeIntro').then((m) => ({ default: m.WelcomeIntro }))
);
const ProfileSwitcherModal = lazy(() =>
  import('./components/ProfileSwitcherModal').then((m) => ({
    default: m.ProfileSwitcherModal,
  }))
);
const TimeTrialsView = lazy(() =>
  import('./components/TimeTrialsView').then((m) => ({
    default: m.TimeTrialsView,
  }))
);

type AppTab = 'play' | 'map' | 'trials' | 'shop' | 'sanctuary';

function makeProfileId(uid: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  return `${uid}_${rand}${Date.now().toString(36).slice(-4)}`;
}

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [showIntro, setShowIntro] = useState(true);
  const [showProfileModal, setShowProfileModal] = useState(false);

  const [mathMode, setMathMode] = useState<MathMode>('mul');
  const [activeTab, setActiveTab] = useState<AppTab>('play');
  const [selectedTables, setSelectedTables] = useState<Record<MathMode, number>>({
    mul: 1,
    add: 1,
  });

  // Cloud-synced multi-profile records (when signed in)
  const [cloudProfiles, setCloudProfiles] = useState<KidProfile[]>([]);
  const [activeProfileId, setActiveProfileId] = useState<string>('');
  const [allSkillProgress, setAllSkillProgress] = useState<SkillProgress[]>([]);
  const [allProfilePets, setAllProfilePets] = useState<ProfilePet[]>([]);
  const [allPracticeLogs, setAllPracticeLogs] = useState<PracticeLog[]>([]);
  const [allTimeTrialScores, setAllTimeTrialScores] = useState<
    TimeTrialScore[]
  >([]);

  // Transient in-memory preview state (persists across ALL tabs/modes/tables before sign-in!)
  const [previewProfile, setPreviewProfile] = useState<KidProfile>(() =>
    createDefaultProfile()
  );
  const [previewProgress, setPreviewProgress] = useState<
    Record<string, SkillProgress>
  >({});
  const [previewLogs, setPreviewLogs] = useState<PracticeLog[]>([]);
  const [previewTimeTrials, setPreviewTimeTrials] = useState<TimeTrialScore[]>(
    []
  );

  const [isBusy, setIsBusy] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [authNotice, setAuthNotice] = useState<string | null>(null);
  const [showStandaloneLink, setShowStandaloneLink] = useState<boolean>(() =>
    isEmbeddedIframe()
  );

  // Refs for race-free immediate saves (never stale closures!)
  const previewProfileRef = useRef(previewProfile);
  previewProfileRef.current = previewProfile;
  const previewProgressRef = useRef(previewProgress);
  previewProgressRef.current = previewProgress;
  const previewTimeTrialsRef = useRef(previewTimeTrials);
  previewTimeTrialsRef.current = previewTimeTrials;

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3400);
  }, []);

  // Derive active profile & scoped records for the active kid profile
  const activeProfile: KidProfile = useMemo(() => {
    if (!user) return previewProfile;
    const found =
      cloudProfiles.find((p) => p.profileId === activeProfileId) ||
      cloudProfiles[0];
    return (
      found ||
      createDefaultProfile(
        user.uid,
        `${user.uid}_starter`,
        user.displayName?.split(' ')[0] || 'Math Explorer'
      )
    );
  }, [user, previewProfile, cloudProfiles, activeProfileId]);

  const activeProgressMap: Record<string, SkillProgress> = useMemo(() => {
    if (!user) return previewProgress;
    const map: Record<string, SkillProgress> = {};
    for (const item of allSkillProgress) {
      if (item.profileId === activeProfile.profileId) {
        map[skillProgressKey(item.mode, item.tableNumber)] = item;
      }
    }
    return map;
  }, [user, previewProgress, allSkillProgress, activeProfile.profileId]);

  const activePets: ProfilePet[] = useMemo(() => {
    if (!user) return [];
    return allProfilePets.filter(
      (p) => p.profileId === activeProfile.profileId
    );
  }, [user, allProfilePets, activeProfile.profileId]);

  const activeLogs: PracticeLog[] = useMemo(() => {
    if (!user) return previewLogs;
    return allPracticeLogs.filter(
      (l) => l.profileId === activeProfile.profileId
    );
  }, [user, previewLogs, allPracticeLogs, activeProfile.profileId]);

  const activeProfileRef = useRef(activeProfile);
  activeProfileRef.current = activeProfile;
  const activeProgressMapRef = useRef(activeProgressMap);
  activeProgressMapRef.current = activeProgressMap;
  const cloudProfilesRef = useRef(cloudProfiles);
  cloudProfilesRef.current = cloudProfiles;

  // Persist a KidProfile (create or update cleanly with immutable fields respected)
  const saveKidProfileDoc = useCallback(
    async (
      uid: string,
      profileData: KidProfile,
      isCreate: boolean
    ): Promise<void> => {
      const path = `kidProfiles/${profileData.profileId}`;
      try {
        if (isCreate) {
          await setDoc(doc(db, 'kidProfiles', profileData.profileId), {
            ownerId: uid,
            profileId: profileData.profileId,
            displayName: profileData.displayName.slice(0, 40) || 'Math Explorer',
            starCoins: Math.max(0, Math.floor(profileData.starCoins)),
            totalStarsEarned: Math.max(
              Math.floor(profileData.starCoins),
              Math.floor(profileData.totalStarsEarned)
            ),
            totalCorrect: Math.max(0, Math.floor(profileData.totalCorrect)),
            totalAttempts: Math.max(
              Math.floor(profileData.totalCorrect),
              Math.floor(profileData.totalAttempts)
            ),
            bestStreak: Math.max(0, Math.floor(profileData.bestStreak)),
            currentStreak: Math.max(0, Math.floor(profileData.currentStreak)),
            avatarSkin: profileData.avatarSkin,
            avatarHairStyle: profileData.avatarHairStyle,
            avatarHairColor: profileData.avatarHairColor,
            equippedHat: profileData.equippedHat,
            equippedOutfit: profileData.equippedOutfit,
            equippedAccessory: profileData.equippedAccessory,
            equippedBackground: profileData.equippedBackground,
            ownedItems: Array.from(new Set(profileData.ownedItems)).slice(0, 21),
            activePetId: profileData.activePetId,
            soundEnabled: Boolean(profileData.soundEnabled),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } else {
          await updateDoc(doc(db, 'kidProfiles', profileData.profileId), {
            displayName: profileData.displayName.slice(0, 40) || 'Math Explorer',
            starCoins: Math.max(0, Math.floor(profileData.starCoins)),
            totalStarsEarned: Math.max(
              Math.floor(profileData.starCoins),
              Math.floor(profileData.totalStarsEarned)
            ),
            totalCorrect: Math.max(0, Math.floor(profileData.totalCorrect)),
            totalAttempts: Math.max(
              Math.floor(profileData.totalCorrect),
              Math.floor(profileData.totalAttempts)
            ),
            bestStreak: Math.max(0, Math.floor(profileData.bestStreak)),
            currentStreak: Math.max(0, Math.floor(profileData.currentStreak)),
            avatarSkin: profileData.avatarSkin,
            avatarHairStyle: profileData.avatarHairStyle,
            avatarHairColor: profileData.avatarHairColor,
            equippedHat: profileData.equippedHat,
            equippedOutfit: profileData.equippedOutfit,
            equippedAccessory: profileData.equippedAccessory,
            equippedBackground: profileData.equippedBackground,
            ownedItems: Array.from(new Set(profileData.ownedItems)).slice(0, 21),
            activePetId: profileData.activePetId,
            soundEnabled: Boolean(profileData.soundEnabled),
            updatedAt: serverTimestamp(),
          });
        }
      } catch (err) {
        handleFirestoreError(
          err,
          isCreate ? OperationType.CREATE : OperationType.UPDATE,
          path
        );
      }
    },
    []
  );

  const saveSkillProgressDoc = useCallback(
    async (uid: string, prog: SkillProgress): Promise<void> => {
      const docId = `${prog.profileId}_${prog.mode}_t${prog.tableNumber}`;
      const path = `skillProgress/${docId}`;
      try {
        await setDoc(doc(db, 'skillProgress', docId), {
          ownerId: uid,
          profileId: prog.profileId,
          mode: prog.mode,
          tableNumber: prog.tableNumber,
          masteryLevel: prog.masteryLevel,
          correctCount: Math.max(0, Math.floor(prog.correctCount)),
          attemptCount: Math.max(
            Math.floor(prog.correctCount),
            Math.floor(prog.attemptCount)
          ),
          cleanStreak: Math.max(0, Math.floor(prog.cleanStreak)),
          roundsCompleted: Math.max(0, Math.floor(prog.roundsCompleted ?? 0)),
          factScores: prog.factScores,
          updatedAt: serverTimestamp(),
        });
      } catch (err) {
        handleFirestoreError(err, OperationType.WRITE, path);
      }
    },
    []
  );

  // Bootstrap or merge unsaved preview progress safely when signing in
  const bootstrapAndSyncAfterSignIn = useCallback(
    async (signedInUser: User) => {
      const uid = signedInUser.uid;
      const existingSnap = await getDocs(
        query(collection(db, 'kidProfiles'), where('ownerId', '==', uid))
      );

      const unsavedProfile = previewProfileRef.current;
      const unsavedProgMap = previewProgressRef.current;
      const unsavedTrials = previewTimeTrialsRef.current;
      const hasUnsavedWork =
        unsavedProfile.totalStarsEarned > 0 ||
        Object.keys(unsavedProgMap).length > 0 ||
        unsavedTrials.length > 0;

      let targetProfile: KidProfile;

      if (existingSnap.empty) {
        const newId = makeProfileId(uid);
        targetProfile = {
          ...unsavedProfile,
          ownerId: uid,
          profileId: newId,
          displayName:
            unsavedProfile.displayName !== 'Math Explorer'
              ? unsavedProfile.displayName
              : signedInUser.displayName?.split(' ')[0] || 'Explorer 1',
        };
        await saveKidProfileDoc(uid, targetProfile, true);
        setActiveProfileId(newId);
      } else {
        const docs = existingSnap.docs
          .map((d) => d.data() as KidProfile)
          .sort((a, b) => {
            const ta =
              typeof (a.createdAt as { toMillis?: () => number })?.toMillis ===
              'function'
                ? (a.createdAt as { toMillis: () => number }).toMillis()
                : 0;
            const tb =
              typeof (b.createdAt as { toMillis?: () => number })?.toMillis ===
              'function'
                ? (b.createdAt as { toMillis: () => number }).toMillis()
                : 0;
            return ta - tb;
          });
        targetProfile = docs[0];
        setActiveProfileId((prev) =>
          docs.some((d) => d.profileId === prev) ? prev : targetProfile.profileId
        );

        if (hasUnsavedWork && unsavedProfile.totalStarsEarned > 0) {
          const merged: KidProfile = {
            ...targetProfile,
            starCoins: targetProfile.starCoins + unsavedProfile.starCoins,
            totalStarsEarned:
              targetProfile.totalStarsEarned + unsavedProfile.totalStarsEarned,
            totalCorrect:
              targetProfile.totalCorrect + unsavedProfile.totalCorrect,
            totalAttempts:
              targetProfile.totalAttempts + unsavedProfile.totalAttempts,
            bestStreak: Math.max(
              targetProfile.bestStreak,
              unsavedProfile.bestStreak
            ),
          };
          await saveKidProfileDoc(uid, merged, false);
        }
      }

      // Merge any unsaved preview skill progress cleanly without overwriting higher cloud mastery
      if (hasUnsavedWork) {
        if (Object.keys(unsavedProgMap).length > 0) {
          const existingProgSnap = await getDocs(
            query(collection(db, 'skillProgress'), where('ownerId', '==', uid))
          );
          const cloudByKey = new Map<string, SkillProgress>();
          existingProgSnap.forEach((d) => {
            const data = d.data() as SkillProgress;
            if (data.profileId === targetProfile.profileId) {
              cloudByKey.set(skillProgressKey(data.mode, data.tableNumber), data);
            }
          });

          for (const [k, localProg] of Object.entries(unsavedProgMap)) {
            const existing = cloudByKey.get(k);
            const mergedFactScores: Record<string, number> = {};
            for (let m = 1; m <= 12; m += 1) {
              const key = String(m);
              mergedFactScores[key] = Math.min(
                5,
                Math.max(
                  existing?.factScores[key] ?? 0,
                  localProg.factScores[key] ?? 0
                )
              );
            }
            const mergedProg: SkillProgress = {
              ownerId: uid,
              profileId: targetProfile.profileId,
              mode: localProg.mode,
              tableNumber: localProg.tableNumber,
              masteryLevel: Math.max(
                existing?.masteryLevel ?? 1,
                localProg.masteryLevel
              ) as MasteryLevel,
              correctCount:
                (existing?.correctCount ?? 0) + localProg.correctCount,
              attemptCount:
                (existing?.attemptCount ?? 0) + localProg.attemptCount,
              cleanStreak: Math.max(
                existing?.cleanStreak ?? 0,
                localProg.cleanStreak
              ),
              roundsCompleted:
                (existing?.roundsCompleted ?? 0) +
                (localProg.roundsCompleted ?? 0),
              factScores: mergedFactScores,
            };
            await saveSkillProgressDoc(uid, mergedProg);
          }
        }

        // Sync any unsaved preview time trial runs
        for (const trial of unsavedTrials) {
          try {
            await addDoc(collection(db, 'timeTrialScores'), {
              ownerId: uid,
              profileId: targetProfile.profileId,
              playerName: targetProfile.displayName.slice(0, 40) || 'Explorer',
              mode: trial.mode,
              correctCount: Math.min(10, Math.max(0, Math.floor(trial.correctCount))),
              totalQuestions: 10,
              elapsedMs: Math.min(600000, Math.max(1000, Math.floor(trial.elapsedMs))),
              completedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(err, OperationType.CREATE, 'timeTrialScores');
          }
        }

        // Clear preview buffer once safely synced to Firestore
        setPreviewProfile(createDefaultProfile());
        setPreviewProgress({});
        setPreviewLogs([]);
        setPreviewTimeTrials([]);
        showToast(`Synced your progress to ${targetProfile.displayName}!`);
      }
    },
    [saveKidProfileDoc, saveSkillProgressDoc, showToast]
  );

  // Scoped Firestore listeners attached ONLY while signed in
  useEffect(() => {
    let unsubProfiles: Unsubscribe | null = null;
    let unsubSkills: Unsubscribe | null = null;
    let unsubPets: Unsubscribe | null = null;
    let unsubLogs: Unsubscribe | null = null;
    let unsubTrials: Unsubscribe | null = null;

    const cleanup = () => {
      unsubProfiles?.();
      unsubSkills?.();
      unsubPets?.();
      unsubLogs?.();
      unsubTrials?.();
      unsubProfiles = null;
      unsubSkills = null;
      unsubPets = null;
      unsubLogs = null;
      unsubTrials = null;
    };

    const unsubAuth = onAuthStateChanged(auth, (nextUser) => {
      cleanup();
      setUser(nextUser);
      setAuthReady(true);

      if (!nextUser) {
        setCloudProfiles([]);
        setActiveProfileId('');
        setAllSkillProgress([]);
        setAllProfilePets([]);
        setAllPracticeLogs([]);
        setAllTimeTrialScores([]);
        return;
      }

      setAuthNotice(null);

      // Ensure at least one kid profile exists & merge any unsaved preview work
      bootstrapAndSyncAfterSignIn(nextUser).catch(() => {});

      // 1. Kid profiles owned by this account
      unsubProfiles = onSnapshot(
        query(
          collection(db, 'kidProfiles'),
          where('ownerId', '==', nextUser.uid)
        ),
        (snap) => {
          const list: KidProfile[] = [];
          snap.forEach((d) => {
            const raw = d.data() as KidProfile;
            list.push({
              ...createDefaultProfile(nextUser.uid, d.id, raw.displayName),
              ...raw,
              profileId: d.id,
            });
          });
          list.sort((a, b) => {
            const ta =
              typeof (a.createdAt as { toMillis?: () => number })?.toMillis ===
              'function'
                ? (a.createdAt as { toMillis: () => number }).toMillis()
                : 0;
            const tb =
              typeof (b.createdAt as { toMillis?: () => number })?.toMillis ===
              'function'
                ? (b.createdAt as { toMillis: () => number }).toMillis()
                : 0;
            return ta - tb;
          });
          setCloudProfiles(list);
          setActiveProfileId((prev) =>
            prev && list.some((p) => p.profileId === prev)
              ? prev
              : list[0]?.profileId || ''
          );
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.LIST, 'kidProfiles');
          } catch {
            showToast('Could not load explorer profiles.');
          }
        }
      );

      // 2. Skill progress across Multiplication & Addition
      unsubSkills = onSnapshot(
        query(
          collection(db, 'skillProgress'),
          where('ownerId', '==', nextUser.uid)
        ),
        (snap) => {
          const list: SkillProgress[] = [];
          snap.forEach((d) => {
            const raw = d.data() as SkillProgress;
            list.push({
              ...raw,
              roundsCompleted: raw.roundsCompleted ?? 0,
            });
          });
          setAllSkillProgress(list);
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.LIST, 'skillProgress');
          } catch {
            showToast('Could not load table mastery progress.');
          }
        }
      );

      // 3. Adopted virtual pets
      unsubPets = onSnapshot(
        query(
          collection(db, 'profilePets'),
          where('ownerId', '==', nextUser.uid)
        ),
        (snap) => {
          const list: ProfilePet[] = [];
          snap.forEach((d) => list.push(d.data() as ProfilePet));
          setAllProfilePets(list);
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.LIST, 'profilePets');
          } catch {
            showToast('Could not load pet sanctuary.');
          }
        }
      );

      // 4. Practice logs
      unsubLogs = onSnapshot(
        query(
          collection(db, 'practiceLogs'),
          where('ownerId', '==', nextUser.uid)
        ),
        (snap) => {
          const list: PracticeLog[] = [];
          snap.forEach((d) =>
            list.push({ id: d.id, ...(d.data() as PracticeLog) })
          );
          list.sort((a, b) => {
            const ta =
              typeof (a.completedAt as { toMillis?: () => number })?.toMillis ===
              'function'
                ? (a.completedAt as { toMillis: () => number }).toMillis()
                : 0;
            const tb =
              typeof (b.completedAt as { toMillis?: () => number })?.toMillis ===
              'function'
                ? (b.completedAt as { toMillis: () => number }).toMillis()
                : 0;
            return tb - ta;
          });
          setAllPracticeLogs(list);
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.LIST, 'practiceLogs');
          } catch {
            showToast('Could not load practice history.');
          }
        }
      );

      // 5. Saved Time Trial Leaderboard entries (family-wide across all kid profiles!)
      unsubTrials = onSnapshot(
        query(
          collection(db, 'timeTrialScores'),
          where('ownerId', '==', nextUser.uid)
        ),
        (snap) => {
          const list: TimeTrialScore[] = [];
          snap.forEach((d) =>
            list.push({ id: d.id, ...(d.data() as TimeTrialScore) })
          );
          setAllTimeTrialScores(list);
        },
        (err) => {
          try {
            handleFirestoreError(err, OperationType.LIST, 'timeTrialScores');
          } catch {
            showToast('Could not load Time Trials leaderboard.');
          }
        }
      );
    });

    return () => {
      cleanup();
      unsubAuth();
    };
  }, [bootstrapAndSyncAfterSignIn, showToast]);

  const ensureSignedIn = useCallback(async (): Promise<User | null> => {
    if (auth.currentUser) {
      return auth.currentUser;
    }
    const res = await signInWithGoogle();
    if (res.needsStandaloneBrowser) {
      setShowStandaloneLink(true);
    }
    if (res.errorMessage) {
      setAuthNotice(res.errorMessage);
    }
    if (res.user) {
      setAuthNotice(null);
      showToast(
        `Welcome, ${res.user.displayName?.split(' ')[0] || 'Explorer'}!`
      );
    }
    return res.user;
  }, [showToast]);

  // Ensure the active profile doc exists in Firestore before writing child docs
  const ensureActiveCloudProfile = useCallback(
    async (uid: string): Promise<KidProfile> => {
      const existing = cloudProfilesRef.current.find(
        (p) => p.profileId === activeProfileRef.current.profileId
      );
      if (existing) return existing;

      const created: KidProfile = {
        ...activeProfileRef.current,
        ownerId: uid,
        profileId: makeProfileId(uid),
      };
      await saveKidProfileDoc(uid, created, true);
      setActiveProfileId(created.profileId);
      return created;
    },
    [saveKidProfileDoc]
  );

  // INSTANT PER-ANSWER PERSISTENCE (saves every single answer immediately!)
  const handleAnswerRecorded = useCallback(
    async (
      event: AnswerEvent
    ): Promise<{ newMasteryLevel: MasteryLevel; leveledUp: boolean }> => {
      const key = skillProgressKey(event.mode, event.tableNumber);
      const currentProf = activeProfileRef.current;
      const currentProg =
        activeProgressMapRef.current[key] ||
        createDefaultSkillProgress(
          event.mode,
          event.tableNumber,
          currentProf.ownerId,
          currentProf.profileId
        );

      const { updated: nextProg, leveledUp } = applySingleAnswerToProgress(
        currentProg,
        event.partnerNumber,
        event.correctFirstTry,
        event.usedHint
      );

      // Enforce 5-round Star Coin cap centrally for specific tables (Grand Mix stays uncapped)
      const isTableStarCapped =
        !event.isGrandMix &&
        event.tableNumber >= 1 &&
        (currentProg.roundsCompleted ?? 0) >= MAX_STAR_ROUNDS_PER_CATEGORY;
      const awardedStars = isTableStarCapped ? 0 : event.starsEarned;

      const nextProfile: KidProfile = {
        ...currentProf,
        starCoins: currentProf.starCoins + awardedStars,
        totalStarsEarned: currentProf.totalStarsEarned + awardedStars,
        totalCorrect:
          currentProf.totalCorrect + (event.correctFirstTry ? 1 : 0),
        totalAttempts: currentProf.totalAttempts + 1,
        currentStreak: event.newRoundStreak,
        bestStreak: Math.max(currentProf.bestStreak, event.newRoundStreak),
      };

      // Update refs immediately so back-to-back answers never overwrite each other!
      activeProfileRef.current = nextProfile;
      activeProgressMapRef.current = {
        ...activeProgressMapRef.current,
        [key]: nextProg,
      };

      if (!auth.currentUser) {
        setPreviewProfile(nextProfile);
        setPreviewProgress((prev) => ({ ...prev, [key]: nextProg }));
        return { newMasteryLevel: nextProg.masteryLevel, leveledUp };
      }

      const uid = auth.currentUser.uid;
      try {
        const ensured = await ensureActiveCloudProfile(uid);
        const syncedProfile: KidProfile = {
          ...nextProfile,
          ownerId: uid,
          profileId: ensured.profileId,
        };
        const syncedProg: SkillProgress = {
          ...nextProg,
          ownerId: uid,
          profileId: ensured.profileId,
        };
        await saveKidProfileDoc(uid, syncedProfile, false);
        await saveSkillProgressDoc(uid, syncedProg);
      } catch {
        showToast('Could not save that answer — check your connection.');
      }

      return { newMasteryLevel: nextProg.masteryLevel, leveledUp };
    },
    [ensureActiveCloudProfile, saveKidProfileDoc, saveSkillProgressDoc, showToast]
  );

  // Round completion bonus + category completion star count + Active Buddy XP + practice log
  const handleRoundFinished = useCallback(
    async (outcome: RoundOutcome): Promise<void> => {
      const currentProf = activeProfileRef.current;

      // Increment category completion count (1+ = Small Star, 5+ = Giant Star!)
      let updatedTableProg: SkillProgress | null = null;
      let wasAlreadyStarCapped = false;
      if (outcome.tableNumber >= 1 && outcome.tableNumber <= 12) {
        const key = skillProgressKey(outcome.mode, outcome.tableNumber);
        const existingProg =
          activeProgressMapRef.current[key] ||
          createDefaultSkillProgress(
            outcome.mode,
            outcome.tableNumber,
            currentProf.ownerId,
            currentProf.profileId
          );
        wasAlreadyStarCapped =
          (existingProg.roundsCompleted ?? 0) >= MAX_STAR_ROUNDS_PER_CATEGORY;
        updatedTableProg = {
          ...existingProg,
          roundsCompleted: (existingProg.roundsCompleted ?? 0) + 1,
        };
        activeProgressMapRef.current = {
          ...activeProgressMapRef.current,
          [key]: updatedTableProg,
        };
      }

      const effectiveBonus = wasAlreadyStarCapped ? 0 : outcome.roundBonusStars;
      const nextProfile: KidProfile = {
        ...currentProf,
        starCoins: currentProf.starCoins + effectiveBonus,
        totalStarsEarned: currentProf.totalStarsEarned + effectiveBonus,
      };
      activeProfileRef.current = nextProfile;

      if (!auth.currentUser) {
        setPreviewProfile(nextProfile);
        if (updatedTableProg) {
          const key = skillProgressKey(
            updatedTableProg.mode,
            updatedTableProg.tableNumber
          );
          setPreviewProgress((prev) => ({ ...prev, [key]: updatedTableProg! }));
        }
        setPreviewLogs((prev) => [
          {
            id: `local-${Date.now()}`,
            ownerId: '',
            profileId: 'preview',
            mode: outcome.mode,
            tableNumber: outcome.tableNumber,
            masteryLevelAtStart: outcome.masteryLevelAtStart,
            correctAnswers: outcome.correctAnswers,
            totalQuestions: outcome.totalQuestions,
            hintsUsed: outcome.hintsUsed,
            starsEarned: wasAlreadyStarCapped ? 0 : outcome.starsEarned,
          },
          ...prev,
        ]);
        showToast(
          wasAlreadyStarCapped
            ? 'Great review! Pick another table to earn more Star Coins.'
            : updatedTableProg && updatedTableProg.roundsCompleted === 5
              ? '🌟 GIANT STAR earned! +20 ⭐ Bonus!'
              : `+${effectiveBonus} ⭐ Round Bonus earned!`
        );
        return;
      }

      const uid = auth.currentUser.uid;
      try {
        const ensured = await ensureActiveCloudProfile(uid);
        await saveKidProfileDoc(
          uid,
          { ...nextProfile, ownerId: uid, profileId: ensured.profileId },
          false
        );
        if (updatedTableProg) {
          await saveSkillProgressDoc(uid, {
            ...updatedTableProg,
            ownerId: uid,
            profileId: ensured.profileId,
          });
        }

        // Level up Active Buddy pet with +1 XP for cheering through a finished round!
        let buddyLeveledText = '';
        if (nextProfile.activePetId) {
          const buddyPet = allProfilePets.find(
            (p) =>
              p.profileId === ensured.profileId &&
              p.speciesId === nextProfile.activePetId
          );
          if (buddyPet && buddyPet.level < PET_MAX_LEVEL) {
            const nextCare = buddyPet.treatsGiven + 1;
            const nextLvl = computePetLevelFromCare(nextCare);
            const nextHappy = Math.min(100, buddyPet.happiness + 10);
            const petDocId = `${buddyPet.profileId}_${buddyPet.speciesId}`;
            try {
              await updateDoc(doc(db, 'profilePets', petDocId), {
                treatsGiven: nextCare,
                level: nextLvl,
                happiness: nextHappy,
                updatedAt: serverTimestamp(),
              });
              if (nextLvl > buddyPet.level) {
                buddyLeveledText = ` · 🎉 ${buddyPet.nickname} reached Lv.${nextLvl}!`;
              }
            } catch (err) {
              handleFirestoreError(
                err,
                OperationType.UPDATE,
                `profilePets/${petDocId}`
              );
            }
          }
        }

        try {
          await addDoc(collection(db, 'practiceLogs'), {
            ownerId: uid,
            profileId: ensured.profileId,
            mode: outcome.mode,
            tableNumber: outcome.tableNumber,
            masteryLevelAtStart: outcome.masteryLevelAtStart,
            correctAnswers: outcome.correctAnswers,
            totalQuestions: outcome.totalQuestions,
            hintsUsed: outcome.hintsUsed,
            starsEarned: wasAlreadyStarCapped ? 0 : outcome.starsEarned,
            completedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, 'practiceLogs');
        }
        showToast(
          wasAlreadyStarCapped
            ? `Great review saved!${buddyLeveledText}`
            : updatedTableProg && updatedTableProg.roundsCompleted === 5
              ? `🌟 GIANT STAR earned for ${ensured.displayName}!${buddyLeveledText}`
              : `+${outcome.starsEarned} ⭐ saved to ${ensured.displayName}!${buddyLeveledText}`
        );
      } catch {
        showToast('Could not save round bonus right now.');
      }
    },
    [
      allProfilePets,
      ensureActiveCloudProfile,
      saveKidProfileDoc,
      saveSkillProgressDoc,
      showToast,
    ]
  );

  // Save a 10-question Time Trial run to the Leaderboard & award Star Coins
  const handleSaveTimeTrialResult = useCallback(
    async (result: {
      mode: MathMode;
      correctCount: number;
      elapsedMs: number;
      starsAwarded: number;
    }) => {
      const curr = activeProfileRef.current;
      const nextProfile: KidProfile = {
        ...curr,
        starCoins: curr.starCoins + result.starsAwarded,
        totalStarsEarned: curr.totalStarsEarned + result.starsAwarded,
        totalCorrect: curr.totalCorrect + result.correctCount,
        totalAttempts: curr.totalAttempts + 10,
      };
      activeProfileRef.current = nextProfile;

      if (!auth.currentUser) {
        setPreviewProfile(nextProfile);
        setPreviewTimeTrials((prev) => [
          {
            id: `local-tt-${Date.now()}`,
            ownerId: '',
            profileId: 'preview',
            playerName: curr.displayName.slice(0, 40) || 'Math Explorer',
            mode: result.mode,
            correctCount: result.correctCount,
            totalQuestions: 10,
            elapsedMs: result.elapsedMs,
          },
          ...prev,
        ]);
        showToast(`Time Trial recorded! +${result.starsAwarded} ⭐`);
        return;
      }

      const uid = auth.currentUser.uid;
      try {
        const ensured = await ensureActiveCloudProfile(uid);
        await saveKidProfileDoc(
          uid,
          { ...nextProfile, ownerId: uid, profileId: ensured.profileId },
          false
        );

        // Award +1 XP to Active Buddy pet for cheering through a Time Trial!
        let buddyLeveledText = '';
        if (nextProfile.activePetId) {
          const buddyPet = allProfilePets.find(
            (p) =>
              p.profileId === ensured.profileId &&
              p.speciesId === nextProfile.activePetId
          );
          if (buddyPet && buddyPet.level < PET_MAX_LEVEL) {
            const nextCare = buddyPet.treatsGiven + 1;
            const nextLvl = computePetLevelFromCare(nextCare);
            const nextHappy = Math.min(100, buddyPet.happiness + 10);
            const petDocId = `${buddyPet.profileId}_${buddyPet.speciesId}`;
            try {
              await updateDoc(doc(db, 'profilePets', petDocId), {
                treatsGiven: nextCare,
                level: nextLvl,
                happiness: nextHappy,
                updatedAt: serverTimestamp(),
              });
              if (nextLvl > buddyPet.level) {
                playLevelUpSound(nextProfile.soundEnabled);
                buddyLeveledText = ` · 🎉 ${buddyPet.nickname} reached Lv.${nextLvl}!`;
              }
            } catch (err) {
              handleFirestoreError(
                err,
                OperationType.UPDATE,
                `profilePets/${petDocId}`
              );
            }
          }
        }

        try {
          await addDoc(collection(db, 'timeTrialScores'), {
            ownerId: uid,
            profileId: ensured.profileId,
            playerName: ensured.displayName.slice(0, 40) || 'Explorer',
            mode: result.mode,
            correctCount: Math.min(10, Math.max(0, Math.floor(result.correctCount))),
            totalQuestions: 10,
            elapsedMs: Math.min(600000, Math.max(1000, Math.floor(result.elapsedMs))),
            completedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, 'timeTrialScores');
        }
        showToast(
          `Leaderboard updated for ${ensured.displayName}! +${result.starsAwarded} ⭐${buddyLeveledText}`
        );
      } catch {
        showToast('Could not save Time Trial score right now.');
      }
    },
    [allProfilePets, ensureActiveCloudProfile, saveKidProfileDoc, showToast]
  );

  // Create a new sibling Kid Profile
  const handleCreateKidProfile = useCallback(
    async (input: {
      displayName: string;
      avatarSkin: AvatarSkinKey;
      avatarHairStyle: AvatarHairStyleKey;
      avatarHairColor: AvatarHairColorKey;
    }) => {
      setIsBusy(true);
      try {
        const activeUser = await ensureSignedIn();
        if (!activeUser) return;
        const uid = activeUser.uid;
        const newId = makeProfileId(uid);
        const newProfile = createDefaultProfile(
          uid,
          newId,
          input.displayName,
          input.avatarSkin,
          input.avatarHairStyle,
          input.avatarHairColor
        );
        await saveKidProfileDoc(uid, newProfile, true);
        setActiveProfileId(newId);
        showToast(`Created explorer profile for ${newProfile.displayName}!`);
      } catch {
        showToast('Could not create profile right now.');
      } finally {
        setIsBusy(false);
      }
    },
    [ensureSignedIn, saveKidProfileDoc, showToast]
  );

  const handleDeleteKidProfile = useCallback(
    async (profileId: string) => {
      if (!auth.currentUser) return;
      const uid = auth.currentUser.uid;
      setIsBusy(true);
      try {
        // Clean up child documents owned by this account for the removed profile
        const childCollections = [
          'skillProgress',
          'profilePets',
          'practiceLogs',
          'timeTrialScores',
        ] as const;
        const refsToDelete: DocumentReference[] = [];
        for (const colName of childCollections) {
          const snap = await getDocs(
            query(collection(db, colName), where('ownerId', '==', uid))
          );
          snap.forEach((docSnap) => {
            if (docSnap.data().profileId === profileId) {
              refsToDelete.push(docSnap.ref);
            }
          });
        }

        // Delete in safe batches (max 400 per commit)
        for (let i = 0; i < refsToDelete.length; i += 400) {
          const batch = writeBatch(db);
          refsToDelete.slice(i, i + 400).forEach((ref) => batch.delete(ref));
          await batch.commit();
        }

        await deleteDoc(doc(db, 'kidProfiles', profileId));
        showToast('Profile and saved history removed.');
      } catch (err) {
        try {
          handleFirestoreError(
            err,
            OperationType.DELETE,
            `kidProfiles/${profileId}`
          );
        } catch {
          showToast('Could not remove profile.');
        }
      } finally {
        setIsBusy(false);
      }
    },
    [showToast]
  );

  const handleUpdateProfile = useCallback(
    async (patch: Partial<KidProfile>) => {
      setIsBusy(true);
      try {
        const activeUser = await ensureSignedIn();
        if (!activeUser) return;
        const uid = activeUser.uid;
        const ensured = await ensureActiveCloudProfile(uid);
        const nextProfile: KidProfile = {
          ...activeProfileRef.current,
          ...patch,
          ownerId: uid,
          profileId: ensured.profileId,
        };
        activeProfileRef.current = nextProfile;
        await saveKidProfileDoc(uid, nextProfile, false);
        showToast('Explorer look saved!');
      } catch {
        showToast('Could not save changes.');
      } finally {
        setIsBusy(false);
      }
    },
    [ensureSignedIn, ensureActiveCloudProfile, saveKidProfileDoc, showToast]
  );

  const handleBuyItem = useCallback(
    async (item: AvatarItem) => {
      setIsBusy(true);
      try {
        const activeUser = await ensureSignedIn();
        if (!activeUser) return;
        const uid = activeUser.uid;
        const ensured = await ensureActiveCloudProfile(uid);
        const curr = activeProfileRef.current;

        if (curr.starCoins < item.price) {
          showToast(`You need ${item.price} Star Coins for ${item.name}!`);
          return;
        }
        const nextOwned = Array.from(new Set([...curr.ownedItems, item.id]));
        const equipPatch: Partial<KidProfile> =
          item.category === 'hat'
            ? { equippedHat: item.id }
            : item.category === 'outfit'
              ? { equippedOutfit: item.id }
              : item.category === 'accessory'
                ? { equippedAccessory: item.id }
                : { equippedBackground: item.id };

        const nextProfile: KidProfile = {
          ...curr,
          ...equipPatch,
          ownerId: uid,
          profileId: ensured.profileId,
          starCoins: curr.starCoins - item.price,
          ownedItems: nextOwned,
        };
        activeProfileRef.current = nextProfile;
        await saveKidProfileDoc(uid, nextProfile, false);
        playShopChime(curr.soundEnabled);
        showToast(`Unlocked & equipped ${item.name}!`);
      } catch {
        showToast('Could not redeem item right now.');
      } finally {
        setIsBusy(false);
      }
    },
    [ensureSignedIn, ensureActiveCloudProfile, saveKidProfileDoc, showToast]
  );

  const handleEquipItem = useCallback(
    async (item: AvatarItem) => {
      const patch: Partial<KidProfile> =
        item.category === 'hat'
          ? { equippedHat: item.id }
          : item.category === 'outfit'
            ? { equippedOutfit: item.id }
            : item.category === 'accessory'
              ? { equippedAccessory: item.id }
              : { equippedBackground: item.id };
      await handleUpdateProfile(patch);
    },
    [handleUpdateProfile]
  );

  const handleAdoptPet = useCallback(
    async (pet: PetSpecies) => {
      setIsBusy(true);
      try {
        const activeUser = await ensureSignedIn();
        if (!activeUser) return;
        const uid = activeUser.uid;
        const ensured = await ensureActiveCloudProfile(uid);
        const curr = activeProfileRef.current;

        if (curr.starCoins < pet.price) {
          showToast(`You need ${pet.price} Star Coins to adopt ${pet.name}!`);
          return;
        }

        const docId = `${ensured.profileId}_${pet.id}`;
        try {
          await setDoc(doc(db, 'profilePets', docId), {
            ownerId: uid,
            profileId: ensured.profileId,
            speciesId: pet.id,
            nickname: pet.name,
            happiness: 85,
            level: 1,
            treatsGiven: 0,
            adoptedAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.CREATE, `profilePets/${docId}`);
        }

        const nextProfile: KidProfile = {
          ...curr,
          ownerId: uid,
          profileId: ensured.profileId,
          starCoins: curr.starCoins - pet.price,
          activePetId: pet.id,
        };
        activeProfileRef.current = nextProfile;
        await saveKidProfileDoc(uid, nextProfile, false);

        playFanfareSound(curr.soundEnabled);
        showToast(`Yay! ${curr.displayName} adopted ${pet.name}!`);
      } catch {
        showToast('Could not adopt pet right now.');
      } finally {
        setIsBusy(false);
      }
    },
    [ensureSignedIn, ensureActiveCloudProfile, saveKidProfileDoc, showToast]
  );

  const handleCarePet = useCallback(
    async (pet: ProfilePet, action: 'pet' | 'feed' | 'levelup') => {
      setIsBusy(true);
      try {
        const activeUser = await ensureSignedIn();
        if (!activeUser) return;
        const uid = activeUser.uid;
        const curr = activeProfileRef.current;

        const cost = action === 'feed' ? 5 : action === 'levelup' ? 10 : 0;
        if (cost > 0 && curr.starCoins < cost) {
          showToast(
            action === 'levelup'
              ? 'You need 10 Star Coins to level up your critter!'
              : 'You need 5 Star Coins for a tasty treat!'
          );
          return;
        }

        if (action === 'levelup' && pet.level >= PET_MAX_LEVEL) {
          showToast(`${pet.nickname} is already at MAX Level ${PET_MAX_LEVEL}!`);
          return;
        }

        const nextTreats =
          action === 'feed'
            ? pet.treatsGiven + 1
            : action === 'levelup'
              ? Math.max(
                  pet.treatsGiven + PET_XP_PER_LEVEL,
                  pet.level * PET_XP_PER_LEVEL
                )
              : pet.treatsGiven;

        const nextHappiness = Math.min(
          100,
          pet.happiness + (action === 'feed' ? 20 : action === 'levelup' ? 25 : 10)
        );
        const nextLevel =
          action === 'levelup'
            ? Math.min(PET_MAX_LEVEL, pet.level + 1)
            : Math.max(pet.level, computePetLevelFromCare(nextTreats));
        const docId = `${pet.profileId}_${pet.speciesId}`;

        try {
          await updateDoc(doc(db, 'profilePets', docId), {
            happiness: nextHappiness,
            level: nextLevel,
            treatsGiven: nextTreats,
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `profilePets/${docId}`);
        }

        if (cost > 0) {
          const nextProfile: KidProfile = {
            ...curr,
            starCoins: curr.starCoins - cost,
          };
          activeProfileRef.current = nextProfile;
          await saveKidProfileDoc(uid, nextProfile, false);
        }

        if (nextLevel > pet.level) {
          playLevelUpSound(curr.soundEnabled);
          showToast(`🎉 ${pet.nickname} leveled up to Lv.${nextLevel}!`);
        } else if (action === 'feed') {
          playShopChime(curr.soundEnabled);
          showToast(`${pet.nickname} loved the treat! (+1 XP)`);
        } else {
          showToast(`${pet.nickname} wiggled happily! ❤️`);
        }
      } catch {
        showToast('Could not update pet right now.');
      } finally {
        setIsBusy(false);
      }
    },
    [ensureSignedIn, saveKidProfileDoc, showToast]
  );

  const handlePetAllZoo = useCallback(
    async (zooPets: ProfilePet[]) => {
      if (zooPets.length === 0) return;
      setIsBusy(true);
      try {
        const activeUser = await ensureSignedIn();
        if (!activeUser) return;
        for (const pet of zooPets) {
          const docId = `${pet.profileId}_${pet.speciesId}`;
          const nextHappiness = Math.min(100, pet.happiness + 12);
          try {
            await updateDoc(doc(db, 'profilePets', docId), {
              happiness: nextHappiness,
              updatedAt: serverTimestamp(),
            });
          } catch (err) {
            handleFirestoreError(
              err,
              OperationType.UPDATE,
              `profilePets/${docId}`
            );
          }
        }
        playZooChorusSound(activeProfileRef.current.soundEnabled);
        showToast(`❤️ Petted all ${zooPets.length} critters in your Petting Zoo!`);
      } catch {
        showToast('Could not pet the zoo right now.');
      } finally {
        setIsBusy(false);
      }
    },
    [ensureSignedIn, showToast]
  );

  const handleRenamePet = useCallback(
    async (pet: ProfilePet, newName: string) => {
      setIsBusy(true);
      try {
        const activeUser = await ensureSignedIn();
        if (!activeUser) return;
        const docId = `${pet.profileId}_${pet.speciesId}`;
        try {
          await updateDoc(doc(db, 'profilePets', docId), {
            nickname: newName.slice(0, 30),
            updatedAt: serverTimestamp(),
          });
        } catch (err) {
          handleFirestoreError(err, OperationType.UPDATE, `profilePets/${docId}`);
        }
        showToast(`Renamed pet to ${newName}!`);
      } catch {
        showToast('Could not rename pet right now.');
      } finally {
        setIsBusy(false);
      }
    },
    [ensureSignedIn, showToast]
  );

  const toggleSound = () => {
    const next = !activeProfile.soundEnabled;
    if (next) {
      playSwitchSound(true);
    }
    if (!user) {
      setPreviewProfile((prev) => ({ ...prev, soundEnabled: next }));
    } else {
      const updated = { ...activeProfile, soundEnabled: next };
      activeProfileRef.current = updated;
      saveKidProfileDoc(user.uid, updated, false).catch(() => {});
    }
  };

  const handleSwitchMode = (mode: MathMode) => {
    if (mode !== mathMode) {
      playSwitchSound(activeProfile.soundEnabled);
    }
    setMathMode(mode);
    if (showIntro) setShowIntro(false);
  };

  const handleSelectNavTab = (tab: AppTab) => {
    if (showIntro || activeTab !== tab) {
      playSwitchSound(activeProfile.soundEnabled);
    }
    setShowIntro(false);
    setActiveTab(tab);
  };

  const currentSelectedTable = selectedTables[mathMode];
  const timeTrialsUnlocked =
    (activeProgressMap[skillProgressKey(mathMode, 12)]?.roundsCompleted ?? 0) >=
    1;
  const activeLeaderboard = user ? allTimeTrialScores : previewTimeTrials;

  const navItems: Array<{
    id: AppTab;
    label: string;
    mobileLabel: string;
    icon: ReactNode;
    badge?: number;
  }> = [
    { id: 'play', label: 'Play', mobileLabel: 'Play', icon: <Gamepad2 size={18} /> },
    { id: 'map', label: 'Map', mobileLabel: 'Map', icon: <MapIcon size={18} /> },
    {
      id: 'trials',
      label: 'Trials',
      mobileLabel: 'Trials',
      icon: timeTrialsUnlocked ? <Timer size={18} /> : <Lock size={16} />,
    },
    { id: 'shop', label: 'Shop', mobileLabel: 'Shop', icon: <ShoppingBag size={18} /> },
    {
      id: 'sanctuary',
      label: 'My Pets',
      mobileLabel: 'Pets',
      icon: <PawPrint size={18} />,
      badge: activePets.length > 0 ? activePets.length : undefined,
    },
  ];

  return (
    <div className="app-shell">
      <header className="top-header">
        <div className="top-header-inner">
          <div className="brand-group">
            <div className={`brand-mark ${mathMode === 'add' ? 'is-add' : 'is-mul'}`} aria-hidden="true">
              {mathMode === 'add' ? '+' : '×'}
            </div>
            <div>
              <h1 className="brand-title">Critter Times</h1>
              <div className="brand-sub">1–12 Math Adventure</div>
            </div>
          </div>

          {/* Sleek Integrated Subject Segmented Pill */}
          <div
            className="subject-segmented"
            role="group"
            aria-label="Choose Math Subject"
          >
            <button
              id="mode-multiplication-btn"
              type="button"
              className={`seg-btn ${mathMode === 'mul' ? 'is-active is-mul' : ''}`}
              onClick={() => handleSwitchMode('mul')}
            >
              <MultiplyIcon size={15} />
              <span>Multiply</span>
            </button>
            <button
              id="mode-addition-btn"
              type="button"
              className={`seg-btn ${mathMode === 'add' ? 'is-active is-add' : ''}`}
              onClick={() => handleSwitchMode('add')}
            >
              <Plus size={15} />
              <span>Add</span>
            </button>
          </div>

          <div className="header-actions">
            <span className="coin-pill" title="Spendable Star Coins">
              <Star size={16} fill="#f5a623" color="#d97706" />
              {activeProfile.starCoins}
            </span>

            {activeProfile.bestStreak > 0 && (
              <span className="streak-pill" title="Best no-hint streak">
                <Flame size={15} /> {activeProfile.bestStreak}
              </span>
            )}

            <button
              id="open-intro-btn"
              type="button"
              className={`icon-btn ${showIntro ? 'is-active' : ''}`}
              onClick={() => {
                playSwitchSound(activeProfile.soundEnabled);
                setShowIntro((prev) => !prev);
              }}
              title="How Critter Times works"
              aria-label="How Critter Times works"
            >
              <HelpCircle size={17} />
            </button>

            <button
              id="toggle-sound-btn"
              type="button"
              className="icon-btn"
              onClick={toggleSound}
              title={activeProfile.soundEnabled ? 'Mute sounds' : 'Turn sounds on'}
              aria-label={
                activeProfile.soundEnabled ? 'Mute sounds' : 'Turn sounds on'
              }
            >
              {activeProfile.soundEnabled ? (
                <Volume2 size={17} />
              ) : (
                <VolumeX size={17} />
              )}
            </button>

            {authReady && user ? (
              <div className="user-chip">
                <button
                  id="switch-kid-profile-btn"
                  type="button"
                  className="profile-switch-trigger"
                  onClick={() => {
                    playSwitchSound(activeProfile.soundEnabled);
                    setShowProfileModal(true);
                  }}
                  title="Switch or add kid profiles"
                >
                  <AvatarSvg
                    skin={activeProfile.avatarSkin}
                    hairStyle={activeProfile.avatarHairStyle}
                    hairColor={activeProfile.avatarHairColor}
                    hat={activeProfile.equippedHat}
                    outfit={activeProfile.equippedOutfit}
                    accessory={activeProfile.equippedAccessory}
                    background={activeProfile.equippedBackground}
                    size={26}
                  />
                  <span>{activeProfile.displayName}</span>
                  <Users size={13} color="#2563eb" />
                </button>
                <button
                  id="signout-btn"
                  type="button"
                  className="signout-link"
                  onClick={() => signOutUser()}
                >
                  Sign out
                </button>
              </div>
            ) : (
              <button
                id="header-signin-btn"
                type="button"
                className="auth-btn"
                onClick={() => ensureSignedIn()}
              >
                <LogIn size={15} /> Sign in
              </button>
            )}
          </div>
        </div>
      </header>

      {/* Subtle Save Reminder Strip when exploring unsigned */}
      {authReady && !user && (
        <div className="save-banner" role="status">
          <span>
            {authNotice ||
              'Progress stays with you while exploring — sign in with Google anytime to save across devices & add sibling profiles.'}
          </span>
          <div className="save-banner-actions">
            {showStandaloneLink && (
              <a
                href={getStandaloneUrl()}
                target="_blank"
                rel="noopener noreferrer"
                className="standalone-link"
              >
                <ExternalLink size={13} /> Open in Browser
              </a>
            )}
          </div>
        </div>
      )}

      {/* Sleek Floating Pill Navigation (Desktop & Tablet) */}
      <nav className="nav-bar is-five-tabs" aria-label="Primary sections">
        {navItems.map((item) => (
          <button
            key={item.id}
            id={`nav-${item.id}`}
            type="button"
            className={`nav-tab ${!showIntro && activeTab === item.id ? 'is-active' : ''}`}
            onClick={() => handleSelectNavTab(item.id)}
          >
            {item.icon}
            <span>{item.label}</span>
            {item.badge !== undefined && (
              <span className="nav-badge">{item.badge}</span>
            )}
          </button>
        ))}
      </nav>

      {/* Active Screen */}
      <main className="main-content">
        <Suspense
          fallback={
            <div className="view-loading-card" role="status" aria-live="polite">
              <Sparkles size={22} color="#d97706" />
              <span>Loading adventure...</span>
            </div>
          }
        >
          {showIntro ? (
            <WelcomeIntro
              profile={activeProfile}
              onStartPractice={(mode, t) => {
                playSwitchSound(activeProfile.soundEnabled);
                setMathMode(mode);
                setSelectedTables((prev) => ({ ...prev, [mode]: t }));
                setActiveTab('play');
                setShowIntro(false);
              }}
              onExploreMap={() => {
                playSwitchSound(activeProfile.soundEnabled);
                setActiveTab('map');
                setShowIntro(false);
              }}
            />
          ) : (
            <>
              {activeTab === 'play' && (
                <PracticeArena
                  mathMode={mathMode}
                  profile={activeProfile}
                  progressMap={activeProgressMap}
                  adoptedPets={activePets}
                  selectedTable={currentSelectedTable}
                  isSignedIn={Boolean(user)}
                  isSaving={isBusy}
                  onSelectTable={(t) =>
                    setSelectedTables((prev) => ({ ...prev, [mathMode]: t }))
                  }
                  onAnswerRecorded={handleAnswerRecorded}
                  onRoundFinished={handleRoundFinished}
                  onSignInToSync={async () => {
                    await ensureSignedIn();
                  }}
                  onOpenShop={() => handleSelectNavTab('shop')}
                  onOpenTimeTrials={() => handleSelectNavTab('trials')}
                />
              )}

              {activeTab === 'map' && (
                <MasteryMap
                  mathMode={mathMode}
                  progressMap={activeProgressMap}
                  sessions={activeLogs}
                  timeTrialsUnlocked={timeTrialsUnlocked}
                  onPracticeTable={(t) => {
                    playSwitchSound(activeProfile.soundEnabled);
                    setSelectedTables((prev) => ({ ...prev, [mathMode]: t }));
                    setActiveTab('play');
                  }}
                  onOpenTimeTrials={() => handleSelectNavTab('trials')}
                />
              )}

              {activeTab === 'trials' && (
                <TimeTrialsView
                  mathMode={mathMode}
                  profile={activeProfile}
                  adoptedPets={activePets}
                  isUnlocked={timeTrialsUnlocked}
                  isSignedIn={Boolean(user)}
                  isSaving={isBusy}
                  leaderboard={activeLeaderboard}
                  onGoToLastStage={() => {
                    playSwitchSound(activeProfile.soundEnabled);
                    setSelectedTables((prev) => ({ ...prev, [mathMode]: 12 }));
                    setActiveTab('play');
                  }}
                  onSaveTrialResult={handleSaveTimeTrialResult}
                  onSignInToSync={async () => {
                    await ensureSignedIn();
                  }}
                />
              )}

              {activeTab === 'shop' && (
                <ShopView
                  profile={activeProfile}
                  adoptedPets={activePets}
                  isBusy={isBusy}
                  onAdoptPet={handleAdoptPet}
                  onBuyItem={handleBuyItem}
                  onEquipItem={handleEquipItem}
                />
              )}

              {activeTab === 'sanctuary' && (
                <SanctuaryView
                  profile={activeProfile}
                  adoptedPets={activePets}
                  isBusy={isBusy}
                  onUpdateProfile={handleUpdateProfile}
                  onCarePet={handleCarePet}
                  onPetAllZoo={handlePetAllZoo}
                  onRenamePet={handleRenamePet}
                  onOpenShop={() => handleSelectNavTab('shop')}
                />
              )}
            </>
          )}
        </Suspense>
      </main>

      {/* Mobile Sticky Bottom Tab Bar (Thumb-Friendly) */}
      <nav className="mobile-bottom-nav" aria-label="Mobile navigation">
        {navItems.map((item) => (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav-item ${!showIntro && activeTab === item.id ? 'is-active' : ''}`}
            onClick={() => handleSelectNavTab(item.id)}
          >
            <span className="mobile-nav-icon">
              {item.icon}
              {item.badge !== undefined && (
                <span className="mobile-nav-badge">{item.badge}</span>
              )}
            </span>
            <span className="mobile-nav-label">{item.mobileLabel}</span>
          </button>
        ))}
      </nav>

      {showProfileModal && user && (
        <Suspense fallback={null}>
          <ProfileSwitcherModal
            profiles={cloudProfiles.length > 0 ? cloudProfiles : [activeProfile]}
            activeProfileId={activeProfile.profileId}
            isBusy={isBusy}
            onSelectProfile={(id) => {
              playSwitchSound(activeProfile.soundEnabled);
              setActiveProfileId(id);
              const picked = cloudProfiles.find((p) => p.profileId === id);
              if (picked) {
                showToast(`Switched to ${picked.displayName}!`);
              }
            }}
            onCreateProfile={handleCreateKidProfile}
            onDeleteProfile={handleDeleteKidProfile}
            onSignOut={() => {
              setShowProfileModal(false);
              signOutUser();
            }}
            onClose={() => setShowProfileModal(false)}
          />
        </Suspense>
      )}

      {toast && (
        <div className="toast-banner" role="status">
          <Sparkles size={15} color="#ffd166" /> {toast}
        </div>
      )}
    </div>
  );
}
