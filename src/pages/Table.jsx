import { useMemo, useRef, useState, useEffect } from 'react';
import Seat from '../components/Seat.jsx';
import Card from '../components/Card.jsx';
import Controls from '../components/Controls.jsx';

const PHASE_LABEL = {
  waiting: 'Chờ bắt đầu', preflop: 'Pre-flop', flop: 'Flop',
  turn: 'Turn', river: 'River', showdown: 'Showdown', ended: 'Đã kết thúc',
};

function seatPosition(slot, total) {
  // slot 0 = hero, anchored at bottom centre; others fan clockwise around an oval.
  const angle = (90 + (slot * 360) / total) * (Math.PI / 180);
  const x = 50 + 45 * Math.cos(angle);
  const y = 50 + 41 * Math.sin(angle);
  return { left: `${x}%`, top: `${y}%` };
}

export default function Table({
  state, session, chat, onAction, onStart, onSitOut, onChat, onLeave, onRebuy, onEndTable,
}) {
  const me = state.players.find((p) => p && p.id === session.playerId);
  const mySeat = me ? me.seat : 0;
  const isHost = me?.isHost;
  const isMyTurn = state.you && state.actingSeat >= 0 && state.players[state.actingSeat]?.id === session.playerId;

  // Map winners (showdown) -> { share, hand } per player id.
  const winners = useMemo(() => {
    const map = {};
    if (state.results?.pots) {
      for (const pot of state.results.pots) {
        for (const w of pot.winners) {
          if (!map[w.id]) map[w.id] = { share: 0, hand: w.hand };
          map[w.id].share += w.share;
        }
      }
    }
    return map;
  }, [state.results]);

  // Derive blind seats for badges (display only).
  const { sbSeat, bbSeat } = useMemo(() => {
    const order = [];
    for (let i = 0; i < state.maxSeats; i++) {
      const seat = (state.buttonSeat + i + state.maxSeats) % state.maxSeats;
      const p = state.players[seat];
      if (p && p.inHand) order.push(seat);
    }
    if (order.length === 2) return { sbSeat: order[0], bbSeat: order[1] };
    if (order.length >= 3) return { sbSeat: order[1], bbSeat: order[2] };
    return { sbSeat: -1, bbSeat: -1 };
  }, [state.players, state.buttonSeat, state.maxSeats]);

  const [copied, setCopied] = useState(false);
  function copyCode() {
    navigator.clipboard?.writeText(state.id);
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  }

  return (
    <div className="table-screen">
      <TopBar
        state={state} isHost={isHost} onStart={onStart} onLeave={onLeave}
        onEndTable={onEndTable} copyCode={copyCode} copied={copied}
      />

      <div className="felt-wrap">
        <div className="felt">
          <div className="felt-rim" />
          <div className="felt-inner">
            <div className="table-logo">♠ POKER NIGHT ♠</div>

            {/* Community cards + pot */}
            <div className="board-area">
              <div className="pot-display">
                <span className="pot-chip" />
                <span>Pot: <b>{state.pot.toLocaleString()}</b></span>
              </div>
              <div className="board">
                {[0, 1, 2, 3, 4].map((i) => (
                  state.board[i]
                    ? <Card key={i} card={state.board[i]} size="md" dealDelay={i * 80} />
                    : <div key={i} className="card slot" />
                ))}
              </div>
              <div className="phase-pill">{PHASE_LABEL[state.phase] || state.phase}</div>
            </div>

            {/* Seats */}
            {Array.from({ length: state.maxSeats }).map((_, seat) => {
              const slot = (seat - mySeat + state.maxSeats) % state.maxSeats;
              const player = state.players[seat];
              return (
                <Seat
                  key={seat}
                  player={player}
                  slot={slot}
                  total={state.maxSeats}
                  style={seatPosition(slot, state.maxSeats)}
                  isHero={player && player.id === session.playerId}
                  isActing={state.actingSeat === seat && state.phase !== 'showdown' && state.phase !== 'ended'}
                  isButton={state.buttonSeat === seat && player?.inHand}
                  isSB={sbSeat === seat}
                  isBB={bbSeat === seat}
                  winnerShare={winners[player?.id]?.share || 0}
                  handName={winners[player?.id]?.hand}
                  phase={state.phase}
                  actionTimeout={state.actionTimeout}
                  turnStartedAt={state.turnStartedAt}
                />
              );
            })}
          </div>
        </div>
      </div>

      <BottomBar
        state={state} me={me} isMyTurn={isMyTurn} isHost={isHost}
        onAction={onAction} onStart={onStart} onSitOut={onSitOut} onRebuy={onRebuy}
      />

      <SidePanel chat={chat} log={state.log} onChat={onChat} />

      {state.phase === 'ended' && state.settlement && (
        <SettlementModal settlement={state.settlement} onLeave={onLeave} />
      )}
    </div>
  );
}

function TopBar({ state, isHost, onStart, onLeave, onEndTable, copyCode, copied }) {
  return (
    <header className="topbar">
      <div className="room-pill" onClick={copyCode} title="Bấm để sao chép mã phòng">
        <span className="room-label">PHÒNG</span>
        <span className="room-code">{state.id}</span>
        <span className="copy-hint">{copied ? '✓ đã chép' : '⧉'}</span>
      </div>
      <div className="blinds-pill">
        Blinds {state.smallBlind}/{state.bigBlind} · {state.players.filter(Boolean).length}/{state.maxSeats} người
      </div>
      <div className="top-actions">
        {isHost && state.canStart && (
          <button className="mini-btn go" onClick={onStart}>▶ Bắt đầu ván</button>
        )}
        {isHost && state.phase !== 'ended' && (
          <button className="mini-btn danger" onClick={() => {
            if (confirm('Kết thúc bàn và xem tổng kết? Không thể chơi tiếp.')) onEndTable();
          }}>🏁 Kết thúc bàn</button>
        )}
        <button className="mini-btn" onClick={() => { if (confirm('Rời bàn?')) onLeave(); }}>Rời bàn</button>
      </div>
    </header>
  );
}

function BottomBar({ state, me, isMyTurn, isHost, onAction, onStart, onSitOut, onRebuy }) {
  const waiting = state.phase === 'waiting' || state.phase === 'showdown';
  const busted = me && me.chips <= 0;

  function doRebuy() {
    const def = state.players.find(Boolean)?.buyIn || 1000;
    const amt = Number(prompt('Nạp thêm bao nhiêu chip?', String(def)));
    if (amt > 0) onRebuy(amt);
  }

  return (
    <div className="bottombar">
      {isMyTurn && state.you ? (
        <Controls you={state.you} onAction={onAction} />
      ) : (
        <div className="status-strip">
          {state.phase === 'ended' ? (
            <span>Bàn đã kết thúc — xem bảng tổng kết.</span>
          ) : busted ? (
            <button className="primary-btn small" onClick={doRebuy}>Hết chip — Nạp thêm chip</button>
          ) : waiting ? (
            <span>
              {isHost
                ? (state.canStart ? 'Bấm “Bắt đầu ván” phía trên để chia bài.' : 'Đợi đủ 2 người sẵn sàng…')
                : 'Đang chờ chủ phòng bắt đầu ván tiếp theo…'}
            </span>
          ) : (
            <span>Đến lượt <b>{state.players[state.actingSeat]?.name || '...'}</b> hành động…</span>
          )}

          {me && !busted && state.phase !== 'ended' && (
            <button className="mini-btn ghost" onClick={() => onSitOut(!me.sittingOut)}>
              {me.sittingOut ? 'Chơi tiếp' : 'Tạm nghỉ ván sau'}
            </button>
          )}
          {me && !busted && state.phase !== 'ended' && (
            <button className="mini-btn ghost" onClick={doRebuy}>Nạp thêm chip</button>
          )}
        </div>
      )}
    </div>
  );
}

function SidePanel({ chat, log, onChat }) {
  const [tab, setTab] = useState('chat');
  const [text, setText] = useState('');
  const [open, setOpen] = useState(true);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [chat, log, tab, open]);

  function send(e) {
    e.preventDefault();
    if (text.trim()) { onChat(text.trim()); setText(''); }
  }

  return (
    <aside className={`side-panel ${open ? '' : 'collapsed'}`}>
      <button className="panel-toggle" onClick={() => setOpen((v) => !v)}>
        {open ? '›' : '‹ Chat'}
      </button>
      {open && (
        <>
          <div className="panel-tabs">
            <button className={tab === 'chat' ? 'active' : ''} onClick={() => setTab('chat')}>Chat</button>
            <button className={tab === 'log' ? 'active' : ''} onClick={() => setTab('log')}>Diễn biến</button>
          </div>
          <div className="panel-scroll" ref={scrollRef}>
            {tab === 'chat' ? (
              chat.length === 0
                ? <div className="empty-note">Chưa có tin nhắn nào.</div>
                : chat.map((m, i) => (
                  <div key={i} className={`chat-line ${m.system ? 'system' : ''}`}>
                    {m.system ? <em>{m.text}</em> : <><b>{m.name}:</b> {m.text}</>}
                  </div>
                ))
            ) : (
              (log || []).map((l, i) => <div key={i} className="log-line">{l.message}</div>)
            )}
          </div>
          {tab === 'chat' && (
            <form className="chat-form" onSubmit={send}>
              <input
                value={text}
                maxLength={240}
                placeholder="Nhắn gì đó…"
                onChange={(e) => setText(e.target.value)}
              />
              <button type="submit">Gửi</button>
            </form>
          )}
        </>
      )}
    </aside>
  );
}

function SettlementModal({ settlement, onLeave }) {
  return (
    <div className="modal-overlay">
      <div className="settlement">
        <h2>🏁 Tổng kết bàn chơi</h2>
        <p className="settlement-sub">Chip hiện tại so với tổng chip đã mua (buy-in).</p>
        <table className="settlement-table">
          <thead>
            <tr><th>#</th><th>Người chơi</th><th>Buy-in</th><th>Chip cuối</th><th>Lời / Lỗ</th></tr>
          </thead>
          <tbody>
            {settlement.map((s, i) => (
              <tr key={s.id}>
                <td>{i + 1}</td>
                <td>{s.name}</td>
                <td>{s.buyIn.toLocaleString()}</td>
                <td>{s.chips.toLocaleString()}</td>
                <td className={s.net > 0 ? 'pos' : s.net < 0 ? 'neg' : ''}>
                  {s.net > 0 ? '+' : ''}{s.net.toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        <div className="settlement-note">
          Tổng cân bằng: {settlement.reduce((a, b) => a + b.net, 0).toLocaleString()} (nên bằng 0)
        </div>
        <button className="primary-btn" onClick={onLeave}>Rời bàn</button>
      </div>
    </div>
  );
}
