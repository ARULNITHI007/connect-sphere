import {useState} from 'react';
import {Link, useNavigate} from 'react-router-dom';
import {useAuth} from '../context/AuthContext';

export default function Auth({mode}) {
    const [username, setUsername] = useState(''), [email, setEmail] = useState(''), [password, setPassword] = useState(''), [error, setError] = useState(''), [busy, setBusy] = useState(false);
    const {login, register} = useAuth();
    const nav = useNavigate();

    async function submit(e) {
        e.preventDefault();
        setBusy(true);
        setError('');
        try {
            if (mode === 'login') await login(username, password); else await register(username, email, password);
            nav('/')
        } catch (err) {
            setError(err.response?.data?.message || 'Unable to continue. Check your details and backend connection.')
        } finally {
            setBusy(false)
        }
    }

    return <main className="auth-wrap">
        <section className="auth-card">
            <div className="brand large">✦ connect</div>
            <h1>
                {mode === 'login' ?'Welcome back':'Create your account'}</h1>
            <p className="muted">A place to share what matters.</p>
            <form onSubmit={submit}>
                <label>Username</label>
                <input required minLength="3" value={username}
                       onChange={e=>setUsername(e.target.value)}
                       placeholder="yourname"/>
                {mode==='register'&&<>
                    <label>Email</label>
                    <input type="email" required value={email}
                           onChange={e=>setEmail(e.target.value)}
                           placeholder="you@example.com"/></>}
                <label>Password</label>
                <input type="password" required minLength="8" value={password}
                       onChange={e=>setPassword(e.target.value)}
                       placeholder="At least 8 characters"/>
                {error&&<p className="error">{error}</p>}
                <button className="primary full" disabled={busy}>
                    {busy?'Please wait...':mode==='login'?'Sign in':'Create account'}</button>
            </form>
            <p className="auth-switch">{mode==='login'?"New to Connect?":"Already have an account?"}
                <Link to={mode==='login'?'/register':'/login'}>{mode==='login'?'Create an account':'Sign in'}</Link>
            </p></section></main>}
