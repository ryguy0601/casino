// Browser-ready copy of the deck utils. Placing this in `public/` makes it
// importable from client-side modules as `/lib/deck.js`.

const SUITS = [
  { suit: 'Spades', symbol: '♠', short: 'S', color: 'black' },
  { suit: 'Hearts', symbol: '♥', short: 'H', color: 'red' },
  { suit: 'Diamonds', symbol: '♦', short: 'D', color: 'red' },
  { suit: 'Clubs', symbol: '♣', short: 'C', color: 'black' },
]

const RANKS = [ // grid uses 3 columns (1..3) and 6 rows (1..6)
  { rank: 'A', value: 1, layout: [[2, 3]] },
  { rank: '2', value: 2, layout: [[2, 1], [2, 6]] },
  { rank: '3', value: 3, layout: [[2, 1], [2, 3], [2, 6]] },
  { rank: '4', value: 4, layout: [[1, 1], [3, 1], [1, 6], [3, 6]] },
  { rank: '5', value: 5, layout: [[1, 1], [3, 1], [2, 3], [1, 6], [3, 6]] },
  { rank: '6', value: 6, layout: [[1, 1], [1, 3], [1, 6], [3, 1], [3, 3], [3, 6]] },
  { rank: '7', value: 7, layout: [[1, 1], [1, 3], [1, 6], [3, 1], [3, 3], [3, 6], [2, 2]] },
  { rank: '8', value: 8, layout: [[1, 1], [1, 3], [1, 6], [2, 2], [2, 4], [3, 1], [3, 3], [3, 6]] },
  { rank: '9', value: 9, layout: [[1, 1], [1, 2], [1, 4], [1, 6], [3, 1], [3, 2], [3, 4], [3, 6], [2, 3]] },
  { rank: '10', value: 10, layout: [[1, 0], [1, 2], [1, 4], [1, 6], [2, 1], [2, 5], [3, 0], [3, 2], [3, 4], [3, 6]] },
  { rank: 'J', value: 11, layout: [[2, 3]] },
  { rank: 'Q', value: 12, layout: [[2, 3]] },
  { rank: 'K', value: 13, layout: [[2, 3]] },
]

class Deck {
  constructor(numDecks) {
    this.numDecks = numDecks
    this.cards = []
    this.usedCards = []
  }

  resetDeck() {
    this.usedCards = []
    this.cards = []
    for (var numdeck = 0; numdeck < this.numDecks; numdeck++) {
      for (const suit of SUITS) {
        for (const rank of RANKS) {
          this.cards.push({ ...suit, ...rank, numdeck })
        }
      }
    }
    this.cards.reverse() //so that the first card is at the end for popping
  }

  shuffle() {
    if (!this.cards || this.cards.length === 0) this.resetDeck()
    for (let i = this.cards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
        ;[this.cards[i], this.cards[j]] = [this.cards[j], this.cards[i]]
    }
    return this
  }

  reshuffleUsedIntoDeck() {
    //basically same as shuffle but adds used cards back in
    this.cards = this.cards.concat(this.usedCards)
    this.usedCards = []
    this.shuffle()
  }

  drawCard() {
    const card = this.cards.pop();
    if (card === undefined) {
      this.reshuffleUsedIntoDeck();
    }
    this.usedCards.push(card);
    return card;
  }

  drawCards(numCards = 1) {
    const drawnCards = [];
    for (var i = 0; i < numCards; i++) {
      const card = this.cards.pop();
      if (card === undefined) {
        this.reshuffleUsedIntoDeck();
      }
      this.usedCards.push(card);
      drawnCards.push(card);
    }
    return drawnCards;
  }
}

export { Deck, SUITS, RANKS }

export default { Deck, SUITS, RANKS }
