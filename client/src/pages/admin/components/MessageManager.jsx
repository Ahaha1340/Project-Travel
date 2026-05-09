import { useState, useEffect, useRef, useMemo } from 'react';
import { Input, Avatar, Button, Tag } from 'antd';
import { Search, Send, MessageCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import dayjs from 'dayjs';
import {
    requestCreateMessage,
    requestGetAllConversation,
    requestGetMessageByConversationIdAdmin,
    requestUpdateMessageIsRead,
} from '../../../config/MessageRequest';
import { useStore } from '../../../hooks/useStore';

const { TextArea } = Input;

const BASE_URL_IMAGE = 'http://localhost:3000/uploads/avatars/';

function MessageManager() {
    const [users, setUsers] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    const { dataUser, newMessage, onlineUsers } = useStore();

    const getAvatarUrl = (avatarPath) => {
        if (!avatarPath) return null;
        if (avatarPath.startsWith('http')) return avatarPath;
        const cleanPath = avatarPath.startsWith('/') ? avatarPath.substring(1) : avatarPath;
        return `${BASE_URL_IMAGE}${cleanPath}`;
    };

    const fetchConversations = async () => {
        const res = await requestGetAllConversation();
        if (res && res.metadata) {
            const validConversations = res.metadata
                .filter((item) => item.user && item.user.role !== 'admin')
                .sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));

            setUsers(validConversations);
        }
    };

    useEffect(() => {
        fetchConversations();
    }, []);

    useEffect(() => {
        if (selectedUser && selectedUser.user) {
            const fetchMessages = async () => {
                const res = await requestGetMessageByConversationIdAdmin(selectedUser._id);
                const data = {
                    conversationId: selectedUser._id,
                    sender: selectedUser.user._id,
                };
                await requestUpdateMessageIsRead(data);
                setMessages(res.metadata.messages);
            };
            fetchMessages();
        }
    }, [selectedUser]);

    // 🔥 NEW MESSAGE → đẩy lên đầu + cập nhật unread
    useEffect(() => {
        if (!newMessage) return;

        console.log('🔥 nhận newMessage:', newMessage);

        // cập nhật sidebar
        setUsers((prev) => {
            const updated = prev.map((conversation) => {
                if (conversation._id === newMessage.conversationId) {
                    return {
                        ...conversation,
                        lastMessage: newMessage,
                        updatedAt: new Date().toISOString(),
                        lengthIsRead: selectedUser?._id === conversation._id ? 0 : (conversation.lengthIsRead || 0) + 1,
                    };
                }
                return conversation;
            });

            return [...updated].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        });

        // cập nhật chat box
        if (selectedUser && newMessage.conversationId === selectedUser._id) {
            setMessages((prev) => {
                // ❗ tránh duplicate
                const exists = prev.some((m) => m._id === newMessage._id);
                if (exists) return prev;
                return [...prev, newMessage];
            });
        }
    }, [newMessage, selectedUser]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSelectUser = (user) => {
        setSelectedUser(user);
        setUsers((prev) => prev.map((u) => (u._id === user._id ? { ...u, lengthIsRead: 0 } : u)));
    };

    const handleSendMessage = async () => {
        if (!inputMessage.trim() || !selectedUser) return;

        const data = {
            conversationId: selectedUser._id,
            content: inputMessage,
        };

        setInputMessage('');
        inputRef.current?.focus();

        const res = await requestCreateMessage(data);
        if (res) {
            setMessages((prev) => [...prev, res]);

            setUsers((prev) => {
                const updated = prev.map((u) =>
                    u._id === selectedUser._id
                        ? {
                              ...u,
                              lastMessage: res,
                              updatedAt: new Date().toISOString(),
                          }
                        : u,
                );
                return [...updated].sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
            });
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const filteredUsers = useMemo(() => {
        return users.filter((conversation) => {
            const name = conversation.user?.fullName?.toLowerCase() || '';
            return name.includes(searchQuery.toLowerCase());
        });
    }, [users, searchQuery]);

    const isAdminMessage = (message) => {
        const senderId = typeof message.sender === 'object' ? message.sender._id : message.sender;
        return senderId === 'admin' || senderId === dataUser?._id;
    };

    return (
        <div className="h-screen bg-gradient-to-br from-gray-50 via-white to-orange-50 p-6">
            <div className="h-full mx-auto">
                <div className="mb-6">
                    <h2 className="text-lg font-semibold">Quản lý tin nhắn</h2>
                    <p className="text-gray-500 mt-1">Chat và hỗ trợ khách hàng</p>
                </div>

                <div
                    className="bg-white rounded-2xl shadow-xl border overflow-hidden"
                    style={{ height: 'calc(100% - 120px)' }}
                >
                    <div className="flex h-full">
                        {/* SIDEBAR */}
                        <div className="w-80 border-r flex flex-col bg-gray-50">
                            <div className="p-4 border-b bg-white">
                                <Input
                                    placeholder="Tìm kiếm khách hàng..."
                                    prefix={<Search size={18} />}
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                />
                            </div>

                            <div className="flex-1 overflow-y-auto">
                                <AnimatePresence>
                                    {filteredUsers.map((conversation) => {
                                        const isUnread = conversation.lengthIsRead > 0;
                                        const isOnline = onlineUsers?.includes(conversation.user?._id);
                                        return (
                                            <motion.div
                                                key={conversation._id}
                                                layout
                                                onClick={() => handleSelectUser(conversation)}
                                                className="p-4 cursor-pointer border-b hover:bg-gray-100"
                                            >
                                                <div className="flex gap-3">
                                                    <div className="relative">
                                                        <Avatar
                                                            src={getAvatarUrl(conversation.user?.avatar)}
                                                            size={48}
                                                        />
                                                        {isOnline && (
                                                            <span className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></span>
                                                        )}
                                                    </div>

                                                    <div className="flex-1">
                                                        <div className="flex justify-between">
                                                            <span className="font-semibold">
                                                                {conversation.user?.fullName}
                                                            </span>

                                                            {/* ✅ NGÀY + GIỜ */}
                                                            <span className="text-xs text-gray-400 text-right">
                                                                <div>
                                                                    {dayjs(
                                                                        conversation.lastMessage?.createdAt ||
                                                                            conversation.updatedAt,
                                                                    ).format('DD/MM/YYYY')}
                                                                </div>
                                                                <div className="text-[11px]">
                                                                    {dayjs(
                                                                        conversation.lastMessage?.createdAt ||
                                                                            conversation.updatedAt,
                                                                    ).format('HH:mm')}
                                                                </div>
                                                            </span>
                                                        </div>

                                                        {/* ✅ IN ĐẬM / NHẠT */}
                                                        <p
                                                            className={`text-sm truncate ${isUnread ? 'font-semibold text-black' : 'text-gray-400'}`}
                                                        >
                                                            {conversation.lastMessage?.content}
                                                        </p>
                                                    </div>
                                                </div>
                                            </motion.div>
                                        );
                                    })}
                                </AnimatePresence>
                            </div>
                        </div>

                        {/* CHAT */}
                        <div className="flex-1 flex flex-col">
                            {selectedUser ? (
                                <>
                                    <div className="p-4 border-b flex justify-between">
                                        <h3 className="font-bold">{selectedUser.user?.fullName}</h3>
                                        <Tag color="blue">Khách hàng</Tag>
                                    </div>

                                    <div className="flex-1 overflow-y-auto p-6 bg-gray-50">
                                        {messages.map((message) => {
                                            const isMine = isAdminMessage(message);
                                            return (
                                                <div
                                                    key={message._id}
                                                    className={`mb-4 flex ${isMine ? 'justify-end' : ''}`}
                                                >
                                                    <div
                                                        className={`px-4 py-2 rounded-2xl ${isMine ? 'bg-lime-400 text-white' : 'bg-white border'}`}
                                                    >
                                                        {message.content}
                                                    </div>
                                                </div>
                                            );
                                        })}
                                        <div ref={messagesEndRef} />
                                    </div>

                                    <div className="p-4 border-t bg-white flex gap-2">
                                        <TextArea
                                            ref={inputRef}
                                            value={inputMessage}
                                            onChange={(e) => setInputMessage(e.target.value)}
                                            onKeyPress={handleKeyPress}
                                        />
                                        <Button onClick={handleSendMessage} icon={<Send />} />
                                    </div>
                                </>
                            ) : (
                                <div className="flex-1 flex items-center justify-center">
                                    <MessageCircle size={48} />
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}

export default MessageManager;
