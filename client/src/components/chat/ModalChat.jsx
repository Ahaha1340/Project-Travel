import { useState, useEffect, useRef } from 'react';
import { Avatar, Input, Button } from 'antd';
import { Send, User } from 'lucide-react';
import dayjs from 'dayjs';
import { useStore } from '../../hooks/useStore';
import { requestCreateMessage, requestGetMessageByConversationIdAdmin } from '../../config/MessageRequest';

const { TextArea } = Input;

function ModalChat({ onClose }) {
    const { dataUser, dataConversation, newMessage } = useStore();

    const [messages, setMessages] = useState([]);
    const [inputMessage, setInputMessage] = useState('');

    const messagesEndRef = useRef(null);
    const inputRef = useRef(null);

    useEffect(() => {
        if (dataConversation) {
            const fetchMessages = async () => {
                const res = await requestGetMessageByConversationIdAdmin(dataConversation);
                setMessages(res.metadata.messages);
            };

            fetchMessages();
        }
    }, [dataConversation]);

    useEffect(() => {
        if (newMessage) {
            setMessages((prev) => [...prev, newMessage]);
        }
    }, [newMessage]);

    useEffect(() => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages]);

    const handleSendMessage = async () => {
        if (!inputMessage.trim()) return;

        const message = {
            id: Date.now(),
            text: inputMessage,
            sender: 'user',
            timestamp: new Date(),
        };

        setMessages((prev) => [...prev, message]);
        setInputMessage('');

        const data = {
            conversationId: dataConversation,
            content: inputMessage,
        };

        await requestCreateMessage(data);
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSendMessage();
        }
    };

    const isUserMessage = (message) => {
        return message.sender === 'user' || message.sender === dataUser?._id || message.sender?._id === dataUser?._id;
    };

    return (
        <div className="w-[400px] bg-white rounded-2xl shadow-2xl overflow-hidden">
            <div className="bg-gradient-to-r from-red-500 to-orange-500 p-4 text-white">
                <h3 className="font-bold text-lg">Hỗ trợ khách hàng</h3>
                <button onClick={onClose} className="absolute right-3 top-2 text-white text-lg font-bold">
                    ✕
                </button>
            </div>

            <div className="h-[380px] overflow-y-auto p-4 bg-gray-50">
                {messages.map((message) => (
                    <div
                        key={message.id || message._id}
                        className={`mb-4 flex ${isUserMessage(message) ? 'justify-end' : 'justify-start'}`}
                    >
                        <div className="flex gap-2 max-w-[75%]">
                            {!isUserMessage(message) && (
                                <Avatar size={32}>
                                    <User size={16} />
                                </Avatar>
                            )}

                            <div>
                                <div
                                    className={`px-4 py-2 rounded-xl ${
                                        isUserMessage(message) ? 'bg-red-500 text-white' : 'bg-white border'
                                    }`}
                                >
                                    {message.content || message.text}
                                </div>

                                <span className="text-xs text-gray-400">
                                    {dayjs(message.timestamp || message.createdAt).format('HH:mm')}
                                </span>
                            </div>
                        </div>
                    </div>
                ))}

                <div ref={messagesEndRef} />
            </div>

            <div className="p-3 border-t flex gap-2">
                <TextArea
                    ref={inputRef}
                    value={inputMessage}
                    onChange={(e) => setInputMessage(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Nhập tin nhắn..."
                    autoSize={{ minRows: 1, maxRows: 3 }}
                />

                <Button type="primary" icon={<Send size={18} />} onClick={handleSendMessage} />
            </div>
        </div>
    );
}

export default ModalChat;
