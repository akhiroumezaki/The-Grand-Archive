import React from 'react';
import { 
  collection, 
  getDocs, 
  addDoc,
  doc,
  deleteDoc
} from 'firebase/firestore';
import { onAuthStateChanged, User } from 'firebase/auth';
import { db, auth, signInWithGoogle } from './firebase';
import { Biography, Bookmark } from './types';
import Header from './components/Header';
import Hero from './components/Hero';
import CategoryGrid from './components/CategoryGrid';
import BiographyCard from './components/BiographyCard';
import DetailView from './components/DetailView';
import AdminDashboard from './components/AdminDashboard';
import LoadingSkeleton from './components/LoadingSkeleton';
import AuthModal from './components/AuthModal';
import UserProfile from './components/UserProfile';
import { 
  Sparkles, 
  History, 
  TrendingUp, 
  Award, 
  X, 
  Bookmark as BookmarkIcon,
  BookOpen,
  User as UserIcon,
  Heart
} from 'lucide-react';

export default function App() {
  const [biographies, setBiographies] = React.useState<Biography[]>([]);
  const [loading, setLoading] = React.useState(true);
  const [currentView, setCurrentView] = React.useState<string>('home');
  const [selectedCategory, setSelectedCategory] = React.useState<string | null>(null);
  const [selectedBiography, setSelectedBiography] = React.useState<Biography | null>(null);
  const [searchQuery, setSearchQuery] = React.useState('');
  const [selectedLetter, setSelectedLetter] = React.useState<string | null>(null);
  
  // Stateful Dark Mode (default to dark as it was originally)
  const [isDarkMode, setIsDarkMode] = React.useState(() => {
    const saved = localStorage.getItem('theme');
    return saved === 'dark' || (!saved && window.matchMedia('(prefers-color-scheme: dark)').matches);
  });

  // Auth & Roles
  const [currentUser, setCurrentUser] = React.useState<User | null>(null);
  const [isAdmin, setIsAdmin] = React.useState(false);
  const [showAuthModal, setShowAuthModal] = React.useState(false);

  // Bookmarks panel & recently viewed list
  const [showBookmarksPanel, setShowBookmarksPanel] = React.useState(false);
  const [recentlyViewed, setRecentlyViewed] = React.useState<Biography[]>([]);

  // Toggle Dark Mode
  const handleToggleDarkMode = () => {
    setIsDarkMode(prev => {
      const next = !prev;
      localStorage.setItem('theme', next ? 'dark' : 'light');
      return next;
    });
  };

  // Sync class name on root elements
  React.useEffect(() => {
    if (isDarkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [isDarkMode]);

  // Load biographies from Firestore (no auto-seeding!)
  const fetchBiographies = React.useMemo(() => {
    return async () => {
      setLoading(true);
      try {
        const biosCollection = collection(db, 'biographies');
        const snapshot = await getDocs(biosCollection);
        
        const loaded: Biography[] = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        } as Biography));
        setBiographies(loaded);
      } catch (err) {
        console.error("Firestore retrieval error: ", err);
        setBiographies([]);
      } finally {
        setLoading(false);
      }
    };
  }, []);

  React.useEffect(() => {
    fetchBiographies();
  }, [fetchBiographies]);

  // Handle Authentication trigger
  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (user) => {
      setCurrentUser(user);
      if (user && user.email === 'akhiroumezaki@gmail.com') {
        setIsAdmin(true);
      } else {
        setIsAdmin(false);
      }
    });
    return () => unsubscribe();
  }, []);

  // Load Recently Viewed from local storage
  React.useEffect(() => {
    const saved = localStorage.getItem('recently_viewed_bios');
    if (saved) {
      try {
        setRecentlyViewed(JSON.parse(saved));
      } catch (err) {
        console.error("Err reading recently viewed", err);
      }
    }
  }, []);

  // Track biography viewing
  const handleSelectBiography = (bio: Biography) => {
    setSelectedBiography(bio);
    setCurrentView('detail');
    window.scrollTo({ top: 0, behavior: 'instant' });

    // Save to recently viewed (avoid duplicates, cap at 5)
    setRecentlyViewed(prev => {
      const filtered = prev.filter(p => p.fullName !== bio.fullName);
      const updated = [bio, ...filtered].slice(0, 5);
      localStorage.setItem('recently_viewed_bios', JSON.stringify(updated));
      return updated;
    });

    // Increment local simulated views slightly for dynamic updates
    setBiographies(prev => prev.map(item => {
      if (item.fullName === bio.fullName) {
        return { ...item, views: (item.views || 0) + 1 };
      }
      return item;
    }));
  };

  const handleNavigate = (view: string, category?: string) => {
    setShowBookmarksPanel(false);
    setSelectedLetter(null);
    setSearchQuery('');
    
    if (view === 'category' && category) {
      setSelectedCategory(category);
      setCurrentView('category');
    } else {
      setSelectedCategory(null);
      setCurrentView(view);
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Alphabets list for alphabetical browse filter
  const alphabet = Array.from("ABCDEFGHIJKLMNOPQRSTUVWXYZ");

  // Filtering Logic
  const filteredAndSearchedBiographies = React.useMemo(() => {
    let result = biographies.filter(b => b.isPublished || isAdmin);

    // Filter by view tab limits
    if (currentView === 'category' && selectedCategory) {
      result = result.filter(b => b.category === selectedCategory);
    } else if (currentView === 'popular') {
      result = [...result].sort((a, b) => (b.views || 0) - (a.views || 0));
    } else if (currentView === 'recent') {
      result = [...result].sort((a, b) => {
        const da = new Date(a.dateAdded).getTime() || 0;
        const dbValue = new Date(b.dateAdded).getTime() || 0;
        return dbValue - da;
      });
    }

    // Filter by Search Query
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      result = result.filter(b => 
        b.fullName.toLowerCase().includes(q) ||
        b.biographyTitle.toLowerCase().includes(q) ||
        b.occupation.toLowerCase().includes(q) ||
        b.nationality.toLowerCase().includes(q) ||
        b.category.toLowerCase().includes(q)
      );
    }

    // Filter by Alphabet Letter
    if (selectedLetter) {
      result = result.filter(b => b.fullName.trim().toUpperCase().startsWith(selectedLetter));
    }

    return result;
  }, [biographies, currentView, selectedCategory, searchQuery, selectedLetter, isAdmin]);

  // Featured list
  const featuredBiographies = React.useMemo(() => {
    const highViews = biographies.filter(b => b.isPublished && b.views && b.views > 7000);
    if (highViews.length > 0) return highViews.slice(0, 5);
    return biographies.filter(b => b.isPublished).slice(0, 5);
  }, [biographies]);

  // Popular list overall
  const popularBiographiesSide = React.useMemo(() => {
    return [...biographies]
      .filter(b => b.isPublished)
      .sort((a, b) => (b.views || 0) - (a.views || 0))
      .slice(0, 3);
  }, [biographies]);

  // Recently Added list
  const recentlyAddedBiographiesSide = React.useMemo(() => {
    return [...biographies]
      .filter(b => b.isPublished)
      .sort((a, b) => new Date(b.dateAdded).getTime() - new Date(a.dateAdded).getTime())
      .slice(0, 3);
  }, [biographies]);

  return (
    <div className="min-h-screen flex flex-col bg-parchment text-charcoal dark:bg-charcoal dark:text-ivory font-sans transition-colors duration-350">
      
      {/* Header element */}
      <Header 
        onNavigate={handleNavigate} 
        currentView={currentView} 
        isDarkMode={isDarkMode} 
        onToggleDarkMode={handleToggleDarkMode}
        onOpenBookmarks={() => setShowBookmarksPanel(true)}
        onOpenAuth={() => setShowAuthModal(true)}
        isAdmin={isAdmin}
      />

      {/* Main Container Content */}
      <main className="flex-grow">
        
        {loading ? (
          <LoadingSkeleton />
        ) : (
          <>
            {/* VIEW 1: HOME PANEL */}
            {currentView === 'home' && (
              <div className="space-y-0">
                
                {/* Immersive Hero section with Search bar inside */}
                <Hero 
                  biographies={biographies} 
                  onSelectBiography={handleSelectBiography}
                  searchQuery={searchQuery}
                  onSearchQueryChange={setSearchQuery}
                />

                {/* Alphabetical Browsing Bar */}
                <div className="bg-leather py-3.5 border-b border-gold/15 px-4 overflow-x-auto whitespace-nowrap scrollbar-none no-print">
                  <div className="max-w-7xl mx-auto flex items-center justify-start lg:justify-center gap-1 sm:gap-2 px-1">
                    <span className="text-[10px] uppercase font-sans tracking-widest text-gold/60 font-medium mr-3 select-none flex-shrink-0">
                      Alpha Catalog Index:
                    </span>
                    
                    <button 
                      onClick={() => setSelectedLetter(null)}
                      className={`px-2.5 py-1 text-[11px] font-mono tracking-wider uppercase rounded-full cursor-pointer transition-colors border flex-shrink-0 ${
                        selectedLetter === null 
                          ? 'bg-gold text-leather border-gold font-bold' 
                          : 'border-transparent text-charcoal/60 dark:text-ivory/60 hover:text-gold'
                      }`}
                    >
                      All
                    </button>

                    {alphabet.map((letter) => (
                      <button
                        key={letter}
                        onClick={() => setSelectedLetter(letter)}
                        className={`px-2.5 py-1 text-[11px] font-mono tracking-wider uppercase rounded-full cursor-pointer transition-colors border flex-shrink-0 ${
                          selectedLetter === letter 
                            ? 'bg-gold text-leather border-gold font-bold' 
                            : 'border-transparent text-charcoal/60 dark:text-ivory/60 hover:text-gold'
                        }`}
                      >
                        {letter}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Active search or Alphabetical filter display */}
                {(searchQuery || selectedLetter) ? (
                  <div className="max-w-7xl mx-auto px-4 py-12 space-y-6">
                    <div className="flex flex-wrap items-center justify-between gap-4 border-b border-gold/15 pb-4">
                      <div>
                        <h2 className="font-serif text-xl md:text-2xl text-gold font-bold">
                          Search results for {searchQuery ? `"${searchQuery}"` : `Alphabet "${selectedLetter}"`}
                        </h2>
                        <p className="text-xs text-charcoal/60 dark:text-ivory/60">
                          Found {filteredAndSearchedBiographies.length} memoirs matched in historical records
                        </p>
                      </div>

                      <button 
                        onClick={() => {
                          setSearchQuery('');
                          setSelectedLetter(null);
                        }}
                        className="text-xs text-rose-300 font-bold bg-rose-950/20 rounded p-1.5 px-3 border border-rose-500/20 cursor-pointer"
                      >
                        Reset Filtration
                      </button>
                    </div>

                    {filteredAndSearchedBiographies.length > 0 ? (
                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                        {filteredAndSearchedBiographies.map((bio) => (
                          <BiographyCard 
                            key={bio.id || bio.fullName} 
                            biography={bio} 
                            onClick={() => handleSelectBiography(bio)}
                          />
                        ))}
                      </div>
                    ) : (
                      <div className="text-center py-20 border border-gold/10 rounded-lg bg-leather/5">
                        <BookOpen className="w-12 h-12 text-gold/30 mx-auto mb-3" />
                        <p className="font-serif italic text-charcoal/60 dark:text-ivory/60 text-sm">
                          No biography logs match the given search criteria in the library.
                        </p>
                      </div>
                    )}
                  </div>
                ) : (
                  <>
                    {/* Featured Biographies panel (horizontal slider/grid of top read views) */}
                    <div className="max-w-7xl mx-auto px-4 md:px-6 py-16 space-y-8 border-b border-gold/15">
                      <div className="flex flex-col items-center justify-center text-center space-y-2">
                        <div className="h-0.5 w-12 bg-gold"></div>
                        <h2 className="font-serif text-2xl md:text-3xl text-gold font-bold tracking-wide flex items-center gap-2">
                          <Sparkles className="w-5 h-5 text-gold animate-pulse" />
                          Featured Biographies
                        </h2>
                        <p className="text-xs text-charcoal/60 dark:text-ivory/60 font-sans tracking-widest uppercase">
                          The most extraordinary accounts in modern archives
                        </p>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                        {featuredBiographies.map(bio => (
                          <BiographyCard 
                            key={bio.id || bio.fullName}
                            biography={bio}
                            onClick={() => handleSelectBiography(bio)}
                          />
                        ))}
                      </div>
                    </div>

                    {/* Category quick selectors grid */}
                    <CategoryGrid 
                      onSelectCategory={(cat) => handleNavigate('category', cat)} 
                      selectedCategory={null}
                    />

                    {/* Lower Bento row: Recently Added + Most Popular list with decorative side panel */}
                    <div className="max-w-7xl mx-auto px-4 md:px-6 py-16">
                      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
                        
                        {/* Column Left: Recently Added panel */}
                        <div className="lg:col-span-4 space-y-6">
                          <h3 className="font-serif text-lg font-bold text-gold tracking-wide border-b border-gold/15 pb-2.5 flex items-center gap-2">
                            <History className="w-4 h-4 text-gold" />
                            Recently Added
                          </h3>
                          
                          <div className="space-y-4">
                            {recentlyAddedBiographiesSide.map((bio, index) => (
                              <button
                                key={bio.id || bio.fullName}
                                onClick={() => handleSelectBiography(bio)}
                                className="w-full text-left group flex gap-4 bg-leather/5 dark:bg-[#1E120A] rounded p-3.5 border border-gold/10 hover:border-gold hover:bg-gold/5 transition-all cursor-pointer"
                              >
                                <img 
                                  src={bio.portraitImage} 
                                  alt={bio.fullName} 
                                  className="w-12 h-16 object-cover rounded border border-gold/20 group-hover:border-gold flex-shrink-0"
                                />
                                <div className="space-y-1">
                                  <div className="font-serif font-bold text-xs text-charcoal dark:text-ivory group-hover:text-gold">{bio.fullName}</div>
                                  <div className="text-[10px] text-charcoal/50 dark:text-ivory/50 font-sans truncate">{bio.occupation}</div>
                                  <div className="text-[9px] font-mono text-gold/80">{bio.nationality}</div>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                        {/* Column Center: Decorative Inkwell graphics satisfying layout requests */}
                        <div className="lg:col-span-4 flex flex-col justify-center items-center text-center p-4 bg-leather/5 dark:bg-[#1C120B]/40 rounded-lg border border-gold/10 aspect-video lg:aspect-square py-12 select-none">
                          <svg viewBox="0 0 100 100" fill="none" className="w-24 h-24 stroke-gold mb-3 opacity-60">
                            {/* Inkwell and quill scroll SVG drawing */}
                            <path d="M40 80 H60 V70 Q60 60 50 60 Q40 60 40 70 Z" strokeWidth="2" strokeLinecap="round" />
                            <circle cx="50" cy="50" r="5" strokeWidth="1.5" />
                            <path d="M48 45 L25 10 Q28 15 32 15" strokeWidth="1.5" strokeLinecap="round" />
                            <path d="M50 80 C35 80 20 75 20 70" strokeWidth="1" strokeDasharray="2 2" />
                            <path d="M50 80 C65 80 80 75 80 70" strokeWidth="1" strokeDasharray="2 2" />
                          </svg>
                          <h4 className="font-serif italic text-gold text-xs">Ex Libris Grand Archive</h4>
                          <p className="text-[10px] text-charcoal/50 dark:text-ivory/50 max-w-xs mt-1 leading-relaxed">
                            "A magnificent collection of biographies where the great milestones of human curiosity are written in timeless gold ink."
                          </p>
                        </div>

                        {/* Column Right: Most Popular counts bento */}
                        <div className="lg:col-span-4 space-y-6">
                          <h3 className="font-serif text-lg font-bold text-gold tracking-wide border-b border-gold/15 pb-2.5 flex items-center gap-2">
                            <TrendingUp className="w-4 h-4 text-gold" />
                            Most Popular Volumes
                          </h3>

                          <div className="space-y-4">
                            {popularBiographiesSide.map((bio, index) => (
                              <button
                                key={bio.id || bio.fullName}
                                onClick={() => handleSelectBiography(bio)}
                                className="w-full text-left group flex items-center gap-4 bg-leather/5 dark:bg-[#1E120A] rounded p-3.5 border border-gold/10 hover:border-gold hover:bg-gold/5 transition-all cursor-pointer"
                              >
                                <span className="font-serif font-extrabold text-2xl text-gold opacity-40 ml-1.5 w-6 text-center">
                                  {index + 1}
                                </span>
                                
                                <img 
                                  src={bio.portraitImage} 
                                  alt={bio.fullName} 
                                  className="w-10 h-14 object-cover rounded border border-gold/20 group-hover:border-gold flex-shrink-0"
                                />
                                
                                <div className="space-y-1 truncate">
                                  <div className="font-serif font-bold text-xs text-charcoal dark:text-ivory group-hover:text-gold truncate">{bio.fullName}</div>
                                  <div className="text-[10px] text-charcoal/50 dark:text-ivory/50 truncate font-sans">{bio.occupation}</div>
                                  <span className="text-[9px] font-sans font-bold text-gold bg-gold/5 px-2 py-0.5 rounded border border-gold/10">
                                    {bio.views && bio.views >= 1000 ? `${(bio.views / 1000).toFixed(1)}k` : bio.views} views
                                  </span>
                                </div>
                              </button>
                            ))}
                          </div>
                        </div>

                      </div>
                    </div>

                    {/* Recently Viewed Biographies Section (Visible if user is signed in and has logs/view history) */}
                    {currentUser && recentlyViewed.length > 0 && (
                      <div className="bg-[#1a1a1a] py-12 px-4 border-t border-gold/15 no-print">
                        <div className="max-w-7xl mx-auto space-y-6">
                          <h3 className="font-serif text-gold text-lg font-bold tracking-wide border-b border-gold/10 pb-2">
                            Recently Viewed by You
                          </h3>
                          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
                            {recentlyViewed.map((bio) => (
                              <BiographyCard 
                                key={bio.fullName} 
                                biography={bio} 
                                onClick={() => handleSelectBiography(bio)}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </>
                )}
              </div>
            )}

            {/* VIEW 2: CATEGORIES LISTING */}
            {currentView === 'categories' && (
              <div className="py-12 px-4 md:px-6 space-y-8 max-w-7xl mx-auto">
                <div className="text-center space-y-1 pb-4">
                  <h1 className="font-serif text-3xl text-gold font-bold">The Archives of Human Discovery</h1>
                  <p className="text-xs text-charcoal/60 dark:text-ivory/60">Categorized catalogue lists of absolute legends</p>
                </div>
                <CategoryGrid 
                  onSelectCategory={(cat) => handleNavigate('category', cat)} 
                  selectedCategory={null}
                />
              </div>
            )}

            {/* VIEW 3: SPECIFIC MAIN CATEGORY */}
            {currentView === 'category' && selectedCategory && (
              <div className="py-12 px-4 md:px-6 max-w-7xl mx-auto space-y-8">
                
                {/* Back Link and Header */}
                <div className="flex border-b border-gold/15 pb-4 items-center justify-between gap-4">
                  <div>
                    <span className="text-[10px] uppercase tracking-wide text-gold/80 block">Archival Realm List</span>
                    <h1 className="font-serif text-2xl md:text-3xl font-extrabold text-gold">{selectedCategory}</h1>
                  </div>

                  <button 
                    onClick={() => handleNavigate('home')}
                    className="text-xs text-gold border border-gold/20 p-2 px-3 rounded cursor-pointer"
                  >
                    View All Categories
                  </button>
                </div>

                {filteredAndSearchedBiographies.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {filteredAndSearchedBiographies.map((bio) => (
                      <BiographyCard 
                        key={bio.id || bio.fullName} 
                        biography={bio} 
                        onClick={() => handleSelectBiography(bio)}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-20 border border-gold/10 rounded-lg bg-leather/5">
                    <BookOpen className="w-12 h-12 text-gold/30 mx-auto mb-3 animate-pulse" />
                    <p className="font-serif italic text-charcoal/60 dark:text-ivory/60 text-sm">
                      There are currently no memoirs registered under the {selectedCategory} tab category.
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* VIEW 4: POPULAR TAB COMPONENT */}
            {currentView === 'popular' && (
              <div className="py-12 px-4 md:px-6 max-w-7xl mx-auto space-y-8">
                <div className="border-b border-gold/15 pb-4">
                  <h1 className="font-serif text-2xl md:text-3xl font-extrabold text-gold tracking-wide">
                    Popular Memoirs
                  </h1>
                  <p className="text-xs text-charcoal/60 dark:text-ivory/60">
                    The most broadly consulted volumes by historical curators
                  </p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredAndSearchedBiographies.map((bio) => (
                    <BiographyCard 
                      key={bio.id || bio.fullName} 
                      biography={bio} 
                      onClick={() => handleSelectBiography(bio)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* VIEW 5: RECENT TAB LIST */}
            {currentView === 'recent' && (
              <div className="py-12 px-4 md:px-6 max-w-7xl mx-auto space-y-8">
                <div className="border-b border-gold/15 pb-4">
                  <h1 className="font-serif text-2xl md:text-3xl font-extrabold text-gold tracking-wide">
                    Recently Catalogued
                  </h1>
                  <p className="text-xs text-charcoal/60 dark:text-ivory/60">
                    The newest inclusions of human legends in the Scriptorium
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                  {filteredAndSearchedBiographies.map((bio) => (
                    <BiographyCard 
                      key={bio.id || bio.fullName} 
                      biography={bio} 
                      onClick={() => handleSelectBiography(bio)}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* VIEW 6: ABOUT INFORMATION */}
            {currentView === 'about' && (
              <div className="py-16 px-4 max-w-3xl mx-auto space-y-8 font-serif leading-relaxed text-charcoal/80 dark:text-ivory/90 text-justify">
                <div className="text-center pb-4 border-b border-gold/20 space-y-2">
                  <span className="text-gold font-sans font-bold uppercase tracking-widest text-[10px] block">♛ Manifesto</span>
                  <h1 className="font-serif text-3xl text-gold font-bold">About The Grand Archive</h1>
                  <p className="text-xs text-charcoal/50 dark:text-ivory/50 font-sans">Erected in June 2026 for perpetual preservation</p>
                </div>

                <p>
                  Welcome to <strong>The Grand Archive</strong>, an immersive digital scriptorium constructed to record, catalog, and preserve the complex and extraordinary lives of the human spirits who constructed the contemporary world. We believe that history is not merely a record of centuries past, but a continuous stream written in the hearts of pioneers, thinkers, leaders, and artists.
                </p>

                <p>
                  Combining vintage library visual themes, soft museum-like lighting, and modern progressive technology, The Grand Archive provides a serene reading interface designed specifically for scholarly inquiry and leisurely discovery. Each memoir in our collection houses rich narrative prose, chronological timelines, annotated sources, and certified portraits.
                </p>

                <div className="p-6 rounded border border-gold/25 bg-[#2C190E]/5 dark:bg-[#1E120A] font-sans text-xs space-y-3 font-medium text-left">
                  <h4 className="font-serif text-sm font-bold text-gold uppercase tracking-wider">Our Archival Directives</h4>
                  <ul className="list-disc leading-relaxed pl-5 space-y-2 text-charcoal/80 dark:text-ivory/80">
                    <li>Maintain absolute authenticity by sourcing from academic repositories and certified archives.</li>
                    <li>Sustain high legibility across a range of display formats for an effortless digital reading environment.</li>
                    <li>Operate a secure database enabling custom personal curation folders and reading timelines.</li>
                  </ul>
                </div>

                <div className="text-center pt-4 font-sans text-xs italic text-gold/80 block">
                  "Ex Scientiae Veritas • Virtus • Dignitas"
                </div>
              </div>
            )}

            {/* VIEW 7: INDIVIDUAL BIOGRAPHY PREVIEW DETAIL VIEW */}
            {currentView === 'detail' && selectedBiography && (
              <DetailView 
                biography={selectedBiography} 
                onNavigateBack={() => handleNavigate('home')} 
                allBiographies={biographies}
                onSelectBiography={(bio) => handleSelectBiography(bio)}
                isAdmin={isAdmin}
                onOpenAuth={() => setShowAuthModal(true)}
              />
            )}

            {/* VIEW 8: ADMINISTRATION ACCESS ONLY */}
            {currentView === 'admin' && (
              isAdmin ? (
                <AdminDashboard 
                  biographies={biographies} 
                  onRefresh={fetchBiographies}
                  onPreview={(bio) => {
                    setSelectedBiography(bio);
                    setCurrentView('detail');
                  }}
                />
              ) : (
                <div className="max-w-md mx-auto py-24 text-center space-y-4 px-4">
                  <span className="text-red-400 font-bold uppercase tracking-widest text-xs block">☢ ACCESS DENIED</span>
                  <p className="font-serif text-sm text-charcoal/60 dark:text-ivory/60 leading-relaxed text-justify">
                    You do not hold administrative privileges. Only the official scribe (akhiroumezaki@gmail.com) may update catalogs or redact biographies from the Grand Archival system.
                  </p>
                  <button 
                    onClick={() => handleNavigate('home')} 
                    className="px-4 py-2 border border-gold/30 text-gold rounded font-bold text-xs cursor-pointer"
                  >
                    Return to Safe Quarters
                  </button>
                </div>
              )
            )}

            {/* VIEW 9: USER PROFILE VIEW */}
            {currentView === 'profile' && currentUser && (
              <UserProfile 
                user={currentUser}
                isAdmin={isAdmin}
                onSelectBiography={handleSelectBiography}
                biographies={biographies}
                onRefresh={fetchBiographies}
              />
            )}
          </>
        )}
      </main>

      {/* Slide-out Bookmarks sidebar/panel */}
      {showBookmarksPanel && (
        <div className="fixed inset-0 bg-black/85 select-none z-50 flex justify-end no-print animate-fade-in">
          {/* Backdrop closer click */}
          <div className="absolute inset-0" onClick={() => setShowBookmarksPanel(false)}></div>
          
          <div className="relative w-full max-w-sm bg-[#21160F] text-ivory border-l-2 border-gold h-full flex flex-col p-6 space-y-6 shadow-2xl z-10 animate-slide-in">
            <div className="flex items-center justify-between border-b border-gold/10 pb-3">
              <h3 className="font-serif text-lg font-bold text-gold tracking-wide flex items-center gap-1.5 justify-start">
                <BookmarkIcon className="w-5 h-5 text-gold fill-gold" />
                <span>My Bookmarked Memoirs</span>
              </h3>
              <button 
                onClick={() => setShowBookmarksPanel(false)}
                className="p-1 hover:text-rose-400 rounded-full cursor-pointer focus:outline-none"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* User credentials if signed in */}
            {currentUser ? (
              <div className="flex-grow overflow-y-auto space-y-4 pr-1">
                <p className="text-[10px] text-ivory/50 uppercase tracking-wider">
                  Logged in as {currentUser.displayName || "Archival Scholar"}
                </p>

                {biographies.filter(b => b.isPublished).length > 0 ? (
                  /* Standard listing of bookmarks for user. Since Firebase requires standard bookmarks query,
                     we can filter biographies by the ones they bookmarked (simulated or matching state).
                     Wait, let's pull all bookmarks for the logged-in user! We'll read from our local bookmarks collection!
                     Wait, since bookmarks collection is in Firestore under `/users/{uid}/bookmarks`, let's load bookmarks 
                     on boot or on panel open! This is extremely robust. Let's write a simple dynamic fetch of user bookmarks! */
                  <UserBookmarksList 
                    userId={currentUser.uid} 
                    biographies={biographies} 
                    onSelect={(bioName) => {
                      const match = biographies.find(b => b.fullName === bioName);
                      if (match) {
                        setShowBookmarksPanel(false);
                        handleSelectBiography(match);
                      }
                    }}
                    onClosePanel={() => setShowBookmarksPanel(false)}
                  />
                ) : (
                  <p className="text-xs text-ivory/40 italic">Catalog is empty.</p>
                )}
              </div>
            ) : (
              <div className="flex-grow flex flex-col justify-center items-center text-center space-y-4">
                <BookmarkIcon className="w-12 h-12 text-gold/25" />
                <p className="text-xs text-ivory/60">
                  Please sign in to view, record, or track your custom bookmarked readings.
                </p>
                <button 
                  onClick={() => setShowAuthModal(true)}
                  className="px-4 py-2 border border-gold text-gold rounded font-bold uppercase tracking-wider text-xs cursor-pointer"
                >
                  Sign In / Create Account
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Decorative footer */}
      <footer className="bg-leather border-t border-gold/20 py-8 px-4 text-center text-[11px] font-sans text-ivory/40 tracking-wider space-y-2 no-print">
        <div className="flex justify-center items-center gap-1">
          <span className="h-px w-8 bg-gold/20"></span>
          <span className="text-gold italic font-serif text-xs">The Grand Archive</span>
          <span className="h-px w-8 bg-gold/20"></span>
        </div>
        <p>© 2026 The Grand Archive. Crafted for Perpetual Remembrance.</p>
        <p className="text-[9px] uppercase tracking-widest text-gold/30">Ex Scientiae Veritas • Virtus • Eternal Presence</p>
      </footer>

      {/* Authentication Modal */}
      <AuthModal 
        isOpen={showAuthModal} 
        onClose={() => setShowAuthModal(false)} 
        onSuccess={(user) => {
          setCurrentUser(user);
          if (user.email === 'akhiroumezaki@gmail.com') {
            setIsAdmin(true);
          } else {
            setIsAdmin(false);
          }
          fetchBiographies();
        }}
      />

    </div>
  );
}

// Inline Sub-component to dynamically load specific user bookmarks
interface UserBookmarksProps {
  userId: string;
  biographies: Biography[];
  onSelect: (bioName: string) => void;
  onClosePanel: () => void;
}

function UserBookmarksList({ userId, biographies, onSelect, onClosePanel }: UserBookmarksProps) {
  const [bookmarks, setBookmarks] = React.useState<Bookmark[]>([]);
  const [loading, setLoading] = React.useState(true);

  React.useEffect(() => {
    let active = true;
    const fetchBookmarks = async () => {
      try {
        const qRef = collection(db, 'users', userId, 'bookmarks');
        const snapshot = await getDocs(qRef);
        if (active) {
          const list: Bookmark[] = snapshot.docs.map(doc => ({
            id: doc.id,
            ...doc.data()
          } as Bookmark));
          setBookmarks(list);
        }
      } catch (err) {
        console.error("Error loading bookmarks list:", err);
      } finally {
        if (active) setLoading(false);
      }
    };
    fetchBookmarks();
    return () => { active = false; };
  }, [userId, biographies]);

  const handleRemove = async (e: React.MouseEvent, bookmarkId: string) => {
    e.stopPropagation();
    try {
      const docRef = doc(db, 'users', userId, 'bookmarks', bookmarkId);
      await deleteDoc(docRef);
      setBookmarks(prev => prev.filter(b => b.id !== bookmarkId));
    } catch (err) {
      console.error("Failed to delete bookmark:", err);
    }
  };

  if (loading) {
    return <div className="text-center text-xs text-gold py-6 animate-pulse">Consulting private study logs...</div>;
  }

  return (
    <div className="space-y-3.5 pt-2">
      {bookmarks.length > 0 ? (
        bookmarks.map((bm) => (
          <div
            key={bm.id}
            onClick={() => onSelect(bm.fullName)}
            className="group flex gap-3 p-2 bg-black/35 hover:bg-gold/5 rounded border border-gold/10 hover:border-gold/30 transition-all cursor-pointer items-center"
          >
            <img 
              src={bm.portraitImage} 
              alt={bm.fullName} 
              className="w-10 h-14 object-cover rounded border border-gold/20 flex-shrink-0"
            />
            <div className="truncate flex-grow">
              <div className="font-serif font-bold text-xs text-gold truncate">{bm.fullName}</div>
              <div className="text-[10px] text-ivory/50 truncate font-sans">{bm.occupation}</div>
              <div className="text-[9px] text-ivory/30 truncate">{bm.nationality}</div>
            </div>
            <button
              onClick={(e) => {
                if(bm.id) handleRemove(e, bm.id);
              }}
              className="text-[10px] text-rose-300 hover:text-rose-500 font-bold p-1 rounded-full hover:bg-rose-500/10 transition-colors ml-auto mr-1 block cursor-pointer"
              title="Remove Bookmark"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        ))
      ) : (
        <div className="text-center py-12 text-ivory/40 space-y-2">
          <BookOpen className="w-8 h-8 mx-auto opacity-35" />
          <p className="text-xs italic">Your study chambers have no bookmarked scrolls registered.</p>
        </div>
      )}
    </div>
  );
}
