const RANK_LABEL = {
  2: '2', 3: '3', 4: '4', 5: '5', 6: '6', 7: '7', 8: '8', 9: '9',
  10: '10', 11: 'J', 12: 'Q', 13: 'K', 14: 'A',
};
const SUIT = {
  s: { glyph: '♠', color: 'black' },
  c: { glyph: '♣', color: 'black' },
  h: { glyph: '♥', color: 'red' },
  d: { glyph: '♦', color: 'red' },
};

export default function Card({ card, faceDown, size = 'md', highlight, dealDelay = 0 }) {
  if (faceDown || !card) {
    return (
      <div
        className={`card back ${size}`}
        style={dealDelay ? { animationDelay: `${dealDelay}ms` } : undefined}
      >
        <div className="card-back-pattern" />
      </div>
    );
  }
  const s = SUIT[card.suit] || SUIT.s;
  return (
    <div
      className={`card face ${s.color} ${size} ${highlight ? 'highlight' : ''}`}
      style={dealDelay ? { animationDelay: `${dealDelay}ms` } : undefined}
    >
      <div className="card-corner top">
        <span className="rank">{RANK_LABEL[card.rank]}</span>
        <span className="suit">{s.glyph}</span>
      </div>
      <div className="card-center">{s.glyph}</div>
      <div className="card-corner bottom">
        <span className="rank">{RANK_LABEL[card.rank]}</span>
        <span className="suit">{s.glyph}</span>
      </div>
    </div>
  );
}
