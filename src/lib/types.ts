export type Post = {
  id: number;
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  date: string;
  modified: string;
  categories: string[];
  image: string;
};

export type NeighborGift = { name: string; img: string; desc: string };
export type Neighbor = {
  slug: string;
  name: string;
  icon: string;
  planet: string;
  isNew: boolean;
  isNpc: boolean;
  isLegendary: boolean;
  splash?: string;
  role?: string;
  birthdayText?: string;
  galaxyName?: string;
  furnitureSet?: string;
  loves?: NeighborGift[];
  likes?: string[];
  dislikes?: string[];
  content: string;
  image: string;
};

export type TierPop = {
  name: string;
  slug: string;
  icon: string;
  planet: string;
  votes: number;
};

export type TierItem = { name: string; slug: string; icon: string; planet: string };
export type TierGroup = { tier: string; items: TierItem[] };

export type CollectionItem = { id: string; img: string; cells: string[] };
export type CollectionSection = { name: string; items: CollectionItem[] };
export type Collection = {
  slug: string;
  columns: string[];
  sections: CollectionSection[];
  total: number;
  title: string;
  description: string;
  icon: string;
  color: string;
};

export type Promo = {
  code: string;
  expiry: string;
  expired: boolean;
  rewards: { name: string; img: string }[];
};

export type Update = {
  version: string;
  title: string;
  date: string;
  href: string;
  image: string;
  cls: string;
};

export type GiftItem = { name: string; img: string; desc: string };
export type GiftSection = { label: string; items: GiftItem[] };
export type Gift = {
  slug: string;
  name: string;
  icon: string;
  planet: string;
  checkId: string;
  sections: GiftSection[];
};

export type Birthday = {
  name: string;
  slug: string;
  icon: string;
  planet: string;
  dateText: string;
  day: number;
  month: number;
};

export type DailyTask = { id: string; category: string; title: string; description: string };
export type ChecklistCard = { id: string; name: string; trust: string; image: string };

export type MapNeighbor = { id: string; name: string; image: string; url: string };
export type MapItem = { id: string; name: string; image: string; description?: string };
export type MapIsland = {
  id: string;
  name: string;
  image?: string;
  markerImage?: string;
  x: number;
  y: number;
  labelPosition?: string;
  showLabel?: boolean;
  description?: string;
  starCount?: number;
  starImage?: string;
  collections?: Record<string, MapItem[]>;
  puzzle?: { id?: string; image?: string; images?: string[]; text?: string; prompt?: string; solution?: string };
};
export type MapMarker = {
  id: string;
  type: string;
  x: number;
  y: number;
  icon?: string;
  iconSize?: number;
  text?: string;
  transitionZoneId?: string;
};
export type MapZone = {
  id: string;
  name: string;
  mapImage?: string;
  description?: string;
  neighbors?: MapNeighbor[];
  islands?: MapIsland[];
  markers?: MapMarker[];
};
export type MapData = {
  zones: MapZone[];
  collectionMeta: Record<string, { title?: string; icon?: string }>;
  settings?: Record<string, unknown>;
};

export type Galaxy = {
  slug: string;
  planet: string;
  title: string;
  icon: string;
  color: string;
  content: string;
  excerpt: string;
  image: string;
  neighbors: string[];
};

export type InfoPage = {
  slug: string;
  title: string;
  excerpt: string;
  content: string;
  image: string;
  modified: string;
};
