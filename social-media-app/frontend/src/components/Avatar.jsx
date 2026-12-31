export default function Avatar({user, size = ''}) {
  const label = user?.username?.[0]?.toUpperCase() || '?';
  return user?.avatarUrl
      ?
      <img className={`avatar ${size} avatar-photo`} src={user.avatarUrl} alt={`${user.username || 'User'} profile`}/> :
      <div className={`avatar ${size}`}>{label}</div>;
}
