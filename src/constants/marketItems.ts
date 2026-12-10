export interface MarketItemDef {
  id: string;
  tamil: string;
  english: string;
  audioKey: string;
  distractors: Array<{
    id: string;
    tamil: string;
    english: string;
  }>;
}

/**
 * Updated Market List (Content Pack v0.2, 8 Dec 2026):
 * 1. Tomato, 2. Onion, 3. Brinjal, 4. Coconut, 5. Greens (கீரை).
 * Banana removed completely across practice, market, shop, and recall tasks.
 */
export const MARKET_ITEMS: MarketItemDef[] = [
  {
    id: 'tomato',
    tamil: 'தக்காளி',
    english: 'Tomato',
    audioKey: 's09_item1',
    distractors: [
      { id: 'potato', tamil: 'உருளைக்கிழங்கு', english: 'Potato' },
      { id: 'carrot', tamil: 'கேரட்', english: 'Carrot' },
    ],
  },
  {
    id: 'onion',
    tamil: 'வெங்காயம்',
    english: 'Onion',
    audioKey: 's09_item2',
    distractors: [
      { id: 'garlic', tamil: 'பூண்டு', english: 'Garlic' },
      { id: 'ginger', tamil: 'இஞ்சி', english: 'Ginger' },
    ],
  },
  {
    id: 'brinjal',
    tamil: 'கத்தரிக்காய்',
    english: 'Brinjal',
    audioKey: 's09_item3',
    distractors: [
      { id: 'okra', tamil: 'வெண்டைக்காய்', english: 'Ladies finger' },
      { id: 'drumstick', tamil: 'முருங்கைக்காய்', english: 'Drumstick' },
    ],
  },
  {
    id: 'coconut',
    tamil: 'தேங்காய்',
    english: 'Coconut',
    audioKey: 's09_item4',
    distractors: [
      { id: 'pumpkin', tamil: 'பூசணிக்காய்', english: 'Pumpkin' },
      { id: 'bottle_gourd', tamil: 'சுரைக்காய்', english: 'Bottle gourd' },
    ],
  },
  {
    id: 'greens',
    tamil: 'கீரை',
    english: 'Greens',
    audioKey: 's09_item5',
    distractors: [
      { id: 'cabbage', tamil: 'முட்டைக்கோஸ்', english: 'Cabbage' },
      { id: 'cauliflower', tamil: 'காலிஃபிளவர்', english: 'Cauliflower' },
    ],
  },
];
