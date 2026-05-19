import React, { useState, useCallback } from 'react'
import { useUsers } from '../hooks/useUsers'
import UserCard from '../components/UserCard.jsx'
import UserFormModal from '../components/UserFormModal.jsx'
import ConfirmDialog from '../components/ConfirmDialog.jsx'
import SearchFilter from '../components/SearchFilter.jsx'
import Toast from '../components/Toast.jsx'

export default function Dashboard() {
  const [search, setSearch] = useState('')
  const [role, setRole] = useState('')
  const [editUser, setEditUser] = useState(null)
  const [showAddModal, setShowAddModal] = useState(false)
  const [deleteTarget, setDeleteTarget] = useState(null)
  const [deleting, setDeleting] = useState(false)
  const [toast, setToast] = useState({ message: '', type: 'success' })

  const filters = {}
  if (role) filters.role = role
  if (search) filters.search = search

  const { users, loading, error, createUser, updateUser, deleteUser } = useUsers(filters)

  const showToast = useCallback((message, type = 'success') => {
    setToast({ message, type })
  }, [])

  const handleAdd = async (data) => {
    await createUser(data)
    showToast(`User "${data.name}" added successfully!`)
  }

  const handleEdit = async (data) => {
    await updateUser(editUser.id, data)
    showToast(`User "${data.name}" updated successfully!`)
    setEditUser(null)
  }

  const handleDeleteConfirm = async () => {
    setDeleting(true)
    try {
      await deleteUser(deleteTarget.id)
      showToast(`User "${deleteTarget.name}" deleted.`)
      setDeleteTarget(null)
    } catch (err) {
      showToast(err.message, 'error')
    } finally {
      setDeleting(false)
    }
  }

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1 className="dashboard-title">
            <span>👥</span> User Management
          </h1>
          <p className="dashboard-subtitle">Manage your team members efficiently</p>
        </div>
        <button className="btn btn-primary add-btn" onClick={() => setShowAddModal(true)}>
          + Add User
        </button>
      </header>

      <SearchFilter
        search={search}
        role={role}
        onSearchChange={setSearch}
        onRoleChange={setRole}
      />

      <div className="stats-bar">
        <div className="stat-pill">
          <span className="stat-num">{users.length}</span>
          <span className="stat-label">{role || 'Total'} Users</span>
        </div>
      </div>

      {loading && (
        <div className="state-container">
          <div className="spinner" />
          <p>Loading users...</p>
        </div>
      )}

      {error && !loading && (
        <div className="state-container error-state">
          <span className="state-icon">⚠️</span>
          <p>Failed to load users: {error}</p>
          <p className="hint">Make sure the backend is running on <code>http://localhost:5000</code></p>
        </div>
      )}

      {!loading && !error && users.length === 0 && (
        <div className="state-container">
          <span className="state-icon">🔍</span>
          <p>No users found.</p>
          <button className="btn btn-secondary" onClick={() => { setSearch(''); setRole('') }}>
            Clear Filters
          </button>
        </div>
      )}

      {!loading && !error && users.length > 0 && (
        <div className="user-grid">
          {users.map((user) => (
            <UserCard key={user.id} user={user} onEdit={setEditUser} onDelete={setDeleteTarget} />
          ))}
        </div>
      )}

      {showAddModal && (
        <UserFormModal user={null} onClose={() => setShowAddModal(false)} onSubmit={handleAdd} />
      )}

      {editUser && (
        <UserFormModal user={editUser} onClose={() => setEditUser(null)} onSubmit={handleEdit} />
      )}

      <ConfirmDialog
        user={deleteTarget}
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
        loading={deleting}
      />

      <Toast
        message={toast.message}
        type={toast.type}
        onClose={() => setToast({ message: '', type: 'success' })}
      />
    </div>
  )
}
