import React from 'react'

const ROLES = ['', 'Developer', 'Designer', 'Manager', 'Tester', 'DevOps']

export default function SearchFilter({ search, role, onSearchChange, onRoleChange }) {
  return (
    <div className="search-filter-bar">
      <div className="search-wrapper">
        <span className="search-icon">🔍</span>
        <input
          className="search-input"
          type="text"
          placeholder="Search by name, email, or company..."
          value={search}
          onChange={(e) => onSearchChange(e.target.value)}
        />
        {search && (
          <button className="search-clear" onClick={() => onSearchChange('')}>✕</button>
        )}
      </div>
      <div className="role-filter">
        {ROLES.map((r) => (
          <button
            key={r || 'all'}
            className={`role-btn ${role === r ? 'active' : ''}`}
            onClick={() => onRoleChange(r)}
          >
            {r || 'All Roles'}
          </button>
        ))}
      </div>
    </div>
  )
}
