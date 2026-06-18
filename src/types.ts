export interface TimelineEvent {
  year: string;
  event: string;
}

export interface Biography {
  id?: string;
  fullName: string;
  biographyTitle: string;
  portraitImage: string;
  dateOfBirth: string;
  placeOfBirth: string;
  nationality: string;
  occupation: string;
  knownFor: string;
  yearsActive: string;
  introduction: string;
  earlyLife: string;
  education: string;
  earlyCareer: string;
  career: string;
  personalLife: string;
  challenges: string;
  awards: string; // Markdown/rich list
  legacy: string;
  deathDate: string; // empty if alive
  deathPlace: string;
  deathCause: string;
  interestingFacts: string; // list/markdown
  timeline: string; // JSON-stringified TimelineEvent[] or simple markdown list
  references: string; // Markdown/links
  category: string;
  tags: string; // comma separated
  isPublished: boolean;
  views?: number;
  dateAdded: string;
  lastUpdated: string;
}

export interface Bookmark {
  id?: string;
  biographyId: string;
  fullName: string;
  portraitImage: string;
  occupation: string;
  nationality: string;
  createdAt: string;
}
