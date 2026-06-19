import { useEffect, useState } from 'react';
import Card from './Card.jsx';

function ChipStack({ amount }) {
  if (!amount) return null;
  // Pick a chip colour band based on the bet size, purely cosmetic.
  const tone = amount >= 500 ? 'gold' : amount >= 100 ? 'black' : amount >= 25 ? 'green' : 'red';
  return (
    <div className="bet-chips">
      <span className={`chip-dot ${tone}`} />
      <span className="bet-amount">{amount.toLocaleString()}</span>
    </div>
  );
}

export default function Seat({
  player, slot, total, isHero, isActing, isButton, isSB, isBB,
  winnerShare, handName, phase, actionTimeout, turnStartedAt, style,
}) {
  const [remaining, setRemaining] = useState(null);

  useEffect(() => {
    if (!isActing || !turnStartedAt) { setRemaining(null); return; }
    const end = turnStartedAt + (actionTimeout || 45000);
    const tick = () => setRemaining(Math.max(0, end - Date.now()));
    tick();
    const iv = setInterval(tick, 250);
    return () => clearInterval(iv);
  }, [isActing, turnStartedAt, actionTimeout]);

  if (!player) {
    return (
      <div className="seat empty" style={style}>
        <div className="seat-disc empty-disc">Ghế trống</div>
      </div>
    );
  }

  const showFront = player.holeCards && player.holeCards.length > 0;
  const cards = player.hasCards
    ? (player.holeCards || [null, null])
    : [];

  const pct = remaining != null ? Math.max(0, Math.min(1, remaining / (actionTimeout || 45000))) : 0;
  const seconds = remaining != null ? Math.ceil(remaining / 1000) : null;

  const classes = [
    'seat',
    isHero ? 'hero' : '',
    isActing ? 'acting' : '',
    player.folded ? 'folded' : '',
    !player.connected ? 'disconnected' : '',
    winnerShare ? 'winner' : '',
  ].filter(Boolean).join(' ');

  return (
    <div className={classes} style={style}>
      {/* Hole cards float above the player disc */}
      {cards.length > 0 && (
        <div className="hole-cards">
          {cards.map((c, i) => (
            <Card
              key={i}
              card={showFront ? c : null}
              faceDown={!showFront}
              size={isHero ? 'md' : 'sm'}
              dealDelay={i * 90}
            />
          ))}
        </div>
      )}

      <div className="seat-disc">
        {isActing && (
          <svg className="timer-ring" viewBox="0 0 120 120">
            <circle className="ring-track" cx="60" cy="60" r="56" />
            <circle
              className={`ring-progress ${pct < 0.25 ? 'low' : ''}`}
              cx="60" cy="60" r="56"
              style={{ strokeDashoffset: 351.86 * (1 - pct) }}
            />
          </svg>
        )}
        <div className="avatar" data-initial={player.name?.[0]?.toUpperCase() || '?'}>
          {!player.connected && <span className="zzz">⚡</span>}
        </div>
        <div className="seat-info">
          <div className="seat-name">{player.name}{isHero ? ' (bạn)' : ''}</div>
          <div className="seat-chips">{player.chips.toLocaleString()}</div>
        </div>

        {isActing && seconds != null && <div className="turn-seconds">{seconds}s</div>}

        <div className="badges">
          {isButton && <span className="badge dealer" title="Nút chia">D</span>}
          {isSB && <span className="badge sb" title="Small blind">SB</span>}
          {isBB && <span className="badge bb" title="Big blind">BB</span>}
        </div>

        {player.lastAction && phase !== 'showdown' && !winnerShare && (
          <div className={`action-tag ${player.lastAction.replace(/[^a-z]/g, '')}`}>
            {player.lastAction}
          </div>
        )}

        {player.sittingOut && phase !== 'showdown' && (
          <div className="action-tag sitout">đang nghỉ</div>
        )}

        {winnerShare > 0 && (
          <div className="win-tag">
            +{winnerShare.toLocaleString()}
            {handName && <span className="win-hand">{handName}</span>}
          </div>
        )}
      </div>

      {/* Chips this player has pushed into the pot this round */}
      <ChipStack amount={player.betThisRound} />
    </div>
  );
}
