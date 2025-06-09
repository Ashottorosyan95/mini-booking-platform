'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import Link from 'next/link'
import { useRouter } from 'next/navigation'

interface Entity {
  id: string
  name: string
  address: string
  capacity: number
  description: string
  created_at: string
}

export default function EntitiesPage() {
  const [entities, setEntities] = useState<Entity[]>([])
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isAdmin, setIsAdmin] = useState(false)
  const router = useRouter()
  const supabase = createClient();

  
  useEffect(() => {
    checkAdminAndFetchEntities();
  }, []);
  

  async function checkAdminAndFetchEntities() {
    try {
      // Check if user is admin
      const { data: { user }, error: userError } = await supabase.auth.getUser()
      
      if (userError) throw userError
      
      if (!user) {
        router.push('/login')
        return
      }

      // Check if user has admin role
      const role = user.user_metadata?.role || 'user'
      const isUserAdmin = role === 'admin'
      setIsAdmin(isUserAdmin)

      // Fetch entities only if user is admin
      let query = supabase
        .from('entities')
        .select('*')
        .order('created_at', { ascending: false })

      if (isUserAdmin) {
        query = query.eq('owner_user_id', user.id)
      }
      
      const { data, error } = await query
      if (error) throw error
  
      setEntities(data || [])
    } catch (err) {
      console.error('Error:', err)
      setError('Failed to load entities')
    } finally {
      setIsLoading(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-bold text-gray-900">{isAdmin ? "Manage Entities" : "Entities"}</h1>
          {isAdmin ? 
            <Link
              href="/entities/new"
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-indigo-600 hover:bg-indigo-700"
            >
              Add New Entity
            </Link> : null
          }
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded mb-4">
            {error}
          </div>
        )}

        {entities.length === 0 ? (
          <div className="text-center py-12">
            <h3 className="text-lg font-medium text-gray-900">No entities yet</h3>
            <p className="mt-1 text-sm text-gray-500">
              Get started by creating a new entity.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {entities.map((entity) => (
              <div
                key={entity.id}
                className="bg-white overflow-hidden shadow rounded-lg"
              >
                <div className="p-6">
                  <h3 className="text-lg font-medium text-gray-900">
                    {entity.name}
                  </h3>
                  <p className="mt-1 text-sm text-gray-500">{entity.address}</p>
                  <div className="mt-4 flex items-center justify-between">
                    <div className="text-sm text-gray-500">
                      Capacity: {entity.capacity}
                    </div>
                    <div className="flex space-x-2">
                      <Link
                        href={`/entities/${entity.id}`}
                        className="text-indigo-600 hover:text-indigo-900"
                      >
                        View
                      </Link>
                      {isAdmin ? 
                        <Link
                          href={`/entities/${entity.id}/edit`}
                          className="text-indigo-600 hover:text-indigo-900"
                        >
                          Edit
                        </Link> : null
                      }
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
} 