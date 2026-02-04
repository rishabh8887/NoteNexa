import React, { useEffect, useState } from 'react'
import axios from 'axios'

export default function FileList() {
  const [files, setFiles] = useState([])
  const [loading, setLoading] = useState(true)
  const [categoryFilter, setCategoryFilter] = useState('')

  // Fetch files (optionally filtered)
  const fetchFiles = async (selectedCategory = '') => {
    setLoading(true)
    try {
      const params = {}
      if (selectedCategory) params.category = selectedCategory
      const res = await axios.get('/api/files', { params })
      setFiles(res.data || [])
    } catch (err) {
      console.error('Failed to fetch files', err)
      setFiles([])
    } finally {
      setLoading(false)
    }
  }

  // Reload when category changes or refresh event triggered
  useEffect(() => {
    fetchFiles(categoryFilter)
  }, [categoryFilter])

  useEffect(() => {
    const handler = () => fetchFiles(categoryFilter)
    window.addEventListener('notenexa-refresh', handler)
    return () => window.removeEventListener('notenexa-refresh', handler)
  }, [categoryFilter])

  if (loading) return <div className="text-center text-gray-600">Loading files...</div>

  return (
    <div className="space-y-4">
      {/* Category filter */}
      <div className="flex flex-wrap items-center justify-between mb-3">
        <h2 className="text-xl font-semibold">Uploaded Files</h2>

        <div className="flex items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="border border-gray-300 rounded px-3 py-1 text-sm focus:ring-indigo-500 focus:border-indigo-500"
          >
            <option value="">All Categories</option>
            <option value="lecture-notes">Lecture Notes</option>
            <option value="assignment">Assignment</option>
            <option value="invoice">Invoice</option>
            <option value="pdf">PDF</option>
            <option value="document">Document</option>
            <option value="presentation">Presentation</option>
            <option value="spreadsheet">Spreadsheet</option>
            <option value="image">Image</option>
            <option value="text">Text</option>
            <option value="unknown">Unknown</option>
          </select>

          <button
            onClick={() => {
              setCategoryFilter('')
              fetchFiles('')
            }}
            className="px-3 py-1 border rounded text-sm hover:bg-gray-100 transition"
          >
            Reset
          </button>
        </div>
      </div>

      {/* File list */}
      {files.length === 0 ? (
        <div className="text-center text-gray-500 py-6">No files found.</div>
      ) : (
        <div className="grid gap-3">
          {files.map((f) => (
            <div
              key={f._id}
              className="flex items-center justify-between p-4 bg-white rounded-lg shadow-sm border hover:shadow-md transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center gap-2">
                <div>
                  <div className="font-medium text-gray-800">{f.filename}</div>
                  <div className="text-xs text-gray-500 flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-gray-100 border rounded text-gray-600">
                      {f.category || 'unknown'}
                    </span>
                    <span>{new Date(f.uploadedAt).toLocaleString()}</span>
                  </div>
                </div>
              </div>

              <div className="flex gap-2">
                <a
                  href={`/api/files/${f.fileId}`}
                  className="px-3 py-1 text-sm border rounded text-indigo-600 hover:bg-indigo-50"
                >
                  Download
                </a>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
