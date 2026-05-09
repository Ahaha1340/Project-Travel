import { useState, useRef, useEffect } from 'react';
import { Button, Input, Spin, Typography } from 'antd';
import { SendOutlined } from '@ant-design/icons';
// Import thêm các hàm API và store
import { requestChatbot, requestGetMessageChatbot } from '../config/UserRequest';
import { useStore } from '../hooks/useStore';

const { Text } = Typography;

function Chatbot({ onClose }) {
    const { dataUser } = useStore(); // Lấy thông tin user để kiểm tra đăng nhập
    const [messages, setMessages] = useState([]);
    const [inputValue, setInputValue] = useState('');
    const [isLoading, setIsLoading] = useState(false);
    const messagesEndRef = useRef(null);

    const scrollToBottom = () => {
        messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    };

    // Load lịch sử chat hoặc lời chào mặc định
    useEffect(() => {
        const fetchHistory = async () => {
            try {
                if (dataUser?._id) {
                    const res = await requestGetMessageChatbot();
                    if (res?.metadata?.length > 0) {
                        setMessages(res.metadata);
                        return;
                    }
                }
                // Nếu chưa login hoặc chưa có tin nhắn, hiện lời chào
                setMessages([
                    {
                        sender: 'bot',
                        content:
                            '👋 Xin chào! Tôi là AI tư vấn du lịch. Bạn cần tôi tìm tour hay phòng khách sạn nào không?',
                        timestamp: new Date(),
                    },
                ]);
            } catch (error) {
                console.error('Lỗi fetch lịch sử:', error);
            }
        };
        fetchHistory();
    }, [dataUser?._id]);

    useEffect(() => {
        scrollToBottom();
    }, [messages]);

    const handleSend = async () => {
        if (!inputValue.trim() || isLoading) return;

        const userMsgContent = inputValue;
        const userMessage = {
            sender: 'user',
            content: userMsgContent,
            timestamp: new Date(),
        };

        // 1. Hiển thị tin nhắn của user ngay lập tức
        setMessages((prev) => [...prev, userMessage]);
        setInputValue('');
        setIsLoading(true);

        try {
            // 2. Gọi API thật để AI trả lời
            const res = await requestChatbot({ question: userMsgContent });

            if (res && res.metadata) {
                const botMessage = {
                    sender: 'bot',
                    content: res.metadata, // Dữ liệu tour chuyên nghiệp từ AI trả về ở đây
                    timestamp: new Date(),
                };
                setMessages((prev) => [...prev, botMessage]);
            }
        } catch (error) {
            console.error('Lỗi AI:', error);
            setMessages((prev) => [
                ...prev,
                {
                    sender: 'bot',
                    content: 'Xin lỗi, tôi đang bận xử lý dữ liệu tour. Bạn vui lòng thử lại sau giây lát!',
                    timestamp: new Date(),
                },
            ]);
        } finally {
            setIsLoading(false);
        }
    };

    const handleKeyPress = (e) => {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            handleSend();
        }
    };

    const formatTime = (timestamp) => {
        const date = new Date(timestamp);
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    };

    // GIỮ NGUYÊN TOÀN BỘ UI GỐC CỦA BẠN DƯỚI ĐÂY
    return (
        <div className="flex flex-col h-[500px] w-[350px] bg-white shadow-2xl rounded-2xl overflow-hidden border border-gray-200">
            {/* Header giữ nguyên */}
            <div className="bg-gradient-to-r from-purple-600 via-pink-600 to-blue-600 text-white p-4 flex justify-between items-center">
                <h3 className="font-semibold text-lg">AI hỗ trợ khách hàng</h3>

                <button onClick={onClose} className="text-white text-lg font-bold hover:opacity-70">
                    ✕
                </button>
            </div>

            {/* Danh sách tin nhắn giữ nguyên */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
                {messages.map((message, index) => (
                    <div key={index} className={`flex ${message.sender === 'user' ? 'justify-end' : 'justify-start'}`}>
                        <div
                            className={`rounded-xl px-4 py-2 max-w-[85%] shadow-sm ${
                                message.sender === 'user'
                                    ? 'bg-blue-500 text-white'
                                    : 'bg-white text-gray-800 border border-gray-100'
                            }`}
                        >
                            <p className="m-0 whitespace-pre-wrap">{message.content}</p>
                            <Text
                                className={`text-[10px] ${message.sender === 'user' ? 'text-blue-100' : 'text-gray-400'}`}
                            >
                                {formatTime(message.timestamp)}
                            </Text>
                        </div>
                    </div>
                ))}
                {isLoading && (
                    <div className="flex justify-start">
                        <Spin size="small" />
                        <span className="text-xs text-gray-400 ml-2">AI đang trả lời...</span>
                    </div>
                )}
                <div ref={messagesEndRef} />
            </div>

            {/* Ô nhập liệu giữ nguyên */}
            <div className="p-3 border-t flex gap-2 bg-white">
                <Input.TextArea
                    value={inputValue}
                    onChange={(e) => setInputValue(e.target.value)}
                    onKeyPress={handleKeyPress}
                    placeholder="Nhập tin nhắn..."
                    autoSize={{ minRows: 1, maxRows: 3 }}
                    className="rounded-lg"
                />

                <Button
                    type="primary"
                    icon={<SendOutlined />}
                    onClick={handleSend}
                    className="bg-blue-600 flex items-center justify-center"
                    disabled={isLoading}
                />
            </div>
        </div>
    );
}

export default Chatbot;
