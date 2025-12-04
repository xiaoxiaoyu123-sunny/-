import { Card, Suit, HandType, HandResult } from '../types';

export const VALUES = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14];
export const SUITS = [Suit.Spades, Suit.Hearts, Suit.Clubs, Suit.Diamonds];

export const createDeck = (): Card[] => {
  const deck: Card[] = [];
  SUITS.forEach((suit) => {
    VALUES.forEach((value) => {
      deck.push({
        suit,
        value,
        id: `${suit}-${value}`,
      });
    });
  });
  return deck;
};

export const shuffleDeck = (deck: Card[]): Card[] => {
  const newDeck = [...deck];
  for (let i = newDeck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [newDeck[i], newDeck[j]] = [newDeck[j], newDeck[i]];
  }
  return newDeck;
};

// Helper to sort cards descending
const sortCards = (cards: Card[]) => [...cards].sort((a, b) => b.value - a.value);

export const getCardLabel = (value: number): string => {
  if (value <= 10) return value.toString();
  if (value === 11) return 'J';
  if (value === 12) return 'Q';
  if (value === 13) return 'K';
  if (value === 14) return 'A';
  return '?';
};

export const evaluateHand = (cards: Card[]): HandResult => {
  if (cards.length !== 3) {
    throw new Error("Hand must have exactly 3 cards");
  }

  const sorted = sortCards(cards);
  const v0 = sorted[0].value;
  const v1 = sorted[1].value;
  const v2 = sorted[2].value;

  const isFlush = cards.every((c) => c.suit === cards[0].suit);
  
  // Check Straight
  // Standard straight: 4-3-2. Special case: A-3-2 (Value 14, 3, 2)
  let isStraight = (v0 === v1 + 1 && v1 === v2 + 1);
  if (!isStraight && v0 === 14 && v1 === 3 && v2 === 2) {
    isStraight = true; // A-2-3 Straight
  }

  // 1. Leopard (Three of a Kind)
  if (v0 === v1 && v1 === v2) {
    return {
      type: HandType.Leopard,
      score: 6000000 + v0,
      description: `豹子 (${getCardLabel(v0)})`,
    };
  }

  // 2. Straight Flush
  if (isFlush && isStraight) {
    // Handle A-2-3 (Low straight flush)
    const highCard = (v0 === 14 && v1 === 3) ? 3 : v0;
    return {
      type: HandType.StraightFlush,
      score: 5000000 + highCard,
      description: "同花顺",
    };
  }

  // 3. Flush
  if (isFlush) {
    return {
      type: HandType.Flush,
      score: 4000000 + v0 * 10000 + v1 * 100 + v2,
      description: "金花 (同花)",
    };
  }

  // 4. Straight
  if (isStraight) {
     // Handle A-2-3
    const highCard = (v0 === 14 && v1 === 3) ? 3 : v0;
    return {
      type: HandType.Straight,
      score: 3000000 + highCard,
      description: "顺子",
    };
  }

  // 5. Pair
  if (v0 === v1 || v1 === v2 || v0 === v2) {
    let pairValue = 0;
    let kicker = 0;
    if (v0 === v1) { pairValue = v0; kicker = v2; }
    else if (v1 === v2) { pairValue = v1; kicker = v0; }
    else { pairValue = v0; kicker = v1; }

    return {
      type: HandType.Pair,
      score: 2000000 + pairValue * 10000 + kicker,
      description: `对子 (${getCardLabel(pairValue)})`,
    };
  }

  // 6. High Card
  return {
    type: HandType.HighCard,
    score: 1000000 + v0 * 10000 + v1 * 100 + v2,
    description: `单张 ${getCardLabel(v0)}`,
  };
};