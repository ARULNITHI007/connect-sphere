import {Link, useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';
import {LogOut, Users} from 'lucide-react';

export default function Navbar(){
    const {user,logout}=useAuth();
    const nav=useNavigate();
    return <nav className="topbar"><Link className="brand" to="/">✦ connect</Link>
        <div className="navlinks"><Link to="/">Feed</Link>
            <Link to="/people">Discover</Link>
            <Link to="/profile">@{user?.username}</Link>
            <button className="icon-btn" title="Logout" onClick={()=>{logout();nav('/login')}}>
                <LogOut size={18}/></button></div></nav>}
