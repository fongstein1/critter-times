export type MathMode = 'mul' | 'add';

export type MasteryLevel = 1 | 2 | 3 | 4;

export type AvatarSkinKey =
  | 'ivory'
  | 'peach'
  | 'honey'
  | 'caramel'
  | 'chestnut'
  | 'cocoa';

export type AvatarHairStyleKey =
  | 'classic'
  | 'puffs'
  | 'curly'
  | 'bob'
  | 'spiky'
  | 'braids';

export type AvatarHairColorKey =
  | 'cocoa'
  | 'midnight'
  | 'chestnut'
  | 'honey'
  | 'ginger'
  | 'berry';

export type ItemCategory = 'hat' | 'outfit' | 'accessory' | 'background';

export interface AvatarItem {
  id: string;
  name: string;
  category: ItemCategory;
  price: number;
  description: string;
  accentColor: string;
}

export interface PetSpecies {
  id: string;
  name: string;
  speciesLabel: string;
  price: number;
  favoriteTreat: string;
  bio: string;
  cheerLine: string;
  accentColor: string;
  bgTint: string;
}

export interface KidProfile {
  ownerId: string;
  profileId: string;
  displayName: string;
  starCoins: number;
  totalStarsEarned: number;
  totalCorrect: number;
  totalAttempts: number;
  bestStreak: number;
  currentStreak: number;
  avatarSkin: AvatarSkinKey;
  avatarHairStyle: AvatarHairStyleKey;
  avatarHairColor: AvatarHairColorKey;
  equippedHat: string;
  equippedOutfit: string;
  equippedAccessory: string;
  equippedBackground: string;
  ownedItems: string[];
  activePetId: string;
  soundEnabled: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SkillProgress {
  ownerId: string;
  profileId: string;
  mode: MathMode;
  tableNumber: number;
  masteryLevel: MasteryLevel;
  correctCount: number;
  attemptCount: number;
  cleanStreak: number;
  roundsCompleted: number;
  factScores: Record<string, number>;
  updatedAt?: unknown;
}

export interface TimeTrialScore {
  id?: string;
  ownerId: string;
  profileId: string;
  playerName: string;
  mode: MathMode;
  correctCount: number;
  totalQuestions: number;
  elapsedMs: number;
  completedAt?: unknown;
}

export interface ProfilePet {
  ownerId: string;
  profileId: string;
  speciesId: string;
  nickname: string;
  happiness: number;
  level: number;
  treatsGiven: number;
  adoptedAt?: unknown;
  updatedAt?: unknown;
}

export interface PracticeLog {
  id?: string;
  ownerId: string;
  profileId: string;
  mode: MathMode;
  tableNumber: number;
  masteryLevelAtStart: MasteryLevel;
  correctAnswers: number;
  totalQuestions: number;
  hintsUsed: number;
  starsEarned: number;
  completedAt?: unknown;
}

export interface PracticeQuestion {
  id: string;
  mode: MathMode;
  a: number;
  b: number;
  answer: number;
  choices: number[];
  tableNumber: number;
}

export interface AnswerEvent {
  mode: MathMode;
  tableNumber: number;
  partnerNumber: number;
  correctFirstTry: boolean;
  usedHint: boolean;
  starsEarned: number;
  newRoundStreak: number;
  isGrandMix?: boolean;
}

export interface RoundOutcome {
  mode: MathMode;
  tableNumber: number;
  masteryLevelAtStart: MasteryLevel;
  newMasteryLevel: MasteryLevel;
  leveledUp: boolean;
  correctAnswers: number;
  totalQuestions: number;
  hintsUsed: number;
  starsEarned: number;
  roundBonusStars: number;
  streakBestInRound: number;
}
