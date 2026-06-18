import React from 'react';
import { 
  createUserWithEmailAndPassword, 
  signInWithEmailAndPassword, 
  updateProfile,
  User
} from 'firebase/auth';
import { auth, signInWithGoogle } from '../firebase';
import { Mail, Lock, User as UserIcon, X, Sparkles, LogIn, ArrowRight } from 'lucide-react';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
}

export default function AuthModal({ isOpen, onClose, onSuccess }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = React.useState(false);
  const [email, setEmail] = React.useState('');
  const [password, setPassword] = React.useState('');
  const [displayName, setDisplayName] = React.useState('');
  const [loading, setLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      if (isSignUp) {
        if (!displayName.trim()) {
          throw new Error("Please enter your name to register in the Grand Archive.");
        }
        // Sign Up with Email & Password
        const userCredential = await createUserWithEmailAndPassword(auth, email.trim(), password);
        await updateProfile(userCredential.user, {
          displayName: displayName.trim()
        });
        // Succeeded
        onSuccess(userCredential.user);
        onClose();
      } else {
        // Sign In with Email & Password
        const userCredential = await signInWithEmailAndPassword(auth, email.trim(), password);
        onSuccess(userCredential.user);
        onClose();
      }
    } catch (err: any) {
      console.error("Auth error:", err);
      let errMsg = err.message;
      if (err.code === 'auth/email-already-in-use') {
        errMsg = "This email is already registered in the Scriptorium archives.";
      } else if (err.code === 'auth/wrong-password' || err.code === 'auth/user-not-found' || err.code === 'auth/invalid-credential') {
        errMsg = "Invalid email or credentials. Please check your spelling.";
      } else if (err.code === 'auth/weak-password') {
        errMsg = "Your password should be at least 6 characters of security.";
      }
      setError(errMsg);
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleClick = async () => {
    setLoading(true);
    setError(null);
    try {
      const user = await signInWithGoogle();
      if (user) {
        onSuccess(user);
        onClose();
      }
    } catch (err: any) {
      console.error("Google Auth error:", err);
      if (err.code !== 'auth/popup-closed-by-user') {
        setError(err.message || "Failed to log in via Google");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/80 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
      <div 
        className="relative w-full max-w-md bg-[#241710] border-2 border-gold rounded-lg shadow-2xl overflow-hidden p-6 md:p-8 text-ivory space-y-6"
        id="auth-modal-card"
      >
        {/* Close Button */}
        <button 
          onClick={onClose}
          className="absolute top-4 right-4 text-ivory/60 hover:text-gold transition-colors p-1 rounded-full hover:bg-gold/10 cursor-pointer"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Vintage Header */}
        <div className="text-center space-y-2">
          <div className="flex justify-center text-gold">
            <Sparkles className="w-8 h-8 animate-pulse" />
          </div>
          <h2 className="font-serif text-2xl font-bold tracking-wide text-gold">
            {isSignUp ? "Erect Your Archival Portfolio" : "Enter the study gates"}
          </h2>
          <p className="text-xs text-ivory/60 font-sans tracking-wide">
            {isSignUp ? "Register to log bookmarks, reviews, and private journals" : "Sign in to access bookmarked scrolls and history"}
          </p>
        </div>

        {/* Action Form */}
        <form onSubmit={handleSubmit} className="space-y-4 text-sm font-sans">
          {error && (
            <div className="p-3 bg-red-950/40 text-rose-300 rounded border border-rose-500/20 text-xs text-center leading-relaxed">
              {error}
            </div>
          )}

          {isSignUp && (
            <div className="space-y-1">
              <label className="text-[10px] uppercase tracking-wider text-gold/80 block font-bold">Your Noble Name</label>
              <div className="relative flex items-center">
                <UserIcon className="absolute left-3 w-4 h-4 text-gold/60" />
                <input 
                  type="text" 
                  value={displayName}
                  onChange={(e) => setDisplayName(e.target.value)}
                  placeholder="e.g. Scholar Alexander"
                  required
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded pl-10 pr-4 py-2.5 outline-none focus:border-gold transition-colors"
                />
              </div>
            </div>
          )}

          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider text-gold/80 block font-bold">Archive Mail Address</label>
            <div className="relative flex items-center">
              <Mail className="absolute left-3 w-4 h-4 text-gold/60" />
              <input 
                type="email" 
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@domain.com"
                required
                className="w-full bg-[#18100A] text-white border border-gold/30 rounded pl-10 pr-4 py-2.5 outline-none focus:border-gold transition-colors"
              />
            </div>
          </div>

          <div className="space-y-1">
            <label className="text-[10px] uppercase tracking-wider text-gold/80 block font-bold">Secure Parchment Code</label>
            <div className="relative flex items-center">
              <Lock className="absolute left-3 w-4 h-4 text-gold/60" />
              <input 
                type="password" 
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                required
                className="w-full bg-[#18100A] text-white border border-gold/30 rounded pl-10 pr-4 py-2.5 outline-none focus:border-gold transition-colors"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full mt-4 bg-gold text-leather py-2.5 rounded font-bold uppercase tracking-wider text-xs flex items-center justify-center gap-2 hover:bg-gold/90 transition-all cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <span className="animate-pulse">Accessing Archive Vaults...</span>
            ) : (
              <>
                <span>{isSignUp ? "Submit Registration" : "Scribe Credentials"}</span>
                <ArrowRight className="w-4 h-4" />
              </>
            )}
          </button>
        </form>

        <div className="relative flex py-2 items-center">
          <div className="flex-grow border-t border-gold/15"></div>
          <span className="flex-shrink mx-3 text-[10px] text-ivory/40 uppercase tracking-widest font-sans">Or connect via</span>
          <div className="flex-grow border-t border-gold/15"></div>
        </div>

        {/* Google Authentication */}
        <button
          onClick={handleGoogleClick}
          disabled={loading}
          className="w-full border border-gold/40 text-gold bg-walnut/10 py-2.5 rounded text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 hover:bg-gold hover:text-leather hover:border-gold transition-all cursor-pointer disabled:opacity-50"
        >
          <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24">
            <path d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
            <path d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
            <path d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z" />
            <path d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
          </svg>
          <span>Authenticate with Google</span>
        </button>

        {/* Footer Toggle */}
        <div className="text-center text-xs">
          <button
            onClick={() => {
              setIsSignUp(!isSignUp);
              setError(null);
            }}
            className="text-gold/80 hover:text-gold transition-colors font-medium underline underline-offset-4 cursor-pointer"
          >
            {isSignUp ? "Already hold an archive profile? Enter gate" : "New scholar? Create an archive folder"}
          </button>
        </div>

      </div>
    </div>
  );
}
