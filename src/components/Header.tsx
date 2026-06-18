import React from 'react';
import { auth, signInWithGoogle, logOut } from '../firebase';
import { onAuthStateChanged, User } from 'firebase/auth';
import { Moon, Sun, LogIn, LogOut, LayoutDashboard, Bookmark, Laptop, HelpCircle, User as UserIcon } from 'lucide-react';
import Logo from './Logo';

interface HeaderProps {
  onNavigate: (view: string, category?: string) => void;
  currentView: string;
  isDarkMode: boolean;
  onToggleDarkMode: () => void;
  onOpenBookmarks: () => void;
  onOpenAuth: () => void;
  isAdmin: boolean;
}

export default function Header({ 
  onNavigate, 
  currentView, 
  isDarkMode, 
  onToggleDarkMode, 
  onOpenBookmarks,
  onOpenAuth,
  isAdmin 
}: HeaderProps) {
  const [user, setUser] = React.useState<User | null>(null);
  const [showDropdown, setShowDropdown] = React.useState(false);

  React.useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-gold/20 bg-leather/95 backdrop-blur-md no-print shadow-lg transition-colors">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3 md:px-6">
        
        {/* Brand Logo & Title */}
        <button 
          onClick={() => onNavigate('home')} 
          className="cursor-pointer hover:opacity-90 active:scale-98 transition-transform text-left"
        >
          <Logo className="w-10 h-10 md:w-11 md:h-11" />
        </button>

        {/* Navigation Menu */}
        <nav className="hidden lg:flex items-center gap-6 text-sm font-sans font-medium">
          <button 
            onClick={() => onNavigate('home')} 
            className={`cursor-pointer tracking-wider uppercase transition-colors hover:text-gold ${currentView === 'home' ? 'text-gold' : 'text-charcoal/80 dark:text-ivory/80'}`}
          >
            Home
          </button>
          <button 
            onClick={() => onNavigate('categories')} 
            className={`cursor-pointer tracking-wider uppercase transition-colors hover:text-gold ${currentView === 'categories' ? 'text-gold' : 'text-charcoal/80 dark:text-ivory/80'}`}
          >
            Categories
          </button>
          <button 
            onClick={() => onNavigate('popular')} 
            className={`cursor-pointer tracking-wider uppercase transition-colors hover:text-gold ${currentView === 'popular' ? 'text-gold' : 'text-charcoal/80 dark:text-ivory/80'}`}
          >
            Popular
          </button>
          <button 
            onClick={() => onNavigate('recent')} 
            className={`cursor-pointer tracking-wider uppercase transition-colors hover:text-gold ${currentView === 'recent' ? 'text-gold' : 'text-charcoal/80 dark:text-ivory/80'}`}
          >
            Recent
          </button>
          <button 
            onClick={() => onNavigate('category', 'Nobel Prize Winners')} 
            className={`cursor-pointer tracking-wider uppercase transition-colors hover:text-gold ${currentView === 'category_Nobel Prize Winners' ? 'text-gold' : 'text-charcoal/80 dark:text-ivory/80'}`}
          >
            Nobel Laureates
          </button>
          <button 
            onClick={() => onNavigate('about')} 
            className={`cursor-pointer tracking-wider uppercase transition-colors hover:text-gold ${currentView === 'about' ? 'text-gold' : 'text-charcoal/80 dark:text-ivory/80'}`}
          >
            About
          </button>
        </nav>

        {/* Controls and Auth Actions */}
        <div className="flex items-center gap-3">
          {/* Dark Mode Toggle */}
          <button 
            onClick={onToggleDarkMode} 
            className="p-2 rounded-full border border-gold/20 text-gold hover:bg-gold/10 hover:border-gold/40 transition-all active:scale-95 cursor-pointer"
            title={isDarkMode ? "Switch to Light Mode" : "Switch to Dark Mode"}
          >
            {isDarkMode ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>

          {/* User Sign-In / Account Details */}
          {user ? (
            <div className="relative">
              <button 
                onClick={() => setShowDropdown(!showDropdown)}
                className="flex items-center gap-2 cursor-pointer focus:outline-none"
              >
                <div className="relative">
                  <img 
                    src={user.photoURL || `https://api.dicebear.com/7.x/bottts/svg?seed=${user.email}`} 
                    alt={user.displayName || "User"} 
                    className="w-8 h-8 rounded-full border border-gold object-cover shadow"
                    referrerPolicy="no-referrer"
                  />
                  {isAdmin && (
                    <span className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-gold text-[7px] text-leather font-serif font-semibold border border-leather">
                      A
                    </span>
                  )}
                </div>
                <span className="hidden sm:inline-block text-xs text-charcoal/90 dark:text-ivory/90 font-medium tracking-wide">
                  {user.displayName?.split(' ')[0]}
                </span>
              </button>

              {showDropdown && (
                <div className="absolute right-0 mt-2.5 w-56 rounded-md border border-gold/30 bg-leather dark:bg-[#21160F] p-1.5 shadow-2xl animate-fade-in text-sm text-charcoal dark:text-ivory">
                  <div className="px-3 py-2 border-b border-gold/10">
                    <p className="font-serif font-bold text-gold text-xs tracking-wide truncate">
                      {user.displayName || "Explorer"}
                    </p>
                    <p className="text-[10px] text-charcoal/60 dark:text-ivory/60 truncate">{user.email}</p>
                  </div>
                  
                  {isAdmin && (
                    <button 
                       onClick={() => {
                        setShowDropdown(false);
                        onNavigate('admin');
                      }}
                      className="w-full flex items-center gap-2 px-3 py-2.5 text-left rounded hover:bg-gold/10 text-gold text-xs font-semibold cursor-pointer"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      Admin Dashboard
                    </button>
                  )}

                  <button 
                    onClick={() => {
                      setShowDropdown(false);
                      onOpenBookmarks();
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-left rounded hover:bg-gold/15 text-charcoal/90 dark:text-ivory/90 text-xs cursor-pointer"
                  >
                    <Bookmark className="w-4 h-4 text-gold/80" />
                    My Bookmarks
                  </button>

                  <button 
                    onClick={() => {
                      setShowDropdown(false);
                      onNavigate('profile');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-left rounded hover:bg-gold/15 text-charcoal/90 dark:text-ivory/90 text-xs cursor-pointer"
                  >
                    <UserIcon className="w-4 h-4 text-gold/80" />
                    My Profile
                  </button>

                  <button 
                    onClick={() => {
                      setShowDropdown(false);
                      logOut();
                      onNavigate('home');
                    }}
                    className="w-full flex items-center gap-2 px-3 py-2.5 text-left rounded hover:bg-red-950/20 text-rose-500 dark:text-rose-300 text-xs cursor-pointer border-t border-gold/10"
                  >
                    <LogOut className="w-4 h-4" />
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <button 
              onClick={onOpenAuth}
              className="px-3.5 py-1.5 rounded border border-gold/40 text-xs text-charcoal dark:text-white bg-gold/10 dark:bg-walnut/40 hover:bg-gold hover:text-[#18100A] transition-all font-sans font-semibold tracking-wider uppercase flex items-center gap-1.5 cursor-pointer"
            >
              <LogIn className="w-3.5 h-3.5" />
              Sign In
            </button>
          )}
        </div>
      </div>
      
      {/* Scrollable Sub-header for Mobile */}
      <div className="lg:hidden flex items-center gap-4 bg-leather dark:bg-[#2c2c2c] border-t border-gold/10 px-4 py-2 overflow-x-auto text-[11px] font-sans font-medium tracking-wide text-charcoal/70 dark:text-ivory/70 whitespace-nowrap">
        <button onClick={() => onNavigate('home')} className={currentView === 'home' ? 'text-gold font-bold' : ''}>Home</button>
        <button onClick={() => onNavigate('categories')} className={currentView === 'categories' ? 'text-gold font-bold' : ''}>Categories</button>
        {user && <button onClick={() => onNavigate('profile')} className={currentView === 'profile' ? 'text-gold font-bold' : ''}>Profile</button>}
        <button onClick={() => onNavigate('popular')} className={currentView === 'popular' ? 'text-gold font-bold' : ''}>Popular</button>
        <button onClick={() => onNavigate('recent')} className={currentView === 'recent' ? 'text-gold font-bold' : ''}>Recent</button>
        <button onClick={() => onNavigate('category', 'Nobel Prize Winners')} className={currentView.startsWith('category_Nobel') ? 'text-gold font-bold' : ''}>Nobel Laureates</button>
        <button onClick={() => onNavigate('about')} className={currentView === 'about' ? 'text-gold font-bold' : ''}>About</button>
      </div>
    </header>
  );
}
