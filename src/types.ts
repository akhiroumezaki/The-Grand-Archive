export type GradeType = 'Sahih' | 'Hasan' | 'Da\'if';

export interface HadeesItem {
  id?: string;
  book: string;                  // e.g. "Sahih Bukhari", "Sahih Muslim"
  bookNumber?: string | number;  // e.g. "1" or "Book of Belief"
  hadithNumber: string | number; // e.g. "1" or "52"
  chapterName?: string;          // e.g. "Revelation", "Belief (Iman)", "Knowledge"
  arabicText: string;            // Arabic with tashkeel
  englishTranslation: string;   // English translation
  urduTranslation?: string;      // Urdu translation
  explanation?: string;          // Explanation / context
  lessonsLearned?: string[];     // Key takeaways / what you should learn
  narrator: string;              // e.g. "Narrated by 'Umar bin Al-Khattab (RA)"
  grade: GradeType;              // "Sahih", "Hasan", "Da'if"
  category: string;              // e.g. "Intentions & Sincerity", "Faith & Belief", "Prayer"
  tags?: string[];               // e.g. ["intentions", "sincerity", "reward"]
  uploaderName?: string;         // e.g. "Brother Ahmad" or "Community Contributor"
  uploaderUid?: string;
  isFeatured?: boolean;
  createdAt?: string;            // ISO timestamp or relative string
  likesCount?: number;
}

export interface HadithBook {
  id: string;
  name: string;
  arabicName: string;
  count: number;
  description: string;
  author: string;
  iconName?: string;
}

export interface HadithCategory {
  id: string;
  name: string;
  arabicName: string;
  icon: string;
  count: number;
  description: string;
}

export interface HadeesFilterState {
  searchQuery: string;
  selectedBook: string | null;
  selectedCategory: string | null;
  selectedGrade: GradeType | null;
  hasUrduOnly: boolean;
  viewMode: 'home' | 'all' | 'books' | 'collections' | 'favorites' | 'daily' | 'about' | 'contact';
}

export interface UploadHadeesInput {
  book: string;
  bookNumber: string;
  hadithNumber: string;
  chapterName: string;
  arabicText: string;
  englishTranslation: string;
  urduTranslation: string;
  explanation?: string;
  narrator: string;
  grade: GradeType;
  category: string;
  tags: string;
  uploaderName: string;
}
