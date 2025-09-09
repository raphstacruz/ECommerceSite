import { createContext } from 'react';

const token = localStorage.getItem('token');
const persistedUser = JSON.parse(localStorage.getItem('user') || 'null');

const UserContext = createContext({
    user: persistedUser || { id: null, isAdmin: null },
    token,
    setUser: () => {},
    unsetUser: () => {},
    authReady: false,
    setAuthReady: () => {},
});

export default UserContext;