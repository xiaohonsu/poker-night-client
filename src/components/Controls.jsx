import { useEffect, useState } from 'react';

export default function Controls({ you, onAction }) {
  const min = you.minRaiseTo;
  const max = you.maxRaiseTo;
  const [raiseTo, setRaiseTo] = useState(min);
  const [showRaise, setShowRaise] = useState(false);

  // Reset the raise amount whenever a new decision begins.
  useEffect(() => {
    setRaiseTo(you.minRaiseTo);
    setShowRaise(false);
  }, [you.minRaiseTo, you.maxRaiseTo, you.toCall]);

  const clamp = (v) => Math.max(min, Math.min(max, Math.round(v || 0)));
  const isBet = you.currentBet === 0 || you.toCall === 0; // opening bet vs raise

  // Pot-based quick sizings (size of the raise added on top of the call).
  function potRaiseTo(fraction) {
    const potAfterCall = (you.pot || 0) + you.toCall;
    return clamp(you.currentBet + fraction * potAfterCall);
  }

  const quick = [
    { label: 'Min', to: min },
    { label: '½ Pot', to: potRaiseTo(0.5) },
    { label: '¾ Pot', to: potRaiseTo(0.75) },
    { label: 'Pot', to: potRaiseTo(1) },
    { label: 'All-in', to: max },
  ];

  return (
    <div className="controls">
      <div className="controls-main">
        <button className="act-btn fold" onClick={() => onAction('fold')}>
          Bỏ bài
          <span className="sub">Fold</span>
        </button>

        {you.canCheck ? (
          <button className="act-btn check" onClick={() => onAction('check')}>
            Check
            <span className="sub">qua lượt</span>
          </button>
        ) : (
          <button className="act-btn call" onClick={() => onAction('call')}>
            {you.isAllInToCall ? 'Theo ALL-IN' : 'Theo'}
            <span className="sub">Call {you.toCall.toLocaleString()}</span>
          </button>
        )}

        {you.canRaise && (
          <button
            className={`act-btn raise ${showRaise ? 'open' : ''}`}
            onClick={() => setShowRaise((v) => !v)}
          >
            {isBet ? 'Bet / Cược' : 'Raise'}
            <span className="sub">▲</span>
          </button>
        )}
      </div>

      {you.canRaise && showRaise && (
        <div className="raise-panel">
          <div className="raise-top">
            <div className="raise-amount-box">
              <span className="raise-label">{isBet ? 'Cược tới' : 'Raise tới'}</span>
              <input
                type="number"
                className="raise-input"
                value={raiseTo}
                min={min}
                max={max}
                step={Math.max(1, you.bigBlind || 1)}
                onChange={(e) => setRaiseTo(clamp(Number(e.target.value)))}
              />
            </div>
            <button className="confirm-raise" onClick={() => onAction('raise', raiseTo)}>
              {raiseTo >= max ? 'ALL-IN' : (isBet ? `Bet ${raiseTo.toLocaleString()}` : `Raise → ${raiseTo.toLocaleString()}`)}
            </button>
          </div>

          <input
            type="range"
            className="raise-slider"
            min={min}
            max={max}
            step={Math.max(1, Math.floor((max - min) / 200) || 1)}
            value={raiseTo}
            onChange={(e) => setRaiseTo(clamp(Number(e.target.value)))}
          />

          <div className="quick-bets">
            {quick.map((q) => (
              <button
                key={q.label}
                className={raiseTo === q.to ? 'active' : ''}
                disabled={q.to < min || q.to > max}
                onClick={() => setRaiseTo(q.to)}
              >
                {q.label}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
