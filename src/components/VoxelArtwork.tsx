import type { CrateId, RankId } from '../data/storeCatalog';

export function MinecraftHeadAvatar({
  skinPrimary = '#F2C199',
  skinHair = '#451A03',
  skinEye = '#1E293B',
  size = 44,
}: {
  skinPrimary?: string;
  skinHair?: string;
  skinEye?: string;
  size?: number;
}) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 8 8"
      shapeRendering="crispEdges"
      className="rounded-md border border-black/10 shrink-0"
      aria-hidden="true"
    >
      <rect width="8" height="8" fill={skinPrimary} />
      {/* Hair top */}
      <rect x="0" y="0" width="8" height="2" fill={skinHair} />
      <rect x="0" y="2" width="1" height="1" fill={skinHair} />
      <rect x="7" y="2" width="1" height="1" fill={skinHair} />
      {/* Eyes */}
      <rect x="1" y="4" width="1" height="1" fill="#FFFFFF" />
      <rect x="2" y="4" width="1" height="1" fill={skinEye} />
      <rect x="5" y="4" width="1" height="1" fill={skinEye} />
      <rect x="6" y="4" width="1" height="1" fill="#FFFFFF" />
      {/* Nose & mouth shading */}
      <rect x="3" y="5" width="2" height="1" fill="#D99B72" />
      <rect x="2" y="6" width="4" height="1" fill="#B87A56" />
      <rect x="3" y="7" width="2" height="1" fill="#8C5338" />
    </svg>
  );
}

export function VoxelRankArt({ rankId }: { rankId: RankId }) {
  const palette: Record<
    RankId,
    { outer: string; main: string; light: string; core: string; label: string }
  > = {
    elite: {
      outer: '#065F46',
      main: '#10B981',
      light: '#6EE7B7',
      core: '#ECFDF5',
      label: 'Elite Rank Voxel Shield',
    },
    master: {
      outer: '#7F1D1D',
      main: '#EF4444',
      light: '#FCA5A5',
      core: '#FEF2F2',
      label: 'Master Rank Voxel Emblem',
    },
    legend: {
      outer: '#92400E',
      main: '#F59E0B',
      light: '#FDE68A',
      core: '#FFFBEB',
      label: 'Legend Rank Voxel Crown',
    },
  };

  const c = palette[rankId];

  if (rankId === 'elite') {
    return (
      <svg
        viewBox="0 0 120 110"
        className="h-28 w-28"
        role="img"
        aria-label={c.label}
        shapeRendering="crispEdges"
      >
        <path
          d="M28 16 H92 V58 H84 V72 H76 V84 H66 V94 H54 V84 H44 V72 H36 V58 H28 Z"
          fill="#1E293B"
        />
        <path
          d="M34 22 H86 V56 H78 V68 H70 V78 H60 V86 H50 V78 H42 V68 H34 Z"
          fill={c.main}
        />
        <rect x="40" y="28" width="40" height="8" fill={c.light} />
        <rect x="52" y="38" width="16" height="24" fill={c.core} />
        <rect x="46" y="44" width="28" height="12" fill={c.core} />
        <rect x="56" y="46" width="8" height="8" fill={c.outer} />
      </svg>
    );
  }

  if (rankId === 'master') {
    return (
      <svg
        viewBox="0 0 120 110"
        className="h-28 w-28"
        role="img"
        aria-label={c.label}
        shapeRendering="crispEdges"
      >
        {/* Crossed Pixel Blades */}
        <polygon points="22,82 30,90 88,32 80,24" fill="#334155" />
        <polygon points="98,82 90,90 32,32 40,24" fill="#475569" />
        {/* Center Crest */}
        <path
          d="M34 24 H86 V64 H76 V78 H64 V88 H56 V78 H44 V64 H34 Z"
          fill="#1E293B"
        />
        <path
          d="M40 30 H80 V60 H70 V72 H60 V80 H50 V72 H40 Z"
          fill={c.main}
        />
        <rect x="46" y="34" width="28" height="8" fill={c.light} />
        <rect x="52" y="44" width="16" height="18" fill={c.core} />
        <rect x="56" y="48" width="8" height="10" fill={c.outer} />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 120 110"
      className="h-28 w-28"
      role="img"
      aria-label={c.label}
      shapeRendering="crispEdges"
    >
      {/* Voxel Crown */}
      <path
        d="M18 32 H30 V44 H42 V28 H52 V18 H68 V28 H78 V44 H90 V32 H102 V84 H18 Z"
        fill="#1E293B"
      />
      <path
        d="M24 38 H32 V50 H46 V34 H54 V24 H66 V34 H74 V50 H88 V38 H96 V78 H24 Z"
        fill={c.main}
      />
      <rect x="54" y="26" width="12" height="10" fill={c.light} />
      <rect x="24" y="66" width="72" height="12" fill={c.outer} />
      <rect x="52" y="46" width="16" height="16" fill={c.core} />
      <rect x="34" y="68" width="8" height="8" fill="#EF4444" />
      <rect x="56" y="68" width="8" height="8" fill="#38BDF8" />
      <rect x="78" y="68" width="8" height="8" fill="#10B981" />
    </svg>
  );
}

export function VoxelCrateKeyArt({ crateId }: { crateId: CrateId }) {
  const styles: Record<
    CrateId,
    { blade: string; bladeShadow: string; gem: string; gemLight: string; label: string }
  > = {
    'og-crate': {
      blade: '#F59E0B',
      bladeShadow: '#B45309',
      gem: '#FEF08A',
      gemLight: '#FFFFFF',
      label: 'OG Crate Gold Voxel Key',
    },
    'gear-crate': {
      blade: '#94A3B8',
      bladeShadow: '#475569',
      gem: '#EF4444',
      gemLight: '#FCA5A5',
      label: 'Gear Crate Forged Steel Voxel Key',
    },
    'vip-crate': {
      blade: '#10B981',
      bladeShadow: '#047857',
      gem: '#6EE7B7',
      gemLight: '#ECFDF5',
      label: 'VIP Crate Emerald Voxel Key',
    },
    'winter-crate': {
      blade: '#38BDF8',
      bladeShadow: '#0284C7',
      gem: '#E0F2FE',
      gemLight: '#FFFFFF',
      label: 'Winter Crate Glacial Voxel Key',
    },
  };

  const s = styles[crateId];

  return (
    <svg
      viewBox="0 0 120 110"
      className="h-28 w-28"
      role="img"
      aria-label={s.label}
      shapeRendering="crispEdges"
    >
      {/* Diagonal Minecraft Voxel Key Silhouette (matching MinePeak voxel keys) */}
      {/* Dark Pixel Outline */}
      <path
        d="M66 12 H96 V20 H104 V50 H96 V58 H74 V66 H66 V74 H58 V82 H50 V90 H42 V98 H22 V90 H14 V78 H22 V70 H30 V62 H38 V54 H46 V46 H54 V38 H60 V20 H66 Z"
        fill="#1E293B"
      />
      {/* Key Bow (Head) */}
      <rect x="68" y="18" width="26" height="30" fill={s.bladeShadow} />
      <rect x="72" y="22" width="22" height="22" fill={s.blade} />
      {/* Center Gem */}
      <rect x="76" y="26" width="14" height="14" fill={s.gem} />
      <rect x="78" y="28" width="6" height="6" fill={s.gemLight} />
      {/* Shaft */}
      <rect x="56" y="44" width="12" height="10" fill={s.blade} />
      <rect x="48" y="52" width="12" height="10" fill={s.blade} />
      <rect x="40" y="60" width="12" height="10" fill={s.blade} />
      <rect x="32" y="68" width="12" height="10" fill={s.blade} />
      <rect x="24" y="76" width="12" height="14" fill={s.bladeShadow} />
      {/* Key Teeth */}
      <rect x="36" y="82" width="10" height="10" fill={s.blade} />
      <rect x="46" y="74" width="8" height="8" fill={s.bladeShadow} />
    </svg>
  );
}
