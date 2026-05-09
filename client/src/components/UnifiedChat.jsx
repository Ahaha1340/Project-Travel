import { useState } from 'react';
import Chatbot from './ChatBot';
import ModalChat from './chat/ModalChat';

export default function UnifiedChat() {
    const [mode, setMode] = useState(null);
    const closeChat = () => {
        setMode(null);
    };
    const openAI = () => {
        setMode('ai');
    };

    const openStaff = () => {
        setMode('staff');
    };

    return (
        <div className="fixed bottom-6 right-6 flex flex-col items-end gap-3 z-50">
            {!mode && (
                <>
                    <button onClick={openStaff} className="bg-red-500 text-white px-4 py-2 rounded-full shadow-lg">
                        👨‍💼 Chat với nhân viên
                    </button>

                    <button onClick={openAI} className="bg-purple-500 text-white px-4 py-2 rounded-full shadow-lg">
                        🤖 Chat AI
                    </button>
                </>
            )}

            {mode === 'ai' && (
                <>
                    <Chatbot onClose={closeChat} />

                    <button onClick={() => setMode('staff')} className="bg-white border px-4 py-2 rounded shadow">
                        👨‍💼 Chat với nhân viên
                    </button>
                </>
            )}

            {mode === 'staff' && (
                <>
                    <ModalChat onClose={closeChat} />

                    <button onClick={() => setMode('ai')} className="bg-white border px-4 py-2 rounded shadow">
                        🤖 Chat AI
                    </button>
                </>
            )}
        </div>
    );
}
