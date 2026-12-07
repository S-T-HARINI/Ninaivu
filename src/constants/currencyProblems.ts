export interface CurrencyDenomination {
  value: number;
  kind: 'coin' | 'note';
  label: string;
  colorHex: string;
}

export const CURRENCY_DENOMINATIONS: CurrencyDenomination[] = [
  { value: 10, kind: 'note', label: '₹10', colorHex: '#D8A47F' },
  { value: 20, kind: 'note', label: '₹20', colorHex: '#D6D984' },
  { value: 50, kind: 'note', label: '₹50', colorHex: '#8ECAE6' },
  { value: 5, kind: 'coin', label: '₹5', colorHex: '#E0C068' },
  { value: 2, kind: 'coin', label: '₹2', colorHex: '#D0D5DD' },
  { value: 1, kind: 'coin', label: '₹1', colorHex: '#C8CDD5' },
];

export interface ChangeProblemDef {
  id: string;
  difficulty: 1 | 2 | 3;
  itemKey: 'tomato' | 'banana' | 'coconut';
  itemNameEn: string;
  itemNameTa: string;
  priceRupees: number;
  paidRupees: number;
  expectedChangeRupees: number;
  audioKey: string;
}

export const DEFAULT_CHANGE_PROBLEMS: ChangeProblemDef[] = [
  {
    id: 'change_1',
    difficulty: 1,
    itemKey: 'tomato',
    itemNameEn: 'Tomatoes',
    itemNameTa: 'தக்காளி',
    priceRupees: 30,
    paidRupees: 50,
    expectedChangeRupees: 20,
    audioKey: 'currency_problem_1',
  },
  {
    id: 'change_2',
    difficulty: 2,
    itemKey: 'banana',
    itemNameEn: 'Bananas',
    itemNameTa: 'வாழைப்பழம்',
    priceRupees: 15,
    paidRupees: 20,
    expectedChangeRupees: 5,
    audioKey: 'currency_problem_2',
  },
  {
    id: 'change_3',
    difficulty: 3,
    itemKey: 'coconut',
    itemNameEn: 'Coconut',
    itemNameTa: 'தேங்காய்',
    priceRupees: 23,
    paidRupees: 50,
    expectedChangeRupees: 27,
    audioKey: 'currency_problem_3',
  },
];
