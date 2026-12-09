import React from "react";

interface IconProps {
  className?: string;
}

export const GrassBlockIcon: React.FC<IconProps> = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="1" width="12" height="5" fill="#59b842" />
    <rect x="4" y="2" width="4" height="2" fill="#77d65c" />
    <rect x="9" y="3" width="3" height="2" fill="#469633" />
    <rect x="2" y="5" width="12" height="2" fill="#499836" />
    <rect x="4" y="6" width="2" height="2" fill="#59b842" />
    <rect x="10" y="6" width="3" height="2" fill="#59b842" />
    <rect x="2" y="7" width="12" height="8" fill="#825736" />
    <rect x="3" y="8" width="3" height="2" fill="#6b4428" />
    <rect x="9" y="10" width="3" height="2" fill="#9a6943" />
    <rect x="4" y="12" width="4" height="2" fill="#6b4428" />
  </svg>
);

export const ChestIcon: React.FC<IconProps> = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="1" y="2" width="14" height="12" fill="#23160d" />
    <rect x="2" y="3" width="12" height="10" fill="#a86d31" />
    <rect x="2" y="7" width="12" height="1" fill="#23160d" />
    <rect x="3" y="4" width="10" height="2" fill="#c78742" />
    <rect x="3" y="9" width="10" height="3" fill="#8f5823" />
    <rect x="7" y="6" width="2" height="3" fill="#e5e7eb" />
    <rect x="7" y="7" width="2" height="1" fill="#9ca3af" />
  </svg>
);

export const PickaxeIcon: React.FC<IconProps> = ({ className = "w-6 h-6" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="4" y="2" width="7" height="2" fill="#38bdf8" />
    <rect x="9" y="3" width="4" height="2" fill="#7dd3fc" />
    <rect x="11" y="5" width="2" height="5" fill="#0ea5e9" />
    <rect x="9" y="5" width="2" height="2" fill="#7c4f2b" />
    <rect x="7" y="7" width="2" height="2" fill="#7c4f2b" />
    <rect x="5" y="9" width="2" height="2" fill="#613d20" />
    <rect x="3" y="11" width="2" height="2" fill="#613d20" />
    <rect x="2" y="12" width="2" height="2" fill="#462b16" />
  </svg>
);

export const HomeIcon: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="7" y="1" width="2" height="2" fill="#b45309" />
    <rect x="5" y="3" width="6" height="2" fill="#d97706" />
    <rect x="3" y="5" width="10" height="2" fill="#b45309" />
    <rect x="2" y="7" width="12" height="7" fill="#d6c29f" />
    <rect x="6" y="9" width="4" height="5" fill="#78350f" />
    <rect x="3" y="9" width="2" height="2" fill="#38bdf8" />
    <rect x="11" y="9" width="2" height="2" fill="#38bdf8" />
  </svg>
);

export const GlobeBlockIcon: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="2" width="12" height="12" fill="#1d6fd6" />
    <rect x="3" y="3" width="5" height="4" fill="#52bc48" />
    <rect x="9" y="5" width="4" height="5" fill="#52bc48" />
    <rect x="4" y="9" width="4" height="3" fill="#469633" />
    <rect x="2" y="2" width="12" height="1" fill="#60a5fa" />
  </svg>
);

export const PinBlockIcon: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="5" y="2" width="6" height="6" fill="#ef4444" />
    <rect x="6" y="3" width="4" height="4" fill="#f87171" />
    <rect x="7" y="4" width="2" height="2" fill="#ffffff" />
    <rect x="7" y="8" width="2" height="6" fill="#9ca3af" />
  </svg>
);

export const ScrollIcon: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="3" y="2" width="10" height="12" fill="#e5d5b0" />
    <rect x="2" y="2" width="12" height="2" fill="#c2a670" />
    <rect x="2" y="12" width="12" height="2" fill="#c2a670" />
    <rect x="5" y="6" width="6" height="1" fill="#6b4c2a" />
    <rect x="5" y="8" width="6" height="1" fill="#6b4c2a" />
    <rect x="5" y="10" width="4" height="1" fill="#6b4c2a" />
  </svg>
);

export const PuzzleModIcon: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="3" width="12" height="10" fill="#7c3aed" />
    <rect x="6" y="1" width="4" height="2" fill="#a855f7" />
    <rect x="13" y="6" width="2" height="4" fill="#a855f7" />
    <rect x="4" y="5" width="6" height="6" fill="#c084fc" />
  </svg>
);

export const EnchantCubeIcon: React.FC<IconProps> = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="2" width="12" height="12" fill="#2e1b4d" />
    <rect x="3" y="3" width="10" height="3" fill="#dc2626" />
    <rect x="4" y="7" width="8" height="6" fill="#4c1d95" />
    <rect x="5" y="8" width="6" height="4" fill="#38bdf8" />
    <rect x="7" y="9" width="2" height="2" fill="#fde047" />
  </svg>
);

export const PaletteIcon: React.FC<IconProps> = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="3" y="3" width="10" height="10" fill="#a855f7" />
    <rect x="4" y="4" width="3" height="3" fill="#ef4444" />
    <rect x="9" y="4" width="3" height="3" fill="#22c55e" />
    <rect x="4" y="9" width="3" height="3" fill="#facc15" />
    <rect x="9" y="9" width="3" height="3" fill="#38bdf8" />
  </svg>
);

export const GearIcon: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="6" y="1" width="4" height="14" fill="#9ca3af" />
    <rect x="1" y="6" width="14" height="4" fill="#9ca3af" />
    <rect x="3" y="3" width="10" height="10" fill="#cbd5e1" />
    <rect x="6" y="6" width="4" height="4" fill="#1e1b2e" />
  </svg>
);

export const ExportBoxIcon: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="7" width="12" height="7" fill="#8b5a2b" />
    <rect x="3" y="8" width="10" height="5" fill="#b7793c" />
    <rect x="7" y="2" width="2" height="6" fill="#4ade80" />
    <rect x="5" y="4" width="6" height="2" fill="#4ade80" />
  </svg>
);

export const BellIcon: React.FC<IconProps> = ({ className = "w-5 h-5" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="6" y="2" width="4" height="2" fill="#facc15" />
    <rect x="4" y="4" width="8" height="6" fill="#eab308" />
    <rect x="3" y="10" width="10" height="2" fill="#ca8a04" />
    <rect x="7" y="12" width="2" height="2" fill="#fde047" />
  </svg>
);

export const MusicNoteIcon: React.FC<IconProps> = ({ className = "w-4 h-4" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="6" y="2" width="6" height="2" fill="#a855f7" />
    <rect x="6" y="4" width="2" height="8" fill="#c084fc" />
    <rect x="10" y="4" width="2" height="7" fill="#c084fc" />
    <rect x="3" y="10" width="5" height="4" fill="#e879f9" />
    <rect x="8" y="9" width="4" height="4" fill="#e879f9" />
  </svg>
);

export const BannerIcon: React.FC<IconProps> = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="7" y="1" width="2" height="14" fill="#78350f" />
    <rect x="4" y="2" width="8" height="9" fill="#a855f7" />
    <rect x="5" y="4" width="6" height="5" fill="#e9d5ff" />
  </svg>
);

export const FriendsIcon: React.FC<IconProps> = ({ className = "w-8 h-8" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="3" width="5" height="5" fill="#38bdf8" />
    <rect x="9" y="3" width="5" height="5" fill="#4ade80" />
    <rect x="1" y="9" width="7" height="5" fill="#0284c7" />
    <rect x="8" y="9" width="7" height="5" fill="#16a34a" />
  </svg>
);

export const PortalIcon: React.FC<IconProps> = ({ className = "w-7 h-7" }) => (
  <svg viewBox="0 0 16 16" shapeRendering="crispEdges" className={className} aria-hidden="true">
    <rect x="2" y="1" width="12" height="14" fill="#1f162e" />
    <rect x="4" y="3" width="8" height="10" fill="#9333ea" />
    <rect x="5" y="4" width="6" height="8" fill="#c084fc" />
    <rect x="6" y="6" width="4" height="4" fill="#f3e8ff" />
  </svg>
);
