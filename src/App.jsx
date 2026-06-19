import { useEffect, useState, useCallback, useRef } from 'react';
import { socket, emit, saveSession, loadSession, clearSession } from './socket.js';
import Home from './pages/Home.jsx';
import Table from './pages/Table.jsx';

export default function App() {
  const [session, setSession] = useState(null); // { roomId, playerId, token, name }
  const [gameState, setGameState] = useState(null);
  const [connected, setConnected] = useState(socket.connected);
  const [chat, setChat] = useState([]);
  const [toast, setToast] = useState(null);
  const sessionRef = useRef(session);
  sessionRef.current = session;

  const showToast = useCallback((text) => {
    setToast(text);
    setTimeout(() => setToast(null), 3200);
  }, []);

  useEffect(() => {
    function onConnect() {
      setConnected(true);
      // Attempt to resume an existing session after a reconnect / refresh.
      const saved = sessionRef.current || loadSession();
      if (saved?.roomId && saved?.playerId && saved?.token) {
        emit('resume', saved).then((res) => {
          if (res.ok) setSession(saved);
          else { clearSession(); setSession(null); setGameState(null); }
        });
      }
    }
    function onDisconnect() { setConnected(false); }
    function onState(s) { setGameState(s); }
    function onChat(msg) { setChat((c) => [...c.slice(-80), msg]); }

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('state', onState);
    socket.on('chat', onChat);
    if (socket.connected) onConnect();

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('state', onState);
      socket.off('chat', onChat);
    };
  }, []);

  const createRoom = useCallback(async (name, settings) => {
    const res = await emit('create_room', { name, settings });
    if (res.ok) {
      const s = { roomId: res.roomId, playerId: res.playerId, token: res.token, name };
      saveSession(s); setSession(s); setChat([]);
    } else showToast(res.error);
    return res;
  }, [showToast]);

  const joinRoom = useCallback(async (roomId, name) => {
    const res = await emit('join_room', { roomId: roomId.toUpperCase(), name });
    if (res.ok) {
      const s = { roomId: res.roomId, playerId: res.playerId, token: res.token, name };
      saveSession(s); setSession(s); setChat([]);
    } else showToast(res.error);
    return res;
  }, [showToast]);

  const doAction = useCallback(async (action, amount) => {
    const res = await emit('action', { action, amount });
    if (!res.ok) showToast(res.error);
  }, [showToast]);

  const startGame = useCallback(async () => {
    const res = await emit('start_game', {});
    if (!res.ok) showToast(res.error);
  }, [showToast]);

  const sitOut = useCallback((value) => socket.emit('sit_out', { value }), []);
  const sendChat = useCallback((text) => socket.emit('chat', { text }), []);

  const rebuy = useCallback(async (amount) => {
    const res = await emit('rebuy', { amount });
    if (!res.ok) showToast(res.error);
  }, [showToast]);

  const endTable = useCallback(async () => {
    const res = await emit('end_table', {});
    if (!res.ok) showToast(res.error);
  }, [showToast]);

  const leaveRoom = useCallback(() => {
    socket.emit('leave');
    clearSession();
    setSession(null);
    setGameState(null);
    setChat([]);
  }, []);

  const inRoom = session && gameState;

  return (
    <div className="app-root">
      {!connected && (
        <div className="conn-banner">Đang kết nối tới máy chủ…</div>
      )}
      {toast && <div className="toast">{toast}</div>}

      {!inRoom ? (
        <Home onCreate={createRoom} onJoin={joinRoom} prefillRoom={session?.roomId} />
      ) : (
        <Table
          state={gameState}
          session={session}
          chat={chat}
          onAction={doAction}
          onStart={startGame}
          onSitOut={sitOut}
          onChat={sendChat}
          onLeave={leaveRoom}
          onRebuy={rebuy}
          onEndTable={endTable}
        />
      )}
    </div>
  );
}
