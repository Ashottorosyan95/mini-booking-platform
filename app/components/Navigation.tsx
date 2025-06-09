'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { createClient } from '@/utils/supabase/client'
import { useEffect, useState } from 'react'
import { logout } from '../auth/actions'

export default function Navigation() {
  const pathname = usePathname()
  const [isAdmin, setIsAdmin] = useState(false)
  const [username, setUsername] = useState('')
  const supabase = createClient()

  useEffect(() => {
    checkUserStatus()
  }, [])

  async function checkUserStatus() {
    const { data: { user } } = await supabase.auth.getUser()
    setIsAdmin(user?.user_metadata?.role === 'admin')
    setUsername(user?.user_metadata?.username || user?.email?.split('@')[0] || '')
  }

  // Don't show navigation on login and register pages
  if (pathname?.includes('login') || pathname?.includes('register')) {
    return null
  }

  return (
    <nav className="bg-white shadow">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between h-16">
          <div className="flex">
            <div className="hidden sm:ml-6 sm:flex sm:space-x-8">
              <Link
                href="/"
                className={`${
                  pathname === '/'
                    ? 'border-indigo-500 text-gray-900'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors`}
                title="View Dashboard"
              >
                Home
              </Link>
              <Link
                href="/entities"
                className={`${
                  pathname === '/entities'
                    ? 'border-indigo-500 text-gray-900'
                    : 'border-transparent text-gray-500 hover:border-gray-300 hover:text-gray-700'
                } inline-flex items-center px-1 pt-1 border-b-2 text-sm font-medium transition-colors`}
                title="Manage All Bookings"
              >
                Entities
              </Link>
            </div>
          </div>
          <div className="hidden sm:ml-6 sm:flex sm:items-center space-x-4">
            <span className="text-gray-700">Welcome, {username}</span>
            <form action={logout}>
              <button
                type="submit"
                className="text-gray-500 hover:text-gray-700 px-3 py-2 rounded-md text-sm font-medium transition-colors"
                title="Sign Out of Your Account"
              >
                Sign Out
              </button>
            </form>
          </div>
        </div>
      </div>
    </nav>
  )
} 