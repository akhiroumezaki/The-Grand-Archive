import React from 'react';
import { Biography, Bookmark } from '../types';
import { 
  ArrowLeft, 
  MapPin, 
  Clock, 
  Share2, 
  Bookmark as BookmarkIcon, 
  Printer, 
  Copy, 
  ArrowUp, 
  Calendar, 
  Award, 
  ChevronRight, 
  Check,
  ChevronLeft
} from 'lucide-react';
import { db, auth } from '../firebase';
import { 
  collection, 
  doc, 
  setDoc, 
  deleteDoc, 
  getDocs, 
  query, 
  where 
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';

interface DetailViewProps {
  biography: Biography;
  onNavigateBack: () => void;
  allBiographies: Biography[];
  onSelectBiography: (bio: Biography) => void;
  isAdmin: boolean;
  onOpenAuth?: () => void;
}

export default function DetailView({ 
  biography, 
  onNavigateBack, 
  allBiographies, 
  onSelectBiography,
  isAdmin,
  onOpenAuth
}: DetailViewProps) {
  const [scrollProgress, setScrollProgress] = React.useState(0);
  const [activeSegment, setActiveSegment] = React.useState('basic-info');
  const [showBackToTop, setShowBackToTop] = React.useState(false);
  const [isBookmarked, setIsBookmarked] = React.useState(false);
  const [bookmarkId, setBookmarkId] = React.useState<string | null>(null);
  const [user, setUser] = React.useState<User | null>(null);
  const [showShareModal, setShowShareModal] = React.useState(false);
  const [copiedLink, setCopiedLink] = React.useState(false);

  // Subscribe to Auth status
  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  // Check if bookmarked
  React.useEffect(() => {
    if (!user || !biography.id) {
      setIsBookmarked(false);
      return;
    }

    const checkBookmark = async () => {
      try {
        const q = query(
          collection(db, 'users', user.uid, 'bookmarks'),
          where('biographyId', '==', biography.id)
        );
        const snapshot = await getDocs(q);
        if (!snapshot.empty) {
          setIsBookmarked(true);
          setBookmarkId(snapshot.docs[0].id);
        } else {
          setIsBookmarked(false);
          setBookmarkId(null);
        }
      } catch (err) {
        console.error("Error reading bookmarks: ", err);
      }
    };

    checkBookmark();
  }, [user, biography.id]);

  // Track progress bar & show back-to-top button
  React.useEffect(() => {
    const handleScroll = () => {
      const scrollHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (scrollHeight > 0) {
        setScrollProgress((window.scrollY / scrollHeight) * 100);
      }
      
      setShowBackToTop(window.scrollY > 400);

      // Detect active TOC section dynamically
      const sections = [
        'basic-info',
        'introduction',
        'early-life',
        'education',
        'early-career',
        'career',
        'personal-life',
        'challenges',
        'awards',
        'legacy',
        'death',
        'interesting-facts',
        'timeline',
        'references'
      ];

      for (const sectionId of sections) {
        const el = document.getElementById(sectionId);
        if (el) {
          const rect = el.getBoundingClientRect();
          if (rect.top >= 0 && rect.top <= 250) {
            setActiveSegment(sectionId);
            break;
          }
        }
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // Compute estimate reading time (approx 200 words per minute)
  const readingTime = React.useMemo(() => {
    const fullText = [
      biography.introduction,
      biography.earlyLife,
      biography.education,
      biography.earlyCareer,
      biography.career,
      biography.personalLife,
      biography.challenges,
      biography.awards,
      biography.legacy,
      biography.deathCause,
      biography.interestingFacts,
      biography.timeline,
    ].join(' ');
    
    const wordCount = fullText.split(/\s+/).filter(Boolean).length;
    return Math.max(1, Math.ceil(wordCount / 200));
  }, [biography]);

  // Toggle Bookmark logic
  const handleBookmarkToggle = async () => {
    if (!user) {
      if (onOpenAuth) {
        onOpenAuth();
      } else {
        alert("Please Sign In to bookmark your favorite biographies!");
      }
      return;
    }

    if (!biography.id) return;

    try {
      if (isBookmarked && bookmarkId) {
        // Remove bookmark
        const docRef = doc(db, 'users', user.uid, 'bookmarks', bookmarkId);
        await deleteDoc(docRef);
        setIsBookmarked(false);
        setBookmarkId(null);
      } else {
        // Save bookmark
        const newBookmarkRef = doc(collection(db, 'users', user.uid, 'bookmarks'));
        const bookmarkData: Bookmark = {
          biographyId: biography.id,
          fullName: biography.fullName,
          portraitImage: biography.portraitImage,
          occupation: biography.occupation,
          nationality: biography.nationality,
          createdAt: new Date().toISOString()
        };
        await setDoc(newBookmarkRef, bookmarkData);
        setIsBookmarked(true);
        setBookmarkId(newBookmarkRef.id);
      }
    } catch (e) {
      console.error("Error toggling bookmark: ", e);
    }
  };

  // Copy Link logic
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2000);
    } catch (err) {
      console.error("Failed to copy url: ", err);
    }
  };

  // Next and Previous navigation
  const siblingBios = React.useMemo(() => {
    const published = allBiographies.filter(b => b.isPublished);
    const currentIndex = published.findIndex(b => b.id === biography.id);
    return {
      prev: currentIndex > 0 ? published[currentIndex - 1] : null,
      next: currentIndex < published.length - 1 ? published[currentIndex + 1] : null,
    };
  }, [allBiographies, biography.id]);

  // Related biographys (same category, capped at 4)
  const relatedBios = React.useMemo(() => {
    return allBiographies
      .filter(b => b.isPublished && b.category === biography.category && b.id !== biography.id)
      .slice(0, 4);
  }, [allBiographies, biography.category, biography.id]);

  const handlePrint = () => {
    window.print();
  };

  return (
    <article className="min-h-screen bg-parchment text-charcoal dark:bg-charcoal dark:text-ivory py-6 animate-fade-in relative">
      
      {/* Dynamic top progress bar */}
      <div className="fixed top-0 left-0 w-full h-1 bg-gold/15 z-50 no-print">
        <div 
          className="h-full bg-gold transition-all duration-100 ease-out" 
          style={{ width: `${scrollProgress}%` }}
        ></div>
      </div>

      {/* Main Body Grid */}
      <div className="mx-auto max-w-7xl px-4 md:px-6">
        
        {/* Breadcrumb Navigation & Back navigation */}
        <div className="flex flex-wrap items-center justify-between py-4 border-b border-gold/10 mb-8 no-print">
          <nav className="flex items-center gap-1.5 text-xs text-charcoal/60 dark:text-ivory/60 font-sans font-medium">
            <button onClick={onNavigateBack} className="hover:text-gold cursor-pointer">Archive</button>
            <ChevronRight className="w-3 h-3 text-gold/50" />
            <span className="text-gold/80">{biography.category}</span>
            <ChevronRight className="w-3 h-3 text-gold/50" />
            <span className="text-charcoal dark:text-ivory font-bold truncate">{biography.fullName}</span>
          </nav>

          <button 
            onClick={onNavigateBack}
            className="text-xs text-gold font-bold flex items-center gap-1.5 hover:text-gold-light transition-all active:scale-95 cursor-pointer bg-leather/10 dark:bg-gold/5 border border-gold/20 rounded px-3 py-1.5"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            Return to Archive
          </button>
        </div>

        {/* PRINT BANNER: Only active in print */}
        <div className="hidden print:block text-center border-b-2 border-gold pb-4 mb-8">
          <h1 className="font-serif text-3xl font-extrabold text-gold">The Grand Archive</h1>
          <p className="font-serif italic text-xs text-charcoal">"Preserving the Lives That Shaped the World."</p>
        </div>

        {/* Title Presentation Header with Portrait */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-start mb-12">
          
          {/* Framed Portrait Box */}
          <div className="md:col-span-4 lg:col-span-4 w-full aspect-3/4 md:aspect-auto rounded-lg overflow-hidden border-2 border-gold p-1 bg-[#2C190E] shadow-2xl relative">
            <div className="absolute top-2.5 left-2.5 w-4 h-4 border-t border-l border-gold/60"></div>
            <div className="absolute top-2.5 right-2.5 w-4 h-4 border-t border-r border-gold/60"></div>
            <div className="absolute bottom-2.5 left-2.5 w-4 h-4 border-b border-l border-gold/60"></div>
            <div className="absolute bottom-2.5 right-2.5 w-4 h-4 border-b border-r border-gold/60"></div>
            <img 
              src={biography.portraitImage} 
              alt={biography.fullName}
              className="w-full h-full object-cover rounded-md"
            />
          </div>

          {/* Core Biography summary fields */}
          <div className="md:col-span-8 lg:col-span-8 flex flex-col justify-end space-y-5">
            <div className="space-y-2">
              <span className="text-[10px] md:text-xs font-sans font-bold uppercase tracking-widest text-gold bg-gold/5 border border-gold/20 rounded px-2.5 py-1 inline-block">
                {biography.occupation}
              </span>
              <h1 className="font-serif text-3xl sm:text-5xl text-charcoal dark:text-ivory tracking-tight font-extrabold pb-0.5">
                {biography.fullName}
              </h1>
              <p className="font-serif italic text-base sm:text-lg text-gold font-medium leading-normal">
                {biography.biographyTitle}
              </p>
            </div>

            {/* Basic Information cards */}
            <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 pt-2">
              <div className="bg-[#241710]/5 dark:bg-gold/5 p-3 rounded border border-gold/20 flex flex-col justify-center">
                <span className="text-[10px] uppercase font-sans tracking-wide text-charcoal/50 dark:text-ivory/50">Years Active</span>
                <span className="text-xs font-mono font-bold text-gold">{biography.yearsActive}</span>
              </div>
              <div className="bg-[#241710]/5 dark:bg-gold/5 p-3 rounded border border-gold/20 flex flex-col justify-center">
                <span className="text-[10px] uppercase font-sans tracking-wide text-charcoal/50 dark:text-ivory/50">Nationality</span>
                <span className="text-xs font-sans font-bold text-gold truncate" title={biography.nationality}>{biography.nationality}</span>
              </div>
              <div className="bg-[#241710]/5 dark:bg-gold/5 p-3 rounded border border-gold/20 col-span-2 lg:col-span-1 flex flex-col justify-center">
                <span className="text-[10px] uppercase font-sans tracking-wide text-charcoal/50 dark:text-ivory/50">Assigned Realm</span>
                <span className="text-xs font-sans font-bold text-gold">{biography.category}</span>
              </div>
            </div>

            {/* Reading details & action ribbon */}
            <div className="flex flex-wrap items-center gap-4 bg-leather/5 dark:bg-[#1E120A] rounded-lg p-3.5 border border-gold/15 no-print text-sm">
              <span className="flex items-center gap-1.5 font-sans font-medium text-charcoal/70 dark:text-ivory/70 mr-4">
                <Clock className="w-4 h-4 text-gold" />
                <span>Estimated reading of: <strong className="text-gold font-bold">{readingTime} min</strong></span>
              </span>

              <div className="flex items-center gap-1.5 ml-auto">
                <button 
                  onClick={handleBookmarkToggle}
                  className={`px-3 py-1.5 rounded text-xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer border ${
                    isBookmarked 
                      ? 'bg-gold text-leather border-gold font-semibold' 
                      : 'border-gold/30 hover:border-gold hover:bg-gold/10 text-gold'
                  }`}
                >
                  <BookmarkIcon className={`w-3.5 h-3.5 ${isBookmarked ? 'fill-leather' : ''}`} />
                  {isBookmarked ? 'Bookmarked' : 'Bookmark'}
                </button>

                <button 
                  onClick={() => setShowShareModal(true)}
                  className="px-3 py-1.5 border border-gold/30 hover:border-gold hover:bg-gold/10 text-gold rounded text-xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <Share2 className="w-3.5 h-3.5" />
                  Share Memo
                </button>

                <button 
                  onClick={handlePrint}
                  className="px-3 py-1.5 border border-gold/30 hover:border-gold hover:bg-gold/10 text-gold rounded text-xs flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer"
                >
                  <Printer className="w-3.5 h-3.5" />
                  Print
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Grid: TOC Navigation (Left) + Rich Prose Text (Center/Right) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start pt-6">
          
          {/* Table of Contents sidebar - sticky, hides in print/mobile */}
          <div className="hidden lg:block lg:col-span-3 sticky top-24 no-print space-y-4">
            <div className="border border-gold/20 bg-leather/5 dark:bg-[#1C120B] p-5 rounded-lg space-y-4">
              <h3 className="font-serif text-gold font-bold text-sm tracking-wider uppercase border-b border-gold/10 pb-2">
                Table of Contents
              </h3>
              
              <ul className="space-y-2 text-xs font-sans font-medium text-charcoal/60 dark:text-ivory/60">
                <li>
                  <a 
                    href="#basic-info" 
                    className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'basic-info' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                  >
                    1. Basic Information
                  </a>
                </li>
                <li>
                  <a  
                    href="#introduction" 
                    className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'introduction' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                  >
                    2. Introduction
                  </a>
                </li>
                {biography.earlyLife && (
                  <li>
                    <a  
                      href="#early-life" 
                      className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'early-life' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                    >
                      3. Early Life & Family
                    </a>
                  </li>
                )}
                {biography.education && (
                  <li>
                    <a  
                      href="#education" 
                      className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'education' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                    >
                      4. Education
                    </a>
                  </li>
                )}
                {biography.earlyCareer && (
                  <li>
                    <a  
                      href="#early-career" 
                      className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'early-career' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                    >
                      5. Early Career
                    </a>
                  </li>
                )}
                <li>
                  <a  
                    href="#career" 
                    className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'career' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                  >
                    6. Achievements & Milestones
                  </a>
                </li>
                {biography.personalLife && (
                  <li>
                    <a  
                      href="#personal-life" 
                      className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'personal-life' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                    >
                      7. Personal Life
                    </a>
                  </li>
                )}
                {biography.challenges && (
                  <li>
                    <a  
                      href="#challenges" 
                      className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'challenges' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                    >
                      8. Challenges Overcome
                    </a>
                  </li>
                )}
                {biography.awards && (
                  <li>
                    <a  
                      href="#awards" 
                      className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'awards' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                    >
                      9. Awards & Honors
                    </a>
                  </li>
                )}
                {biography.legacy && (
                  <li>
                    <a  
                      href="#legacy" 
                      className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'legacy' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                    >
                      10. Historical Legacy
                    </a>
                  </li>
                )}
                {biography.deathDate && (
                  <li>
                    <a  
                      href="#death" 
                      className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'death' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                    >
                      11. Death & Tribute
                    </a>
                  </li>
                )}
                {biography.interestingFacts && (
                  <li>
                    <a  
                      href="#interesting-facts" 
                      className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'interesting-facts' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                    >
                      12. Memorabilia & trivia
                    </a>
                  </li>
                )}
                {biography.timeline && (
                  <li>
                    <a  
                      href="#timeline" 
                      className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'timeline' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                    >
                      13. Timeline
                    </a>
                  </li>
                )}
                <li>
                  <a  
                    href="#references" 
                    className={`block py-1 hover:text-gold transition-all select-none border-l-2 pl-2 ${activeSegment === 'references' ? 'text-gold border-gold font-bold' : 'border-transparent'}`}
                  >
                    14. References
                  </a>
                </li>
              </ul>
            </div>
          </div>

          {/* Primary Prose Text Narrative Block */}
          <div className="col-span-1 lg:col-span-6 space-y-12">
            
            {/* Section 1: Basic Information Segment */}
            <section id="basic-info" className="space-y-4 pt-4 border-t border-gold/10 first:border-0">
              <h2 className="font-serif text-xl font-bold tracking-tight text-gold flex items-center gap-1.5">
                1. Basic Information
              </h2>
              <div className="bg-leather/5 dark:bg-[#1E120A] rounded border border-gold/20 p-5 text-sm space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <span className="text-[10px] font-sans uppercase text-charcoal/50 dark:text-ivory/50 block">Subject Full Name</span>
                    <strong className="text-sm">{biography.fullName}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] font-sans uppercase text-charcoal/50 dark:text-ivory/50 block">Birth Date</span>
                    <strong className="text-sm">{biography.dateOfBirth}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] font-sans uppercase text-charcoal/50 dark:text-ivory/50 block">Birth Place</span>
                    <strong className="text-sm">{biography.placeOfBirth}</strong>
                  </div>
                  <div>
                    <span className="text-[10px] font-sans uppercase text-charcoal/50 dark:text-ivory/50 block">Occupation / Profession</span>
                    <strong className="text-sm">{biography.occupation}</strong>
                  </div>
                  <div className="col-span-1 sm:col-span-2">
                    <span className="text-[10px] font-sans uppercase text-charcoal/50 dark:text-ivory/50 block">Known For</span>
                    <strong className="text-sm text-gold font-serif italic">{biography.knownFor}</strong>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Introduction Segment */}
            <section id="introduction" className="space-y-4 pt-4 border-t border-gold/10">
              <h2 className="font-serif text-xl font-bold tracking-tight text-gold">2. Introduction</h2>
              <p className="font-serif text-sm leading-relaxed text-charcoal/80 dark:text-ivory/80 text-justify whitespace-pre-line first-letter:text-5xl first-letter:font-bold first-letter:float-left first-letter:mr-2.5 first-letter:text-gold first-letter:font-serif">
                {biography.introduction}
              </p>
            </section>

            {/* Section 3: Early Life Segment */}
            {biography.earlyLife && (
              <section id="early-life" className="space-y-4 pt-4 border-t border-gold/10">
                <h2 className="font-serif text-xl font-bold tracking-tight text-gold">3. Early Life and Family Background</h2>
                <p className="font-serif text-sm leading-relaxed text-charcoal/80 dark:text-ivory/80 text-justify whitespace-pre-line">
                  {biography.earlyLife}
                </p>
              </section>
            )}

            {/* Section 4: Education Segment */}
            {biography.education && (
              <section id="education" className="space-y-4 pt-4 border-t border-gold/10">
                <h2 className="font-serif text-xl font-bold tracking-tight text-gold">4. Education</h2>
                <p className="font-serif text-sm leading-relaxed text-charcoal/80 dark:text-ivory/80 text-justify whitespace-pre-line">
                  {biography.education}
                </p>
              </section>
            )}

            {/* Section 5: Early Career Segment */}
            {biography.earlyCareer && (
              <section id="early-career" className="space-y-4 pt-4 border-t border-gold/10">
                <h2 className="font-serif text-xl font-bold tracking-tight text-gold">5. Early Career</h2>
                <p className="font-serif text-sm leading-relaxed text-charcoal/80 dark:text-ivory/80 text-justify whitespace-pre-line">
                  {biography.earlyCareer}
                </p>
              </section>
            )}

            {/* Section 6: Career Segment */}
            <section id="career" className="space-y-4 pt-4 border-t border-gold/10">
              <h2 className="font-serif text-xl font-bold tracking-tight text-gold">6. Career and Major Achievements</h2>
              <p className="font-serif text-sm leading-relaxed text-charcoal/80 dark:text-ivory/80 text-justify whitespace-pre-line">
                {biography.career}
              </p>
            </section>

            {/* Section 7: Personal Life Segment */}
            {biography.personalLife && (
              <section id="personal-life" className="space-y-4 pt-4 border-t border-gold/10">
                <h2 className="font-serif text-xl font-bold tracking-tight text-gold">7. Personal Life</h2>
                <p className="font-serif text-sm leading-relaxed text-charcoal/80 dark:text-ivory/80 text-justify whitespace-pre-line">
                  {biography.personalLife}
                </p>
              </section>
            )}

            {/* Section 8: Challenges Segment */}
            {biography.challenges && (
              <section id="challenges" className="space-y-4 pt-4 border-t border-gold/10">
                <h2 className="font-serif text-xl font-bold tracking-tight text-gold">8. Challenges and Obstacles</h2>
                <p className="font-serif text-sm leading-relaxed text-charcoal/80 dark:text-ivory/80 text-justify whitespace-pre-line">
                  {biography.challenges}
                </p>
              </section>
            )}

            {/* Section 9: Awards Segment */}
            {biography.awards && (
              <section id="awards" className="space-y-4 pt-4 border-t border-gold/10">
                <h2 className="font-serif text-xl font-bold tracking-tight text-gold">9. Awards and Honors</h2>
                <div className="bg-[#2C190E]/5 dark:bg-[#1E120A] rounded border border-gold/20 p-5 font-serif text-sm text-charcoal/80 dark:text-ivory/80 whitespace-pre-line tracking-wide leading-relaxed">
                  {biography.awards}
                </div>
              </section>
            )}

            {/* Section 10: Legacy Segment */}
            {biography.legacy && (
              <section id="legacy" className="space-y-4 pt-4 border-t border-gold/10">
                <h2 className="font-serif text-xl font-bold tracking-tight text-gold">10. Legacy and Impact</h2>
                <p className="font-serif text-sm leading-relaxed text-charcoal/80 dark:text-ivory/80 text-justify whitespace-pre-line">
                  {biography.legacy}
                </p>
              </section>
            )}

            {/* Section 11: Death Segment */}
            {biography.deathDate && (
              <section id="death" className="space-y-4 pt-4 border-t border-gold/10">
                <h2 className="font-serif text-xl font-bold tracking-tight text-gold">11. Death and Tribute Information</h2>
                <div className="bg-red-950/5 dark:bg-red-950/20 rounded border border-gold/15 p-5 text-sm space-y-3 font-serif">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <span className="text-[10px] font-sans uppercase text-charcoal/50 dark:text-ivory/50 block">Date of Demise</span>
                      <strong>{biography.deathDate}</strong>
                    </div>
                    <div>
                      <span className="text-[10px] font-sans uppercase text-charcoal/50 dark:text-ivory/50 block">Deposed Place</span>
                      <strong>{biography.deathPlace}</strong>
                    </div>
                    <div className="col-span-1 sm:col-span-2">
                      <span className="text-[10px] font-sans uppercase text-charcoal/50 dark:text-ivory/50 block">Primary Cause</span>
                      <strong className="text-gold italic">{biography.deathCause}</strong>
                    </div>
                  </div>
                </div>
              </section>
            )}

            {/* Section 12: Interesting Facts Segment */}
            {biography.interestingFacts && (
              <section id="interesting-facts" className="space-y-4 pt-4 border-t border-gold/10">
                <h2 className="font-serif text-xl font-bold tracking-tight text-gold">12. Interesting Facts</h2>
                <div className="font-sans text-sm text-charcoal/80 dark:text-ivory/80 list-disc space-y-2 whitespace-pre-line pl-1.5">
                  {biography.interestingFacts}
                </div>
              </section>
            )}

            {/* Section 13: Timeline Segment */}
            {biography.timeline && (
              <section id="timeline" className="space-y-5 pt-4 border-t border-gold/10">
                <h2 className="font-serif text-xl font-bold tracking-tight text-gold">13. Chronological Timeline</h2>
                
                <div className="overflow-x-auto rounded border border-gold/25 shadow-xl">
                  <table className="w-full text-xs text-left text-charcoal/90 dark:text-ivory/90 font-sans border-collapse">
                    <thead className="bg-[#2E190E] text-gold uppercase text-[10px] tracking-widest font-bold">
                      <tr>
                        <th className="px-5 py-3 border-r border-gold/20">Year</th>
                        <th className="px-5 py-3">Event Detail</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gold/15">
                      {biography.timeline.split('\n').filter(Boolean).map((line, idx) => {
                        // Support formatting like "1879: Born on March 14"
                        const splitIdx = line.indexOf(':');
                        const year = splitIdx !== -1 ? line.substring(0, splitIdx) : `Event ${idx + 1}`;
                        const desc = splitIdx !== -1 ? line.substring(splitIdx + 1) : line;
                        return (
                          <tr key={idx} className="bg-leather/5 dark:bg-[#1C120B]/40 hover:bg-gold/5 transition-colors">
                            <td className="px-5 py-2.5 font-mono font-bold text-gold border-r border-gold/20 whitespace-nowrap">{year.trim()}</td>
                            <td className="px-5 py-2.5 font-sans leading-relaxed text-charcoal/80 dark:text-ivory/80">{desc.trim()}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </section>
            )}

            {/* Section 14: References Segment */}
            <section id="references" className="space-y-4 pt-4 border-t border-gold/10">
              <h2 className="font-serif text-xl font-bold tracking-tight text-gold">14. Archival References</h2>
              <div className="font-mono text-[11px] text-charcoal/60 dark:text-ivory/60 space-y-1 md:space-y-2 leading-relaxed whitespace-pre-line">
                {biography.references}
              </div>
            </section>

          </div>

          {/* Right sidebar panel: Related biographies */}
          <div className="col-span-1 lg:col-span-3 space-y-8 no-print self-start">
            
            {/* Sibling navigation links */}
            <div className="rounded-lg border border-gold/20 bg-leather/5 dark:bg-[#1E120A] p-4 flex flex-col gap-2.5 text-xs">
              <h4 className="font-serif text-[11px] font-bold text-gold uppercase tracking-widest border-b border-gold/10 pb-1.5">
                Archival Navigation
              </h4>

              <div className="flex flex-col gap-2">
                {siblingBios.prev ? (
                  <button 
                    onClick={() => onSelectBiography(siblingBios.prev!)}
                    className="w-full flex items-center gap-1 text-left text-gold hover:text-gold-light tracking-wide cursor-pointer py-1.5 border-b border-gold/5"
                  >
                    <ChevronLeft className="w-4 h-4 flex-shrink-0" />
                    <div className="w-full truncate">
                      <div className="text-[10px] text-charcoal/40 dark:text-ivory/40 uppercase font-sans">Previous Entry</div>
                      <div className="font-serif font-bold text-xs truncate">{siblingBios.prev.fullName}</div>
                    </div>
                  </button>
                ) : (
                  <div className="text-[10px] text-charcoal/30 dark:text-ivory/30 py-1 border-b border-gold/5 italic">First Archive Record</div>
                )}

                {siblingBios.next ? (
                  <button 
                    onClick={() => onSelectBiography(siblingBios.next!)}
                    className="w-full flex items-center justify-between text-right text-gold hover:text-gold-light tracking-wide cursor-pointer py-1.5"
                  >
                    <div className="w-full truncate text-left sm:text-right mr-1">
                      <div className="text-[10px] text-charcoal/40 dark:text-ivory/40 uppercase font-sans font-medium">Next Entry</div>
                      <div className="font-serif font-bold text-xs truncate">{siblingBios.next.fullName}</div>
                    </div>
                    <ChevronRight className="w-4 h-4 flex-shrink-0" />
                  </button>
                ) : (
                  <div className="text-[10px] text-charcoal/30 dark:text-ivory/30 py-1 italic text-right">Terminal Archive Record</div>
                )}
              </div>
            </div>

            {/* Related biographies in same Category */}
            <div className="rounded-lg border border-gold/20 bg-leather/5 dark:bg-[#1C120B] p-4 space-y-4">
              <h4 className="font-serif text-[11px] font-bold text-gold uppercase tracking-widest border-b border-gold/10 pb-2">
                Related Memoirs
              </h4>
              
              {relatedBios.length > 0 ? (
                <div className="space-y-3.5">
                  {relatedBios.map(bio => (
                    <button
                      key={bio.id || bio.fullName}
                      onClick={() => onSelectBiography(bio)}
                      className="w-full text-left group flex gap-3 cursor-pointer"
                    >
                      <img 
                        src={bio.portraitImage} 
                        alt={bio.fullName} 
                        className="w-10 h-10 rounded object-cover border border-gold/20 group-hover:border-gold flex-shrink-0"
                      />
                      <div className="truncate">
                        <div className="font-serif font-bold text-xs text-charcoal dark:text-ivory group-hover:text-gold truncate">{bio.fullName}</div>
                        <div className="text-[10px] text-charcoal/50 dark:text-ivory/50 truncate font-sans">{bio.occupation}</div>
                      </div>
                    </button>
                  ))}
                </div>
              ) : (
                <p className="text-[11px] text-charcoal/40 dark:text-ivory/40 italic">No other catalog logs in this category.</p>
              )}
            </div>

            {/* You May Also Like Section */}
            <div className="rounded-lg border border-gold/20 bg-leather/5 dark:bg-[#1C120B] p-4 space-y-3">
              <h4 className="font-serif text-[11px] font-bold text-gold uppercase tracking-widest border-b border-gold/10 pb-1.5">
                Suggested Reading
              </h4>
              
              <ul className="space-y-1.5 text-xs text-gold/80 hover:text-gold">
                {allBiographies
                  .filter(b => b.isPublished && b.id !== biography.id)
                  .slice(4, 8)
                  .map(b => (
                    <li key={b.id || b.fullName}>
                      <button 
                        onClick={() => onSelectBiography(b)}
                        className="w-full text-left hover:text-gold cursor-pointer truncate font-serif italic py-1 border-b border-gold/5"
                      >
                        → {b.fullName}
                      </button>
                    </li>
                  ))}
              </ul>
            </div>
          </div>

        </div>
      </div>

      {/* Share / Copy Modal Pop-over */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 animate-fade-in">
          <div className="bg-[#241710] border-2 border-gold max-w-sm w-full rounded-lg p-5 text-ivory space-y-4 shadow-2xl">
            <h3 className="font-serif text-lg font-bold text-gold text-center">Share This Memoir</h3>
            
            <p className="text-xs text-ivory/70 text-center">
              Distribute the incredible life and legacy of <strong>{biography.fullName}</strong>.
            </p>

            <div className="flex items-center gap-2 bg-leather p-2 rounded border border-gold/30 text-xs">
              <span className="truncate w-full font-mono text-ivory/60 select-all">{window.location.href}</span>
              <button 
                onClick={handleCopyLink}
                className="p-1 px-2 bg-gold text-leather rounded font-sans font-bold flex items-center gap-1 transition-all hover:bg-gold-light active:scale-95 cursor-pointer ml-auto flex-shrink-0"
              >
                {copiedLink ? <Check className="w-3 h-3" /> : <Copy className="w-3 h-3" />}
                {copiedLink ? 'Copied' : 'Copy'}
              </button>
            </div>

            <button 
              onClick={() => setShowShareModal(false)}
              className="w-full py-2 bg-white/10 hover:bg-white/15 text-xs rounded uppercase font-semibold transition-colors cursor-pointer"
            >
              Close
            </button>
          </div>
        </div>
      )}

      {/* Floating Back to top button */}
      {showBackToTop && (
        <button 
          onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
          className="fixed bottom-6 right-6 p-3 rounded-full bg-gold text-leather border border-gold-light shadow-2xl z-40 transition-all active:scale-90 hover:bg-gold-light cursor-pointer no-print animate-bounce"
          title="Back to Top"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

    </article>
  );
}
