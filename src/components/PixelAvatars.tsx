import React from "react";
import { AVATAR_FRAMES, AVATAR_URL } from "../constants/assets";

export const PixelAvatarPortrait: React.FC<{ avatarId: string; className?: string }> = ({
  avatarId,
  className = "w-full h-full"
}) => {
  if (avatarId === "empty" || !avatarId) {
    return (
      <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
        {/* Inventory Slot Background + Bevel */}
        <rect width="24" height="24" fill="#141120" />
        <rect x="0" y="0" width="24" height="1" fill="#09070f" />
        <rect x="0" y="0" width="1" height="24" fill="#09070f" />
        <rect x="1" y="23" width="23" height="1" fill="#2e2845" />
        <rect x="23" y="1" width="1" height="23" fill="#2e2845" />
        {/* Corner Slot Brackets */}
        <rect x="2" y="2" width="3" height="1" fill="#524878" />
        <rect x="2" y="2" width="1" height="3" fill="#524878" />
        <rect x="19" y="2" width="3" height="1" fill="#524878" />
        <rect x="21" y="2" width="1" height="3" fill="#524878" />
        <rect x="2" y="21" width="3" height="1" fill="#524878" />
        <rect x="2" y="19" width="1" height="3" fill="#524878" />
        <rect x="19" y="21" width="3" height="1" fill="#524878" />
        <rect x="21" y="19" width="1" height="3" fill="#524878" />
        {/* Crisp Dark Outline Silhouette */}
        <rect x="8" y="4" width="8" height="8" fill="#0b0912" />
        <rect x="5" y="13" width="14" height="7" fill="#0b0912" />
        {/* Inner Silhouette + Top Edge Highlight */}
        <rect x="9" y="5" width="6" height="6" fill="#3a3356" />
        <rect x="9" y="5" width="6" height="1" fill="#63588c" />
        <rect x="6" y="14" width="12" height="5" fill="#2f2947" />
        <rect x="6" y="14" width="12" height="1" fill="#534978" />
      </svg>
    );
  }

  if (avatarId === "main") {
    return (
      <img
        src={AVATAR_URL}
        alt="Аватар Искателя"
        referrerPolicy="no-referrer"
        className={`${className} object-cover`}
      />
    );
  }

  switch (avatarId) {
    case "steve":
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Sky-Ocean Backdrop */}
          <rect width="24" height="24" fill="#1c3b5c" />
          <rect x="0" y="0" width="24" height="6" fill="#254c75" />
          <rect x="2" y="2" width="4" height="2" fill="#36679c" opacity="0.55" />
          <rect x="18" y="4" width="3" height="2" fill="#36679c" opacity="0.55" />
          {/* 1-2px Dark Character Outline */}
          <rect x="4" y="2" width="16" height="16" fill="#0c0a14" />
          <rect x="3" y="18" width="18" height="6" fill="#0c0a14" />
          {/* Hair + Top Specular Highlight */}
          <rect x="5" y="3" width="14" height="4" fill="#432818" />
          <rect x="5" y="3" width="14" height="1" fill="#6e452d" />
          <rect x="5" y="7" width="2" height="2" fill="#432818" />
          <rect x="17" y="7" width="2" height="2" fill="#432818" />
          {/* Face Shading */}
          <rect x="7" y="7" width="10" height="10" fill="#c9936d" />
          <rect x="5" y="9" width="2" height="8" fill="#ba825c" />
          <rect x="17" y="9" width="2" height="8" fill="#ba825c" />
          {/* Eyes */}
          <rect x="7" y="10" width="3" height="2" fill="#ffffff" />
          <rect x="9" y="10" width="1" height="2" fill="#4452db" />
          <rect x="14" y="10" width="3" height="2" fill="#ffffff" />
          <rect x="14" y="10" width="1" height="2" fill="#4452db" />
          {/* Nose & Goatee */}
          <rect x="10" y="12" width="4" height="2" fill="#9c6345" />
          <rect x="9" y="14" width="6" height="3" fill="#593522" />
          <rect x="10" y="14" width="4" height="1" fill="#c9936d" />
          {/* Teal Tunic + Top Rim */}
          <rect x="4" y="19" width="16" height="5" fill="#009c9c" />
          <rect x="4" y="19" width="16" height="1" fill="#2dd4bf" />
          <rect x="9" y="19" width="6" height="2" fill="#007575" />
        </svg>
      );
    case "alex":
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Sunlit Forest Canopy Backdrop */}
          <rect width="24" height="24" fill="#18331e" />
          <rect x="0" y="0" width="24" height="7" fill="#234a2b" />
          <rect x="2" y="2" width="3" height="2" fill="#3a7545" opacity="0.65" />
          <rect x="19" y="3" width="3" height="2" fill="#3a7545" opacity="0.55" />
          {/* 1px Crisp Dark Silhouette Outline */}
          <rect x="4" y="2" width="16" height="16" fill="#0b0912" />
          <rect x="3" y="15" width="3" height="4" fill="#0b0912" />
          <rect x="3" y="18" width="18" height="6" fill="#0b0912" />
          {/* Flowing Ginger Hair + Sunlit Highlight + Side Braid */}
          <rect x="5" y="3" width="14" height="4" fill="#d96b1f" />
          <rect x="5" y="3" width="14" height="1" fill="#ffa94d" />
          <rect x="6" y="4" width="6" height="1" fill="#f58a33" />
          {/* Diagonal Bangs & Left Lock */}
          <rect x="5" y="7" width="5" height="2" fill="#d96b1f" />
          <rect x="5" y="9" width="3" height="6" fill="#c25114" />
          <rect x="4" y="15" width="2" height="3" fill="#b8460e" />
          <rect x="17" y="7" width="2" height="5" fill="#c25114" />
          {/* Face + Warm Contour Shading */}
          <rect x="10" y="7" width="7" height="2" fill="#f5c6a5" />
          <rect x="8" y="9" width="9" height="8" fill="#f5c6a5" />
          <rect x="8" y="15" width="9" height="2" fill="#e6ac87" />
          <rect x="17" y="12" width="2" height="5" fill="#e6ac87" />
          {/* Expressive Emerald Eyes with Glint */}
          <rect x="8" y="10" width="3" height="2" fill="#ffffff" />
          <rect x="9" y="10" width="2" height="2" fill="#16a34a" />
          <rect x="9" y="10" width="1" height="1" fill="#86efac" />
          <rect x="14" y="10" width="3" height="2" fill="#ffffff" />
          <rect x="14" y="10" width="2" height="2" fill="#16a34a" />
          <rect x="14" y="10" width="1" height="1" fill="#86efac" />
          {/* Nose Accent & Friendly Smile */}
          <rect x="11" y="12" width="2" height="1" fill="#d99672" />
          <rect x="10" y="14" width="4" height="1" fill="#c96b59" />
          {/* Green Adventurer Tunic + Satchel Strap */}
          <rect x="4" y="19" width="16" height="5" fill="#468a2c" />
          <rect x="4" y="19" width="16" height="1" fill="#7ad156" />
          <rect x="9" y="19" width="6" height="2" fill="#32661e" />
          <rect x="6" y="19" width="2" height="5" fill="#7c471b" />
          <rect x="7" y="21" width="2" height="3" fill="#9a5b25" />
          <rect x="10" y="22" width="4" height="2" fill="#eab308" />
        </svg>
      );
    case "knight":
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Citadel Dusk Backdrop */}
          <rect width="24" height="24" fill="#1a1d30" />
          <rect x="0" y="0" width="24" height="8" fill="#262c47" />
          {/* Crimson Plume Outline + Feather */}
          <rect x="9" y="0" width="6" height="4" fill="#0b0912" />
          <rect x="10" y="1" width="4" height="2" fill="#dc2626" />
          <rect x="10" y="1" width="4" height="1" fill="#fca5a5" />
          {/* Helmet & Pauldron Dark Outline (1-2px) */}
          <rect x="4" y="3" width="16" height="15" fill="#0b0912" />
          <rect x="2" y="18" width="20" height="6" fill="#0b0912" />
          {/* Steel Helmet Dome + Top-Edge Specular Highlight */}
          <rect x="5" y="4" width="14" height="13" fill="#94a3b8" />
          <rect x="5" y="4" width="14" height="2" fill="#e2e8f0" />
          <rect x="6" y="6" width="12" height="1" fill="#cbd5e1" />
          {/* Brow Ridge & Rivets */}
          <rect x="5" y="8" width="14" height="1" fill="#475569" />
          <rect x="6" y="5" width="1" height="1" fill="#64748b" />
          <rect x="17" y="5" width="1" height="1" fill="#64748b" />
          {/* Visor Slit + Glowing Ice-Cyan Eyes */}
          <rect x="6" y="9" width="12" height="3" fill="#0f172a" />
          <rect x="7" y="10" width="3" height="1" fill="#38bdf8" />
          <rect x="8" y="10" width="1" height="1" fill="#e0f2fe" />
          <rect x="14" y="10" width="3" height="1" fill="#38bdf8" />
          <rect x="15" y="10" width="1" height="1" fill="#e0f2fe" />
          {/* Vertical Nasal Guard & Breathing Grille */}
          <rect x="11" y="8" width="2" height="9" fill="#64748b" />
          <rect x="11" y="8" width="1" height="8" fill="#cbd5e1" />
          <rect x="7" y="13" width="3" height="1" fill="#334155" />
          <rect x="14" y="13" width="3" height="1" fill="#334155" />
          <rect x="7" y="15" width="3" height="1" fill="#334155" />
          <rect x="14" y="15" width="3" height="1" fill="#334155" />
          {/* Layered Shoulder Pauldrons */}
          <rect x="3" y="19" width="18" height="5" fill="#475569" />
          <rect x="3" y="19" width="18" height="1" fill="#cbd5e1" />
          <rect x="8" y="19" width="8" height="5" fill="#334155" />
          <rect x="11" y="20" width="2" height="3" fill="#f59e0b" />
        </svg>
      );
    case "mage":
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Deep Void Backdrop + Arcane Dust */}
          <rect width="24" height="24" fill="#171029" />
          <rect x="2" y="3" width="1" height="1" fill="#c084fc" />
          <rect x="20" y="5" width="1" height="1" fill="#fde047" />
          <rect x="19" y="15" width="1" height="1" fill="#a855f7" />
          {/* Hood & Cloak Dark Outline */}
          <rect x="6" y="1" width="12" height="3" fill="#090612" />
          <rect x="4" y="4" width="16" height="14" fill="#090612" />
          <rect x="2" y="18" width="20" height="6" fill="#090612" />
          {/* Amethyst Cowl + Top Highlight */}
          <rect x="7" y="2" width="10" height="3" fill="#6d28d9" />
          <rect x="7" y="2" width="10" height="1" fill="#a78bfa" />
          <rect x="5" y="5" width="14" height="12" fill="#5b21b6" />
          <rect x="5" y="5" width="14" height="1" fill="#8b5cf6" />
          {/* Hood Rune Clasp */}
          <rect x="11" y="4" width="2" height="2" fill="#facc15" />
          <rect x="11" y="4" width="1" height="1" fill="#fef08a" />
          {/* Deep Shadow Inside Hood */}
          <rect x="7" y="7" width="10" height="10" fill="#140f24" />
          <rect x="8" y="8" width="8" height="8" fill="#0b0814" />
          {/* Glowing Golden-Arcane Eyes */}
          <rect x="8" y="11" width="3" height="2" fill="#eab308" />
          <rect x="9" y="11" width="1" height="2" fill="#fef9c3" />
          <rect x="13" y="11" width="3" height="2" fill="#eab308" />
          <rect x="14" y="11" width="1" height="2" fill="#fef9c3" />
          {/* Arcane Cloak Collar & Rim */}
          <rect x="3" y="19" width="18" height="5" fill="#4c1d95" />
          <rect x="3" y="19" width="18" height="1" fill="#c084fc" />
          <rect x="10" y="20" width="4" height="4" fill="#7c3aed" />
          <rect x="11" y="21" width="2" height="2" fill="#fde047" />
        </svg>
      );
    case "creeper":
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Mossy Backdrop */}
          <rect width="24" height="24" fill="#1b3b18" />
          <rect x="1" y="2" width="3" height="2" fill="#2c6326" />
          <rect x="19" y="18" width="4" height="3" fill="#2c6326" />
          {/* Dark Outline */}
          <rect x="3" y="2" width="18" height="20" fill="#091208" />
          {/* Creeper Textured Face + Top Highlight */}
          <rect x="4" y="3" width="16" height="18" fill="#3da132" />
          <rect x="4" y="3" width="16" height="1" fill="#7de368" />
          <rect x="5" y="4" width="4" height="3" fill="#52bd44" />
          <rect x="14" y="4" width="5" height="2" fill="#2e8025" />
          <rect x="5" y="15" width="3" height="4" fill="#2e8025" />
          <rect x="16" y="14" width="3" height="5" fill="#52bd44" />
          <rect x="10" y="4" width="3" height="2" fill="#63d154" />
          {/* Classic Stepped Eyes & Mouth */}
          <rect x="6" y="7" width="4" height="4" fill="#0d120d" />
          <rect x="14" y="7" width="4" height="4" fill="#0d120d" />
          <rect x="10" y="11" width="4" height="3" fill="#0d120d" />
          <rect x="8" y="13" width="8" height="4" fill="#0d120d" />
          <rect x="8" y="17" width="2" height="3" fill="#0d120d" />
          <rect x="14" y="17" width="2" height="3" fill="#0d120d" />
        </svg>
      );
    case "enderman":
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* End Void + Purple Sparks */}
          <rect width="24" height="24" fill="#100b1c" />
          <rect x="2" y="4" width="1" height="1" fill="#d946ef" />
          <rect x="21" y="8" width="1" height="1" fill="#c084fc" />
          <rect x="3" y="19" width="1" height="1" fill="#a855f7" />
          {/* Obsidian Head Dark Outline */}
          <rect x="4" y="3" width="16" height="15" fill="#06050a" />
          <rect x="6" y="18" width="12" height="6" fill="#06050a" />
          {/* Head Base + Top Edge Sheen */}
          <rect x="5" y="4" width="14" height="13" fill="#181424" />
          <rect x="5" y="4" width="14" height="1" fill="#463866" />
          <rect x="6" y="6" width="3" height="2" fill="#231d36" />
          <rect x="15" y="14" width="3" height="2" fill="#231d36" />
          {/* Glowing Magenta Eyes */}
          <rect x="5" y="10" width="5" height="2" fill="#e879f9" />
          <rect x="7" y="10" width="2" height="2" fill="#fdf4ff" />
          <rect x="14" y="10" width="5" height="2" fill="#e879f9" />
          <rect x="15" y="10" width="2" height="2" fill="#fdf4ff" />
          {/* Slender Shoulders */}
          <rect x="7" y="19" width="10" height="5" fill="#14101f" />
          <rect x="7" y="19" width="10" height="1" fill="#32284a" />
        </svg>
      );
    case "fox":
    default:
      return (
        <svg viewBox="0 0 24 24" shapeRendering="crispEdges" className={className} aria-hidden="true">
          {/* Snowy Twilight Taiga Backdrop */}
          <rect width="24" height="24" fill="#18282b" />
          <rect x="0" y="0" width="24" height="7" fill="#22393d" />
          <rect x="2" y="2" width="1" height="1" fill="#bae6fd" opacity="0.65" />
          <rect x="20" y="4" width="1" height="1" fill="#bae6fd" opacity="0.65" />
          {/* Pointed Ears Dark Outline */}
          <rect x="3" y="1" width="5" height="6" fill="#0b0912" />
          <rect x="16" y="1" width="5" height="6" fill="#0b0912" />
          {/* Tapered Fox Head & Cheek Fluff Outline */}
          <rect x="4" y="5" width="16" height="13" fill="#0b0912" />
          <rect x="2" y="10" width="20" height="6" fill="#0b0912" />
          <rect x="6" y="18" width="12" height="6" fill="#0b0912" />
          {/* Ears: Dark Tips + Russet Outer + Cream Inner Tuft */}
          <rect x="4" y="2" width="3" height="4" fill="#c2410c" />
          <rect x="4" y="2" width="2" height="1" fill="#241610" />
          <rect x="5" y="3" width="2" height="3" fill="#fed7aa" />
          <rect x="17" y="2" width="3" height="4" fill="#c2410c" />
          <rect x="18" y="2" width="2" height="1" fill="#241610" />
          <rect x="17" y="3" width="2" height="3" fill="#fed7aa" />
          {/* Rich 3-Tone Fur Crown & Side Cheek Fluff */}
          <rect x="5" y="6" width="14" height="7" fill="#f97316" />
          <rect x="5" y="6" width="14" height="1" fill="#fdba74" />
          <rect x="3" y="11" width="18" height="3" fill="#ea580c" />
          <rect x="5" y="10" width="14" height="3" fill="#f97316" />
          {/* Expressive Eyes with Amber Ring & White Sparkle */}
          <rect x="6" y="10" width="3" height="2" fill="#451a03" />
          <rect x="7" y="10" width="2" height="2" fill="#09090b" />
          <rect x="7" y="10" width="1" height="1" fill="#ffffff" />
          <rect x="15" y="10" width="3" height="2" fill="#451a03" />
          <rect x="15" y="10" width="2" height="2" fill="#09090b" />
          <rect x="16" y="10" width="1" height="1" fill="#ffffff" />
          {/* Tapered Snow-White Cheeks & Snout */}
          <rect x="3" y="13" width="6" height="2" fill="#fff7ed" />
          <rect x="15" y="13" width="6" height="2" fill="#fff7ed" />
          <rect x="5" y="15" width="14" height="2" fill="#f3eee8" />
          <rect x="9" y="12" width="6" height="5" fill="#fff7ed" />
          <rect x="10" y="12" width="4" height="1" fill="#fed7aa" />
          {/* Small Compact Dark Nose + Top Sheen */}
          <rect x="10" y="14" width="4" height="2" fill="#18181b" />
          <rect x="11" y="14" width="2" height="1" fill="#52525b" />
          {/* Chest & White Collar Bib */}
          <rect x="7" y="19" width="10" height="5" fill="#ea580c" />
          <rect x="9" y="18" width="6" height="6" fill="#fff7ed" />
          <rect x="10" y="19" width="4" height="1" fill="#ffffff" />
        </svg>
      );
  }
};

export const FrameSwatch: React.FC<{ frameId: string; className?: string }> = ({
  frameId,
  className = "w-5 h-5"
}) => {
  const frame = AVATAR_FRAMES.find((f) => f.id === frameId) || AVATAR_FRAMES[0];
  return (
    <span
      className={`${className} shrink-0 p-[2px] rounded-[3px] inline-flex items-center justify-center ${frame.frameClass}`}
      aria-hidden="true"
    >
      <span className="w-full h-full bg-[#13101d] rounded-[1px] border border-white/25 block" />
    </span>
  );
};

interface UserAvatarProps {
  avatarId?: string;
  customAvatarDataUrl?: string;
  frameId?: string;
  alt: string;
  className?: string;
}

export const UserAvatar: React.FC<UserAvatarProps> = ({
  avatarId = "empty",
  customAvatarDataUrl,
  frameId = "main",
  alt,
  className = "w-10 h-10"
}) => {
  const frame = AVATAR_FRAMES.find((f) => f.id === frameId) || AVATAR_FRAMES[0];

  return (
    <div
      className={`${className} shrink-0 p-[3px] rounded-[5px] ${frame.frameClass} transition-all duration-200 flex items-center justify-center`}
    >
      <div className="w-full h-full bg-[#14111f] border border-white/20 overflow-hidden rounded-[2px] flex items-center justify-center">
        {customAvatarDataUrl ? (
          <img src={customAvatarDataUrl} alt={alt} className="w-full h-full object-cover" />
        ) : (
          <PixelAvatarPortrait avatarId={avatarId} className="w-full h-full" />
        )}
      </div>
    </div>
  );
};
