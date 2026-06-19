# ♠ Poker Night — Client (frontend)

Giao diện web cho game **Texas Hold'em** nhiều người chơi. React + Vite,
kết nối backend qua Socket.IO. UI bàn poker công phu: mặt nỉ oval, lá bài thật,
chip màu, đồng hồ mỗi lượt, hiệu ứng thắng, chat & diễn biến ván.

> Backend nằm ở repo riêng: **poker-night-server**.

## Tính năng UI
- Vào bàn bằng **mã phòng + nickname** (không cần đăng ký).
- Bàn tới 9 ghế quanh oval, badge Dealer/SB/BB, vòng đếm ngược mỗi lượt.
- Điều khiển: Fold / Check / Call / Raise với **slider + nút nhanh ½·¾·Pot·All-in + ô nhập số chip cụ thể**.
- Nạp thêm chip (rebuy), tạm nghỉ, modal **tổng kết lời/lỗ** khi kết thúc bàn.
- Reconnect: refresh vẫn quay lại đúng ghế.

## Cấu trúc
```
src/
├─ App.jsx           # socket, phiên, điều phối màn hình
├─ socket.js
├─ pages/            # Home (tạo/vào bàn), Table (bàn chơi)
├─ components/       # Card, Seat, Controls
└─ styles/           # global.css, table.css
```

## Chạy local
```bash
cp .env.example .env     # đảm bảo VITE_SERVER_URL trỏ tới backend
npm install
npm run dev              # http://localhost:5173
```

Biến môi trường (`.env`):
- `VITE_SERVER_URL` — URL backend, ví dụ `http://localhost:3001` hoặc `https://<server>.up.railway.app`
  (được nhúng lúc build → đổi backend thì phải **build/redeploy** lại frontend).

## Deploy → Vercel
1. Vercel → Add New → Project → chọn repo này (Framework: Vite tự nhận).
2. Root Directory để mặc định (repo này đã ở gốc).
3. Environment Variables: `VITE_SERVER_URL = https://<server>.up.railway.app`.
4. Deploy. Nhớ set `CORS_ORIGIN` ở backend trỏ về domain Vercel này.

> Docker: `docker build --build-arg VITE_SERVER_URL=http://localhost:3001 -t poker-client . && docker run -p 8080:80 poker-client`.
