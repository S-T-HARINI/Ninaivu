export interface CurrencyDenomination {
  value: number;
  kind: 'coin' | 'note';
  label: string;
  colorHex: string;
}

export const CURRENCY_DENOMINATIONS: CurrencyDenomination[] = [
  { value: 50, kind: 'note', label: '₹50', colorHex: '#8ECAE6' },
  { value: 20, kind: 'note', label: '₹20', colorHex: '#D6D984' },
  { value: 10, kind: 'note', label: '₹10', colorHex: '#D8A47F' },
  { value: 5, kind: 'coin', label: '₹5', colorHex: '#E0C068' },
  { value: 2, kind: 'coin', label: '₹2', colorHex: '#D0D5DD' },
  { value: 1, kind: 'coin', label: '₹1', colorHex: '#C8CDD5' },
];

export type ShopProductKey = 'milk_packet' | 'soap' | 'tea_powder' | 'oil' | 'biscuits';

export interface ShopProblemLineItem {
  productKey: ShopProductKey;
  nameEn: string;
  nameTa: string;
  priceRupees: number;
}

export interface ChangeProblemDef {
  id: string;
  difficulty: 1 | 2 | 3;
  operationKind: 'subtraction' | 'addition' | 'addition_then_subtraction';
  items: ShopProblemLineItem[];
  itemKey: ShopProductKey;
  itemNameEn: string;
  itemNameTa: string;
  priceRupees: number;
  paidRupees: number;
  expectedChangeRupees: number;
  maxPoints: number;
  audioKey: string;
}

/**
 * Updated Shop Calculations (Content Pack v0.2, 8 Dec 2026):
 * Participant acts as shopkeeper; total calculation score = 15 (3 + 5 + 7).
 * None of these items appear in the Market List.
 */
export const DEFAULT_CHANGE_PROBLEMS: ChangeProblemDef[] = [
  {
    id: 'shop_1',
    difficulty: 1,
    operationKind: 'subtraction',
    items: [
      {
        productKey: 'milk_packet',
        nameEn: 'Milk packet',
        nameTa: 'பால் பாக்கெட்',
        priceRupees: 30,
      },
    ],
    itemKey: 'milk_packet',
    itemNameEn: 'Milk packet',
    itemNameTa: 'பால் பாக்கெட்',
    priceRupees: 30,
    paidRupees: 50,
    expectedChangeRupees: 20,
    maxPoints: 3,
    audioKey: 's11_p1',
  },
  {
    id: 'shop_2',
    difficulty: 2,
    operationKind: 'addition',
    items: [
      {
        productKey: 'soap',
        nameEn: 'Soap',
        nameTa: 'சோப்பு',
        priceRupees: 25,
      },
      {
        productKey: 'tea_powder',
        nameEn: 'Tea powder',
        nameTa: 'டீத்தூள்',
        priceRupees: 15,
      },
    ],
    itemKey: 'soap',
    itemNameEn: 'Soap ₹25 + Tea powder ₹15',
    itemNameTa: 'சோப்பு ₹25 + டீத்தூள் ₹15',
    priceRupees: 40,
    paidRupees: 40,
    expectedChangeRupees: 40,
    maxPoints: 5,
    audioKey: 's11_p2',
  },
  {
    id: 'shop_3',
    difficulty: 3,
    operationKind: 'addition_then_subtraction',
    items: [
      {
        productKey: 'oil',
        nameEn: 'Oil',
        nameTa: 'எண்ணெய்',
        priceRupees: 45,
      },
      {
        productKey: 'biscuits',
        nameEn: 'Biscuits',
        nameTa: 'பிஸ்கட்',
        priceRupees: 15,
      },
    ],
    itemKey: 'oil',
    itemNameEn: 'Oil ₹45 + Biscuits ₹15',
    itemNameTa: 'எண்ணெய் ₹45 + பிஸ்கட் ₹15',
    priceRupees: 60,
    paidRupees: 100,
    expectedChangeRupees: 40,
    maxPoints: 7,
    audioKey: 's11_p3',
  },
];
