import { useState, useEffect, useCallback } from 'react'
import { api } from '../utils/api'

export function useUsers(filters = {}) {
  const [users, setUsers] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  const fetchUsers = useCallback(async () => {
    setLoading(true)
    setError(null)
    try {
      const data = await api.getUsers(filters)
      setUsers(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [JSON.stringify(filters)])

  useEffect(() => { fetchUsers() }, [fetchUsers])

  const createUser = async (userData) => {
    const newUser = await api.createUser(userData)
    setUsers((prev) => [...prev, newUser])
    return newUser
  }

  const updateUser = async (id, userData) => {
    const updated = await api.updateUser(id, userData)
    setUsers((prev) => prev.map((u) => (u.id === id ? updated : u)))
    return updated
  }

  const deleteUser = async (id) => {
    await api.deleteUser(id)
    setUsers((prev) => prev.filter((u) => u.id !== id))
  }

  return { users, loading, error, refetch: fetchUsers, createUser, updateUser, deleteUser }
}
