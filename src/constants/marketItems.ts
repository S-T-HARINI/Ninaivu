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

export const MARKET_ITEMS: MarketItemDef[] = [
  {
    id: 'tomato',
    tamil: 'தக்காளி',
    english: 'Tomato',
    audioKey: 'market_item_tomato',
    distractors: [
      { id: 'potato', tamil: 'உருளைக்கிழங்கு', english: 'Potato' },
      { id: 'carrot', tamil: 'கேரட்', english: 'Carrot' },
    ],
  },
  {
    id: 'onion',
    tamil: 'வெங்காயம்',
    english: 'Onion',
    audioKey: 'market_item_onion',
    distractors: [
      { id: 'garlic', tamil: 'பூண்டு', english: 'Garlic' },
      { id: 'ginger', tamil: 'இஞ்சி', english: 'Ginger' },
    ],
  },
  {
    id: 'brinjal',
    tamil: 'கத்தரிக்காய்',
    english: 'Brinjal',
    audioKey: 'market_item_brinjal',
    distractors: [
      { id: 'okra', tamil: 'வெண்டைக்காய்', english: 'Ladies finger' },
      { id: 'drumstick', tamil: 'முருங்கைக்காய்', english: 'Drumstick' },
    ],
  },
  {
    id: 'banana',
    tamil: 'வாழைப்பழம்',
    english: 'Banana',
    audioKey: 'market_item_banana',
    distractors: [
      { id: 'mango', tamil: 'மாம்பழம்', english: 'Mango' },
      { id: 'guava', tamil: 'கொய்யாப்பழம்', english: 'Guava' },
    ],
  },
  {
    id: 'coconut',
    tamil: 'தேங்காய்',
    english: 'Coconut',
    audioKey: 'market_item_coconut',
    distractors: [
      { id: 'potato', tamil: 'உருளைக்கிழங்கு', english: 'Potato' },
      { id: 'carrot', tamil: 'கேரட்', english: 'Carrot' },
    ],
  },
];
