import type { TypingPassage } from '../types';

export const ENGLISH_WORDS: string[] = [
  'time', 'work', 'Focus', 'keyboard', 'speed', 'learn', 'write', 'clear', 'skill', 'light',
  'craft', 'press', 'track', 'flow', 'right', 'sound', 'build', 'space', 'board', 'type',
  'quiet', 'index', 'thumb', 'table', 'frame', 'clean', 'draft', 'logic', 'input', 'guide',
  'short', 'quick', 'exact', 'steady', 'rhythm', 'simple', 'modern', 'screen', 'system', 'letter',
  'memory', 'finger', 'phrase', 'window', 'office', 'search', 'folder', 'button', 'cursor', 'stream',
  'focus', 'design', 'smooth', 'master', 'energy', 'margin', 'center', 'detail', 'format', 'record',
  'growth', 'result', 'number', 'second', 'minute', 'effort', 'habits', 'signal', 'layout', 'engine',
  'device', 'editor', 'coding', 'answer', 'period', 'column', 'global', 'portal', 'server', 'client',
  'method', 'action', 'branch', 'source', 'update', 'backup', 'report', 'direct', 'active', 'native',
  'sharp', 'strong', 'calm', 'bright', 'direct', 'fluent', 'normal', 'proper', 'double', 'single',
  'before', 'during', 'across', 'toward', 'within', 'beyond', 'around', 'almost', 'always', 'better',
  'change', 'create', 'finish', 'follow', 'gather', 'handle', 'listen', 'manage', 'notice', 'reduce',
].map((w) => w.toLowerCase());

export const BENGALI_WORDS: string[] = [
  'বাংলাদেশ', 'কম্পিউটার', 'শিক্ষার্থী', 'প্রযুক্তি', 'স্বাধীনতা',
  'বিদ্যালয়', 'পরীক্ষার্থী', 'জ্ঞানের', 'কর্মক্ষেত্র', 'আত্মবিশ্বাস',
  'আমার', 'বাংলা', 'কিবোর্ড', 'টাইপিং', 'অনুশীলন', 'গতি', 'নির্ভুল', 'সময়', 'শব্দ', 'বাক্য',
  'লেখা', 'শিক্ষা', 'সহজ', 'সুন্দর', 'নিয়ম', 'হাত', 'আঙুল', 'কাজ', 'দ্রুত', 'মনোযোগ',
  'পদ্ধতি', 'পরীক্ষা', 'ফলাফল', 'উন্নতি', 'অভ্যাস', 'দক্ষতা', 'তালিকা', 'পৃষ্ঠা',
  'সাহায্য', 'প্রস্তুতি', 'সফলতা', 'ভবিষ্যৎ', 'জ্ঞান', 'আলো', 'পথ', 'দেশ', 'মানুষ', 'জীবন',
  'সকাল', 'দুপুর', 'বিকাল', 'সন্ধ্যা', 'নতুন', 'পুরাতন', 'সঠিক', 'ভুল', 'শুরু', 'শেষ',
  'প্রথম', 'দ্বিতীয়', 'তৃতীয়', 'মাধ্যম', 'ব্যবহার', 'সংরক্ষণ', 'নির্দেশ', 'উত্তর', 'প্রশ্ন', 'পাঠ',
].map((w) => w.normalize('NFC'));

export const SMART_LEARN_CHARS_EN = [
  'e', 'n', 'i', 't', 'r', 'l',
  's', 'a', 'o', 'u', 'd', 'y',
  'c', 'h', 'g', 'm', 'p', 'b',
  'k', 'w', 'f', 'v', 'z', 'x',
  'q', 'j',
];

export const SMART_LEARN_CHARS_BN = [
  'ক', 'ত', 'দ', 'ব', 'ন', 'ম',
  'র', 'ল', 'স', 'প', 'জ', 'গ',
  'া', 'ি', 'ে', 'ু', 'ো', '্',
  'চ', 'ট', 'ড', 'হ', 'শ', 'য',
];

export function generateWordStream(language: 'en' | 'bn', count: number): string {
  const bank = language === 'en' ? ENGLISH_WORDS : BENGALI_WORDS;
  const words: string[] = [];
  let prev = '';
  for (let i = 0; i < count; i++) {
    let pick = bank[Math.floor(Math.random() * bank.length)];
    let guard = 0;
    while (pick === prev && guard < 5) {
      pick = bank[Math.floor(Math.random() * bank.length)];
      guard++;
    }
    words.push(pick);
    prev = pick;
  }
  return words.join(' ');
}

export function generateAdaptiveDrill(
  language: 'en' | 'bn',
  activeChars: string[],
  weakChars: string[],
  wordCount = 16
): string {
  const words: string[] = [];
  const focusPool = weakChars.length > 0 ? weakChars : activeChars;

  for (let i = 0; i < wordCount; i++) {
    const length = language === 'en' ? 3 + (i % 3) : 2 + (i % 2);
    let word = '';
    for (let j = 0; j < length; j++) {
      // Bias strongly toward weak keys while mixing active keys naturally
      const useWeak = Math.random() < 0.55 && focusPool.length > 0;
      const pool = useWeak ? focusPool : activeChars;
      const ch = pool[Math.floor(Math.random() * pool.length)];
      if (language === 'bn' && j === 0 && ['া', 'ি', 'ে', 'ু', 'ো', '্'].includes(ch)) {
        const consonants = pool.filter((c) => !['া', 'ি', 'ে', 'ু', 'ো', '্'].includes(c));
        word += consonants[Math.floor(Math.random() * Math.max(consonants.length, 1))] ?? 'ক';
      } else {
        word += ch;
      }
    }
    words.push(word);
  }
  return words.join(' ');
}

export const INITIAL_PASSAGES: TypingPassage[] = [
  {
    id: 'p-en-1',
    language: 'en',
    title: 'Sample: Steady Accuracy First',
    text: 'Good typing speed is built through calm rhythm and accurate finger movement. When your hands stay relaxed on the home row, every keystroke becomes lighter and more predictable.',
    sourceNote: 'Sample passage (editable in Admin)',
  },
  {
    id: 'p-bn-1',
    language: 'bn',
    title: 'নমুনা: নির্ভুল বাংলা টাইপিং',
    text: 'ভালো টাইপিং গতির জন্য নিয়মিত অনুশীলন এবং সঠিক আঙুলের অবস্থান সবচেয়ে গুরুত্বপূর্ণ। প্রতিদিন অল্প সময় মনোযোগ দিয়ে চর্চা করলে দ্রুত ও নির্ভুলভাবে বাংলা লেখা সম্ভব।',
    sourceNote: 'Sample passage (editable in Admin)',
  },
];
