import {createContext, useContext, useState} from 'react';
import api from '../services/api';

const AuthContext = createContext(null);

export function AuthProvider({children}) {
    const [user, setUser] = useState(() => {
        try {
            return JSON.parse(localStorage.getItem('user'))
        } catch {
            return null
        }
    });
    const save = data => {
        localStorage.setItem('token', data.token);
        localStorage.setItem('user', JSON.stringify(data.user));
        setUser(data.user)
    };
    const login = async (username, password) => save((await api.post('/auth/login', {username, password})).data);
    const register = async (username, email, password) => save((await api.post('/auth/register', {
        username,
        email,
        password
    })).data);
    const updateUser = data => {
        const next = {...user, ...data};
        localStorage.setItem('user', JSON.stringify(next));
        setUser(next)
    };
    const logout=()=>{localStorage.removeItem('token');localStorage.removeItem('user');setUser(null)};
    return <AuthContext.Provider value={{user, login, register, logout, updateUser}}>{children}</AuthContext.Provider>
}

export const useAuth=()=>useContext(AuthContext);
