import {useState} from 'react';
import {Heart, MessageCircle, Send, MoreHorizontal} from 'lucide-react';
import api from '../services/api';
import Avatar from './Avatar';

export default function PostCard({post, onChanged}) {
    const [liked, setLiked] = useState(post.likedByMe), [count, setCount] = useState(post.likeCount), [comments, setComments] = useState([]), [show, setShow] = useState(false), [text, setText] = useState('');

    async function toggle() {
        const r = await api({method: liked ? 'delete' : 'post', url: `/posts/${post.id}/like`});
        setLiked(!liked);
        setCount(r.data.likeCount)
    }

    async function openComments() {
        if (!show) {
            const r = await api.get(`/posts/${post.id}/comments`);
            setComments(r.data)
        }
        setShow(!show)
    }

    async function addComment(e) {
        e.preventDefault();
        if (!text.trim()) return;
        const r = await api.post(`/posts/${post.id}/comments`, {content: text});
        setComments([...comments, r.data]);
        setText('')
    }

    return <article className="post card-soft">
        <div className="post-head"><Avatar user={post.author}/>
            <div><b>@{post.author.username}</b><small>{new Date(post.createdAt).toLocaleString()}</small></div>
            <MoreHorizontal className="muted"/></div>
        <p className="post-content">{post.content}</p>{post.imageUrl &&
        <img className="post-image" src={post.imageUrl} alt="Post"/>}
        <div className="post-actions">
            <button onClick={toggle} className={liked ? 'liked' : ''}><Heart size={19}
                                                                             fill={liked ? 'currentColor' : 'none'}/>{count}
            </button>
            <button onClick={openComments}><MessageCircle size={19}/>{post.commentCount}</button>
        </div>
        {show &&
            <section className="comments">{comments.map(c => <p key={c.id}><b>@{c.author.username}</b> {c.content}</p>)}
                <form onSubmit={addComment}><input value={text} onChange={e => setText(e.target.value)}
                                                   placeholder="Write a comment..."/>
                    <button><Send size={17}/></button>
                </form>
            </section>}</article>
}
