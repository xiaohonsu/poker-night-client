import { useState } from 'react';

export default function Home({ onCreate, onJoin, prefillRoom }) {
  const [tab, setTab] = useState('join'); // 'join' | 'create'
  const [name, setName] = useState(localStorage.getItem('poker-night-name') || '');
  const [roomId, setRoomId] = useState(prefillRoom || '');
  const [busy, setBusy] = useState(false);

  const [settings, setSettings] = useState({
    maxSeats: 9,
    smallBlind: 5,
    bigBlind: 10,
    startingStack: 1000,
  });

  function rememberName(n) {
    setName(n);
    localStorage.setItem('poker-night-name', n);
  }

  async function submit() {
    if (!name.trim()) return;
    setBusy(true);
    if (tab === 'create') await onCreate(name.trim(), settings);
    else await onJoin(roomId.trim(), name.trim());
    setBusy(false);
  }

  const canSubmit = name.trim() && (tab === 'create' || roomId.trim().length >= 4);

  return (
    <div className="home">
      <div className="home-bg" />
      <div className="home-card">
        <div className="brand">
          <div className="brand-suits">
            <span className="suit s">♠</span>
            <span className="suit h">♥</span>
            <span className="suit d">♦</span>
            <span className="suit c">♣</span>
          </div>
          <h1>Poker Night</h1>
          <p className="tagline">Texas Hold'em · chơi vui cùng bạn bè · tối đa 9 người</p>
        </div>

        <div className="tabs">
          <button className={tab === 'join' ? 'active' : ''} onClick={() => setTab('join')}>
            Vào bàn
          </button>
          <button className={tab === 'create' ? 'active' : ''} onClick={() => setTab('create')}>
            Tạo bàn mới
          </button>
        </div>

        <label className="field">
          <span>Tên hiển thị</span>
          <input
            value={name}
            maxLength={16}
            placeholder="VD: Đức Cá Mập"
            onChange={(e) => rememberName(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && canSubmit && submit()}
          />
        </label>

        {tab === 'join' ? (
          <label className="field">
            <span>Mã phòng</span>
            <input
              value={roomId}
              maxLength={6}
              placeholder="VD: K7P2M"
              className="room-code-input"
              onChange={(e) => setRoomId(e.target.value.toUpperCase())}
              onKeyDown={(e) => e.key === 'Enter' && canSubmit && submit()}
            />
          </label>
        ) : (
          <div className="settings-grid">
            <NumberField label="Số ghế" value={settings.maxSeats} min={2} max={9}
              onChange={(v) => setSettings((s) => ({ ...s, maxSeats: v }))} />
            <NumberField label="Stack đầu" value={settings.startingStack} min={100} max={1000000} step={100}
              onChange={(v) => setSettings((s) => ({ ...s, startingStack: v }))} />
            <NumberField label="Small blind" value={settings.smallBlind} min={1} max={50000}
              onChange={(v) => setSettings((s) => ({ ...s, smallBlind: v, bigBlind: Math.max(s_bb(v), v * 2) }))} />
            <NumberField label="Big blind" value={settings.bigBlind} min={2} max={100000}
              onChange={(v) => setSettings((s) => ({ ...s, bigBlind: v }))} />
          </div>
        )}

        <button className="primary-btn" disabled={!canSubmit || busy} onClick={submit}>
          {busy ? '…' : tab === 'create' ? 'Tạo bàn & vào chơi' : 'Vào bàn'}
        </button>

        <p className="hint">
          {tab === 'create'
            ? 'Sau khi tạo, chia sẻ mã phòng cho bạn bè để họ vào cùng.'
            : 'Nhập mã phòng do chủ bàn gửi cho bạn.'}
        </p>
      </div>
      <footer className="home-footer">Chip ảo · chơi cho vui · không cá cược tiền thật</footer>
    </div>
  );
}

// keep big blind sane helper (avoids stale closure on small blind change)
function s_bb(sb) { return sb * 2; }

function NumberField({ label, value, onChange, min, max, step = 1 }) {
  return (
    <label className="field small">
      <span>{label}</span>
      <input
        type="number"
        value={value}
        min={min}
        max={max}
        step={step}
        onChange={(e) => onChange(Math.max(min, Math.min(max, Number(e.target.value) || min)))}
      />
    </label>
  );
}
