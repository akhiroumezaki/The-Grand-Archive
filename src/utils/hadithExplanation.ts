import { HadeesItem } from '../types';

export interface ExplanationResult {
  overview: string;
  overviewUrdu: string;
  lessons: string[];
  lessonsUrdu: string[];
}

export function getHadithExplanation(item: HadeesItem): ExplanationResult {
  // If explicitly provided on the item
  if (item.explanation) {
    const lessons = item.lessonsLearned && item.lessonsLearned.length > 0
      ? item.lessonsLearned
      : extractBulletPoints(item.explanation);
    return {
      overview: item.explanation,
      overviewUrdu: 'یہ حدیث مبارکہ انسان کی اصلاح، بہترین اخلاق اور عملی زندگی کے لیے رہنمائی فراہم کرتی ہے۔',
      lessons,
      lessonsUrdu: [
        'اس حدیث کی روشنی میں اپنی نیت اور عمل کی اصلاح کریں۔',
        'نبی کریم ﷺ کی سنت مبارکہ کو اپنی روزمرہ زندگی کا حصہ بنائیں۔'
      ]
    };
  }

  const text = (item.englishTranslation || '').toLowerCase();
  const category = (item.category || '').toLowerCase();

  // Smart thematic analysis
  if (text.includes('intention') || text.includes('niyyah') || category.includes('intention')) {
    return {
      overview: 'This foundational Hadith teaches that Allah judges human actions purely by the sincerity of the heart and inner intention. External deeds without sincere devotion carry no spiritual weight.',
      overviewUrdu: 'یہ بنیادی حدیث یہ سکھاتی ہے کہ اللہ تعالی انسان کے اعمال کی قبولیت کا فیصلہ دل کے خلوص اور نیت کی بنیاد پر کرتا ہے۔ خلوصِ نیت کے بغیر ظاہر اعمال کا کوئی روحانی وزن نہیں ہوتا۔',
      lessons: [
        'Purify your heart and align every action solely for the pleasure of Allah.',
        'Mundane daily routines or duties become rewarded acts of worship when done with a good intention.',
        'Avoid ostentation (Riya) or seeking praise from people when performing good deeds.'
      ],
      lessonsUrdu: [
        'اپنے دل کو پاک کریں اور ہر عمل صرف اللہ کی رضا کے لیے خالص کریں۔',
        'روزمرہ کے دنیاوی کام بھی اچھی نیت سے عبادات اور ثواب کا ذریعہ بن جاتے ہیں۔',
        'نیک اعمال کرتے وقت ریاکاری اور دکھاوے سے مکمل پرہیز کریں۔'
      ]
    };
  }

  if (text.includes('prayer') || text.includes('salah') || text.includes('mosque') || text.includes('prostration') || category.includes('prayer')) {
    return {
      overview: 'This Hadith highlights the supreme spiritual rank of prayer (Salah) as the primary pillar connecting a believer directly to their Creator.',
      overviewUrdu: 'یہ حدیث نماز کی عظمت و اہمیت کو بیان کرتی ہے جو بندے کا اپنے خالق و مالک سے براہِ راست تعلق قائم کرنے کا سب سے اہم ستون ہے۔',
      lessons: [
        'Establish regular daily prayers on time with humility, mindfulness, and devotion.',
        'Prayer serves as a daily spiritual cleanser that washes away minor sins and anxiety.',
        'Consistently safeguard your prayers to maintain inner peace, discipline, and moral focus.'
      ],
      lessonsUrdu: [
        'پانچوں وقت کی نماز خشوع، خضوع اور پابندیِ وقت کے ساتھ قائم کریں۔',
        'نماز روزمرہ کی روحانی پاکیزگی کا ذریعہ ہے جو گناہوں اور پریشانیوں کو دور کرتی ہے۔',
        'دلی سکون اور اخلاقی پختگی کے لیے نماز کی مستقل حفاظت کریں۔'
      ]
    };
  }

  if (text.includes('charity') || text.includes('sadaqah') || text.includes('zakat') || text.includes('give') || text.includes('poor') || text.includes('wealth') || category.includes('charity')) {
    return {
      overview: 'This Hadith teaches that generosity and charity purify one’s wealth and bring divine blessings, reminding us that giving never diminishes true wealth.',
      overviewUrdu: 'یہ حدیث سکھاتی ہے کہ سخاوت اور صدقہ مال کو پاک کرتے ہیں اور برکت لاتے ہیں، اور یہ کہ راہِ خدا میں دینے سے مال کبھی کم نہیں ہوتا۔',
      lessons: [
        'Give charity regularly, whether in abundance or small amounts, or through a pleasant word.',
        'Cleanse your heart from greed and selfishness by actively assisting those in hardship.',
        'Real wealth lies in contentment and generosity of spirit, not in hoarding material goods.'
      ],
      lessonsUrdu: [
        'باقاعدگی سے صدقہ دیں، خواہ وہ مال کی صورت میں ہو یا کسی کے لیے اچھے بول بول کر۔',
        'ضرورت مندوں کی مدد کر کے اپنے دل کو لالچ اور خود غرضی سے پاک کریں۔',
        'حقیقی دولت مال جمع کرنے میں نہیں بلکہ قناعت اور دل کی سخاوت میں ہے۔'
      ]
    };
  }

  if (text.includes('neighbor') || text.includes('kind') || text.includes('character') || text.includes('manner') || text.includes('tongue') || text.includes('truth') || text.includes('honesty') || category.includes('character')) {
    return {
      overview: 'This Hadith emphasizes noble character (Akhlaq), truthfulness, and kindness towards all people as an essential hallmark of true faith.',
      overviewUrdu: 'یہ حدیث بہترین اخلاق، سچائی، اور تمام لوگوں کے ساتھ حسنِ سلوک کو ایمان کا بنیادی اور اہم ترین حصہ قرار دیتی ہے۔',
      lessons: [
        'Control your tongue and speech: speak good, beneficial words or remain silent.',
        'Treat family, neighbors, and strangers with patience, dignity, and compassion.',
        'Noble character is among the heaviest deeds on the scales on the Day of Judgment.'
      ],
      lessonsUrdu: [
        'اپنی زبان پر قابو رکھیں: ہمیشہ اچھی اور فائدے مند بات کہیں یا خاموش رہیں۔',
        'اہلِ خانہ، پڑوسیوں اور عام لوگوں کے ساتھ صبر، عزت اور نرمی سے پیش آئیں۔',
        'قیامت کے دن میزانِ عمل میں حسنِ اخلاق سب سے بھاری عمل ہوگا۔'
      ]
    };
  }

  if (text.includes('knowledge') || text.includes('learn') || text.includes('scholar') || text.includes('wisdom') || category.includes('knowledge')) {
    return {
      overview: 'This Hadith underscores the sacred status of seeking knowledge and understanding Islamic teachings to guide oneself and benefit humanity.',
      overviewUrdu: 'یہ حدیث علمِ دین حاصل کرنے کی عظمت کو بیان کرتی ہے جو انسان کو ہدایت کی راہ دکھاتا ہے اور معاشرے کے لیے نفع بخش بناتا ہے۔',
      lessons: [
        'Make seeking beneficial knowledge a continuous, lifelong daily commitment.',
        'Practice what you learn and share truth with humility, wisdom, and gentleness.',
        'Seeking sacred knowledge paves a smooth path toward Paradise.'
      ],
      lessonsUrdu: [
        'فائدے مند علم کے حصول کو اپنی زندگی کا مستقل اور روزمرہ کا مقصد بنائیں۔',
        'حاصل کردہ علم پر عمل کریں اور عاجزی و حکمت کے ساتھ دوسروں تک پہنچائیں۔',
        'دین کا علم حاصل کرنا جنت کا راستہ آسان بناتا ہے۔'
      ]
    };
  }

  if (text.includes('fasting') || text.includes('ramadan') || text.includes('sawm')) {
    return {
      overview: 'This Hadith illuminates the transformative power of fasting, which cultivates self-restraint, spiritual mindfulness, and deep empathy.',
      overviewUrdu: 'یہ حدیث روزے کی روحانی طاقت کو واضح کرتی ہے جو انسان میں تقویٰ، ضبطِ نفس اور ہمدردی کا جذبہ پیدا کرتا ہے۔',
      lessons: [
        'Fast with faith and self-reckoning to achieve closeness to Allah.',
        'Guard your speech, sight, and actions from sin while observing your fast.',
        'Use fasting to build enduring patience, gratitude, and empathy for others.'
      ],
      lessonsUrdu: [
        'ایمان اور احتساب کے ساتھ روزہ رکھیں تاکہ اللہ کا قرب حاصل ہو۔',
        'روزے کی حالت میں اپنی زبان، آنکھوں اور اعمال کی گناہوں سے حفاظت کریں۔',
        'روزے کے ذریعے صبر، شکر اور دوسروں کا احساس پیدا کریں۔'
      ]
    };
  }

  if (text.includes('parent') || text.includes('mother') || text.includes('father') || text.includes('family') || text.includes('relative')) {
    return {
      overview: 'This Hadith instructs believers on the paramount obligation of honoring parents and maintaining loving, affectionate family ties.',
      overviewUrdu: 'یہ حدیث والدین کی اطاعت و خدمت اور رشتوں ناطوں کو جوڑ کر رکھنے کی عظیم اہمیت کو اجاگر کرتی ہے۔',
      lessons: [
        'Show utmost respect, gentleness, and devotion to parents in all good affairs.',
        'Preserve family bonds even when challenging, seeking Allah’s pleasure.',
        'Supplicate continuously for the forgiveness and well-being of your parents.'
      ],
      lessonsUrdu: [
        'والدین کے ساتھ انتہائی ادب، نرمی اور محبت کا رویہ اختیار کریں۔',
        'رشتہ داروں کے ساتھ تعلقات قائم رکھیں اور ان کے ساتھ حسنِ سلوک کریں۔',
        'والدین کی مغفرت اور صحت کے لیے ہمیشہ دعاگو رہیں۔'
      ]
    };
  }

  if (text.includes('forgive') || text.includes('repent') || text.includes('tawbah') || text.includes('mercy') || text.includes('pardon')) {
    return {
      overview: 'This Hadith conveys Allah’s boundless mercy and willingness to forgive those who turn back to Him with sincere repentance.',
      overviewUrdu: 'یہ حدیث اللہ تعالی کی بے پایان رحمت اور مغفرت کو بیان کرتی ہے جو سچے دل سے توبہ کرنے والے بندے کو معاف فرما دیتا ہے۔',
      lessons: [
        'Never despair of Allah’s mercy, regardless of past shortcomings or mistakes.',
        'Hasten to turn to Allah in sincere repentance immediately after committing a error.',
        'Extend forgiveness and grace to fellow human beings as you hope Allah forgives you.'
      ],
      lessonsUrdu: [
        'گناہوں کی کثرت کے باوجود اللہ کی رحمت سے کبھی ناامید نہ ہوں۔',
        'خطا ہوتے ہی فوراً اللہ کے حضور سچی توبہ اور استغفار کریں۔',
        'اللہ کی معافی کی امید رکھتے ہوئے دوسروں کو بھی معاف کرنا سیکھیں۔'
      ]
    };
  }

  // General authentic guidance fallback
  const bookName = item.book || 'Hadith';
  const narratorInfo = item.narrator ? `as narrated by ${item.narrator}` : 'from authentic prophetic traditions';

  return {
    overview: `Recorded in ${bookName} ${narratorInfo}, this Hadith provides timeless guidance for personal spiritual growth, sound moral character, and daily righteous action.`,
    overviewUrdu: `یہ حدیث نبوی ﷺ انسان کی روحانی تربیت، پاکیزہ اخلاق اور روزمرہ زندگی کے نیک اعمال کے لیے حکمت سے بھرپور رہنمائی فراہم کرتی ہے۔`,
    lessons: [
      'Reflect deeply on the prophetic wisdom contained in this narration and apply it to daily conduct.',
      'Strive to embody the noble morals, patience, and devotion taught by the Prophet (ﷺ).',
      'Share this authentic teaching with family and community to spread beneficial guidance.'
    ],
    lessonsUrdu: [
      'اس حدیثِ مبارکہ پر غور کریں اور اس کی تعلیمات کو اپنی عملی زندگی میں اپنائیں۔',
      'نبی کریم ﷺ کے اسوہ حسنہ، صبر اور اخلاق کو اپنی زندگی کا مشعلِ راہ بنائیں۔',
      'اس سچی تعلیم کو اپنے گھر والوں اور دوستوں کے ساتھ شیئر کریں۔'
    ]
  };
}

function extractBulletPoints(text: string): string[] {
  const sentences = text.split(/(?<=[.!?])\s+/).filter(s => s.trim().length > 10);
  if (sentences.length >= 2) {
    return sentences.slice(0, 3);
  }
  return [
    'Reflect on the message and apply its core lesson to daily conduct.',
    'Align your intentions with the pleasure of Allah in all affairs.'
  ];
}

