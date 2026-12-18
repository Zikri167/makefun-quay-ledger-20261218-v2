// Card catalogue: four suits told apart by colour and shape, plus lantern specials.
const SUIT_CARD_NAMES = {
  anchor: ['Harbour Hook', 'Salt Anchor', 'Chain of Tides', 'Deep Mooring', 'Iron Quay', 'Storm Anchor', 'Wreck Bell Post', 'Admiral Anchor', 'The Last Anchor'],
  moon: ['Pale Crescent', 'Moon Ledger', 'Night Ferry', 'Silver Wake', 'Moon over Masts', 'Tide Dream', 'Eclipse Toll', 'Moon Keeper', 'Full Moon Debt'],
  key: ['Brass Key', 'Cellar Key', 'Customs Key', 'Vault Key', 'Key of Cargo', 'Golden Key', 'Key to the Quay', 'Master Key', 'The Ninth Key'],
  bell: ['Dock Bell', 'Fog Bell', 'Market Bell', 'Chapel Bell', 'Storm Bell', 'Harbour Bell', 'Midnight Bell', 'Great Bell', 'The Final Bell'],
};
const SUIT_EFFECT_LINES = {
  anchor: 'Steady: holds its dock',
  moon: 'Tide card: loves a run',
  key: 'Opens a ledger run',
  bell: 'Rings louder in a chain',
};
export const SPECIAL_CARDS = [
  { special: 'fog', name: 'Fog Bank', value: 0, cost: 1, effect: 'Hide Keeper totals this round' },
  { special: 'tide', name: 'Tide Shift', value: 0, cost: 1, effect: 'Move a dock target 2 toward you' },
  { special: 'wick', name: 'Second Wick', value: 0, cost: 1, effect: 'A dock bust by 1 becomes exact' },
  { special: 'borrowed', name: 'Borrowed Light', value: 0, cost: 0, effect: 'Gain 2 Ink and draw a card' },
];
export function buildCardCatalogue() {
  const catalogue = [];
  for (const suit of ['anchor', 'moon', 'key', 'bell']) {
    for (let value = 1; value <= 9; value += 1) {
      catalogue.push({
        suit,
        value,
        cost: value <= 3 ? 0 : value <= 6 ? 1 : value <= 8 ? 2 : 3,
        name: SUIT_CARD_NAMES[suit][value - 1],
        effect: SUIT_EFFECT_LINES[suit],
        special: null,
      });
    }
  }
  for (const special of SPECIAL_CARDS) catalogue.push({ suit: 'special', ...special });
  return catalogue;
}
export const cardTitle = (card) => (card.special ? card.name : `${card.value} of ${card.suit}`);
export function findCard(catalogue, suit, value) {
  return catalogue.find((card) => card.suit === suit && card.value === value);
}
export function findSpecial(catalogue, special) {
  return catalogue.find((card) => card.special === special);
}
