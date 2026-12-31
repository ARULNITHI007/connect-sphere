import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom';import {AuthProvider,useAuth} from './context/AuthContext';import Navbar from './components/Navbar';import Auth from './pages/Auth';import Feed from './pages/Feed';import People from './pages/People';import Profile from './pages/Profile';

function Protected({children}) {
    const {user} = useAuth();
    return user ? children : <Navigate to="/login" replace/>
}

function Shell() {
    const {user} = useAuth();
    return <>{user && <Navbar/>}<Routes><Route path="/login"
                                               element={user ? <Navigate to="/"/> : <Auth mode="login"/>}/><Route
        path="/register" element={user ? <Navigate to="/"/> : <Auth mode="register"/>}/><Route path="/" element={
        <Protected><Feed/></Protected>}/><Route path="/people" element={<Protected><People/></Protected>}/><Route
        path="/profile" element={<Protected><Profile/></Protected>}/><Route path="*"
                                                                            element={<Navigate to="/"/>}/></Routes></>
}

export default function App(){return <AuthProvider><BrowserRouter><Shell/></BrowserRouter></AuthProvider>}
