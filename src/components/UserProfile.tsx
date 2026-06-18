import React from 'react';
import { User } from 'firebase/auth';
import { collection, getDocs, doc, deleteDoc } from 'firebase/firestore';
import { db } from '../firebase';
import { Biography, Bookmark } from '../types';
import { BookOpen, Bookmark as BookmarkIcon, History, Trash2, Shield, Calendar, Mail, UserCheck } from 'lucide-react';
import BiographyCard from './BiographyCard';

interface UserProfileProps {
  user: User;
  isAdmin: boolean;
  onSelectBiography: (bio: Biography) => void;
  biographies: Biography[];
  onRefresh: () => void;
}

export default function UserProfile({ user, isAdmin, onSelectBiography, biographies, onRefresh }: UserProfileProps) {
  const [bookmarks, setBookmarks] = React.useState<Bookmark[]>([]);
  const [loadingBookmarks, setLoadingBookmarks] = React.useState(true);
  const [recentlyViewed, setRecentlyViewed] = React.useState<Biography[]>([]);

  // Fetch Bookmarks from Firestore
  React.useEffect(() => {
    let active = true;
    const fetchBookmarks = async () => {
      try {
        setLoadingBookmarks(true);
        const qRef = collection(db, 'users', user.uid, 'bookmarks');
        const snapshot = await getDocs(qRef);
        if (active) {
          const list: Bookmark[] = snapshot.docs.map(d => ({
            id: d.id,
            ...d.data()
          } as Bookmark));
          setBookmarks(list);
        }
      } catch (err) {
        console.error("Error loading bookmarks:", err);
      } finally {
        if (active) setLoadingBookmarks(false);
      }
    };
    fetchBookmarks();
    return () => { active = false; };
  }, [user, biographies]);

  // Fetch Recently Viewed from LocalStorage
  React.useEffect(() => {
    const saved = localStorage.getItem('recently_viewed_bios');
    if (saved) {
      try {
        const parsed = JSON.parse(saved) as Biography[];
        // Filter elements in case they were deleted by the admin in Firestore
        const filtered = parsed.filter(p => biographies.some(b => b.fullName === p.fullName));
        setRecentlyViewed(filtered);
      } catch (err) {
        console.error("Err reading recently viewed:", err);
      }
    }
  }, [biographies]);

  const handleRemoveBookmark = async (bookmarkId: string) => {
    try {
      const docRef = doc(db, 'users', user.uid, 'bookmarks', bookmarkId);
      await deleteDoc(docRef);
      setBookmarks(prev => prev.filter(b => b.id !== bookmarkId));
      onRefresh();
    } catch (err) {
      console.error("Failed to delete bookmark:", err);
    }
  };

  const formattedJoinDate = user.metadata.creationTime 
    ? new Date(user.metadata.creationTime).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })
    : "Sometime in the 21st Century";

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-10 animate-fade-in text-charcoal dark:text-ivory">
      
      {/* Profile Card Summary Section */}
      <div className="relative overflow-hidden bg-[#241710] border-2 border-gold rounded-lg p-6 md:p-8 shadow-2xl flex flex-col md:flex-row items-center gap-6">
        {/* Ambient Overlay Design */}
        <div className="absolute top-0 right-0 w-64 h-64 bg-gold/5 rounded-full blur-3xl pointer-events-none"></div>

        {/* Profile Avatar Portrait */}
        <div className="relative">
          <img 
            src={user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.email}`} 
            alt={user.displayName || "User Avatar"} 
            className="w-24 h-24 rounded-full border-2 border-gold object-cover shadow-2xl"
            referrerPolicy="no-referrer"
          />
          {isAdmin ? (
            <span className="absolute -bottom-2 -right-2 bg-gold text-leather text-[10px] font-serif font-extrabold uppercase px-2.5 py-1 rounded border border-[#241710] flex items-center gap-1">
              <Shield className="w-3 h-3" />
              Scribe
            </span>
          ) : (
            <span className="absolute -bottom-2 -right-2 bg-walnut text-ivory text-[10px] font-sans font-bold uppercase px-2 py-0.5 rounded border border-[#241710]">
              Scholar
            </span>
          )}
        </div>

        {/* Text details */}
        <div className="text-center md:text-left space-y-2 flex-grow">
          <div>
            <h1 className="font-serif text-2xl md:text-3xl font-extrabold text-gold tracking-wide">
              {user.displayName || "Anonymous Explorer"}
            </h1>
            <p className="text-xs text-ivory/60 tracking-wider font-sans font-medium flex items-center justify-center md:justify-start gap-1.5 mt-0.5">
              <Mail className="w-3.5 h-3.5 text-gold/60" />
              {user.email}
            </p>
          </div>

          <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 text-xs font-sans text-ivory/80 pt-1">
            <span className="flex items-center gap-1.5 bg-black/25 px-3 py-1.5 rounded border border-gold/10">
              <Calendar className="w-4 h-4 text-gold/75" />
              <span>Joined: {formattedJoinDate}</span>
            </span>
            <span className="flex items-center gap-1.5 bg-black/25 px-3 py-1.5 rounded border border-gold/10">
              <UserCheck className="w-4 h-4 text-gold/75" />
              <span>Role: {isAdmin ? "Grand Scribe (Admin)" : "Library Contributor"}</span>
            </span>
          </div>
        </div>
      </div>

      {/* Grid containing Bookmarks & Recently Viewed */}
      <div className="space-y-10">
        
        {/* 1. Bookmarked Biographies section */}
        <div className="space-y-4">
          <h2 className="font-serif text-xl md:text-2xl text-gold font-bold tracking-wide border-b border-gold/15 pb-2.5 flex items-center gap-2">
            <BookmarkIcon className="w-5 h-5 text-gold fill-gold" />
            My Bookmarked Biography Scrolls
          </h2>

          {loadingBookmarks ? (
            <div className="text-center py-12 text-sm text-gold animate-pulse font-sans">
              Consulting library directories for your bookmarks...
            </div>
          ) : bookmarks.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
              {bookmarks.map((bm) => {
                // Find complete match in list if possible
                const matchingBio = biographies.find(b => b.id === bm.biographyId || b.fullName === bm.fullName);
                
                return (
                  <div key={bm.id} className="relative group">
                    <BiographyCard 
                      biography={matchingBio || {
                        id: bm.biographyId,
                        fullName: bm.fullName,
                        portraitImage: bm.portraitImage,
                        occupation: bm.occupation,
                        nationality: bm.nationality,
                        biographyTitle: "Bookmarked Biography",
                        dateOfBirth: "",
                        placeOfBirth: "",
                        yearsActive: "",
                        knownFor: "",
                        introduction: "",
                        isPublished: true,
                        category: "",
                        tags: "",
                        earlyLife: "", education: "", earlyCareer: "", career: "", personalLife: "", challenges: "", awards: "", legacy: "", deathDate: "", deathPlace: "", deathCause: "", interestingFacts: "", timeline: "", references: "", dateAdded: "", lastUpdated: ""
                      }}
                      onClick={() => {
                        if (matchingBio) {
                          onSelectBiography(matchingBio);
                        } else {
                          console.log("Biography not loaded or draft");
                        }
                      }}
                    />
                    
                    {/* Delete Bookmark button overlay */}
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (bm.id) handleRemoveBookmark(bm.id);
                      }}
                      className="absolute top-3 right-3 z-10 p-2 rounded-full bg-rose-950/85 text-rose-300 hover:text-rose-100 hover:bg-rose-900 border border-rose-500/30 transition-all opacity-0 group-hover:opacity-100 shadow-xl cursor-pointer"
                      title="Delete Bookmark"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-16 border border-gold/15 rounded-lg bg-leather/5">
              <BookOpen className="w-12 h-12 text-gold/20 mx-auto mb-3" />
              <p className="font-serif italic text-charcoal/60 dark:text-ivory/60 text-sm">
                You haven't bookmarked any biographies yet. Explore the archives to save your favorites!
              </p>
            </div>
          )}
        </div>

        {/* 2. Recently Viewed Biographies section */}
        <div className="space-y-4">
          <h2 className="font-serif text-xl md:text-2xl text-gold font-bold tracking-wide border-b border-gold/15 pb-2.5 flex items-center gap-2">
            <History className="w-5 h-5 text-gold" />
            Recently Consulted Volumes
          </h2>

          {recentlyViewed.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-6">
              {recentlyViewed.map((bio) => (
                <BiographyCard 
                  key={bio.fullName} 
                  biography={bio} 
                  onClick={() => onSelectBiography(bio)}
                />
              ))}
            </div>
          ) : (
            <div className="text-center py-16 border border-gold/15 rounded-lg bg-leather/5">
              <History className="w-12 h-12 text-gold/20 mx-auto mb-3" />
              <p className="font-serif italic text-charcoal/60 dark:text-ivory/60 text-sm">
                No recent volumes logged. Your reading history is completely empty.
              </p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
