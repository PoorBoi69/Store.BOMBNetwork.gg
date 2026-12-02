export type RankId = 'elite' | 'master' | 'legend';
export type CrateId = 'og-crate' | 'gear-crate' | 'vip-crate' | 'winter-crate';
export type BundleSize = 1 | 3 | 5 | 10;
export type StoreCategory = 'home' | 'ranks' | 'upgrades' | 'crates-boxpvp' | 'rules';

export interface RankProduct {
  id: RankId;
  kind: 'rank';
  name: string;
  realm: 'BoxPVP';
  durationLabel: string;
  price: number;
  chatTag: string;
  accentHex: string;
  summary: string;
  highlights: string[];
  kitContents: string[];
  commands: string[];
  stats: {
    sethomes: number;
    vaultRows: number;
    mineBoost: string;
    kitCooldown: string;
    queuePriority: string;
  };
}

export interface RankUpgradeProduct {
  id: string;
  fromRank: RankId;
  toRank: RankId;
  name: string;
  realm: 'BoxPVP';
  price: number;
  summary: string;
}

export interface CrateDropItem {
  name: string;
  rarity: 'Common' | 'Rare' | 'Epic' | 'Mythic';
  chance: string;
}

export interface CrateProduct {
  id: CrateId;
  kind: 'crate';
  name: string;
  realm: 'BoxPVP';
  limitedLabel?: string;
  basePrice: number;
  accentHex: string;
  summary: string;
  drops: CrateDropItem[];
}

export interface RecentPayment {
  id: string;
  username: string;
  itemName: string;
  skinPrimary: string;
  skinHair: string;
  skinEye: string;
}

export interface ComparisonRow {
  feature: string;
  elite: string;
  master: string;
  legend: string;
}

export interface FaqEntry {
  id: string;
  question: string;
  answer: string;
}

export const SERVER_IP = 'BombNetwork.mcsh.gg';
export const DISCORD_INVITE = 'discord.gg/knmm3JDeH';
export const DISCORD_URL = 'https://discord.gg/knmm3JDeH';
export const BUNDLE_OPTIONS: readonly BundleSize[] = [1, 3, 5, 10];

export const RANKS: readonly RankProduct[] = [
  {
    id: 'elite',
    kind: 'rank',
    name: 'Elite',
    realm: 'BoxPVP',
    durationLabel: 'Permanent Rank',
    price: 0.18,
    chatTag: '[Elite]',
    accentHex: '#10B981',
    summary: 'Permanent BoxPVP rank with [Elite] tag, +15% mine haste, and 1 Player Vault.',
    highlights: [
      'Exclusive [Elite] BoxPVP chat tag',
      '1 Player Vault (/pv 1)',
      '+15% BoxPVP Mine Haste bonus',
      '/kit elite starter combat gear',
    ],
    kitContents: [
      'Elite Combat Armor Set & Sword',
      'Efficiency IV Unbreaking III Diamond Pickaxe',
      '16x Steak & 2x Golden Apples',
    ],
    commands: ['/kit elite', '/pv 1'],
    stats: {
      sethomes: 0,
      vaultRows: 1,
      mineBoost: '+15%',
      kitCooldown: '',
      queuePriority: '',
    },
  },
  {
    id: 'master',
    kind: 'rank',
    name: 'Master',
    realm: 'BoxPVP',
    durationLabel: 'Permanent Rank',
    price: 19.99,
    chatTag: '[Master]',
    accentHex: '#EF4444',
    summary: 'Upgraded [Master] rank with +30% mine haste and 2 Player Vaults.',
    highlights: [
      'Exclusive [Master] BoxPVP chat tag',
      '2 Player Vaults (/pv 1-2)',
      '+30% BoxPVP Mine Haste bonus',
      '/kit master upgraded combat kit',
    ],
    kitContents: [
      'Master Combat Armor Set & Fire Aspect Sword',
      'Efficiency V Fortune III Diamond Pickaxe',
      '32x Golden Carrots & 4x Golden Apples',
    ],
    commands: ['/kit master', '/pv 1-2'],
    stats: {
      sethomes: 0,
      vaultRows: 2,
      mineBoost: '+30%',
      kitCooldown: '',
      queuePriority: '',
    },
  },
  {
    id: 'legend',
    kind: 'rank',
    name: 'Legend',
    realm: 'BoxPVP',
    durationLabel: 'Permanent Rank',
    price: 34.99,
    chatTag: '[Legend]',
    accentHex: '#F59E0B',
    summary: 'Top-tier [Legend] rank with Totem of Undying, +50% mine haste, and 3 Player Vaults.',
    highlights: [
      'Exclusive [Legend] BoxPVP chat tag',
      '3 Player Vaults (/pv 1-3)',
      '+50% BoxPVP Mine Haste bonus',
      '/kit legend full combat kit + Totem of Undying',
    ],
    kitContents: [
      'Legend Combat Armor Set & Sharpness V Sword',
      '1x Totem of Undying & 8x Golden Apples',
      'Efficiency VI Fortune IV Netherite Pickaxe',
    ],
    commands: ['/kit legend', '/pv 1-3'],
    stats: {
      sethomes: 0,
      vaultRows: 3,
      mineBoost: '+50%',
      kitCooldown: '',
      queuePriority: '',
    },
  },
];

export const RANK_UPGRADES: readonly RankUpgradeProduct[] = [
  {
    id: 'elite-to-master',
    fromRank: 'elite',
    toRank: 'master',
    name: 'Elite -> Master',
    realm: 'BoxPVP',
    price: 19.81,
    summary: 'Upgrade your existing Elite rank to Master for the exact tier difference.',
  },
  {
    id: 'elite-to-legend',
    fromRank: 'elite',
    toRank: 'legend',
    name: 'Elite -> Legend',
    realm: 'BoxPVP',
    price: 34.81,
    summary: 'Upgrade your existing Elite rank straight to top-tier Legend on BoxPVP.',
  },
  {
    id: 'master-to-legend',
    fromRank: 'master',
    toRank: 'legend',
    name: 'Master -> Legend',
    realm: 'BoxPVP',
    price: 15.0,
    summary: 'Step up from Master to Legend with 3 Player Vaults and +50% mine haste.',
  },
];

export const CRATE_KEYS: readonly CrateProduct[] = [
  {
    id: 'og-crate',
    kind: 'crate',
    name: 'OG Crate',
    realm: 'BoxPVP',
    basePrice: 2.99,
    accentHex: '#F59E0B',
    summary: 'Classic Season 1 arena relics, OG enchanted tools, and heritage kill tags.',
    drops: [
      { name: 'OG Relic Sword (Sharpness V, Unbreaking IV)', rarity: 'Mythic', chance: '4%' },
      { name: 'Gilded Mining Pickaxe (Efficiency VI)', rarity: 'Epic', chance: '14%' },
      { name: 'OG Arena Kill Tag Scroll', rarity: 'Rare', chance: '26%' },
      { name: '16x Compressed Obsidian Blocks', rarity: 'Common', chance: '56%' },
    ],
  },
  {
    id: 'gear-crate',
    kind: 'crate',
    name: 'Gear Crate',
    realm: 'BoxPVP',
    basePrice: 3.99,
    accentHex: '#64748B',
    summary: 'Pure BoxPVP combat gear: Protection V armor pieces, totems, and PvP supplies.',
    drops: [
      { name: 'Full Forge Netherite Armor Piece (Prot V)', rarity: 'Mythic', chance: '6%' },
      { name: '2x Totems of Undying', rarity: 'Epic', chance: '18%' },
      { name: 'Sharpness V Diamond Combat Blade', rarity: 'Rare', chance: '32%' },
      { name: '12x Golden Apples + 32x Ender Pearls', rarity: 'Common', chance: '44%' },
    ],
  },
  {
    id: 'vip-crate',
    kind: 'crate',
    name: 'VIP Crate',
    realm: 'BoxPVP',
    basePrice: 5.99,
    accentHex: '#10B981',
    summary: 'Vault expansions, Fortune V tools, and rare Elite/Master rank vouchers.',
    drops: [
      { name: 'Master Rank Voucher (Tradeable)', rarity: 'Mythic', chance: '3%' },
      { name: 'VIP Emerald Pickaxe (Fortune V, Eff VI)', rarity: 'Epic', chance: '15%' },
      { name: 'Extra Player Vault Row Unlock', rarity: 'Rare', chance: '30%' },
      { name: '8x Netherite Ingots + 6x Golden Apples', rarity: 'Common', chance: '52%' },
    ],
  },
  {
    id: 'winter-crate',
    kind: 'crate',
    name: 'Winter Crate',
    realm: 'BoxPVP',
    limitedLabel: 'Limited',
    basePrice: 6.99,
    accentHex: '#0EA5E9',
    summary: 'Limited seasonal drop with Glacial Netherite armor, Frost blades, and Ice cosmetics.',
    drops: [
      { name: 'Glacial Netherite Full Set (Prot V, Thorns III)', rarity: 'Mythic', chance: '5%' },
      { name: 'Frostbite Blade (Sharpness VI, Slowness Aura)', rarity: 'Epic', chance: '15%' },
      { name: 'Winter Ice Crown & Snowflake Trail', rarity: 'Rare', chance: '28%' },
      { name: '2x VIP Crate Keys + 24x Enchanted Bottle', rarity: 'Common', chance: '52%' },
    ],
  },
];

export const RECENT_PAYMENTS: readonly RecentPayment[] = [
  { id: 'rp-1', username: 'Suli**', itemName: 'Legend Rank', skinPrimary: '#F5C49E', skinHair: '#3F2A1D', skinEye: '#1E293B' },
  { id: 'rp-2', username: 'Zaid**', itemName: '5x Winter Crate', skinPrimary: '#E2AC85', skinHair: '#18181B', skinEye: '#0284C7' },
  { id: 'rp-3', username: 'Hamz**', itemName: 'Master Rank', skinPrimary: '#F7D2B8', skinHair: '#7C2D12', skinEye: '#15803D' },
  { id: 'rp-4', username: 'Bila**', itemName: '3x VIP Crate', skinPrimary: '#DDA87F', skinHair: '#27272A', skinEye: '#334155' },
  { id: 'rp-5', username: 'Ayan**', itemName: 'Elite Rank', skinPrimary: '#F2C199', skinHair: '#451A03', skinEye: '#1D4ED8' },
];

export const COMPARISON_ROWS: readonly ComparisonRow[] = [
  { feature: 'BoxPVP Chat Tag', elite: '[Elite]', master: '[Master]', legend: '[Legend]' },
  { feature: 'Player Vaults (/pv)', elite: '1 Vault', master: '2 Vaults', legend: '3 Vaults' },
  { feature: 'Box Mine Haste', elite: '+15%', master: '+30%', legend: '+50%' },
];

export const FAQ_ENTRIES: readonly FaqEntry[] = [
  {
    id: 'delivery',
    question: 'How do I claim my ranks and crate keys after payment?',
    answer:
      'Once payment is done, create a ticket on our Discord (discord.gg/knmm3JDeH) with your Minecraft username and email receipt. You have 14 days to claim your order — otherwise we cannot confirm delivery.',
  },
  {
    id: 'no-coins',
    question: 'Why are there no Coins packages in the store?',
    answer:
      'BoxPVP progression is earned strictly inside the arena and mines. We keep the store focused exclusively on permanent Elite, Master, and Legend ranks plus OG, Gear, VIP, and Limited Winter crate keys—zero coins.',
  },
  {
    id: 'winter-limited',
    question: 'How long is the Limited Winter Crate available?',
    answer:
      'The Winter Crate is a limited seasonal release for the current BoxPVP cycle. Keys already inside your inventory or Player Vault stay usable even after the crate leaves the store.',
  },
  {
    id: 'upgrades',
    question: 'Can I upgrade from Elite to Master or Legend later?',
    answer:
      'Yes. Use the Rank Upgrades category in the sidebar to upgrade from Elite to Master, Elite to Legend, or Master to Legend by paying only the tier difference.',
  },
];

export const SERVER_RULES: readonly { title: string; detail: string }[] = [
  {
    title: '1. Fair Combat & Zero Unfair Modifications',
    detail: 'Auto-clickers, kill-aura, reach, crystal macros, or modified clients result in a permanent BoxPVP ban.',
  },
  {
    title: '2. No Real-World Trading or Chargebacks',
    detail: 'All ranks and crate keys are final. Chargebacks or PayPal disputes lead to automatic network suspension.',
  },
  {
    title: '3. Respectful Arena Chat',
    detail: 'Keep competition fierce inside the BoxPVP pit without harassment, doxxing, or spam.',
  },
];
