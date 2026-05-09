const { Server } = require('socket.io');
const { verifyToken } = require('./utils/jwt');
const modelUser = require('./models/users.model');
require('dotenv').config();

let io;
const connectedUsers = new Map();

async function initSocket(server) {
    io = new Server(server, {
        cors: {
            origin: process.env.URL_CLIENT,
            credentials: true,
        },
    });

    // ✅ gửi danh sách online
    const emitOnlineUsers = () => {
        const onlineUserIds = Array.from(connectedUsers.keys());
        io.emit('online_users', onlineUserIds);
    };

    io.on('connection', async (socket) => {
        try {
            const cookieHeader = socket.handshake.headers.cookie;
            if (!cookieHeader) return socket.disconnect();

            const tokenCookie = cookieHeader
                .split(';')
                .map((c) => c.trim())
                .find((c) => c.startsWith('token='));

            if (!tokenCookie) return socket.disconnect();

            const token = tokenCookie.split('=')[1];
            const { id } = await verifyToken(token);

            socket.userId = id;

            // 🔥 lưu user online
            connectedUsers.set(socket.userId.toString(), socket.id);

            await modelUser.findByIdAndUpdate(socket.userId, { isOnline: true });

            // 🔥 emit ngay khi connect
            emitOnlineUsers();

            socket.on('disconnect', async () => {
                if (socket.userId) {
                    connectedUsers.delete(socket.userId.toString());
                    await modelUser.findByIdAndUpdate(socket.userId, { isOnline: false });

                    // 🔥 emit khi offline
                    emitOnlineUsers();
                }
            });
        } catch (error) {
            socket.disconnect();
        }
    });

    return io;
}

function getIO() {
    if (!io) throw new Error('Socket.io chưa được khởi tạo!');
    return io;
}

module.exports = { initSocket, getIO, connectedUsers };
