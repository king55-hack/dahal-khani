import { describe, expect, it } from 'vitest';
import { isRed, sortHand, SUITS } from './cards';
import type { Card, Suit } from './types';

const hand = (suits: Suit[]): Card[] => suits.map((suit, i) => ({ suit, rank: i % 2 ? 9 : 5 }));
const suitRuns = (cards: Card[]): Suit[] =>
  cards.map((c) => c.suit).filter((s, i, all) => s !== all[i - 1]);

/** Every non-empty set of suits a hand can hold. */
const holdings: Suit[][] = Array.from({ length: 15 }, (_, i) => SUITS.filter((_, bit) => (i + 1) & (1 << bit)));

describe('sortHand', () => {
  it('puts trump leftmost and alternates the colours after it', () => {
    for (const trump of SUITS) {
      const order = suitRuns(sortHand(hand([...SUITS, ...SUITS]), trump));
      expect(order[0]).toBe(trump);
      expect(order).toHaveLength(4);
      order.slice(1).forEach((s, i) => expect(isRed(s)).not.toBe(isRed(order[i])));
    }
  });

  it('never puts one colour side by side when the hand allows otherwise', () => {
    for (const held of holdings) {
      for (const trump of [null, ...SUITS]) {
        const order = suitRuns(sortHand(hand(held), trump));
        const touching = order.slice(1).filter((s, i) => isRed(s) === isRed(order[i])).length;
        const red = order.filter(isRed).length;
        const black = order.length - red;
        // Fewest same-colour neighbours possible, given what must be leftmost.
        let best = Math.max(0, Math.abs(red - black) - 1);
        if (trump && held.includes(trump)) {
          const same = isRed(trump) ? red : black;
          best = Math.max(0, Math.abs(red - black) - (same >= order.length - same ? 1 : 0));
        }
        expect(touching, `${held.join('')} trump ${trump}`).toBe(best);
      }
    }
  });

  it('keeps each suit together, high to low', () => {
    const sorted = sortHand(
      [{ suit: 'S', rank: 3 }, { suit: 'H', rank: 14 }, { suit: 'S', rank: 12 }, { suit: 'H', rank: 2 }],
      'H',
    );
    expect(sorted.map((c) => c.suit + c.rank)).toEqual(['H14', 'H2', 'S12', 'S3']);
  });
});
