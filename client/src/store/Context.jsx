import { createContext, useState } from 'react';

const Context = createContext();

export const ContextProvider = ({ children }) => {
    const [dataUser, setDataUser] = useState(null);
    const [newMessage, setNewMessage] = useState(null);

    // 🔥 thêm cái này
    const [onlineUsers, setOnlineUsers] = useState([]);

    return (
        <Context.Provider
            value={{
                dataUser,
                setDataUser,
                newMessage,
                setNewMessage,
                onlineUsers,
                setOnlineUsers,
            }}
        >
            {children}
        </Context.Provider>
    );
};

export default Context;
