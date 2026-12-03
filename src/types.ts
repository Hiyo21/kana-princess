export type KanaMode = 'hira' | 'kata' | 'mixed';
export type PairCount = 4 | 6 | 8;
export type BackTheme = 'princess' | 'dessert' | 'jewel' | 'star';
export type AudioMode = 'tts' | 'recorded';
export type Slot = 'dress' | 'crown' | 'shoes' | 'necklace' | 'wand';
export type Screen = 'home' | 'princess' | 'setup' | 'game' | 'celebrate' | 'settings';

export type Outfit = Partial<Record<Slot, string>>;

export type ProfileSettings = {
  mode: KanaMode;
  pairs: PairCount;
  rows: string[];
  cardBack: BackTheme;
};

export type Profile = {
  id: string;
  name: string;
  color: string;
  princessId: string | null;
  unlocked: string[];
  outfit: Outfit;
  lastSlot: Slot | null;
  settings: ProfileSettings;
};

export type Store = {
  version: 1;
  soundOn: boolean;
  audioMode: AudioMode;
  defaultRows: string[];
  profiles: Profile[];
};

export type RewardResult = {
  itemName: string | null;
  allUnlocked: boolean;
};
