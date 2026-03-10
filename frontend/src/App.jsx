import { useState, useEffect } from 'react';
import { io } from 'socket.io-client';

const socket = io('http://localhost:3000'); // เชื่อมระบบ Live

function App() {
  const [users, setUsers] = useState([]);
  const [secretInput, setSecretInput] = useState('');
  const [mySecret, setMySecret] = useState(null);
  const [message, setMessage] = useState('');
  const [liveCount, setLiveCount] = useState(0);

  const API_URL = 'http://localhost:3000/api';

  useEffect(() => {
    fetchUsers();

    socket.on('liveUpdate', (data) => {
      setLiveCount(data.count);
    });

    return () => {
      socket.off('liveUpdate');
    };
  }, []);

  const fetchUsers = async (highlightSecret = null) => {
    try {
      const res = await fetch(`${API_URL}/users`);
      const data = await res.json();
      setUsers(data);
      if (highlightSecret) setMySecret(highlightSecret);
    } catch (error) {
      console.error('Error fetching users:', error);
    }
  };

  const handleCheckIn = async () => {
    if (!secretInput) {
      setMessage('❌ กรุณากรอกรหัส Secret');
      return;
    }

    try {
      const res = await fetch(`${API_URL}/checkin`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ secret: secretInput }),
      });

      const data = await res.json();
      if (res.ok) {
        setMessage(` ${data.message}`);
        fetchUsers(secretInput);
      } else {
        setMessage(` ${data.message || 'ไม่พบ Secret นี้'}`);
      }
    } catch (error) {
      console.error('Error:', error);
      setMessage(' เชื่อมต่อ Backend ไม่ได้');
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'sans-serif' }}>

      <h2>ระบบ Check-in</h2>

      <div style={{ marginBottom: '10px' }}>
        <input
          type="text"
          placeholder="กรอกรหัส (เช่น sec-01)"
          value={secretInput}
          onChange={(e) => setSecretInput(e.target.value)}
          style={{ padding: '8px', marginRight: '5px' }}
        />
        <button onClick={handleCheckIn} style={{ padding: '8px 15px', cursor: 'pointer' }}>
          Check-in
        </button>
      </div>

      <p style={{ fontWeight: 'bold' }}>{message}</p>
      <hr />

      <h3>รายชื่อทั้งหมด (เรียง A-Z)</h3>
      <ul style={{ padding: 0, listStyle: 'none' }}>
        {users.map((user) => {
          const isMe = user.secret === mySecret;
          const timeStr = user.lastCheckIn
            ? new Date(user.lastCheckIn).toLocaleTimeString()
            : 'ยังไม่เช็คอิน';

          return (
            <li
              key={user.secret}
              style={{
                backgroundColor: isMe ? '#fff3cd' : '#f8f9fa',
                fontWeight: isMe ? 'bold' : 'normal',
                color: isMe ? '#856404' : '#333',
                padding: '12px',
                marginBottom: '8px',
                border: '1px solid #ddd',
                borderLeft: isMe ? '5px solid #ffc107' : '1px solid #ddd',
                borderRadius: '4px'
              }}
            >
              {isMe ? '⭐ ' : '👤 '}
              {user.displayName} (ล่าสุด: {timeStr})
              {isMe && <span style={{ color: 'red', fontSize: '0.9em' }}> {'<-- คุณเพิ่งเช็คอิน'}</span>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default App;