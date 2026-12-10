export interface PongalElementDef {
  id: string;
  labelEn: string;
  labelTa: string;
  alsoAccept: string;
}

/**
 * Exact 10 scene elements for the supplied Pongal illustration (Content Pack v0.2, p. 8).
 * Plus 2 bonus points for overall activity ("cooking Pongal" / "celebrating Pongal") = 12 product max.
 */
export const PONGAL_SCENE_ELEMENTS: PongalElementDef[] = [
  { id: 'pot', labelEn: 'Pot boiling over', labelTa: 'பொங்கல் பானை', alsoAccept: 'pongal, rice pot, milk boiling over' },
  { id: 'fire', labelEn: 'Fire under the pot', labelTa: 'அடுப்பு / நெருப்பு', alsoAccept: 'stove, firewood, cooking' },
  { id: 'sugarcane', labelEn: 'Sugarcane', labelTa: 'கரும்பு', alsoAccept: 'sugarcane' },
  { id: 'turmeric', labelEn: 'Turmeric plant on the pot', labelTa: 'மஞ்சள் கொத்து', alsoAccept: 'turmeric, leaves on the pot' },
  { id: 'kolam', labelEn: 'Kolam', labelTa: 'கோலம்', alsoAccept: 'rangoli, design on the ground' },
  { id: 'banana_tree', labelEn: 'Banana tree', labelTa: 'வாழை மரம்', alsoAccept: 'banana plant, plantain tree' },
  { id: 'cow', labelEn: 'Cow', labelTa: 'மாடு / பசு', alsoAccept: 'bull, cattle, Mattu Pongal' },
  { id: 'woman', labelEn: 'Woman stirring', labelTa: 'பெண் / அம்மா', alsoAccept: 'lady, mother, someone cooking' },
  { id: 'house', labelEn: 'House', labelTa: 'வீடு', alsoAccept: 'home, door' },
  { id: 'thoranam', labelEn: 'Mango-leaf garland', labelTa: 'மாவிலைத் தோரணம்', alsoAccept: 'thoranam, leaves on the door' },
];
