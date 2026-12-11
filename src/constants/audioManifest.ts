export interface AudioScriptItem {
  key: string;
  category:
    | 'general'
    | 'consent'
    | 'practice'
    | 'kolam'
    | 'market'
    | 'pongal'
    | 'currency'
    | 'recall'
    | 'family'
    | 'results';
  /** Expected path relative to public/ */
  filePath: string;
  tamilScript: string;
  englishGloss: string;
  requiresClinicalReview: true;
  /** Synthetic edge-tts voice used until studio native Tamil recordings replace them */
  isSyntheticVoice: true;
}

/**
 * Complete 37-recording Tamil Audio Manifest (Content Pack v0.2, 8 Dec 2026).
 * Every tamilScript uses a single single-quoted literal for automatic extraction by generate_tamil_audio.py.
 */
export const TAMIL_AUDIO_MANIFEST: AudioScriptItem[] = [
  // General & preparation (3)
  {
    key: 's00_welcome',
    category: 'general',
    filePath: 'audio/ta/general/s00_welcome.mp3',
    tamilScript:
      'வணக்கம். இப்போது சில எளிய வேலைகளை நாம் செய்ய போகிறோம். இதற்கு நீங்கள் பதற வேண்டாம். இது ஒரு தேர்வு அல்ல.',
    englishGloss: 'Hello. We will do a few simple tasks. Do not worry; this is not an exam.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's05_consent',
    category: 'consent',
    filePath: 'audio/ta/consent/s05_consent.mp3',
    tamilScript:
      'வணக்கம். வயதானவர்களின் நினைவாற்றலைச் சோதிக்கும் ஒரு எளிய கைபேசிச் செயலியை நாங்கள் சோதித்துப் பார்க்கிறோம். இதில் சுமார் பன்னிரண்டு நிமிடங்கள் சில எளிய வேலைகள் இருக்கும்: விரலால் ஒரு கோலம் போடுவது, சில பொருட்களின் பெயர்களை நினைவில் வைப்பது, ஒரு படத்தைப் பற்றிப் பேசுவது, சில்லறை கணக்கிடுவது. உங்கள் குடும்பத்தினரிடமும் சில கேள்விகள் கேட்போம். நீங்கள் பேசுவது பதிவு செய்யப்படும். உங்கள் பெயர் எங்கும் சேமிக்கப்படாது. உங்கள் தகவல்கள் ரகசியமாக வைக்கப்படும். இது நோய் கண்டறியும் சோதனை அல்ல. ஏதேனும் மாற்றம் தெரிந்தால், மருத்துவரைப் பார்க்கச் சொல்வோம். இதில் கலந்துகொள்வது உங்கள் விருப்பம். எப்போது வேண்டுமானாலும் நிறுத்தலாம்; அதனால் உங்களுக்கு எந்தப் பாதிப்பும் இருக்காது. இதற்குக் கட்டணம் இல்லை. ஏதேனும் கேள்வி இருந்தால் இப்போது கேட்கலாம். இதில் கலந்துகொள்ள உங்களுக்குச் சம்மதமா?',
    englishGloss:
      'Complete prototype Tamil consent script explaining ~12 minute duration, tasks, voice recording, confidentiality, non-diagnostic nature, voluntary participation, right to stop, and asking permission.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's06_hearing',
    category: 'general',
    filePath: 'audio/ta/general/s06_hearing.mp3',
    tamilScript: 'இந்தக் குரல் உங்களுக்குக் கேட்கிறதா?',
    englishGloss: 'Can you hear this voice?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's07_dots',
    category: 'practice',
    filePath: 'audio/ta/practice/s07_dots.mp3',
    tamilScript: 'உங்களுடைய விரல்களை கொண்டு இந்த 2 புள்ளிகளையும் ஒரு கோட்டால் சேர்க்க முயற்சி செய்யுங்கள்.',
    englishGloss: 'Using your finger, try to join these two dots with a line.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's07_mango',
    category: 'practice',
    filePath: 'audio/ta/practice/s07_mango.mp3',
    tamilScript: 'கொடுக்கப்பட்டுள்ள பொருட்களில் மாம்பழத்தைத் தொடுங்கள்.',
    englishGloss: 'Of the items shown, touch the mango. (Options: mango, guava, pomegranate)',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },

  // Kolam copy (1)
  {
    key: 's08_kolam_copy',
    category: 'kolam',
    filePath: 'audio/ta/kolam/s08_kolam_copy.mp3',
    tamilScript:
      'மேலே உள்ள கோலத்தைப் பாருங்கள். கீழே உள்ள புள்ளிகளில் அதே கோலத்தை விரலால் போடுங்கள். முடிந்ததும் சொல்லுங்கள்.',
    englishGloss:
      'Look at the kolam above. Draw the same kolam on the dots below with your finger. Tell me when you finish.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },

  // Market list (9)
  {
    key: 's09_intro',
    category: 'market',
    filePath: 'audio/ta/market/s09_intro.mp3',
    tamilScript: 'நான் கடையில் வாங்க வேண்டிய ஐந்து பொருட்களைச் சொல்கிறேன். கவனமாகக் கேளுங்கள்.',
    englishGloss: 'I will say five things to buy at the shop. Listen carefully.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's09_item1',
    category: 'market',
    filePath: 'audio/ta/market/s09_item1.mp3',
    tamilScript: 'தக்காளி',
    englishGloss: 'Tomato',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's09_item2',
    category: 'market',
    filePath: 'audio/ta/market/s09_item2.mp3',
    tamilScript: 'வெங்காயம்',
    englishGloss: 'Onion',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's09_item3',
    category: 'market',
    filePath: 'audio/ta/market/s09_item3.mp3',
    tamilScript: 'கத்தரிக்காய்',
    englishGloss: 'Brinjal',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's09_item4',
    category: 'market',
    filePath: 'audio/ta/market/s09_item4.mp3',
    tamilScript: 'தேங்காய்',
    englishGloss: 'Coconut',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's09_item5',
    category: 'market',
    filePath: 'audio/ta/market/s09_item5.mp3',
    tamilScript: 'கீரை',
    englishGloss: 'Greens',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's09_say_back',
    category: 'market',
    filePath: 'audio/ta/market/s09_say_back.mp3',
    tamilScript: 'இப்போது சொல்லுங்கள், என்னென்ன வாங்க வேண்டும்?',
    englishGloss: 'Now tell me, what do we need to buy?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's09_trial2',
    category: 'market',
    filePath: 'audio/ta/market/s09_trial2.mp3',
    tamilScript: 'இன்னொரு முறை சொல்கிறேன். மீண்டும் கவனமாகக் கேளுங்கள்.',
    englishGloss: 'I will say them once more. Listen carefully again.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's09_remember',
    category: 'market',
    filePath: 'audio/ta/market/s09_remember.mp3',
    tamilScript: 'இந்தப் பொருட்களை நினைவில் வைத்துக்கொள்ளுங்கள். பிறகு மறுபடியும் கேட்பேன்.',
    englishGloss: 'Keep these in mind. I will ask again later.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },

  // Pongal picture talk (1)
  {
    key: 's10_picture',
    category: 'pongal',
    filePath: 'audio/ta/pongal/s10_picture.mp3',
    tamilScript: 'இந்தப் படத்தில் என்ன நடக்கிறது என்று சொல்லுங்கள். நீங்கள் பார்க்கும் எல்லாவற்றையும் சொல்லுங்கள்.',
    englishGloss: 'Tell me what is happening in this picture. Say everything you see.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },

  // Shop calculations (4)
  {
    key: 's11_intro',
    category: 'currency',
    filePath: 'audio/ta/currency/s11_intro.mp3',
    tamilScript:
      'நீங்கள் ஒரு கடைக்காரர். ஒருவர் உங்களிடம் பொருட்கள் வாங்குகிறார். நான் கேட்கும் தொகையை, கீழே உள்ள நோட்டுகள், காசுகளைத் தொட்டுக் காட்டுங்கள்.',
    englishGloss:
      'You are a shopkeeper. Someone is buying from you. Show the amount I ask for by touching the notes and coins below.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's11_p1',
    category: 'currency',
    filePath: 'audio/ta/currency/s11_p1.mp3',
    tamilScript: 'பால் பாக்கெட் விலை இருபது ரூபாய். அவர் ஐம்பது ரூபாய் கொடுத்தார். மீதி எவ்வளவு கொடுக்க வேண்டும்?',
    englishGloss: 'The milk packet costs twenty rupees. The customer gives fifty rupees. How much change should be returned? (₹30)',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's11_p2',
    category: 'currency',
    filePath: 'audio/ta/currency/s11_p2.mp3',
    tamilScript: 'சோப்பு இருபத்தைந்து ரூபாய், டீத்தூள் பதினைந்து ரூபாய். மொத்தம் எவ்வளவு வாங்க வேண்டும்? நோட்டுகளைத் தொட்டுக் காட்டுங்கள்.',
    englishGloss: 'Soap ₹25 and tea powder ₹15. Show total the customer must pay. (₹40)',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's11_p3',
    category: 'currency',
    filePath: 'audio/ta/currency/s11_p3.mp3',
    tamilScript: 'எண்ணெய் நாற்பத்தைந்து ரூபாய், பிஸ்கட் பதினைந்து ரூபாய். அவர் நூறு ரூபாய் கொடுத்தார். மீதி எவ்வளவு கொடுக்க வேண்டும்?',
    englishGloss: 'Oil ₹45 and biscuits ₹15; customer gives ₹100. Give the change. (₹40)',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },

  // Delayed recall (3)
  {
    key: 's12_recall',
    category: 'recall',
    filePath: 'audio/ta/recall/s12_recall.mp3',
    tamilScript: 'முன்பு நான் சொன்ன கடைப் பொருட்கள் என்னென்ன? நினைவில் உள்ளவற்றைச் சொல்லுங்கள்.',
    englishGloss: 'Which shop items did I say earlier? Say the ones you remember.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's12_cue',
    category: 'recall',
    filePath: 'audio/ta/recall/s12_cue.mp3',
    tamilScript: 'இவற்றில் எது நான் சொன்ன பட்டியலில் இருந்தது? அதைத் தொடுங்கள்.',
    englishGloss: 'Which of these was on my list? Touch it.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's13_kolam_recall',
    category: 'recall',
    filePath: 'audio/ta/recall/s13_kolam_recall.mp3',
    tamilScript: 'முன்பு நீங்கள் போட்ட கோலத்தை நினைவில் இருந்து மீண்டும் போடுங்கள்.',
    englishGloss: 'Draw the kolam you drew earlier, from memory.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },

  // Family questionnaire (9)
  {
    key: 's14_intro',
    category: 'family',
    filePath: 'audio/ta/family/s14_intro.mp3',
    tamilScript:
      'இப்போது குடும்பத்தினரிடம் சில கேள்விகள். கடந்த சில ஆண்டுகளில், நினைவு அல்லது யோசிக்கும் திறன் காரணமாக, முன்பைவிட இந்த மாற்றங்கள் தெரிகிறதா என்று சொல்லுங்கள்.',
    englishGloss:
      'Some questions for the family. Over the last few years, because of memory or thinking, not physical illness, have you noticed these changes compared with before?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's14_q1',
    category: 'family',
    filePath: 'audio/ta/family/s14_q1.mp3',
    tamilScript: 'சமீபத்தில் நடந்த நிகழ்வுகளையோ பேசியவற்றையோ மறந்துவிடுகிறாரா?',
    englishGloss: 'Forgets recent events or conversations?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's14_q2',
    category: 'family',
    filePath: 'audio/ta/family/s14_q2.mp3',
    tamilScript: 'ஒரே கேள்வியையோ கதையையோ மீண்டும் மீண்டும் சொல்கிறாரா?',
    englishGloss: 'Repeats the same question or story again and again?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's14_q3',
    category: 'family',
    filePath: 'audio/ta/family/s14_q3.mp3',
    tamilScript: 'பொருட்களை எங்கே வைத்தார் என்று மறந்து, அடிக்கடி தேடுகிறாரா?',
    englishGloss: 'Forgets where things are kept and searches for them often?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's14_q4',
    category: 'family',
    filePath: 'audio/ta/family/s14_q4.mp3',
    tamilScript: 'பணம் எண்ணுவதிலோ சில்லறை கணக்கிலோ சிரமப்படுகிறாரா?',
    englishGloss: 'Has trouble counting money or working out change?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's14_q5',
    category: 'family',
    filePath: 'audio/ta/family/s14_q5.mp3',
    tamilScript: 'பழக்கமான இடங்களில் வழி தவறுகிறாரா?',
    englishGloss: 'Gets lost in familiar places?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's14_q6',
    category: 'family',
    filePath: 'audio/ta/family/s14_q6.mp3',
    tamilScript: 'சமையல் அல்லது வீட்டு வேலைகளைச் செய்வதில் முன்பைவிட சிரமப்படுகிறாரா?',
    englishGloss: 'Has more difficulty with cooking or household work?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's14_q7',
    category: 'family',
    filePath: 'audio/ta/family/s14_q7.mp3',
    tamilScript: 'வழக்கமான செயல்களிலும் விருப்பங்களிலும் ஆர்வம் குறைந்துவிட்டதா?',
    englishGloss: 'Has lost interest in usual activities and hobbies?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's14_q8',
    category: 'family',
    filePath: 'audio/ta/family/s14_q8.mp3',
    tamilScript: 'கோலம் போடுவதையோ தன் வழக்கமான வேலையையோ நிறுத்திவிட்டாரா, அல்லது அதில் தவறுகள் செய்கிறாரா?',
    englishGloss: 'Has stopped drawing kolam or doing their usual work, or makes mistakes in it?',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },

  // Results (3)
  {
    key: 's15_green',
    category: 'results',
    filePath: 'audio/ta/results/s15_green.mp3',
    tamilScript: 'இன்றைய சோதனையில் கவலைப்பட வேண்டிய அறிகுறிகள் இல்லை. இது ஒரு ஆரம்பச் சோதனை மட்டுமே.',
    englishGloss: 'Today’s check shows nothing to worry about. This is only a first check.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's15_amber',
    category: 'results',
    filePath: 'audio/ta/results/s15_amber.mp3',
    tamilScript:
      'சில பகுதிகளில் சிறிய மாற்றங்கள் தெரிகின்றன. 6 மாதம் கழித்து மீண்டும் நாம் உங்களை சோதித்துப் பார்க்கலாம். இப்போதைக்கு நீங்கள் பயப்பட வேண்டிய அவசியம் இல்லை.',
    englishGloss: 'Small changes in some areas. We can check you again after 6 months. No need to worry now.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's15_red',
    category: 'results',
    filePath: 'audio/ta/results/s15_red.mp3',
    tamilScript:
      'மேலும் பரிசோதனைக்காக ஆரம்ப சுகாதார நிலைய மருத்துவரை பாருங்கள். அவர் உங்களை பரிசோதனை செய்துவிட்டு உங்களின் உடல்நிலை குறித்து அறிவுரை அளிப்பார்.',
    englishGloss: 'Please see the PHC doctor for further examination and advice about your health.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },

  // General transitions (2)
  {
    key: 's99_next',
    category: 'general',
    filePath: 'audio/ta/general/s99_next.mp3',
    tamilScript: 'சரி, அடுத்ததுக்குப் போகலாம்.',
    englishGloss: 'Okay, let us go to the next one.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
  {
    key: 's99_thanks',
    category: 'general',
    filePath: 'audio/ta/general/s99_thanks.mp3',
    tamilScript: 'நன்றி. நீங்கள் நன்றாகச் செய்தீர்கள்.',
    englishGloss: 'Thank you. You did well.',
    requiresClinicalReview: true,
    isSyntheticVoice: true,
  },
];

export const AUDIO_SCRIPT_MAP: Record<string, AudioScriptItem> = Object.fromEntries(
  TAMIL_AUDIO_MANIFEST.map((item) => [item.key, item]),
);
