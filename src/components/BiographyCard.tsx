import React from 'react';
import { Biography } from '../types';
import { Eye, MapPin, Sparkles } from 'lucide-react';

interface BiographyCardProps {
  key?: string;
  biography: Biography;
  onClick: () => void;
  onBookmarkToggle?: (e: React.MouseEvent, id: string) => void;
  isBookmarked?: boolean;
}

export default function BiographyCard({ biography, onClick, onBookmarkToggle, isBookmarked = false }: BiographyCardProps) {
  // Truncate introduction for short description
  const shortDesc = biography.introduction && biography.introduction.length > 110 
    ? biography.introduction.substring(0, 110) + '...'
    : biography.introduction;

  return (
    <div 
      onClick={onClick}
      className="group relative flex flex-col h-full bg-leather rounded-md border border-gold/15 hover:border-gold overflow-hidden cursor-pointer shadow-md hover:shadow-[0_10px_25px_rgba(201,162,39,0.15)] transition-all duration-300 transform hover:-translate-y-1"
    >
      {/* Decorative Golden corners on hover */}
      <span className="absolute top-0 left-0 w-2.5 h-2.5 border-t-2 border-l-2 border-gold opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
      <span className="absolute top-0 right-0 w-2.5 h-2.5 border-t-2 border-r-2 border-gold opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
      <span className="absolute bottom-0 left-0 w-2.5 h-2.5 border-b-2 border-l-2 border-gold opacity-0 group-hover:opacity-100 transition-all duration-300"></span>
      <span className="absolute bottom-0 right-0 w-2.5 h-2.5 border-b-2 border-r-2 border-gold opacity-0 group-hover:opacity-100 transition-all duration-300"></span>

      {/* Portrait Container with Lazy Loading, zoom effect */}
      <div className="relative aspect-3/4 overflow-hidden bg-black/40">
        <img 
          src={biography.portraitImage} 
          alt={biography.fullName}
          loading="lazy"
          className="w-full h-full object-cover transition-transform duration-500 scale-100 group-hover:scale-105"
        />
        
        {/* Soft overlay vignette */}
        <div className="absolute inset-0 bg-gradient-to-t from-leather via-transparent to-black/30"></div>

        {/* Floating Category Tag */}
        <span className="absolute top-3 right-3 text-[9px] uppercase tracking-widest bg-walnut border border-gold/40 text-gold px-2 py-0.5 rounded font-bold backdrop-blur-sm shadow z-10">
          {biography.category}
        </span>

        {/* Hover quick preview button overlay */}
        <div className="absolute inset-0 flex items-center justify-center bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
          <div className="px-4 py-2 rounded border border-gold text-xs bg-leather/95 text-gold font-bold tracking-widest uppercase flex items-center gap-1.5 transform translate-y-2 group-hover:translate-y-0 transition-transform duration-300">
            <Eye className="w-3.5 h-3.5" />
            Read Memoir
          </div>
        </div>
      </div>

      {/* Narrative Info Block */}
      <div className="p-4 flex flex-col flex-grow space-y-2.5 bg-gradient-to-b from-walnut to-leather">
        <div className="space-y-0.5">
          <div className="text-[10px] font-sans font-bold uppercase tracking-widest text-[#C9A227]/80 group-hover:text-gold transition-colors flex items-center gap-1">
            <Sparkles className="w-2.5 h-2.5 text-gold/60" />
            {biography.occupation}
          </div>
          
          <h3 className="font-serif text-lg text-ivory font-bold tracking-wide group-hover:text-gold transition-colors leading-tight">
            {biography.fullName}
          </h3>
        </div>

        {/* Location / Nationality */}
        <div className="flex items-center gap-1.5 text-[10px] font-sans text-ivory/50">
          <MapPin className="w-3 h-3 text-gold/60" />
          <span className="truncate">{biography.nationality}</span>
        </div>

        {/* Short Narrative Snippet */}
        <p className="text-[11px] font-sans text-ivory/70 leading-relaxed flex-grow">
          {shortDesc}
        </p>

        {/* Bottom Metadata row */}
        <div className="pt-2 border-t border-gold/10 flex items-center justify-between text-[10px] text-ivory/40">
          <span className="font-mono">{biography.yearsActive}</span>
          {biography.views && (
            <span className="flex items-center gap-1 font-sans font-medium text-gold/80 bg-gold/5 px-2 py-0.5 rounded border border-gold/10">
              {biography.views >= 1000 ? `${(biography.views / 1000).toFixed(1)}k` : biography.views} reads
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
