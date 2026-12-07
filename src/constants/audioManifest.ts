export interface AudioScriptItem {
  key: string;
  category:
    | 'consent'
    | 'practice'
    | 'kolam'
    | 'market'
    | 'pongal'
    | 'currency'
    | 'recall'
    | 'family';
  /** Expected path relative to public/ */
  filePath: string;
  tamilScript: string;
  englishGloss: string;
  requiresClinicalReview: true;
  /** Synthetic edge-tts voice used until studio human recordings replace them */
  isSyntheticVoice: true;
}

export const TAMIL_AUDIO_MANIFEST: AudioScriptItem[] = [
  {
    key: 'consent_intro',
    category: 'consent',
    filePath: 'audio/ta/consent/consent_intro.mp3',
    tamilScript:
      'இது நினைவாற்றலைப் பரிசோதிக்கும் ஒரு எளிய பயிற்சி. இது நோய் கண்டறியும் மருத்துவப் பரிசோதனை அல்ல. நீங்கள் விரும்பினால் மட்டுமே பங்கேற்கலாம்; எந்த நேரத்திலும் நிறுத்திக்கொள்ளலாம்.',
    englishGloss:
      'This is a simple memory screening exercise, not a medical diagnosis. Participation is voluntary and you may stop at any time.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'practice_join_dots',
    category: 'practice',
    filePath: 'audio/ta/practice/practice_join_dots.mp3',
    tamilScript: 'இந்த இரண்டு புள்ளிகளையும் உங்கள் விரலால் இணைக்கவும்.',
    englishGloss: 'Join these two dots with your finger.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'practice_touch_mango',
    category: 'practice',
    filePath: 'audio/ta/practice/practice_touch_mango.mp3',
    tamilScript: 'இதில் மாம்பழத்தைத் தொடவும்.',
    englishGloss: 'Touch the mango.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'kolam_copy_instruction',
    category: 'kolam',
    filePath: 'audio/ta/kolam/kolam_copy_instruction.mp3',
    tamilScript:
      'மேலே காட்டப்பட்டுள்ள கோலத்தைப் பார்த்து, கீழே உள்ள புள்ளிகளில் அதே கோலத்தை வரையுங்கள்.',
    englishGloss:
      'Look at the kolam shown above and draw the same kolam on the dots below.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'market_list_intro',
    category: 'market',
    filePath: 'audio/ta/market/market_list_intro.mp3',
    tamilScript:
      'சந்தையில் வாங்க வேண்டிய ஐந்து பொருட்களை நான் சொல்கிறேன். கவனமாகக் கேட்டு, பிறகு திரும்பச் சொல்லுங்கள்.',
    englishGloss:
      'I will say five items to buy at the market. Listen carefully and repeat them.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'market_item_tomato',
    category: 'market',
    filePath: 'audio/ta/market/market_item_tomato.mp3',
    tamilScript: 'தக்காளி',
    englishGloss: 'Tomato',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'market_item_onion',
    category: 'market',
    filePath: 'audio/ta/market/market_item_onion.mp3',
    tamilScript: 'வெங்காயம்',
    englishGloss: 'Onion',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'market_item_brinjal',
    category: 'market',
    filePath: 'audio/ta/market/market_item_brinjal.mp3',
    tamilScript: 'கத்தரிக்காய்',
    englishGloss: 'Brinjal',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'market_item_banana',
    category: 'market',
    filePath: 'audio/ta/market/market_item_banana.mp3',
    tamilScript: 'வாழைப்பழம்',
    englishGloss: 'Banana',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'market_item_coconut',
    category: 'market',
    filePath: 'audio/ta/market/market_item_coconut.mp3',
    tamilScript: 'தேங்காய்',
    englishGloss: 'Coconut',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'pongal_picture_talk',
    category: 'pongal',
    filePath: 'audio/ta/pongal/pongal_picture_talk.mp3',
    tamilScript: 'இந்தப் படத்தில் என்ன நடக்கிறது என்று சொல்லுங்கள்.',
    englishGloss: 'Tell me what is happening in this picture.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'currency_problem_1',
    category: 'currency',
    filePath: 'audio/ta/currency/currency_problem_1.mp3',
    tamilScript: 'தக்காளி முப்பது ரூபாய். நீங்கள் ஐம்பது ரூபாய் கொடுத்தால், மீதி எவ்வளவு சில்லறை வரும்?',
    englishGloss: 'Tomatoes cost ₹30. If you give ₹50, how much change should you get?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'currency_problem_2',
    category: 'currency',
    filePath: 'audio/ta/currency/currency_problem_2.mp3',
    tamilScript: 'வாழைப்பழம் பதினைந்து ரூபாய். நீங்கள் இருபது ரூபாய் கொடுத்தால், மீதி எவ்வளவு வரும்?',
    englishGloss: 'Bananas cost ₹15. If you give ₹20, how much change should you get?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'currency_problem_3',
    category: 'currency',
    filePath: 'audio/ta/currency/currency_problem_3.mp3',
    tamilScript: 'தேங்காய் இருபத்து மூன்று ரூபாய். நீங்கள் ஐம்பது ரூபாய் கொடுத்தால், மீதி எவ்வளவு வரும்?',
    englishGloss: 'Coconut costs ₹23. If you give ₹50, how much change should you get?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'delayed_market_recall',
    category: 'recall',
    filePath: 'audio/ta/recall/delayed_market_recall.mp3',
    tamilScript: 'முன்பு சந்தையில் வாங்கச் சொன்ன பொருட்கள் என்னென்ன என்று நினைவுபடுத்திச் சொல்லுங்கள்.',
    englishGloss: 'Please recall the market items we asked you to buy earlier.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'delayed_market_cue',
    category: 'recall',
    filePath: 'audio/ta/recall/delayed_market_cue.mp3',
    tamilScript: 'இதில் நாம் சந்தையில் வாங்கச் சொன்ன பொருள் எது என்று தொடவும்.',
    englishGloss: 'Touch the item that was on our market list.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'kolam_recall_instruction',
    category: 'recall',
    filePath: 'audio/ta/recall/kolam_recall_instruction.mp3',
    tamilScript: 'முன்பு வரைந்த கோலத்தை நினைவில் கொண்டு மீண்டும் வரையுங்கள்.',
    englishGloss: 'Draw the kolam you drew earlier from memory.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'family_q1',
    category: 'family',
    filePath: 'audio/ta/family/family_q1.mp3',
    tamilScript: 'முன்பை விட அடிக்கடி பழக்கமான பொருட்களை எங்கே வைத்தோம் என்று மறந்துவிடுகிறார்களா?',
    englishGloss: 'Misplacing familiar objects more often than before?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'family_q2',
    category: 'family',
    filePath: 'audio/ta/family/family_q2.mp3',
    tamilScript: 'ஒரே கேள்வியை மீண்டும் மீண்டும் கேட்கிறார்களா?',
    englishGloss: 'Repeating the same questions?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'family_q3',
    category: 'family',
    filePath: 'audio/ta/family/family_q3.mp3',
    tamilScript: 'சமீபத்தில் நடந்த உரையாடல்கள் அல்லது நிகழ்வுகளை மறந்துவிடுகிறார்களா?',
    englishGloss: 'Forgetting recent conversations or events?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'family_q4',
    category: 'family',
    filePath: 'audio/ta/family/family_q4.mp3',
    tamilScript: 'வழக்கமாகச் செய்யும் வீட்டு வேலைகளைச் செய்வதில் இப்போது சிரமம் இருக்கிறதா?',
    englishGloss: 'Difficulty completing familiar household tasks?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'family_q5',
    category: 'family',
    filePath: 'audio/ta/family/family_q5.mp3',
    tamilScript: 'அன்றாடப் பணம் அல்லது சில்லறை கணக்குப் பார்ப்பதில் சிரமம் இருக்கிறதா?',
    englishGloss: 'Difficulty handling everyday money?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'family_q6',
    category: 'family',
    filePath: 'audio/ta/family/family_q6.mp3',
    tamilScript: 'பழக்கமான இடங்கள் அல்லது அன்றாட வழக்கங்களில் குழப்பம் ஏற்படுகிறதா?',
    englishGloss: 'Becoming confused about familiar places or routines?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'family_q7',
    category: 'family',
    filePath: 'audio/ta/family/family_q7.mp3',
    tamilScript: 'கோலம் போடுவது போன்ற பழக்கமான செயல்களில் புதிய தவறுகள் ஏற்படுகிறதா?',
    englishGloss: 'Making new mistakes in familiar activities including kolam?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 'family_q8',
    category: 'family',
    filePath: 'audio/ta/family/family_q8.mp3',
    tamilScript: 'அன்றாடச் செயல்களுக்கு குடும்பத்தினரை அதிகமாகச் சார்ந்திருக்கிறார்களா?',
    englishGloss: 'Increased dependence on family members?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
];

export const AUDIO_SCRIPT_MAP: Record<string, AudioScriptItem> = Object.fromEntries(
  TAMIL_AUDIO_MANIFEST.map((item) => [item.key, item]),
);
