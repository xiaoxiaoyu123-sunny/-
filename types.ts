export enum Suit {
  Spades = '♠',
  Hearts = '♥',
  Clubs = '♣',
  Diamonds = '♦',
}

export enum HandType {
  HighCard = 0,
  Pair = 1,
  Straight = 2,
  Flush = 3,
  StraightFlush = 4,
  Leopard = 5, // Three of a kind
}

export interface Card {
  suit: Suit;
  value: number; // 2-14 (14 is Ace)
  id: string;
}

export interface HandResult {
  type: HandType;
  score: number; // For detailed comparison
  description: string;
}

export interface Player {
  id: number;
  name: string;
  isHuman: boolean;
  hand: Card[];
  isWinner: boolean;
  handResult?: HandResult;
  chips: number;
}

export enum GameStage {
  Setup = 'setup',
  Dealing = 'dealing',
  Playing = 'playing',
  Revealed = 'revealed',
}

export enum GameMode {
  SinglePlayer = 'single',
  LocalMultiplayer = 'local',
}