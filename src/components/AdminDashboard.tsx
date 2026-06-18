import React from 'react';
import { Biography } from '../types';
import { 
  Plus, 
  Edit, 
  Trash2, 
  Eye, 
  Check, 
  Save, 
  Folder, 
  Search, 
  TrendingUp, 
  FolderCheck, 
  BookOpen, 
  X,
  FileText,
  AlertCircle
} from 'lucide-react';
import { db } from '../firebase';
import { 
  collection, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  doc 
} from 'firebase/firestore';

interface AdminDashboardProps {
  biographies: Biography[];
  onRefresh: () => void;
  onPreview: (bio: Biography) => void;
}

const CATEGORIES_LIST = [
  "Featured Biographies",
  "Recently Added",
  "Most Popular",
  "Scientists",
  "Inventors",
  "Entrepreneurs",
  "Business Leaders",
  "Politicians",
  "Kings & Queens",
  "Historical Figures",
  "Military Leaders",
  "Explorers",
  "Authors",
  "Philosophers",
  "Artists",
  "Actors",
  "Athletes",
  "Nobel Prize Winners"
];

const INITIAL_FORM: Omit<Biography, 'id'> = {
  fullName: "",
  biographyTitle: "",
  portraitImage: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop",
  dateOfBirth: "",
  placeOfBirth: "",
  nationality: "",
  occupation: "",
  knownFor: "",
  yearsActive: "",
  introduction: "",
  earlyLife: "",
  education: "",
  earlyCareer: "",
  career: "",
  personalLife: "",
  challenges: "",
  awards: "",
  legacy: "",
  deathDate: "",
  deathPlace: "",
  deathCause: "",
  interestingFacts: "",
  timeline: "",
  references: "",
  category: "Scientists",
  tags: "",
  isPublished: false,
  views: 0,
  dateAdded: new Date().toISOString().split('T')[0],
  lastUpdated: new Date().toISOString().split('T')[0]
};

export default function AdminDashboard({ biographies, onRefresh, onPreview }: AdminDashboardProps) {
  const [activeTab, setActiveTab] = React.useState<'manage' | 'editor'>('manage');
  const [searchQuery, setSearchQuery] = React.useState('');
  const [formData, setFormData] = React.useState<Omit<Biography, 'id'>>(INITIAL_FORM);
  const [editingId, setEditingId] = React.useState<string | null>(null);
  const [notifications, setNotifications] = React.useState<{ text: string; type: 'success' | 'err' } | null>(null);
  const [loading, setLoading] = React.useState(false);

  // Upload state handlers
  const [useUpload, setUseUpload] = React.useState(false);
  const [isDragging, setIsDragging] = React.useState(false);
  const fileInputRef = React.useRef<HTMLInputElement | null>(null);

  // Helper function to compress and Base64-encode image files
  const handleImageCompressAndBase64 = (file: File) => {
    return new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          const maxDim = 600;
          let width = img.width;
          let height = img.height;
          if (width > maxDim || height > maxDim) {
            if (width > height) {
              height = Math.round((height * maxDim) / width);
              width = maxDim;
            } else {
              width = Math.round((width * maxDim) / height);
              height = maxDim;
            }
          }
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(img, 0, 0, width, height);
            const compressed = canvas.toDataURL('image/jpeg', 0.75);
            resolve(compressed);
          } else {
            resolve(e.target?.result as string);
          }
        };
        img.onerror = () => reject(new Error("Failed to load chosen image. Please verify file type."));
        img.src = e.target?.result as string;
      };
      reader.onerror = () => reject(new Error("Failed to read file from storage."));
      reader.readAsDataURL(file);
    });
  };

  // Purge all biographies from Firestore
  const handlePurgeAll = async () => {
    if (!window.confirm("CRITICAL WARNING: This will delete ALL biographies currently saved in the database! This action cannot be undone. Are you sure?")) {
      return;
    }
    setLoading(true);
    try {
      const { getDocs, collection, deleteDoc, doc } = await import('firebase/firestore');
      const biosCollection = collection(db, 'biographies');
      const snapshot = await getDocs(biosCollection);
      for (const d of snapshot.docs) {
        await deleteDoc(doc(db, 'biographies', d.id));
      }
      triggerNotification("Archival Scriptorium Database cleared completely.", "success");
      onRefresh();
    } catch (err: any) {
      console.error(err);
      triggerNotification(`Failed to purge catalog: ${err.message}`, "err");
    } finally {
      setLoading(false);
    }
  };

  // Stats calculation
  const stats = React.useMemo(() => {
    const total = biographies.length;
    const published = biographies.filter(b => b.isPublished).length;
    const drafts = total - published;
    const sumViews = biographies.reduce((acc, b) => acc + (b.views || 0), 0);
    
    return { total, published, drafts, sumViews };
  }, [biographies]);

  // Handle Notifications
  const triggerNotification = (text: string, type: 'success' | 'err') => {
    setNotifications({ text, type });
    setTimeout(() => setNotifications(null), 4000);
  };

  // Filter existing entries for searching
  const filteredBiographies = React.useMemo(() => {
    return biographies.filter(b => 
      b.fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.occupation.toLowerCase().includes(searchQuery.toLowerCase()) ||
      b.category.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [biographies, searchQuery]);

  // Open Form for Editing
  const handleStartEdit = (bio: Biography) => {
    setEditingId(bio.id || null);
    setUseUpload(bio.portraitImage?.startsWith('data:') ? true : false);
    setFormData({
      fullName: bio.fullName || "",
      biographyTitle: bio.biographyTitle || "",
      portraitImage: bio.portraitImage || "",
      dateOfBirth: bio.dateOfBirth || "",
      placeOfBirth: bio.placeOfBirth || "",
      nationality: bio.nationality || "",
      occupation: bio.occupation || "",
      knownFor: bio.knownFor || "",
      yearsActive: bio.yearsActive || "",
      introduction: bio.introduction || "",
      earlyLife: bio.earlyLife || "",
      education: bio.education || "",
      earlyCareer: bio.earlyCareer || "",
      career: bio.career || "",
      personalLife: bio.personalLife || "",
      challenges: bio.challenges || "",
      awards: bio.awards || "",
      legacy: bio.legacy || "",
      deathDate: bio.deathDate || "",
      deathPlace: bio.deathPlace || "",
      deathCause: bio.deathCause || "",
      interestingFacts: bio.interestingFacts || "",
      timeline: bio.timeline || "",
      references: bio.references || "",
      category: bio.category || "Scientists",
      tags: bio.tags || "",
      isPublished: bio.isPublished || false,
      views: bio.views || 0,
      dateAdded: bio.dateAdded || new Date().toISOString().split('T')[0],
      lastUpdated: new Date().toISOString().split('T')[0]
    });
    setActiveTab('editor');
  };

  // Handle Form Submission
  const handleSave = async (publishImmediately: boolean) => {
    if (!formData.fullName || !formData.biographyTitle) {
      triggerNotification("Full Name and Biography Title are required fields.", "err");
      return;
    }

    try {
      const payload = {
        ...formData,
        isPublished: publishImmediately,
        lastUpdated: new Date().toISOString().split('T')[0]
      };

      if (editingId) {
        // Update Firestore
        const docRef = doc(db, 'biographies', editingId);
        await updateDoc(docRef, payload);
        triggerNotification(`Memoir of ${formData.fullName} successfully updated.`, "success");
      } else {
        // Add new biography to Firestore
        await addDoc(collection(db, 'biographies'), payload);
        triggerNotification(`New Memoir of ${formData.fullName} successfully logged.`, "success");
      }

      // Cleanup & Refresh
      setFormData(INITIAL_FORM);
      setEditingId(null);
      onRefresh();
      setActiveTab('manage');
    } catch (e: any) {
      console.error(e);
      triggerNotification(`Database Permission Error: ${e.message}`, "err");
    }
  };

  // Delete Biography
  const handleDelete = async (id: string, name: string) => {
    if (!window.confirm(`Are you absolutely sure you want to delete the memoir of ${name}? This action is irreversible.`)) {
      return;
    }

    try {
      const docRef = doc(db, 'biographies', id);
      await deleteDoc(docRef);
      triggerNotification(`Memoir of ${name} safely deleted from the archive.`, "success");
      onRefresh();
    } catch (e: any) {
      console.error(e);
      triggerNotification(`Failed to delete biography: ${e.message}`, "err");
    }
  };

  return (
    <div className="w-full max-w-7xl mx-auto px-4 md:px-6 py-8 space-y-8 animate-fade-in text-charcoal dark:text-ivory">
      
      {/* Visual Title Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-gold/20 pb-4 gap-4">
        <div>
          <h1 className="font-serif text-2xl md:text-3xl font-extrabold text-gold tracking-wide flex items-center gap-2">
            ♛ Archival Scriptorium
          </h1>
          <p className="text-xs text-charcoal/60 dark:text-ivory/60 tracking-wider">
            Curate and preserve grand biographies for global readers
          </p>
        </div>

        {/* Action Toggles */}
        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={handlePurgeAll}
            disabled={loading}
            className="px-4 py-2 border border-rose-500/30 text-rose-300 hover:text-white bg-rose-950/20 hover:bg-rose-900 rounded font-bold text-xs uppercase tracking-wider cursor-pointer disabled:opacity-50 transition-colors"
          >
            {loading ? "Wiping Database..." : "Purge Catalog"}
          </button>
          
          <div className="flex bg-leather border border-gold/30 rounded p-1 text-xs font-bold uppercase tracking-wider text-gold/80">
            <button 
              onClick={() => {
                setActiveTab('manage');
                setEditingId(null);
                setFormData(INITIAL_FORM);
              }}
              className={`px-4 py-2 rounded transition-colors cursor-pointer ${activeTab === 'manage' ? 'bg-gold text-leather font-extrabold' : 'hover:bg-gold/10'}`}
            >
              Catalog Entries
            </button>
            <button 
              onClick={() => {
                setActiveTab('editor');
                setEditingId(null);
                setFormData(INITIAL_FORM);
              }}
              className={`px-4 py-2 rounded transition-colors flex items-center gap-1.5 cursor-pointer ${activeTab === 'editor' ? 'bg-gold text-leather font-extrabold' : 'hover:bg-gold/10'}`}
            >
              <Plus className="w-3.5 h-3.5" />
              Write Memoir
            </button>
          </div>
        </div>
      </div>

      {/* Notifications Popups */}
      {notifications && (
        <div className={`p-4 rounded border text-sm flex items-center gap-3 animate-fade-in ${
          notifications.type === 'success' 
            ? 'bg-emerald-950/20 text-emerald-300 border-emerald-500/30' 
            : 'bg-red-950/20 text-red-300 border-red-500/30'
        }`}>
          {notifications.type === 'success' ? <Check className="w-4 h-4" /> : <AlertCircle className="w-4 h-4" />}
          <span>{notifications.text}</span>
        </div>
      )}

      {/* Stats Dashboard Row */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#241710]/5 dark:bg-gold/5 border border-gold/15 rounded-lg p-4 space-y-1">
          <div className="text-[10px] text-charcoal/50 dark:text-ivory/50 uppercase font-sans tracking-widest font-bold">Total Catalog</div>
          <div className="text-2xl font-serif font-extrabold text-gold">{stats.total}</div>
        </div>
        <div className="bg-[#241710]/5 dark:bg-gold/5 border border-gold/15 rounded-lg p-4 space-y-1">
          <div className="text-[10px] text-charcoal/50 dark:text-ivory/50 uppercase font-sans tracking-widest font-bold">Published Figures</div>
          <div className="text-2xl font-serif font-extrabold text-emerald-400">{stats.published}</div>
        </div>
        <div className="bg-[#241710]/5 dark:bg-gold/5 border border-gold/15 rounded-lg p-4 space-y-1">
          <div className="text-[10px] text-charcoal/50 dark:text-ivory/50 uppercase font-sans tracking-widest font-bold">Pending Drafts</div>
          <div className="text-2xl font-serif font-extrabold text-[#C9A227]">{stats.drafts}</div>
        </div>
        <div className="bg-[#241710]/5 dark:bg-gold/5 border border-gold/15 rounded-lg p-4 space-y-1">
          <div className="text-[10px] text-charcoal/50 dark:text-ivory/50 uppercase font-sans tracking-widest font-bold">Cumulative Views</div>
          <div className="text-2xl font-serif font-extrabold text-teal-400">
            {stats.sumViews >= 1000 ? `${(stats.sumViews / 1000).toFixed(1)}k` : stats.sumViews}
          </div>
        </div>
      </div>

      {/* Primary Display View */}
      {activeTab === 'manage' ? (
        <div className="space-y-4">
          
          {/* Filtering header */}
          <div className="flex bg-leather/5 dark:bg-[#1E120A] rounded border border-gold/15 p-3 items-center gap-3">
            <Search className="w-4 h-4 text-gold" />
            <input 
              type="text" 
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter by name, occupation, or category..." 
              className="bg-transparent text-sm text-charcoal dark:text-ivory outline-none w-full border-none py-1 focus:ring-0"
            />
          </div>

          {/* Table list of biography logs */}
          <div className="overflow-x-auto border border-gold/20 rounded-lg shadow-2xl">
            <table className="w-full text-xs text-left text-charcoal dark:text-ivory font-sans border-collapse">
              <thead className="bg-[#2E190E] text-gold uppercase text-[10px] tracking-widest font-bold">
                <tr>
                  <th className="px-4 py-3 border-r border-gold/10">Photo</th>
                  <th className="px-4 py-3 border-r border-gold/10">Full Name</th>
                  <th className="px-4 py-3 border-r border-gold/10">Category</th>
                  <th className="px-4 py-3 border-r border-gold/10">Years Active</th>
                  <th className="px-4 py-3 border-r border-gold/10">Status</th>
                  <th className="px-4 py-3 border-r border-gold/10">Reads</th>
                  <th className="px-4 py-3 text-center">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gold/10 bg-leather/5 dark:bg-[#1C120B]/40">
                {filteredBiographies.length > 0 ? (
                  filteredBiographies.map((bio) => (
                    <tr key={bio.id || bio.fullName} className="hover:bg-gold/5 transition-colors">
                      <td className="px-4 py-2 border-r border-gold/10">
                        <img 
                          src={bio.portraitImage} 
                          alt={bio.fullName} 
                          className="w-8 h-10 object-cover rounded border border-gold/10"
                        />
                      </td>
                      <td className="px-4 py-2 font-serif font-bold text-sm text-gold border-r border-gold/10">{bio.fullName}</td>
                      <td className="px-4 py-2 border-r border-gold/10 font-bold uppercase tracking-wider text-[10px] text-charcoal/70 dark:text-ivory/70">{bio.category}</td>
                      <td className="px-4 py-2 border-r border-gold/10 font-mono">{bio.yearsActive}</td>
                      <td className="px-4 py-2 border-r border-gold/10">
                        <span className={`px-2 py-0.5 rounded text-[9px] uppercase font-bold tracking-widest ${
                          bio.isPublished 
                            ? 'bg-emerald-950/40 text-emerald-300 border border-emerald-500/30' 
                            : 'bg-amber-950/40 text-amber-300 border border-amber-500/30'
                        }`}>
                          {bio.isPublished ? 'Published' : 'Draft'}
                        </span>
                      </td>
                      <td className="px-4 py-2 border-r border-gold/10 font-mono text-gold/90">{bio.views || 0}</td>
                      <td className="px-4 py-2 text-center flex items-center justify-center gap-1">
                        <button 
                          onClick={() => onPreview(bio)}
                          className="p-1 px-2 border border-gold/25 hover:border-gold hover:bg-gold/10 text-gold rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                          title="Preview Memoir"
                        >
                          <Eye className="w-3 h-3" />
                          Preview
                        </button>
                        <button 
                          onClick={() => handleStartEdit(bio)}
                          className="p-1 px-2 border border-gold/25 hover:border-gold hover:bg-gold/10 text-gold rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                          title="Edit"
                        >
                          <Edit className="w-3 h-3" />
                          Edit
                        </button>
                        <button 
                          onClick={() => {
                            if (bio.id) handleDelete(bio.id, bio.fullName);
                          }}
                          className="p-1 px-2 border border-red-500/25 hover:border-red-500 hover:bg-red-500/10 text-red-400 rounded text-[10px] font-bold uppercase tracking-wider flex items-center gap-1 cursor-pointer"
                          title="Delete"
                        >
                          <Trash2 className="w-3 h-3" />
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={7} className="text-center py-10 italic text-charcoal/40 dark:text-ivory/40">
                      No archive memoirs match your filter parameters.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* Writing Desk Sheet editing / writing new memoirs */
        <div className="bg-[#241710]/5 dark:bg-[#1C120B] border border-gold/20 rounded-lg p-6 space-y-6">
          <div className="flex items-center justify-between border-b border-gold/10 pb-4">
            <h2 className="font-serif text-lg font-bold text-gold">
              {editingId ? `Edit Memoir: ${formData.fullName}` : "Write New Archival Record"}
            </h2>
            <button 
              onClick={() => {
                setActiveTab('manage');
                setEditingId(null);
                setFormData(INITIAL_FORM);
              }}
              className="text-xs text-charcoal/40 dark:text-ivory/40 hover:text-rose-400 flex items-center gap-1.5 font-bold cursor-pointer"
            >
              <X className="w-4 h-4" />
              Discard changes
            </button>
          </div>

          <form className="space-y-6" onSubmit={(e) => e.preventDefault()}>
            
            {/* Row 1: Key Metadata Fields */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Subject Full Name *</label>
                <input 
                  type="text"
                  required
                  value={formData.fullName}
                  onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  placeholder="e.g. Isaac Newton"
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Biography Title *</label>
                <input 
                  type="text"
                  required
                  value={formData.biographyTitle}
                  onChange={(e) => setFormData({ ...formData, biographyTitle: e.target.value })}
                  placeholder="e.g. The Mathematician of Natural Philosophers"
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Primary Category / Field</label>
                <select
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-bold cursor-pointer"
                >
                  {CATEGORIES_LIST.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: Portrait and details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Years Active</label>
                <input 
                  type="text"
                  value={formData.yearsActive}
                  onChange={(e) => setFormData({ ...formData, yearsActive: e.target.value })}
                  placeholder="e.g. 1665 – 1727"
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Nationality</label>
                <input 
                  type="text"
                  value={formData.nationality}
                  onChange={(e) => setFormData({ ...formData, nationality: e.target.value })}
                  placeholder="e.g. English"
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Occupation / Profession</label>
                <input 
                  type="text"
                  value={formData.occupation}
                  onChange={(e) => setFormData({ ...formData, occupation: e.target.value })}
                  placeholder="e.g. Mathematician, Physicist"
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                />
              </div>
            </div>

            {/* Row 3: Portrait URL, Known For, and Tags */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans items-start">
              <div className="space-y-1.5 md:col-span-1">
                <div className="flex items-center justify-between">
                  <label className="uppercase font-bold tracking-wider text-gold/80 block">Portrait Image</label>
                  <span className="text-[10px] text-ivory/50">URL or Drop File</span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex gap-2 text-[10px] uppercase font-bold tracking-wider">
                    <button
                      type="button"
                      onClick={() => setUseUpload(false)}
                      className={`px-3 py-1 rounded transition-colors border ${!useUpload ? 'bg-gold text-leather border-gold' : 'border-gold/20 hover:bg-gold/10'}`}
                    >
                      Image URL
                    </button>
                    <button
                      type="button"
                      onClick={() => setUseUpload(true)}
                      className={`px-3 py-1 rounded transition-colors border ${useUpload ? 'bg-gold text-leather border-gold' : 'border-gold/20 hover:bg-gold/10'}`}
                    >
                      Upload File
                    </button>
                  </div>

                  {!useUpload ? (
                    <input 
                      type="text"
                      value={formData.portraitImage}
                      onChange={(e) => setFormData({ ...formData, portraitImage: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                    />
                  ) : (
                    <div 
                      onDragOver={(e) => { e.preventDefault(); setIsDragging(true); }}
                      onDragLeave={() => setIsDragging(false)}
                      onDrop={async (e) => {
                        e.preventDefault();
                        setIsDragging(false);
                        const file = e.dataTransfer.files?.[0];
                        if (file) {
                          try {
                            const compressed = await handleImageCompressAndBase64(file);
                            setFormData({ ...formData, portraitImage: compressed });
                            triggerNotification("Portrait image processed and optimized successfully!", "success");
                          } catch (err: any) {
                            triggerNotification(err.message || "Failed to process image", "err");
                          }
                        }
                      }}
                      className={`border-2 border-dashed rounded p-3 text-center transition-all cursor-pointer ${
                        isDragging ? 'border-gold bg-gold/10' : 'border-gold/30 hover:border-gold/60'
                      }`}
                      onClick={() => fileInputRef.current?.click()}
                    >
                      <input 
                        type="file" 
                        ref={fileInputRef}
                        className="hidden" 
                        accept="image/*"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            try {
                              const compressed = await handleImageCompressAndBase64(file);
                              setFormData({ ...formData, portraitImage: compressed });
                              triggerNotification("Portrait image processed and optimized successfully!", "success");
                            } catch (err: any) {
                              triggerNotification(err.message || "Failed to process image", "err");
                            }
                          }
                        }}
                      />
                      <p className="text-[11px] text-ivory/80">Drag & drop or Click to Upload</p>
                      <p className="text-[9px] text-ivory/40">Automatic responsive compression (~50KB)</p>
                    </div>
                  )}

                  {formData.portraitImage && (
                    <div className="flex items-center gap-3 bg-[#18100A] p-2 rounded border border-gold/15">
                      <img 
                        src={formData.portraitImage} 
                        alt="Preview" 
                        className="w-12 h-16 object-cover rounded border border-gold/20 flex-shrink-0"
                        onError={(e) => {
                          (e.target as any).src = 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?q=80&w=600&auto=format&fit=crop';
                        }}
                      />
                      <div className="truncate flex-grow text-[10px]">
                        <p className="text-gold font-bold">Image Preview Status</p>
                        <p className="text-ivory/50 truncate font-mono">
                          {formData.portraitImage.startsWith('data:') 
                            ? `Base64 (${Math.ceil(formData.portraitImage.length / 1024)} KB)` 
                            : 'Remote Image Link'
                          }
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Known For</label>
                <input 
                  type="text"
                  value={formData.knownFor}
                  onChange={(e) => setFormData({ ...formData, knownFor: e.target.value })}
                  placeholder="e.g. Gravity, Calculus, Laws of Motion"
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Search Filter Tags (comma separated)</label>
                <input 
                  type="text"
                  value={formData.tags}
                  onChange={(e) => setFormData({ ...formData, tags: e.target.value })}
                  placeholder="Physics, Gravity, Apple, calculus"
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                />
              </div>
            </div>

            {/* Row 4: Birth coordinates & Demise coordinates details */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border-t border-gold/10 pt-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Date of Birth</label>
                <input 
                  type="text"
                  value={formData.dateOfBirth}
                  onChange={(e) => setFormData({ ...formData, dateOfBirth: e.target.value })}
                  placeholder="25 December 1642"
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Place of Birth</label>
                <input 
                  type="text"
                  value={formData.placeOfBirth}
                  onChange={(e) => setFormData({ ...formData, placeOfBirth: e.target.value })}
                  placeholder="Woolsthorpe, Lincolnshire, England"
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                />
              </div>

              <div className="bg-[#18100A]/30 p-2 border border-gold/15 rounded text-[10px] text-ivory/60 italic flex items-center justify-center">
                Please leave death coordinates blank if the subject is currently alive.
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-xs font-sans">
              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Date of Death</label>
                <input 
                  type="text"
                  value={formData.deathDate}
                  onChange={(e) => setFormData({ ...formData, deathDate: e.target.value })}
                  placeholder="20 March 1727"
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Place of Death</label>
                <input 
                  type="text"
                  value={formData.deathPlace}
                  onChange={(e) => setFormData({ ...formData, deathPlace: e.target.value })}
                  placeholder="Kensington, London, England"
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                />
              </div>

              <div className="space-y-1">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Cause of Death</label>
                <input 
                  type="text"
                  value={formData.deathCause}
                  onChange={(e) => setFormData({ ...formData, deathCause: e.target.value })}
                  placeholder="Natural causes / Gout"
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold"
                />
              </div>
            </div>

            {/* Textarea Narrative parts */}
            <div className="space-y-4 border-t border-gold/10 pt-4 text-xs font-sans">
              <h3 className="font-serif text-gold text-sm font-semibold tracking-wide">Prose Memoirs Narrative blocks</h3>
              
              <div className="space-y-1.5">
                <label className="uppercase font-bold tracking-wider text-gold/80 block">Introduction * (Who they are & why they shape history)</label>
                <textarea 
                  rows={4}
                  required
                  value={formData.introduction}
                  onChange={(e) => setFormData({ ...formData, introduction: e.target.value })}
                  placeholder="Write a clear summarized introduction..."
                  className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-serif text-sm leading-relaxed"
                />
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="uppercase font-bold tracking-wider text-gold/80 block">Early Life & Origins</label>
                  <textarea 
                    rows={4}
                    value={formData.earlyLife}
                    onChange={(e) => setFormData({ ...formData, earlyLife: e.target.value })}
                    placeholder="Describe their childhood, parents, hometown, and early influences..."
                    className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-serif text-sm leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="uppercase font-bold tracking-wider text-gold/80 block">Education details</label>
                  <textarea 
                    rows={4}
                    value={formData.education}
                    onChange={(e) => setFormData({ ...formData, education: e.target.value })}
                    placeholder="Academic path, colleges, universities, degrees, major studied..."
                    className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-serif text-sm leading-relaxed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="uppercase font-bold tracking-wider text-gold/80 block">Early Career & First Jobs</label>
                  <textarea 
                    rows={4}
                    value={formData.earlyCareer}
                    onChange={(e) => setFormData({ ...formData, earlyCareer: e.target.value })}
                    placeholder="How they started, early jobs, failures, and pivotal initial successes..."
                    className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-serif text-sm leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="uppercase font-bold tracking-wider text-gold/80 block">Primary Career & Core Achievements *</label>
                  <textarea 
                    rows={4}
                    required
                    value={formData.career}
                    onChange={(e) => setFormData({ ...formData, career: e.target.value })}
                    placeholder="Deep, chronological exploration of their major milestones, inventions, and works..."
                    className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-serif text-sm leading-relaxed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="uppercase font-bold tracking-wider text-gold/80 block">Personal Life, Hobbies & Families</label>
                  <textarea 
                    rows={4}
                    value={formData.personalLife}
                    onChange={(e) => setFormData({ ...formData, personalLife: e.target.value })}
                    placeholder="Marriage details, offsprings, charity works, hobbies, and personal beliefs..."
                    className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-serif text-sm leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="uppercase font-bold tracking-wider text-gold/80 block">Obstacles & Adverse Challenges</label>
                  <textarea 
                    rows={4}
                    value={formData.challenges}
                    onChange={(e) => setFormData({ ...formData, challenges: e.target.value })}
                    placeholder="Financial strains, public outcries, physical sickness, and how they overcame..."
                    className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-serif text-sm leading-relaxed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                <div className="space-y-1.5">
                  <label className="uppercase font-bold tracking-wider text-gold/80 block">Awards & Honorary Achievements</label>
                  <textarea 
                    rows={4}
                    value={formData.awards}
                    onChange={(e) => setFormData({ ...formData, awards: e.target.value })}
                    placeholder="List medals, degrees or trophies (line separates)..."
                    className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-mono text-xs leading-normal"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="uppercase font-bold tracking-wider text-gold/80 block">Historical Legacy & Future Impacts</label>
                  <textarea 
                    rows={4}
                    value={formData.legacy}
                    onChange={(e) => setFormData({ ...formData, legacy: e.target.value })}
                    placeholder="Describe their overall impact on subsequent civilizations, and what we owe them..."
                    className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-serif text-sm leading-relaxed"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                <div className="space-y-1.5">
                  <label className="uppercase font-bold tracking-wider text-gold/80 block">Interesting Facts (5 to 10 points)</label>
                  <textarea 
                    rows={4}
                    value={formData.interestingFacts}
                    onChange={(e) => setFormData({ ...formData, interestingFacts: e.target.value })}
                    placeholder="- Fact 1&#10;- Fact 2&#10;..."
                    className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-sans text-xs leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="uppercase font-bold tracking-wider text-gold/80 block">Chronological Timeline (YYYY: Event format)</label>
                  <textarea 
                    rows={4}
                    value={formData.timeline}
                    onChange={(e) => setFormData({ ...formData, timeline: e.target.value })}
                    placeholder="1642: Born in Woolsthorpe&#10;1687: Published Principia Mathematica"
                    className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-mono text-xs leading-relaxed"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="uppercase font-bold tracking-wider text-gold/80 block">Archival Sources & References</label>
                  <textarea 
                    rows={4}
                    value={formData.references}
                    onChange={(e) => setFormData({ ...formData, references: e.target.value })}
                    placeholder="- Source 1&#10;- Source 2..."
                    className="w-full bg-[#18100A] text-white border border-gold/30 rounded p-2.5 outline-none focus:border-gold font-mono text-xs leading-relaxed"
                  />
                </div>
              </div>
            </div>

            {/* Editing submission buttons */}
            <div className="border-t border-gold/15 pt-5 flex flex-wrap items-center justify-end gap-3 font-sans">
              <button 
                type="button" 
                onClick={() => handleSave(false)}
                className="px-5 py-2.5 border border-[#C9A227]/50 hover:border-gold hover:bg-[#C9A227]/10 text-gold rounded font-bold uppercase tracking-wider text-xs flex items-center gap-1.5 transition-all cursor-pointer"
              >
                <FileText className="w-4 h-4" />
                Save Draft
              </button>
              
              <button 
                type="button" 
                onClick={() => handleSave(true)}
                className="px-6 py-2.5 bg-[#C9A227] hover:bg-gold-light text-leather rounded font-bold uppercase tracking-wider text-xs flex items-center gap-1.5 transition-all shadow-lg active:scale-95 cursor-pointer"
              >
                <Save className="w-4 h-4" />
                Publish Memoir
              </button>
            </div>

          </form>
        </div>
      )}

    </div>
  );
}
