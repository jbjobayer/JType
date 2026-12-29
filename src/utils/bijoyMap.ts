/**
 * Reference key labels for standard English QWERTY home/top/bottom rows
 * and common Bijoy Classic Bengali physical key mappings.
 *
 * NOTE: Users typing with Bijoy software/driver or Unicode IME (Avro/Gboard/etc.)
 * can type directly into the stage. This helper provides visual finger-row cues.
 */
export interface KeyHint {
  code: string;
  en: string;
  bijoy: string;
  bijoyShift: string;
  finger: 'L5' | 'L4' | 'L3' | 'L2' | 'R2' | 'R3' | 'R4' | 'R5' | 'TH';
}

export const KEYBOARD_ROWS: KeyHint[][] = [
  [
    { code: 'q', en: 'q', bijoy: 'ঙ', bijoyShift: 'ং', finger: 'L5' },
    { code: 'w', en: 'w', bijoy: 'য', bijoyShift: 'য়', finger: 'L4' },
    { code: 'e', en: 'e', bijoy: 'ড', bijoyShift: 'ঢ', finger: 'L3' },
    { code: 'r', en: 'r', bijoy: 'প', bijoyShift: 'ফ', finger: 'L2' },
    { code: 't', en: 't', bijoy: 'ট', bijoyShift: 'ঠ', finger: 'L2' },
    { code: 'y', en: 'y', bijoy: 'চ', bijoyShift: 'ছ', finger: 'R2' },
    { code: 'u', en: 'u', bijoy: 'জ', bijoyShift: 'ঝ', finger: 'R2' },
    { code: 'i', en: 'i', bijoy: 'হ', bijoyShift: 'ঞ', finger: 'R3' },
    { code: 'o', en: 'o', bijoy: 'গ', bijoyShift: 'ঘ', finger: 'R4' },
    { code: 'p', en: 'p', bijoy: 'ড়', bijoyShift: 'ঢ়', finger: 'R5' },
  ],
  [
    { code: 'a', en: 'a', bijoy: 'ৃ', bijoyShift: 'র্', finger: 'L5' },
    { code: 's', en: 's', bijoy: 'ু', bijoyShift: 'ূ', finger: 'L4' },
    { code: 'd', en: 'd', bijoy: 'ি', bijoyShift: 'ী', finger: 'L3' },
    { code: 'f', en: 'f', bijoy: 'া', bijoyShift: 'অ', finger: 'L2' },
    { code: 'g', en: 'g', bijoy: '্', bijoyShift: '।', finger: 'L2' },
    { code: 'h', en: 'h', bijoy: 'ব', bijoyShift: 'ভ', finger: 'R2' },
    { code: 'j', en: 'j', bijoy: 'ক', bijoyShift: 'খ', finger: 'R2' },
    { code: 'k', en: 'k', bijoy: 'ত', bijoyShift: 'থ', finger: 'R3' },
    { code: 'l', en: 'l', bijoy: 'দ', bijoyShift: 'ধ', finger: 'R4' },
    { code: ';', en: ';', bijoy: ';', bijoyShift: ':', finger: 'R5' },
  ],
  [
    { code: 'z', en: 'z', bijoy: 'ঁ', bijoyShift: '্য', finger: 'L5' },
    { code: 'x', en: 'x', bijoy: 'ো', bijoyShift: 'ৌ', finger: 'L4' },
    { code: 'c', en: 'c', bijoy: 'ে', bijoyShift: 'ৈ', finger: 'L3' },
    { code: 'v', en: 'v', bijoy: 'র', bijoyShift: 'ল', finger: 'L2' },
    { code: 'b', en: 'b', bijoy: 'ন', bijoyShift: 'ণ', finger: 'L2' },
    { code: 'n', en: 'n', bijoy: 'স', bijoyShift: 'ষ', finger: 'R2' },
    { code: 'm', en: 'm', bijoy: 'ম', bijoyShift: 'শ', finger: 'R2' },
    { code: ',', en: ',', bijoy: ',', bijoyShift: '?', finger: 'R3' },
    { code: '.', en: '.', bijoy: '.', bijoyShift: 'ঁ', finger: 'R4' },
  ],
];

export const FINGER_NAMES: Record<KeyHint['finger'], string> = {
  L5: 'Left pinky',
  L4: 'Left ring',
  L3: 'Left middle',
  L2: 'Left index',
  R2: 'Right index',
  R3: 'Right middle',
  R4: 'Right ring',
  R5: 'Right pinky',
  TH: 'Thumb',
};

export function findKeyForChar(char: string, mode: 'en' | 'bijoy'): KeyHint | undefined {
  if (!char) return undefined;
  const lower = char.toLowerCase();
  for (const row of KEYBOARD_ROWS) {
    for (const key of row) {
      if (mode === 'en' && key.en === lower) return key;
      if (mode === 'bijoy' && (key.bijoy === char || key.bijoyShift === char)) return key;
    }
  }
  return undefined;
}
