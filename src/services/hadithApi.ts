import { HadeesItem } from '../types';

// Map app book names to API book keys and total counts
export const BOOK_API_KEYS: Record<string, { eng: string; ara: string; bookDisplayName: string; totalHadiths: number }> = {
  'sahih bukhari': { eng: 'eng-bukhari', ara: 'ara-bukhari', bookDisplayName: 'Sahih Bukhari', totalHadiths: 7563 },
  'bukhari': { eng: 'eng-bukhari', ara: 'ara-bukhari', bookDisplayName: 'Sahih Bukhari', totalHadiths: 7563 },
  'sahih muslim': { eng: 'eng-muslim', ara: 'ara-muslim', bookDisplayName: 'Sahih Muslim', totalHadiths: 7563 },
  'muslim': { eng: 'eng-muslim', ara: 'ara-muslim', bookDisplayName: 'Sahih Muslim', totalHadiths: 7563 },
  'sunan abu dawud': { eng: 'eng-abudawud', ara: 'ara-abudawud', bookDisplayName: 'Sunan Abu Dawud', totalHadiths: 5274 },
  'abu dawud': { eng: 'eng-abudawud', ara: 'ara-abudawud', bookDisplayName: 'Sunan Abu Dawud', totalHadiths: 5274 },
  'jami\' at-tirmidhi': { eng: 'eng-tirmidhi', ara: 'ara-tirmidhi', bookDisplayName: 'Jami\' at-Tirmidhi', totalHadiths: 3956 },
  'tirmidhi': { eng: 'eng-tirmidhi', ara: 'ara-tirmidhi', bookDisplayName: 'Jami\' at-Tirmidhi', totalHadiths: 3956 },
  'sunan an-nasa\'i': { eng: 'eng-nasai', ara: 'ara-nasai', bookDisplayName: 'Sunan an-Nasa\'i', totalHadiths: 5758 },
  'nasa\'i': { eng: 'eng-nasai', ara: 'ara-nasai', bookDisplayName: 'Sunan an-Nasa\'i', totalHadiths: 5758 },
  'sunan ibn majah': { eng: 'eng-ibnmajah', ara: 'ara-ibnmajah', bookDisplayName: 'Sunan Ibn Majah', totalHadiths: 4341 },
  'ibn majah': { eng: 'eng-ibnmajah', ara: 'ara-ibnmajah', bookDisplayName: 'Sunan Ibn Majah', totalHadiths: 4341 }
};

// In-memory cache for loaded full editions
const editionCache = new Map<string, any>();

/**
 * Fetch a single Hadith by its number
 */
export async function fetchHadithByNumber(bookName: string, hadithNum: number | string): Promise<HadeesItem | null> {
  const normBook = bookName.toLowerCase().trim();
  const apiConfig = BOOK_API_KEYS[normBook] || BOOK_API_KEYS['bukhari'];

  try {
    const engUrl = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${apiConfig.eng}/${hadithNum}.min.json`;
    const araUrl = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${apiConfig.ara}/${hadithNum}.min.json`;

    const [engRes, araRes] = await Promise.allSettled([
      fetch(engUrl).then(r => r.ok ? r.json() : null),
      fetch(araUrl).then(r => r.ok ? r.json() : null)
    ]);

    const engData = engRes.status === 'fulfilled' ? engRes.value : null;
    const araData = araRes.status === 'fulfilled' ? araRes.value : null;

    if (!engData && !araData) {
      return null;
    }

    const hadithObj = engData?.hadiths?.[0] || araData?.hadiths?.[0];
    if (!hadithObj) return null;

    const arabicText = araData?.hadiths?.[0]?.text || hadithObj.text || '';
    const englishText = engData?.hadiths?.[0]?.text || hadithObj.text || '';
    const grades = hadithObj.grades || [];
    const primaryGrade = grades.length > 0 ? (grades[0].grade || 'Sahih') : 'Sahih';

    let gradeStr: 'Sahih' | 'Hasan' | 'Da\'if' | 'Mawdu\'' = 'Sahih';
    const lowerGrade = String(primaryGrade).toLowerCase();
    if (lowerGrade.includes('sahih')) gradeStr = 'Sahih';
    else if (lowerGrade.includes('hasan')) gradeStr = 'Hasan';
    else if (lowerGrade.includes('da\'if') || lowerGrade.includes('daif') || lowerGrade.includes('weak')) gradeStr = 'Da\'if';

    return {
      id: `${apiConfig.eng}-${hadithNum}`,
      book: apiConfig.bookDisplayName,
      bookNumber: hadithObj.reference?.book ? String(hadithObj.reference.book) : '1',
      hadithNumber: String(hadithNum),
      chapterName: hadithObj.reference?.chapter ? `Chapter ${hadithObj.reference.chapter}` : `Hadith #${hadithNum}`,
      arabicText: arabicText,
      englishTranslation: englishText,
      urduTranslation: '',
      narrator: 'Authentic Chain (Isnad)',
      grade: gradeStr,
      category: 'Hadith Reference',
      tags: [apiConfig.bookDisplayName.toLowerCase(), `hadith ${hadithNum}`],
      uploaderName: 'Sunan Life API Engine',
      isFeatured: false,
      createdAt: new Date().toISOString()
    };
  } catch (error) {
    console.error('Error fetching Hadith from API:', error);
    return null;
  }
}

/**
 * Fetch a batch of Hadiths sequentially (e.g. #1 to #20, #21 to #40)
 */
export async function fetchHadithRange(bookName: string, startNum: number, count: number = 20): Promise<HadeesItem[]> {
  const normBook = bookName.toLowerCase().trim();
  const apiConfig = BOOK_API_KEYS[normBook] || BOOK_API_KEYS['bukhari'];
  const maxNum = Math.min(startNum + count - 1, apiConfig.totalHadiths);

  const promises: Promise<HadeesItem | null>[] = [];
  for (let i = startNum; i <= maxNum; i++) {
    promises.push(fetchHadithByNumber(bookName, i));
  }

  const results = await Promise.allSettled(promises);
  const items: HadeesItem[] = [];

  for (const res of results) {
    if (res.status === 'fulfilled' && res.value) {
      items.push(res.value);
    }
  }

  return items;
}

/**
 * Fetch full book edition (all Hadiths in the entire book)
 */
export async function fetchFullBookEdition(bookName: string, onProgress?: (loaded: number, total: number) => void): Promise<HadeesItem[]> {
  const normBook = bookName.toLowerCase().trim();
  const apiConfig = BOOK_API_KEYS[normBook] || BOOK_API_KEYS['bukhari'];

  if (editionCache.has(apiConfig.eng)) {
    return editionCache.get(apiConfig.eng);
  }

  try {
    const engUrl = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${apiConfig.eng}.min.json`;
    const araUrl = `https://cdn.jsdelivr.net/gh/fawazahmed0/hadith-api@1/editions/${apiConfig.ara}.min.json`;

    const [engRes, araRes] = await Promise.allSettled([
      fetch(engUrl).then(r => r.ok ? r.json() : null),
      fetch(araUrl).then(r => r.ok ? r.json() : null)
    ]);

    const engData = engRes.status === 'fulfilled' ? engRes.value : null;
    const araData = araRes.status === 'fulfilled' ? araRes.value : null;

    if (!engData && !araData) {
      return [];
    }

    const engList: any[] = engData?.hadiths || [];
    const araList: any[] = araData?.hadiths || [];

    const araMap = new Map<number, string>();
    araList.forEach(h => {
      if (h.hadithnumber) {
        araMap.set(h.hadithnumber, h.text || '');
      }
    });

    const items: HadeesItem[] = [];
    const totalCount = engList.length;

    engList.forEach((h, idx) => {
      const hNum = h.hadithnumber || idx + 1;
      const arabic = araMap.get(hNum) || araList[idx]?.text || '';
      const english = h.text || '';

      const grades = h.grades || [];
      const primaryGrade = grades.length > 0 ? (grades[0].grade || 'Sahih') : 'Sahih';

      let gradeStr: 'Sahih' | 'Hasan' | 'Da\'if' | 'Mawdu\'' = 'Sahih';
      const lowerGrade = String(primaryGrade).toLowerCase();
      if (lowerGrade.includes('sahih')) gradeStr = 'Sahih';
      else if (lowerGrade.includes('hasan')) gradeStr = 'Hasan';
      else if (lowerGrade.includes('da\'if') || lowerGrade.includes('daif') || lowerGrade.includes('weak')) gradeStr = 'Da\'if';

      items.push({
        id: `${apiConfig.eng}-${hNum}`,
        book: apiConfig.bookDisplayName,
        bookNumber: h.reference?.book ? String(h.reference.book) : '1',
        hadithNumber: String(hNum),
        chapterName: h.reference?.chapter ? `Chapter ${h.reference.chapter}` : `Hadith #${hNum}`,
        arabicText: arabic,
        englishTranslation: english,
        urduTranslation: '',
        narrator: 'Authentic Chain (Isnad)',
        grade: gradeStr,
        category: 'Hadith Reference',
        tags: [apiConfig.bookDisplayName.toLowerCase(), `hadith ${hNum}`],
        uploaderName: 'Sunan Life Digital Archive',
        isFeatured: false,
        createdAt: new Date().toISOString()
      });

      if (onProgress && (idx % 100 === 0 || idx === totalCount - 1)) {
        onProgress(idx + 1, totalCount);
      }
    });

    editionCache.set(apiConfig.eng, items);
    return items;
  } catch (error) {
    console.error('Error fetching full book edition:', error);
    return [];
  }
}

