// Deck handling: shuffle, draw up to a full hand, and reshuffle the discard pile.
import { buildCardCatalogue } from './cards.js';
import { HAND_SIZE } from './config.js';

let nextCardUid = 1;
export function freshDeck(random) {
  const cards = buildCardCatalogue().map((card) => ({ ...card, uid: nextCardUid++ }));
  return random.shuffle(cards);
}
export function drawCards(side, count, random, log) {
  let drawn = 0;
  while (drawn < count) {
    if (side.deck.length === 0) {
      if (side.discard.length === 0) break;
      side.deck = random.shuffle(side.discard);
      side.discard = [];
      if (log) log.push('Discard pile shuffled back into the deck.');
    }
    side.hand.push(side.deck.pop());
    drawn += 1;
  }
  return drawn;
}
export function refillHand(side, random, log) {
  return drawCards(side, Math.max(0, HAND_SIZE - side.hand.length), random, log);
}
export function takeFromHand(side, uid) {
  const index = side.hand.findIndex((card) => card.uid === uid);
  if (index < 0) return null;
  return side.hand.splice(index, 1)[0];
}
