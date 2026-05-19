import React from 'react'

const roleColors = {
  Developer: '#4f8ef7',
  Designer: '#f76fd8',
  Manager: '#f7a44f',
  Tester: '#4fcf8e',
  DevOps: '#cf4f4f',
}

export default function UserCard({ user, onEdit, onDelete }) {
  const roleColor = roleColors[user.role] || '#888'

  return (
    <div className="user-card">
      <div className="card-header">
        <div className="avatar" style={{ background: roleColor }}>
          {user.name.split(' ').map((n) => n[0]).join('').slice(0, 2)}
        </div>
        <div className="card-actions">
          <button className="btn-icon" onClick={() => onEdit(user)} title="Edit">✏️</button>
          <button className="btn-icon" onClick={() => onDelete(user)} title="Delete">🗑️</button>
        </div>
      </div>
      <div className="card-body">
        <h3 className="user-name">{user.name}</h3>
        <span className="role-badge" style={{ background: roleColor + '22', color: roleColor }}>
          {user.role}
        </span>
        <p className="user-bio">{user.bio || 'No bio provided.'}</p>
      </div>
      <div className="card-footer">
        <div className="user-detail">
          <span>📧</span>
          <a href={`mailto:${user.email}`}>{user.email}</a>
        </div>
        <div className="user-detail">
          <span>🏢</span>
          <span>{user.company || '—'}</span>
        </div>
        {user.website && (
          <div className="user-detail">
            <span>🌐</span>
            <a href={user.website} target="_blank" rel="noreferrer">
              {user.website.replace(/^https?:\/\//, '')}
            </a>
          </div>
        )}
      </div>
    </div>
  )
}
