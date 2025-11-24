export interface ImageData {
  base64: string;
  mimeType: string;
}

export enum MarketingMedium {
  T_SHIRT = 'T-Shirt',
  MUG = 'Coffee Mug',
  BILLBOARD = 'Urban Billboard',
  TOTE_BAG = 'Canvas Tote Bag',
  MAGAZINE = 'Magazine Spread',
  CUSTOM = 'Custom Scenario',
}

export interface GeneratedResult {
  id: string;
  medium: string;
  imageUrl: string | null;
  loading: boolean;
  error: string | null;
  timestamp: number;
}

export interface GenerationConfig {
  stylingPrompt: string;
  selectedMediums: MarketingMedium[];
  customMediumPrompt?: string;
}