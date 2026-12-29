import type {
  AvatarHairColorKey,
  AvatarHairStyleKey,
  AvatarItem,
  AvatarSkinKey,
  KidProfile,
  MasteryLevel,
  MathMode,
  PetSpecies,
  SkillProgress,
} from '../types';

export interface TableStage {
  id: string;
  name: string;
  subtitle: string;
  tables: number[];
  badgeColor: string;
  bgTint: string;
}

export const MULTIPLICATION_STAGES: TableStage[] = [
  {
    id: 'meadow',
    name: 'Sprout Meadow',
    subtitle: 'Start here! Friendly starter tables with big patterns.',
    tables: [1, 2, 5, 10],
    badgeColor: '#2E8B57',
    bgTint: '#EBF8EF',
  },
  {
    id: 'brook',
    name: 'Sunny Brook',
    subtitle: 'Step up with skip-counting rhythms and twin digits.',
    tables: [3, 4, 11],
    badgeColor: '#2B7BBB',
    bgTint: '#EAF4FD',
  },
  {
    id: 'peak',
    name: 'Cloud Peak',
    subtitle: 'Tricky middle tables where clever tricks shine!',
    tables: [6, 7, 8, 9],
    badgeColor: '#D97706',
    bgTint: '#FFF5E5',
  },
  {
    id: 'summit',
    name: 'Starlight Summit',
    subtitle: 'The big 12× boss table for true Star Masters.',
    tables: [12],
    badgeColor: '#C84B31',
    bgTint: '#FDEEEB',
  },
];

export const ADDITION_STAGES: TableStage[] = [
  {
    id: 'add-meadow',
    name: 'Sprout Meadow',
    subtitle: 'Start here! Easy hops (+1, +2), High-Fives (+5), and +10!',
    tables: [1, 2, 5, 10],
    badgeColor: '#2E8B57',
    bgTint: '#EBF8EF',
  },
  {
    id: 'add-brook',
    name: 'Sunny Brook',
    subtitle: 'Count-on steps and +10 + 1 jumps.',
    tables: [3, 4, 11],
    badgeColor: '#2B7BBB',
    bgTint: '#EAF4FD',
  },
  {
    id: 'add-peak',
    name: 'Cloud Peak',
    subtitle: 'Make-a-10 magic, Doubles, and +9 shortcuts!',
    tables: [6, 7, 8, 9],
    badgeColor: '#D97706',
    bgTint: '#FFF5E5',
  },
  {
    id: 'add-summit',
    name: 'Starlight Summit',
    subtitle: 'The big +12 jump for Addition Star Masters!',
    tables: [12],
    badgeColor: '#C84B31',
    bgTint: '#FDEEEB',
  },
];

export function getStagesForMode(mode: MathMode): TableStage[] {
  return mode === 'add' ? ADDITION_STAGES : MULTIPLICATION_STAGES;
}

export const TABLE_TIPS: Record<number, { title: string; tip: string }> = {
  1: { title: 'Mirror Rule', tip: 'Anything times 1 is the exact same number!' },
  2: { title: 'Double It!', tip: 'Multiplying by 2 just means adding the number to itself.' },
  3: { title: 'Double + One More', tip: 'Double the number first, then add one more group!' },
  4: { title: 'Double, Then Double Again', tip: 'Double the number twice!' },
  5: { title: 'High-Five Pattern', tip: 'Count by 5s! Every answer ends in 0 or 5.' },
  6: { title: 'Five Groups + One More', tip: 'Find 5 times the number, then add one more group.' },
  7: { title: 'Lucky Sevens', tip: 'Break 7 into 5 + 2 — do 5× plus 2×!' },
  8: { title: 'Triple Doubler', tip: 'Double it, double it again, and double one last time!' },
  9: { title: 'Ten Take-Away Trick', tip: 'Multiply by 10, then subtract one group!' },
  10: { title: 'Zero Hero', tip: 'Just put a 0 on the end of the number!' },
  11: { title: 'Twin Digits', tip: 'Up to 9, just write the digit twice (11 × 4 = 44)!' },
  12: { title: 'Ten + Two Combo', tip: 'Do 10 times the number, plus 2 times the number!' },
};

export const ADDITION_TIPS: Record<number, { title: string; tip: string }> = {
  1: { title: 'Just Hop Up 1', tip: 'Adding 1 just moves to the very next counting number!' },
  2: { title: 'Skip-One Hop', tip: 'Jump 2 steps! Even stays even, and odd stays odd.' },
  3: { title: 'Hop 2, Then 1', tip: 'Jump up by 2 first, then take 1 more tiny hop!' },
  4: { title: 'Two Plus Two', tip: 'Add 2, then add 2 one more time!' },
  5: { title: 'High-Five Frame', tip: 'Five fills half a Ten-Frame — watch for making a 10!' },
  6: { title: 'Make a 10 or Near-Double', tip: 'Fill up to 10 first, or use a double like 6 + 6 = 12!' },
  7: { title: 'Bridge to 10', tip: '7 only needs 3 more to make 10 — add the leftovers after 10!' },
  8: { title: 'Super-Close to 10', tip: '8 only needs 2 more to reach 10! Borrow 2, then add the rest.' },
  9: { title: 'Add 10, Step Back 1', tip: 'Add 10 first, then take away 1 — super fast!' },
  10: { title: 'Tens-Place Hero', tip: 'Adding 10 just bumps the tens digit up by 1!' },
  11: { title: 'Add 10, Plus 1', tip: 'Jump up by 10 first, then hop 1 more!' },
  12: { title: 'Add 10, Plus 2', tip: 'Jump up by 10 first, then hop 2 more!' },
};

export function getTipForMode(
  mode: MathMode,
  tableNumber: number
): { title: string; tip: string } | undefined {
  return mode === 'add' ? ADDITION_TIPS[tableNumber] : TABLE_TIPS[tableNumber];
}

export interface TableShortcut {
  tableNumber: number;
  title: string;
  shortcutRule: string;
  workedExample: string;
  selfCheckTitle: string;
  selfCheckRule: string;
}

export const TABLE_SHORTCUTS: Record<number, TableShortcut> = {
  0: {
    tableNumber: 0,
    title: 'Flip-Flop Shortcut (Commutative Rule)',
    shortcutRule:
      'You can always swap the two numbers in a multiplication problem! If 4 × 9 feels tricky, flip it to 9 × 4.',
    workedExample: '3 × 8 = 24  is the exact same as  8 × 3 = 24',
    selfCheckTitle: 'Even Number Check',
    selfCheckRule:
      'If either number is even (2, 4, 6, 8, 10, 12), the answer MUST be even too!',
  },
  1: {
    tableNumber: 1,
    title: 'The Mirror Shortcut',
    shortcutRule:
      'Anything multiplied by 1 stays the exact same number — like looking in a mirror!',
    workedExample: '1 × 7 = 7  and  1 × 12 = 12',
    selfCheckTitle: 'Mirror Self-Check',
    selfCheckRule:
      'Look at the other number. Does your answer match it? If yes, you got it!',
  },
  2: {
    tableNumber: 2,
    title: 'The Doubling Shortcut',
    shortcutRule:
      'Times 2 just means double the number — add it to itself once!',
    workedExample: '2 × 7 = 7 + 7 = 14',
    selfCheckTitle: 'Always Even Check',
    selfCheckRule:
      'Because 2 is an even number, EVERY 2× answer MUST end in 0, 2, 4, 6, or 8!',
  },
  3: {
    tableNumber: 3,
    title: 'Double + One More Shortcut',
    shortcutRule:
      'Double the number first (that is 2×), then add one more of that number!',
    workedExample: '3 × 6 → double 6 is 12, then 12 + 6 = 18',
    selfCheckTitle: 'Magic 3s Digit-Sum Check',
    selfCheckRule:
      'Add the digits of your answer together — for 3× facts, they ALWAYS add up to 3, 6, or 9! (24 → 2 + 4 = 6)',
  },
  4: {
    tableNumber: 4,
    title: 'Double-Double Shortcut',
    shortcutRule:
      'To multiply by 4, double the number once, then double that answer again!',
    workedExample: '4 × 6 → double 6 = 12 → double 12 = 24',
    selfCheckTitle: 'Always Even Check',
    selfCheckRule:
      '4 is even, so every 4× answer is ALWAYS even (ends in 0, 2, 4, 6, or 8).',
  },
  5: {
    tableNumber: 5,
    title: 'Half-of-Ten & Clock Shortcut',
    shortcutRule:
      'Every 5× answer jumps by 5s just like minutes on a clock — or multiply by 10 and cut it in half!',
    workedExample: '5 × 8 → 10 × 8 = 80 → half of 80 is 40',
    selfCheckTitle: '0-or-5 Ending Check',
    selfCheckRule:
      'Even × 5 ALWAYS ends in 0 (5 × 6 = 30). Odd × 5 ALWAYS ends in 5 (5 × 7 = 35)!',
  },
  6: {
    tableNumber: 6,
    title: 'Even-Sixes Rhyme & 5+1 Shortcut',
    shortcutRule:
      'Find 5× and add one more group — and for even numbers, notice the answer ends in that same digit: 6×4=24, 6×6=36, 6×8=48!',
    workedExample: '6 × 7 → (5 × 7 = 35) + 7 = 42',
    selfCheckTitle: 'Even + 3s Super Check',
    selfCheckRule:
      'Every 6× answer is ALWAYS even, AND its digits add up to 3, 6, or 9! (42 → even, and 4 + 2 = 6)',
  },
  7: {
    tableNumber: 7,
    title: 'Break 7 into 5 + 2 Shortcut',
    shortcutRule:
      '7 is just 5 + 2! Multiply by 5, multiply by 2, and add the two easy pieces together.',
    workedExample: '7 × 6 → (5 × 6 = 30) + (2 × 6 = 12) = 42',
    selfCheckTitle: 'Even vs. Odd Check',
    selfCheckRule:
      '7 is odd! So 7 × an even number is ALWAYS even, and 7 × an odd number is ALWAYS odd (7 × 7 = 49).',
  },
  8: {
    tableNumber: 8,
    title: 'Triple-Doubler Shortcut',
    shortcutRule:
      'Double it three times in a row! (Or do 10× and take away 2 groups.)',
    workedExample: '8 × 4 → 8 → 16 → 32',
    selfCheckTitle: 'Always Even Check',
    selfCheckRule:
      '8 is even, so every single 8× answer MUST be even — if your answer ends in 1, 3, 5, 7, or 9, check again!',
  },
  9: {
    tableNumber: 9,
    title: 'Ten Take-Away & Finger Trick',
    shortcutRule:
      'Multiply by 10, then subtract one group! (Or hold up 10 fingers and fold down the finger for the number you multiply by.)',
    workedExample: '9 × 6 → (10 × 6 = 60) − 6 = 54',
    selfCheckTitle: 'Magic 9s Digit-Sum Check',
    selfCheckRule:
      'For 9×1 through 9×10, add the two digits of your answer — they ALWAYS equal 9! (54 → 5 + 4 = 9, 72 → 7 + 2 = 9)',
  },
  10: {
    tableNumber: 10,
    title: 'Zero Hero Shortcut',
    shortcutRule:
      'To multiply any whole number by 10, just pop a 0 onto the end!',
    workedExample: '10 × 8 = 80  and  10 × 12 = 120',
    selfCheckTitle: 'Ends-in-Zero Check',
    selfCheckRule:
      'Every 10× answer MUST end with 0 — no exceptions!',
  },
  11: {
    tableNumber: 11,
    title: 'Twin Digits Shortcut',
    shortcutRule:
      'For 1 through 9, just write the digit twice! For 10, 11, 12, do 10× plus one more group.',
    workedExample: '11 × 6 = 66  and  11 × 12 = 120 + 12 = 132',
    selfCheckTitle: 'Twin & Even/Odd Check',
    selfCheckRule:
      'Up to 11 × 9, both digits should match! And 11 × even = even, 11 × odd = odd.',
  },
  12: {
    tableNumber: 12,
    title: 'Ten + Two Combo Shortcut',
    shortcutRule:
      'Split 12 into 10 + 2! Multiply by 10, multiply by 2, and add them together.',
    workedExample: '12 × 6 → (10 × 6 = 60) + (2 × 6 = 12) = 72',
    selfCheckTitle: 'Always Even + 3s Check',
    selfCheckRule:
      'Because 12 is even, every 12× answer MUST be even — AND its digits always add up to 3, 6, or 9!',
  },
};

export const ADDITION_SHORTCUTS: Record<number, TableShortcut> = {
  0: {
    tableNumber: 0,
    title: 'Start Bigger & Flip-Flop Shortcut',
    shortcutRule:
      'Always start from the BIGGER number and count on the smaller one! 3 + 9 is way faster as 9 + 3.',
    workedExample: '3 + 9  →  start at 9, hop 3: 10, 11, 12!',
    selfCheckTitle: 'Even & Odd Parity Check',
    selfCheckRule:
      'Even + Even = Even, Odd + Odd = Even, and Even + Odd = Odd!',
  },
  1: {
    tableNumber: 1,
    title: 'Next-Door Neighbor Shortcut',
    shortcutRule:
      'Adding 1 just means saying the very next counting number!',
    workedExample: '8 + 1 = 9  and  11 + 1 = 12',
    selfCheckTitle: 'Even ↔ Odd Flip Check',
    selfCheckRule:
      'Adding 1 ALWAYS flips even to odd, or odd to even!',
  },
  2: {
    tableNumber: 2,
    title: 'Skip-One Hop Shortcut',
    shortcutRule:
      'Adding 2 jumps to the next even number (for evens) or the next odd number (for odds)!',
    workedExample: '6 + 2 = 8  and  7 + 2 = 9',
    selfCheckTitle: 'Same Team Check',
    selfCheckRule:
      'Because 2 is even, adding 2 keeps even numbers even and odd numbers odd!',
  },
  3: {
    tableNumber: 3,
    title: 'Hop 2 + 1 Shortcut',
    shortcutRule:
      'Jump up by 2 first, then add 1 tiny extra hop!',
    workedExample: '8 + 3 → (8 + 2 = 10) + 1 = 11',
    selfCheckTitle: 'Even ↔ Odd Flip Check',
    selfCheckRule:
      '3 is odd, so adding 3 flips even to odd and odd to even!',
  },
  4: {
    tableNumber: 4,
    title: 'Double-Hop (+2, +2) Shortcut',
    shortcutRule:
      'Add 2 once, then add 2 again — super smooth!',
    workedExample: '7 + 4 → 7 + 2 = 9 → 9 + 2 = 11',
    selfCheckTitle: 'Same Team Check',
    selfCheckRule:
      '4 is even! Even + 4 is ALWAYS even, and Odd + 4 is ALWAYS odd.',
  },
  5: {
    tableNumber: 5,
    title: 'Five-Frame & Doubles Shortcut',
    shortcutRule:
      'Remember 5 + 5 = 10! For bigger numbers like 5 + 7, split 7 into 5 + 2 → 10 + 2 = 12!',
    workedExample: '5 + 8 → (5 + 5 = 10) + 3 = 13',
    selfCheckTitle: 'Odd-Flip Check',
    selfCheckRule:
      '5 is odd, so Even + 5 = Odd and Odd + 5 = Even!',
  },
  6: {
    tableNumber: 6,
    title: 'Doubles & Near-Doubles Shortcut',
    shortcutRule:
      'Use 6 + 6 = 12 as your anchor! 6 + 7 is just one more (13), and 6 + 5 is one less (11).',
    workedExample: '6 + 7 → (6 + 6 = 12) + 1 = 13',
    selfCheckTitle: 'Same Team Check',
    selfCheckRule:
      '6 is even, so Even + 6 = Even and Odd + 6 = Odd!',
  },
  7: {
    tableNumber: 7,
    title: 'Make-a-10 Bridge Shortcut',
    shortcutRule:
      '7 needs just 3 to reach 10! Take 3 from the other number to make 10, then add what is left.',
    workedExample: '7 + 5 → (7 + 3 = 10) + 2 = 12',
    selfCheckTitle: 'Odd-Flip Check',
    selfCheckRule:
      '7 is odd! Odd + 7 = Even (7 + 9 = 16) and Even + 7 = Odd (7 + 6 = 13).',
  },
  8: {
    tableNumber: 8,
    title: 'Two-Away-From-10 Shortcut',
    shortcutRule:
      '8 only needs 2 more to make 10! Borrow 2 from the other number, make 10, and add the rest.',
    workedExample: '8 + 6 → (8 + 2 = 10) + 4 = 14',
    selfCheckTitle: 'Same Team Check',
    selfCheckRule:
      '8 is even! Even + 8 is ALWAYS even, and Odd + 8 is ALWAYS odd.',
  },
  9: {
    tableNumber: 9,
    title: 'Add 10, Take Away 1 Shortcut',
    shortcutRule:
      '9 is just 1 away from 10! Add 10 first, then step back 1 (the ones digit drops by 1).',
    workedExample: '9 + 7 → (10 + 7 = 17) − 1 = 16',
    selfCheckTitle: 'Ones-Digit Drop Check',
    selfCheckRule:
      'When adding 9 to 1–9, the ones digit is ALWAYS 1 less than the number you added! (9 + 6 = 15 → 5 is 1 less than 6)',
  },
  10: {
    tableNumber: 10,
    title: 'Tens-Place Hero Shortcut',
    shortcutRule:
      'Adding 10 keeps the exact same ones digit and bumps the tens digit up by 1!',
    workedExample: '10 + 7 = 17  and  10 + 12 = 22',
    selfCheckTitle: 'Matching Ones-Digit Check',
    selfCheckRule:
      'Check the last digit! Your answer MUST end in the exact same digit as the number you added to 10.',
  },
  11: {
    tableNumber: 11,
    title: 'Add 10, Then Hop 1 Shortcut',
    shortcutRule:
      'Add 10 first, then hop up 1 more!',
    workedExample: '11 + 7 → (10 + 7 = 17) + 1 = 18',
    selfCheckTitle: 'Odd-Flip Check',
    selfCheckRule:
      '11 is odd, so Even + 11 = Odd and Odd + 11 = Even!',
  },
  12: {
    tableNumber: 12,
    title: 'Add 10, Then Hop 2 Shortcut',
    shortcutRule:
      'Split 12 into 10 + 2! Add 10 first, then hop up 2 more.',
    workedExample: '12 + 7 → (10 + 7 = 17) + 2 = 19',
    selfCheckTitle: 'Same Team Check',
    selfCheckRule:
      '12 is even! Even + 12 = Even (12 + 8 = 20), Odd + 12 = Odd (12 + 7 = 19).',
  },
};

export function getShortcutForMode(
  mode: MathMode,
  tableNumber: number
): TableShortcut {
  const dict = mode === 'add' ? ADDITION_SHORTCUTS : TABLE_SHORTCUTS;
  return dict[tableNumber] || dict[0];
}

export interface SelfCheckRule {
  id: string;
  title: string;
  rule: string;
  example: string;
  badge: string;
  accentColor: string;
}

export const SELF_CHECK_RULES: SelfCheckRule[] = [
  {
    id: 'even-rule',
    title: 'The Even Number Rule',
    rule: 'Any number multiplied by an even number (2, 4, 6, 8, 10, 12) is ALWAYS even (ends in 0, 2, 4, 6, or 8)!',
    example: '7 × 4 = 28 (4 is even, so 28 must be even!)',
    badge: 'Even Check',
    accentColor: '#2B7BBB',
  },
  {
    id: 'odd-rule',
    title: 'Odd × Odd = Odd',
    rule: 'When BOTH numbers are odd (1, 3, 5, 7, 9, 11), the answer is ALWAYS odd too!',
    example: '7 × 9 = 63 (both odd → 63 is odd!)',
    badge: 'Odd Check',
    accentColor: '#C84B31',
  },
  {
    id: 'fives-ending',
    title: '5s Ending Check',
    rule: 'Multiplying by 5 ALWAYS ends in 0 (with an even number) or 5 (with an odd number).',
    example: '5 × 6 = 30 (ends in 0) · 5 × 7 = 35 (ends in 5)',
    badge: '5× Check',
    accentColor: '#2E8B57',
  },
  {
    id: 'tens-zero',
    title: '10s Zero Check',
    rule: 'Anything multiplied by 10 ALWAYS ends in 0.',
    example: '10 × 9 = 90 · 10 × 12 = 120',
    badge: '10× Check',
    accentColor: '#0284C7',
  },
  {
    id: 'nines-sum',
    title: 'Magic 9s Digit Sum',
    rule: 'For 9×1 through 9×10, add the digits of your answer — they ALWAYS add up to 9!',
    example: '9 × 8 = 72 → 7 + 2 = 9!',
    badge: '9× Check',
    accentColor: '#D97706',
  },
  {
    id: 'threes-sum',
    title: '3s & 6s Digit Sum',
    rule: 'Add the digits of any 3×, 6×, or 12× answer — they ALWAYS add up to 3, 6, or 9!',
    example: '3 × 8 = 24 → 2 + 4 = 6!',
    badge: '3× Check',
    accentColor: '#2EA89E',
  },
  {
    id: 'flip-flop',
    title: 'Flip-Flop Check',
    rule: 'Swap the two numbers to check! Multiplication gives the exact same answer backwards.',
    example: '4 × 7 = 28  and  7 × 4 = 28',
    badge: 'Swap Check',
    accentColor: '#E86A33',
  },
  {
    id: 'neighbor-step',
    title: 'Neighbor Step Check',
    rule: 'Check from a fact you already know! One step up just adds one more group.',
    example: 'Know 5 × 8 = 40? Then 6 × 8 must be 40 + 8 = 48!',
    badge: 'Step Check',
    accentColor: '#389A63',
  },
];

export const ADDITION_SELF_CHECK_RULES: SelfCheckRule[] = [
  {
    id: 'add-even-even',
    title: 'Even + Even = Even',
    rule: 'Two even numbers added together ALWAYS make an even answer!',
    example: '6 + 8 = 14 (even + even = even!)',
    badge: 'Even Check',
    accentColor: '#2B7BBB',
  },
  {
    id: 'add-odd-odd',
    title: 'Odd + Odd = Even!',
    rule: 'Surprise! Two odd numbers team up to make an EVEN answer!',
    example: '5 + 7 = 12 · 9 + 3 = 12 (both even!)',
    badge: 'Odd + Odd',
    accentColor: '#2E8B57',
  },
  {
    id: 'add-even-odd',
    title: 'Even + Odd = Odd',
    rule: 'When one number is even and the other is odd, the answer is ALWAYS odd!',
    example: '6 + 7 = 13 (even + odd = odd!)',
    badge: 'Mix Check',
    accentColor: '#C84B31',
  },
  {
    id: 'add-make-ten',
    title: 'Make-a-10 Partners',
    rule: 'Know your rainbow pairs to 10: 1+9, 2+8, 3+7, 4+6, 5+5! Use them to check big sums.',
    example: '8 + 5 → (8 + 2 = 10) + 3 = 13!',
    badge: 'Ten Pair',
    accentColor: '#D97706',
  },
  {
    id: 'add-flip-flop',
    title: 'Start Bigger (Flip-Flop)',
    rule: 'Addition works backwards too! Start on the bigger number and count on the smaller one.',
    example: '3 + 9 = 9 + 3 = 12',
    badge: 'Swap Check',
    accentColor: '#E86A33',
  },
  {
    id: 'add-plus-ten',
    title: '+10 Ones-Digit Check',
    rule: 'Adding 10 NEVER changes the ones digit — only the tens digit goes up by 1!',
    example: '10 + 7 = 17 (still ends in 7!)',
    badge: '+10 Check',
    accentColor: '#0284C7',
  },
  {
    id: 'add-plus-nine',
    title: '+9 Ones-Digit Drop',
    rule: 'Adding 9 to 1–9 makes the ones digit 1 less than the number you added!',
    example: '9 + 6 = 15 (5 is 1 less than 6!)',
    badge: '+9 Check',
    accentColor: '#2EA89E',
  },
  {
    id: 'add-subtract-back',
    title: 'Subtract-Back Check',
    rule: 'Check any addition answer by subtracting one piece back — you should land on the other number!',
    example: '8 + 5 = 13  because  13 − 5 = 8!',
    badge: 'Reverse Check',
    accentColor: '#389A63',
  },
];

export function getSelfCheckRulesForMode(mode: MathMode): SelfCheckRule[] {
  return mode === 'add' ? ADDITION_SELF_CHECK_RULES : SELF_CHECK_RULES;
}

function digitSum(n: number): number {
  let sum = 0;
  let val = Math.abs(Math.floor(n));
  while (val > 0) {
    sum += val % 10;
    val = Math.floor(val / 10);
  }
  return sum;
}

export function getDetectiveClueForGuess(
  mode: MathMode,
  a: number,
  b: number,
  guess: number
): string | null {
  if (mode === 'add') {
    if (guess <= Math.max(a, b)) {
      return `Detective Clue (Size Check): Adding two numbers always makes an answer bigger than ${Math.max(a, b)}!`;
    }
    const aEven = a % 2 === 0;
    const bEven = b % 2 === 0;
    const gEven = guess % 2 === 0;
    if (aEven && bEven && !gEven) {
      return 'Detective Clue (Even + Even): Both numbers are even, so the answer MUST be even too!';
    }
    if (!aEven && !bEven && !gEven) {
      return 'Detective Clue (Odd + Odd = Even): Two odd numbers added together ALWAYS make an even number!';
    }
    if (aEven !== bEven && gEven) {
      return 'Detective Clue (Even + Odd): One number is even and one is odd, so the answer MUST be odd!';
    }
    if ((a === 10 || b === 10) && guess % 10 !== (a === 10 ? b : a) % 10) {
      const other = a === 10 ? b : a;
      return `Detective Clue (+10 Check): Adding 10 keeps the exact same last digit (${other % 10})!`;
    }
    if ((a === 9 || b === 9) && Math.min(a, b) <= 9) {
      const other = a === 9 ? b : a;
      if (other >= 1 && other <= 9 && guess % 10 !== other - 1) {
        return `Detective Clue (+9 Check): Adding 9 to ${other} drops the last digit by 1 (should end in ${other - 1})!`;
      }
    }
    return null;
  }

  // Multiplication detective clues
  if (a === 1 || b === 1) {
    const other = a === 1 ? b : a;
    if (guess !== other) {
      return `Detective Clue (Mirror Rule): Anything times 1 stays the exact same number (${other})!`;
    }
  }
  if ((a === 10 || b === 10) && guess % 10 !== 0) {
    return 'Detective Clue (10s Check): Anything times 10 MUST end in 0!';
  }
  if (a === 5 || b === 5) {
    const other = a === 5 ? b : a;
    if (guess % 5 !== 0) {
      return 'Detective Clue (5s Check): Anything times 5 MUST end in 0 or 5!';
    }
    if (other % 2 === 0 && guess % 10 !== 0) {
      return 'Detective Clue (5s + Even Check): 5 times an even number ALWAYS ends in 0!';
    }
    if (other % 2 === 1 && guess % 10 !== 5) {
      return 'Detective Clue (5s + Odd Check): 5 times an odd number ALWAYS ends in 5!';
    }
  }
  if ((a % 2 === 0 || b % 2 === 0) && guess % 2 !== 0) {
    return 'Detective Clue (Even Rule): One of the numbers is even, so the answer MUST be even too (ending in 0, 2, 4, 6, or 8)!';
  }
  if (a % 2 === 1 && b % 2 === 1 && guess % 2 === 0) {
    return 'Detective Clue (Odd × Odd Rule): Both numbers are odd, so the answer MUST be odd too!';
  }
  if (
    (a === 9 || b === 9) &&
    a <= 10 &&
    b <= 10 &&
    guess >= 10 &&
    digitSum(guess) !== 9
  ) {
    return `Detective Clue (Magic 9s Check): For 9× facts up to 10, the digits always add up to 9 — ${guess}'s digits add up to ${digitSum(guess)}!`;
  }
  if (a > 1 && b > 1 && guess <= Math.max(a, b)) {
    return `Detective Clue (Size Check): Multiplying two numbers bigger than 1 makes an answer bigger than ${Math.max(a, b)}!`;
  }
  if ((a === 3 || b === 3) && guess > 0 && digitSum(guess) % 3 !== 0) {
    return 'Detective Clue (3s Check): The digits of any 3× answer always add up to 3, 6, or 9!';
  }
  return null;
}

export interface MasteryLevelConfig {
  level: MasteryLevel;
  label: string;
  shortLabel: string;
  crutchDescription: string;
  inputMode: 'choices' | 'keypad';
  autoOpenHint: boolean;
  allowHints: boolean;
  cleanStars: number;
  hintStars: number;
  badgeColor: string;
  badgeBg: string;
}

export const MASTERY_LEVELS: Record<MasteryLevel, MasteryLevelConfig> = {
  1: {
    level: 1,
    label: 'Level 1 · Explorer',
    shortLabel: 'Full Hints',
    crutchDescription: 'Visual helpers open to guide you step by step.',
    inputMode: 'choices',
    autoOpenHint: true,
    allowHints: true,
    cleanStars: 12,
    hintStars: 10,
    badgeColor: '#2E8B57',
    badgeBg: '#E6F6EC',
  },
  2: {
    level: 2,
    label: 'Level 2 · Adventurer',
    shortLabel: 'Peek Hints',
    crutchDescription: 'Try from memory first! Peek at a hint only if you need it.',
    inputMode: 'choices',
    autoOpenHint: false,
    allowHints: true,
    cleanStars: 15,
    hintStars: 10,
    badgeColor: '#2563EB',
    badgeBg: '#E8F0FE',
  },
  3: {
    level: 3,
    label: 'Level 3 · Champion',
    shortLabel: 'Number Pad',
    crutchDescription: 'Hints off! Tap the answer yourself on the big number pad.',
    inputMode: 'keypad',
    autoOpenHint: false,
    allowHints: false,
    cleanStars: 20,
    hintStars: 20,
    badgeColor: '#D97706',
    badgeBg: '#FEF3C7',
  },
  4: {
    level: 4,
    label: 'Level 4 · Star Master',
    shortLabel: 'Mastered',
    crutchDescription: 'Pure memory mastery! Earn bonus stars on every answer.',
    inputMode: 'keypad',
    autoOpenHint: false,
    allowHints: false,
    cleanStars: 25,
    hintStars: 25,
    badgeColor: '#C84B31',
    badgeBg: '#FDE8E2',
  },
};

export const AVATAR_SKINS: Record<
  AvatarSkinKey,
  { label: string; fill: string; highlight: string; shade: string; cheek: string }
> = {
  ivory: { label: 'Warm Ivory', fill: '#FFE2C6', highlight: '#FFF1E2', shade: '#E8B890', cheek: '#F58F8E' },
  peach: { label: 'Sunny Peach', fill: '#F7C9A0', highlight: '#FFE0C3', shade: '#DDA272', cheek: '#EF847A' },
  honey: { label: 'Golden Honey', fill: '#E3A972', highlight: '#F4C394', shade: '#C1824B', cheek: '#E0756B' },
  caramel: { label: 'Toasted Caramel', fill: '#C78750', highlight: '#DD9F69', shade: '#9F6230', cheek: '#D3655B' },
  chestnut: { label: 'Warm Chestnut', fill: '#995F38', highlight: '#B5774D', shade: '#744221', cheek: '#C0544C' },
  cocoa: { label: 'Deep Cocoa', fill: '#6E4127', highlight: '#89563A', shade: '#4E2A16', cheek: '#A44844' },
};

export const AVATAR_HAIR_STYLES: Record<AvatarHairStyleKey, string> = {
  classic: 'Side Sweep',
  puffs: 'Twin Puffs',
  curly: 'Bouncy Curls',
  bob: 'Cozy Bob',
  spiky: 'Star Spikes',
  braids: 'Twin Braids',
};

export const AVATAR_HAIR_COLORS: Record<
  AvatarHairColorKey,
  { label: string; base: string; highlight: string; dark: string }
> = {
  cocoa: { label: 'Cocoa Brown', base: '#4E3424', highlight: '#724E38', dark: '#301E14' },
  midnight: { label: 'Midnight Black', base: '#252936', highlight: '#454C63', dark: '#13161E' },
  chestnut: { label: 'Warm Chestnut', base: '#7B4628', highlight: '#A6653E', dark: '#522B16' },
  honey: { label: 'Sunny Blonde', base: '#D8A24A', highlight: '#F5CA76', dark: '#A67527' },
  ginger: { label: 'Copper Ginger', base: '#C65B2B', highlight: '#E87E49', dark: '#8E3B17' },
  berry: { label: 'Berry Plum', base: '#7C325B', highlight: '#AD4D81', dark: '#501D3A' },
};

export const AVATAR_ITEMS: AvatarItem[] = [
  { id: 'outfit_tee', name: 'Sunny Explorer Tee', category: 'outfit', price: 0, description: 'Comfy starter adventure shirt with a gold star crest.', accentColor: '#3B82C4' },
  { id: 'bg_meadow', name: 'Sprout Meadow', category: 'background', price: 0, description: 'Breezy sunny hills and wildflowers.', accentColor: '#67B97E' },

  // Hats
  { id: 'hat_cap', name: 'Rainbow Cap', category: 'hat', price: 20, description: 'Bright stitched sporty cap for speedy thinkers!', accentColor: '#EF6C57' },
  { id: 'hat_cat', name: 'Kitty Ears Band', category: 'hat', price: 30, description: 'Fluffy pastel kitty ears headband with a gold bell.', accentColor: '#F48FB1' },
  { id: 'hat_flower', name: 'Daisy Crown', category: 'hat', price: 40, description: 'Woven meadow flowers and sunny blossoms.', accentColor: '#F5A623' },
  { id: 'hat_dino', name: 'Dino Hood', category: 'hat', price: 55, description: 'Plush leafy-green dinosaur hoodie cap with felt spikes!', accentColor: '#3FA36C' },
  { id: 'hat_wizard', name: 'Starlight Wizard Hat', category: 'hat', price: 75, description: 'Velvet indigo wizard hat sprinkled with gold stars.', accentColor: '#2B59C3' },
  { id: 'hat_crown', name: 'Golden Star Crown', category: 'hat', price: 110, description: 'Brushed gold crown with faceted jewels for math royalty!', accentColor: '#F59E0B' },
  { id: 'hat_astro', name: 'Astro Visor Helmet', category: 'hat', price: 130, description: 'Glossy bubble helmet ready to blast off to 12!', accentColor: '#0EA5E9' },

  // Outfits
  { id: 'outfit_overalls', name: 'Berry Overalls', category: 'outfit', price: 35, description: 'Stitched denim overalls with brass buttons over stripes.', accentColor: '#3B82C4' },
  { id: 'outfit_hoodie', name: 'Mint Star Hoodie', category: 'outfit', price: 50, description: 'Ultra-cozy mint pullover with drawstrings & star patch.', accentColor: '#2FB380' },
  { id: 'outfit_cape', name: 'Hero Cape Suit', category: 'outfit', price: 80, description: 'Bold coral hero cape with gold medallion clasp!', accentColor: '#E85D4A' },
  { id: 'outfit_space', name: 'Galaxy Explorer Suit', category: 'outfit', price: 120, description: 'Space traveler suit with glowing mission console.', accentColor: '#0284C7' },

  // Accessories
  { id: 'acc_glasses', name: 'Starry Glasses', category: 'accessory', price: 25, description: 'Golden round frames with shiny lenses.', accentColor: '#F59E0B' },
  { id: 'acc_scarf', name: 'Cozy Stripes Scarf', category: 'accessory', price: 35, description: 'Knit striped scarf with fluffy fringe.', accentColor: '#E85D4A' },
  { id: 'acc_wand', name: 'Magic Star Wand', category: 'accessory', price: 60, description: 'Glowing golden wand that sparkles on big streaks!', accentColor: '#F5A623' },
  { id: 'acc_wings', name: 'Monarch Wings', category: 'accessory', price: 95, description: 'Translucent orange-and-gold butterfly wings!', accentColor: '#EA580C' },
  { id: 'acc_jetpack', name: 'Turbo Jet Pack', category: 'accessory', price: 135, description: 'Twin shiny thrusters to zoom through every table!', accentColor: '#0EA5E9' },

  // Backgrounds
  { id: 'bg_beach', name: 'Coral Cove', category: 'background', price: 40, description: 'Turquoise ocean waves and sunny seashells.', accentColor: '#14B8A6' },
  { id: 'bg_treehouse', name: 'Cozy Treehouse', category: 'background', price: 65, description: 'Golden autumn leaves and glowing paper lantern.', accentColor: '#D97706' },
  { id: 'bg_galaxy', name: 'Starlight Sky', category: 'background', price: 90, description: 'Twinkling nebula, ringed planet, and crescent moon.', accentColor: '#1D4ED8' },
];

export const PET_SPECIES: PetSpecies[] = [
  { id: 'fox', name: 'Pip', speciesLabel: 'Baby Fox', price: 35, favoriteTreat: 'Sweet Berries', bio: 'A bouncy orange fox kit who wags his fluffy tail for every right answer.', cheerLine: 'Yip-yip! You nailed it!', accentColor: '#E86A33', bgTint: '#FFF1EA' },
  { id: 'bunny', name: 'Mochi', speciesLabel: 'Cloud Bunny', price: 50, favoriteTreat: 'Honey Carrot', bio: 'Soft as a marshmallow! Hops super high whenever you get a streak.', cheerLine: 'Boing! Hop-tastic math!', accentColor: '#EC7FA9', bgTint: '#FFF0F6' },
  { id: 'frog', name: 'Bloop', speciesLabel: 'Lily Frog', price: 65, favoriteTreat: 'Starfruit Slice', bio: 'Loves skip-counting by jumping from lily pad to lily pad!', cheerLine: 'Ribbit! Leapin’ genius!', accentColor: '#3FA36C', bgTint: '#EBF9F1' },
  { id: 'dino', name: 'Pebble', speciesLabel: 'Pocket Dino', price: 90, favoriteTreat: 'Crunchy Leaf', bio: 'A friendly little triceratops who stomps happily for big tables.', cheerLine: 'ROAR! Dino-mite answer!', accentColor: '#2EA89E', bgTint: '#EAF8F7' },
  { id: 'owl', name: 'Luna', speciesLabel: 'Starry Owl', price: 120, favoriteTreat: 'Moon Acorn', bio: 'A wise little owlet with golden spectacles who loves tricky 7s and 8s.', cheerLine: 'Hoo-ray! Brilliant thinking!', accentColor: '#3B6EC2', bgTint: '#EDF3FC' },
  { id: 'dragon', name: 'Spark', speciesLabel: 'Mini Dragon', price: 155, favoriteTreat: 'Toasty Marshmallow', bio: 'Puffs tiny golden star sparkles instead of fire when you level up!', cheerLine: 'Fwoosh! You’re on fire!', accentColor: '#D9534F', bgTint: '#FDEEEC' },
  { id: 'narwhal', name: 'Bubbles', speciesLabel: 'Sea Narwhal', price: 195, favoriteTreat: 'Kelp Cookie', bio: 'Swims through waves blowing rainbow bubbles for Star Masters.', cheerLine: 'Splash! Ocean-sized brain!', accentColor: '#0EA5E9', bgTint: '#EAF7FE' },
  { id: 'unicorn', name: 'Nova', speciesLabel: 'Star Unicorn', price: 240, favoriteTreat: 'Rainbow Sugar Cube', bio: 'Legendary friend of the Starlight Summit with a shimmering golden horn.', cheerLine: 'Pure magic! Unstoppable!', accentColor: '#F59E0B', bgTint: '#FFF8E6' },
];

export const DEFAULT_OWNED_ITEMS = ['outfit_tee', 'bg_meadow'];

export const MAX_STAR_ROUNDS_PER_CATEGORY = 5;
export const PET_XP_PER_LEVEL = 2;
export const PET_MAX_LEVEL = 10;

export interface PetLevelTier {
  level: number;
  title: string;
  tier: 'starter' | 'silver' | 'gold' | 'legend';
  accent: string;
}

export const PET_LEVEL_TIERS: Record<number, PetLevelTier> = {
  1: { level: 1, title: 'Tiny Pal', tier: 'starter', accent: '#8A7E70' },
  2: { level: 2, title: 'Curious Kit', tier: 'starter', accent: '#3FA36C' },
  3: { level: 3, title: 'Happy Hopper', tier: 'silver', accent: '#2B7BBB' },
  4: { level: 4, title: 'Clever Helper', tier: 'silver', accent: '#2563EB' },
  5: { level: 5, title: 'Star Chaser', tier: 'gold', accent: '#D97706' },
  6: { level: 6, title: 'Super Sidekick', tier: 'gold', accent: '#E86A33' },
  7: { level: 7, title: 'Math Champion', tier: 'gold', accent: '#C84B31' },
  8: { level: 8, title: 'Hero Critter', tier: 'legend', accent: '#0EA5E9' },
  9: { level: 9, title: 'Cosmic Legend', tier: 'legend', accent: '#0284C7' },
  10: { level: 10, title: 'Grand Star Master', tier: 'legend', accent: '#F59E0B' },
};

export function getPetLevelTier(level: number): PetLevelTier {
  const clamped = Math.min(PET_MAX_LEVEL, Math.max(1, Math.floor(level)));
  return PET_LEVEL_TIERS[clamped] || PET_LEVEL_TIERS[1];
}

export function computePetLevelFromCare(carePoints: number): number {
  return Math.min(
    PET_MAX_LEVEL,
    1 + Math.floor(Math.max(0, carePoints) / PET_XP_PER_LEVEL)
  );
}

export function getPetXpProgress(carePoints: number, level: number): {
  currentInLevel: number;
  neededForNext: number;
  percent: number;
  isMax: boolean;
} {
  if (level >= PET_MAX_LEVEL) {
    return {
      currentInLevel: PET_XP_PER_LEVEL,
      neededForNext: PET_XP_PER_LEVEL,
      percent: 100,
      isMax: true,
    };
  }
  const currentInLevel = Math.max(0, carePoints) % PET_XP_PER_LEVEL;
  return {
    currentInLevel,
    neededForNext: PET_XP_PER_LEVEL,
    percent: Math.round((currentInLevel / PET_XP_PER_LEVEL) * 100),
    isMax: false,
  };
}

export function createDefaultProfile(
  ownerId = '',
  profileId = 'preview',
  displayName = 'Math Explorer',
  skin: AvatarSkinKey = 'peach',
  hairStyle: AvatarHairStyleKey = 'classic',
  hairColor: AvatarHairColorKey = 'cocoa'
): KidProfile {
  return {
    ownerId,
    profileId,
    displayName: displayName.slice(0, 40) || 'Math Explorer',
    starCoins: 0,
    totalStarsEarned: 0,
    totalCorrect: 0,
    totalAttempts: 0,
    bestStreak: 0,
    currentStreak: 0,
    avatarSkin: skin,
    avatarHairStyle: hairStyle,
    avatarHairColor: hairColor,
    equippedHat: '',
    equippedOutfit: 'outfit_tee',
    equippedAccessory: '',
    equippedBackground: 'bg_meadow',
    ownedItems: [...DEFAULT_OWNED_ITEMS],
    activePetId: '',
    soundEnabled: true,
  };
}

export function createDefaultSkillProgress(
  mode: MathMode,
  tableNumber: number,
  ownerId = '',
  profileId = 'preview'
): SkillProgress {
  const factScores: Record<string, number> = {};
  for (let m = 1; m <= 12; m += 1) {
    factScores[String(m)] = 0;
  }
  return {
    ownerId,
    profileId,
    mode,
    tableNumber,
    masteryLevel: 1,
    correctCount: 0,
    attemptCount: 0,
    cleanStreak: 0,
    roundsCompleted: 0,
    factScores,
  };
}
