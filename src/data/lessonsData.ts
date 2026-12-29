import type { LessonItem } from '../types';

/**
 * IMPORTANT: No typing book was attached to the prompt.
 * In accordance with the project requirements, book exercises are NOT fabricated.
 * Each lesson preserves the exact requested 6-stage structure starting from
 * Lesson 1 / পাঠ-১ and clearly marks missing book content as "awaiting-book".
 * Content owners can paste/import the exact book text inside the Admin panel.
 */

function createEmptySixStages(prefix: string, lang: 'en' | 'bn') {
  const isBn = lang === 'bn';
  return [
    {
      id: `${prefix}-finger`,
      type: 'finger' as const,
      title: isBn ? '১. আঙুলের অনুশীলন (Finger Practice)' : '1. Finger practice',
      description: isBn
        ? 'প্রদত্ত টাইপিং বইয়ের মূল আঙুল-স্থাপন অনুশীলন এখানে যুক্ত হবে।'
        : 'Paste the exact finger placement drill from your supplied typing book.',
      practiceText: '',
      contentStatus: 'awaiting-book' as const,
    },
    {
      id: `${prefix}-char`,
      type: 'character' as const,
      title: isBn ? '২. বর্ণ অনুশীলন (Character Practice)' : '2. Character practice',
      description: isBn
        ? 'বইয়ের নির্ধারিত বর্ণক্রম অপরিবর্তিত রেখে এখানে যুক্ত করতে হবে।'
        : 'Preserves the exact character order from the supplied lesson.',
      practiceText: '',
      contentStatus: 'awaiting-book' as const,
    },
    {
      id: `${prefix}-word`,
      type: 'word' as const,
      title: isBn ? '৩. শব্দ অনুশীলন (Word Practice)' : '3. Word practice',
      description: isBn
        ? 'এই পাঠের মূল শব্দ তালিকা এখানে প্রদর্শিত হবে।'
        : 'Word list matching the exact sequence in the supplied book.',
      practiceText: '',
      contentStatus: 'awaiting-book' as const,
    },
    {
      id: `${prefix}-group`,
      type: 'word-group' as const,
      title: isBn ? '৪. শব্দগুচ্ছ অনুশীলন (Word-group Practice)' : '4. Word-group practice',
      description: isBn
        ? 'বইয়ের শব্দগুচ্ছ অনুশীলন এখানে সংরক্ষিত হবে।'
        : 'Paired and grouped words directly from the lesson book.',
      practiceText: '',
      contentStatus: 'awaiting-book' as const,
    },
    {
      id: `${prefix}-sentence`,
      type: 'sentence' as const,
      title: isBn ? '৫. বাক্য অনুশীলন (Sentence Practice)' : '5. Sentence practice',
      description: isBn
        ? 'বইয়ে অন্তর্ভুক্ত থাকলে মূল বাক্য অনুশীলন এখানে যুক্ত হবে।'
        : 'Include exact sentences where provided in the source book.',
      practiceText: '',
      contentStatus: 'awaiting-book' as const,
    },
    {
      id: `${prefix}-final`,
      type: 'final-test' as const,
      title: isBn ? '৬. চূড়ান্ত টাইপিং পরীক্ষা (Final Typing Test)' : '6. Final typing test',
      description: isBn
        ? 'পাঠ শেষের মূল্যায়ন অনুচ্ছেদ এখানে যুক্ত হবে।'
        : 'End-of-lesson typing test from the supplied book.',
      practiceText: '',
      contentStatus: 'awaiting-book' as const,
    },
  ];
}

export const INITIAL_LESSONS: LessonItem[] = [
  // English lessons starting from Lesson 1
  {
    id: 'en-lesson-1',
    language: 'en',
    order: 1,
    label: 'Lesson 1',
    title: 'Home Row Foundation',
    subtitle: 'Awaiting supplied book text for exact exercise order',
    layoutNote: 'Standard English QWERTY layout',
    sourceStatus: 'awaiting-book',
    stages: createEmptySixStages('en-l1', 'en'),
  },
  {
    id: 'en-lesson-2',
    language: 'en',
    order: 2,
    label: 'Lesson 2',
    title: 'Lesson 2 — Book Slot',
    subtitle: 'Awaiting supplied book text',
    layoutNote: 'Standard English QWERTY layout',
    sourceStatus: 'awaiting-book',
    stages: createEmptySixStages('en-l2', 'en'),
  },
  {
    id: 'en-lesson-3',
    language: 'en',
    order: 3,
    label: 'Lesson 3',
    title: 'Lesson 3 — Book Slot',
    subtitle: 'Awaiting supplied book text',
    layoutNote: 'Standard English QWERTY layout',
    sourceStatus: 'awaiting-book',
    stages: createEmptySixStages('en-l3', 'en'),
  },
  {
    id: 'en-lesson-4',
    language: 'en',
    order: 4,
    label: 'Lesson 4',
    title: 'Lesson 4 — Book Slot',
    subtitle: 'Awaiting supplied book text',
    layoutNote: 'Standard English QWERTY layout',
    sourceStatus: 'awaiting-book',
    stages: createEmptySixStages('en-l4', 'en'),
  },

  // Bengali lessons starting from পাঠ-১
  {
    id: 'bn-lesson-1',
    language: 'bn',
    order: 1,
    label: 'পাঠ-১',
    title: 'মূল সারি ও প্রাথমিক অনুশীলন',
    subtitle: 'মূল টাইপিং বইয়ের পাঠ্য যুক্ত করার অপেক্ষায়',
    layoutNote: 'Bijoy Classic ও Unicode ইনপুট সমর্থিত',
    sourceStatus: 'awaiting-book',
    stages: createEmptySixStages('bn-l1', 'bn'),
  },
  {
    id: 'bn-lesson-2',
    language: 'bn',
    order: 2,
    label: 'পাঠ-২',
    title: 'পাঠ-২ — বইয়ের স্লট',
    subtitle: 'মূল টাইপিং বইয়ের পাঠ্য যুক্ত করার অপেক্ষায়',
    layoutNote: 'Bijoy Classic ও Unicode ইনপুট সমর্থিত',
    sourceStatus: 'awaiting-book',
    stages: createEmptySixStages('bn-l2', 'bn'),
  },
  {
    id: 'bn-lesson-3',
    language: 'bn',
    order: 3,
    label: 'পাঠ-৩',
    title: 'পাঠ-৩ — বইয়ের স্লট',
    subtitle: 'মূল টাইপিং বইয়ের পাঠ্য যুক্ত করার অপেক্ষায়',
    layoutNote: 'Bijoy Classic ও Unicode ইনপুট সমর্থিত',
    sourceStatus: 'awaiting-book',
    stages: createEmptySixStages('bn-l3', 'bn'),
  },
  {
    id: 'bn-lesson-4',
    language: 'bn',
    order: 4,
    label: 'পাঠ-৪',
    title: 'পাঠ-৪ — বইয়ের স্লট',
    subtitle: 'মূল টাইপিং বইয়ের পাঠ্য যুক্ত করার অপেক্ষায়',
    layoutNote: 'Bijoy Classic ও Unicode ইনপুট সমর্থিত',
    sourceStatus: 'awaiting-book',
    stages: createEmptySixStages('bn-l4', 'bn'),
  },
];
