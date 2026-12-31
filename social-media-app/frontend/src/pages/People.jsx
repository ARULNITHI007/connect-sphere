import {useState} from 'react';import api from '../services/api';import Avatar from '../components/Avatar';
export default function People() {
    const [q, setQ] = useState(''), [users, setUsers] = useState([]);

    async function search(v) {
        setQ(v);
        if (v.trim()) {
            const r = await api.get('/users', {params: {search: v}});
            setUsers(r.data)
        } else setUsers([])
    }

    async function follow(id) {
        await api.post(`/users/${id}/follow`);
        setUsers(users.filter(u=>u.id!==id))}return <main className="narrow"><h1>Discover people</h1>
        <p className="muted">Search by username or email.</p><input className="search" value={q}
                                                                    onChange={e => search(e.target.value)}
                                                                    placeholder="Search people..."/>{users.map(u => <div
            className="person card-soft" key={u.id}>
            <Avatar user={u}/>
            <div><b>@{u.username}</b>
        <p>{u.bio||'New to Connect'}</p></div><button className="follow" onClick={()=>follow(u.id)}>Follow</button></div>)}</main>}
