// Sheep personality types
export type SheepPersonality = 'timid' | 'aggressive' | 'greedy' | 'curious' | 'stubborn' | 'gentle';

// Sheep breed definitions
export type SheepBreed = 'sunite' | 'wuzhumuqin' | 'chahaer';

export interface SheepConfig {
  name: string;
  baseWeight: number;
  growthRate: number;
  woolQuality: number;
  wanderRange: number;
  returnRate: number;
  pricePerKg: number;
  fleeInstinctBase: number;
}

export const SHEEP_CONFIG: Record<SheepBreed, SheepConfig> = {
  sunite: {
    name: '苏尼特羊',
    baseWeight: 35,
    growthRate: 0.3,
    woolQuality: 0.7,
    wanderRange: 150,
    returnRate: 0.4,
    pricePerKg: 18,
    fleeInstinctBase: 0.6,
  },
  wuzhumuqin: {
    name: '乌珠穆沁羊',
    baseWeight: 40,
    growthRate: 0.25,
    woolQuality: 0.6,
    wanderRange: 120,
    returnRate: 0.55,
    pricePerKg: 16,
    fleeInstinctBase: 0.4,
  },
  chahaer: {
    name: '察哈尔羊',
    baseWeight: 30,
    growthRate: 0.35,
    woolQuality: 0.8,
    wanderRange: 100,
    returnRate: 0.6,
    pricePerKg: 14,
    fleeInstinctBase: 0.3,
  },
};

// Personality effects on gameplay
export const PERSONALITY_EFFECTS: Record<SheepPersonality, {
  scareFactor: number;
  followStrength: number;
  wanderTendency: number;
}> = {
  timid:      { scareFactor: 1.5, followStrength: 0.6, wanderTendency: 0.3 },
  aggressive: { scareFactor: 0.5, followStrength: 0.4, wanderTendency: 0.8 },
  greedy:     { scareFactor: 0.8, followStrength: 0.5, wanderTendency: 0.7 },
  curious:    { scareFactor: 0.9, followStrength: 0.7, wanderTendency: 0.9 },
  stubborn:   { scareFactor: 0.7, followStrength: 0.3, wanderTendency: 0.6 },
  gentle:     { scareFactor: 0.4, followStrength: 0.9, wanderTendency: 0.2 },
};
