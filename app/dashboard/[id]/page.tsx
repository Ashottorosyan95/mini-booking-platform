'use client'

import { useState, useEffect } from 'react'
import { createClient } from '@/utils/supabase/client'
import { useRouter } from 'next/navigation'
import Link from 'next/link'

interface Entity {
  id: string
  name: string
  address: string
  capacity: number
  description: string
  created_at: string
}

export default function EntityDetailsPage({ params }: { params: { id: string } }) {
  const [entity, setEntity] = useState<Entity | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false)
  const router = useRouter()
  const supabase = createClient()

  useEffect(() => {
    fetchEntity()
  }, [params.id])

  async function fetchEntity() {
    try {
      const { data, error } = await supabase
        .from('entities')
        .select('*')
        .eq('id', params.id)
        .single()

      if (error) throw error
      setEntity(data)
    } catch (err) {
      console.error('Error fetching entity:', err)
      setError('Failed to load entity details')
    } finally {
      setIsLoading(false)
    }
  }

  async function generatePdf() {
    setIsGeneratingPdf(true)
    try {
      // Here you would typically call your PDF generation service
      // For now, we'll just create a document record
      const { error } = await supabase
        .from('entity_documents')
        .insert([
          {
            entity_id: params.id,
            document_type: 'info_pdf',
            file_path: `/documents/${params.id}/info.pdf`,
            file_name: `${entity?.name}-info.pdf`,
          },
        ])

      if (error) throw error

      // In a real application, you would:
      // 1. Generate the PDF on the server
      // 2. Store it in Supabase Storage
      // 3. Return the download URL
      alert('PDF generation started. You will be notified when it\'s ready.')
    } catch (err) {
      console.error('Error generating PDF:', err)
      setError('Failed to generate PDF')
    } finally {
      setIsGeneratingPdf(false)
    }
  }

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center">Loading...</div>
        </div>
      </div>
    )
  }

  if (!entity) {
    return (
      <div className="min-h-screen bg-gray-50 p-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center text-red-600">Entity not found</div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 p-8">
      <div className="max-w-3xl mx-auto">
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-4 py-5 sm:px-6 flex justify-between items-center">
            <div>
              <h3 className="text-lg leading-6 font-medium text-gray-900">
                Entity Details
              </h3>
              <p className="mt-1 max-w-2xl text-sm text-gray-500">
                Created on {new Date(entity.created_at).toLocaleDateString()}
              </p>
            </div>
            <div className="flex space-x-3">
              <Link
                href={`/dashboard/${params.id}/edit`}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                Edit
              </Link>
              <button
                onClick={generatePdf}
                disabled={isGeneratingPdf}
                className="inline-flex items-center px-4 py-2 border border-transparent rounded-md shadow-sm text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 disabled:bg-indigo-400"
              >
                {isGeneratingPdf ? 'Generating...' : 'Generate PDF'}
              </button>
            </div>
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3">
              {error}
            </div>
          )}

          <div className="border-t border-gray-200 px-4 py-5 sm:px-6">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-8 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-gray-500">Name</dt>
                <dd className="mt-1 text-sm text-gray-900">{entity.name}</dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-gray-500">Address</dt>
                <dd className="mt-1 text-sm text-gray-900">{entity.address}</dd>
              </div>

              <div>
                <dt className="text-sm font-medium text-gray-500">Capacity</dt>
                <dd className="mt-1 text-sm text-gray-900">{entity.capacity}</dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-gray-500">Description</dt>
                <dd className="mt-1 text-sm text-gray-900">{entity.description}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  )
} 