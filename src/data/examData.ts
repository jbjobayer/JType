import type { ExamConfig } from '../types';

/**
 * Sample configurable BCC-style examination passages.
 * IMPORTANT: Official BCC examination rules, marks, and passing criteria
 * are intentionally NOT invented here. All thresholds remain configurable
 * inside the Exam screen and Admin panel until verified requirements are provided.
 */
export const INITIAL_EXAM_CONFIGS: ExamConfig[] = [
  {
    id: 'exam-en-1',
    language: 'en',
    title: 'English Practice Exam Set A',
    description: 'Configurable timed typing test modeled on structured passage exams. Settings are editable.',
    durationMinutes: 5,
    passage:
      'Digital literacy enables students and office professionals to communicate clearly, prepare accurate documents, and collaborate across modern workplaces. Developing dependable touch typing habits reduces fatigue and helps every writer keep focus on ideas instead of searching for individual keys. Regular practice with careful attention to punctuation, spacing, and capitalization ensures steady progress over time.',
    errorPenaltyChars: 5,
    optionalPassWpm: null,
    optionalPassAccuracy: null,
    isSampleConfig: true,
  },
  {
    id: 'exam-en-2',
    language: 'en',
    title: 'English Practice Exam Set B',
    description: 'Short administrative correspondence passage for timed accuracy measurement.',
    durationMinutes: 3,
    passage:
      'Effective record keeping depends on concise formatting, verified dates, and consistent spelling. Before finalizing any report, review paragraph alignment, check numeric entries carefully, and ensure the summary reflects every verified finding without unnecessary repetition.',
    errorPenaltyChars: 5,
    optionalPassWpm: null,
    optionalPassAccuracy: null,
    isSampleConfig: true,
  },
  {
    id: 'exam-bn-1',
    language: 'bn',
    title: 'বাংলা অনুশীলন পরীক্ষা সেট-ক',
    description: 'নির্ধারিত সময়ে অনুচ্ছেদ টাইপিং পরীক্ষার কনফিগারযোগ্য নমুনা সেট।',
    durationMinutes: 5,
    passage:
      'তথ্যপ্রযুক্তির বর্তমান যুগে কম্পিউটারে নির্ভুলভাবে বাংলা টাইপিং করার দক্ষতা শিক্ষা ও দাপ্তরিক কাজে অত্যন্ত প্রয়োজনীয়। নিয়মিত অনুশীলন করলে কিবোর্ডের ওপর আঙুলের অবস্থান স্বাভাবিক হয়ে ওঠে এবং কম সময়ে মানসম্মত নথি প্রস্তুত করা যায়। পরীক্ষার সময় তাড়াহুড়া না করে স্থিরভাবে প্রতিটি শব্দ ও যতিচিহ্ন সঠিকভাবে লেখার চেষ্টা করা উচিত।',
    errorPenaltyChars: 5,
    optionalPassWpm: null,
    optionalPassAccuracy: null,
    isSampleConfig: true,
  },
  {
    id: 'exam-bn-2',
    language: 'bn',
    title: 'বাংলা অনুশীলন পরীক্ষা সেট-খ',
    description: 'সংক্ষিপ্ত দাপ্তরিক অনুচ্ছেদভিত্তিক সময়নিষ্ঠ বাংলা টাইপিং অনুশীলন।',
    durationMinutes: 3,
    passage:
      'প্রতিদিনের কাজের মান উন্নয়নের জন্য সঠিক সময় ব্যবস্থাপনা ও পরিচ্ছন্ন উপস্থাপনা অপরিহার্য। যেকোনো প্রতিবেদন চূড়ান্ত করার আগে বানান, সংখ্যা এবং অনুচ্ছেদের গঠন মনোযোগ দিয়ে যাচাই করা প্রয়োজন।',
    errorPenaltyChars: 5,
    optionalPassWpm: null,
    optionalPassAccuracy: null,
    isSampleConfig: true,
  },
];
