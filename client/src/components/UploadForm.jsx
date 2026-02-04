import React, { useRef, useState } from 'react'
import axios from 'axios'

export default function UploadForm() {
  const fileInputRef = useRef(null)
  const [file, setFile] = useState(null)
  const [status, setStatus] = useState('')
  const [progress, setProgress] = useState(0)

  // When a file is selected
  const handleFileChange = (e) => {
    const selectedFile = e.target.files?.[0]
    setFile(selectedFile || null)
    setStatus('')
    setProgress(0)
  }

  // When user clicks on the dashed area
  const handleChooseFile = () => {
    // Trigger native file picker directly in the click handler
    if (fileInputRef.current) {
      fileInputRef.current.value = null // reset previous selection
      fileInputRef.current.click()
    }
  }

  // Upload logic
  const handleUpload = async (e) => {
    e.preventDefault()
    if (!file) {
      setStatus('Please select a file first.')
      return
    }

    const formData = new FormData()
    formData.append('file', file)

    try {
      setStatus('Uploading...')
      const res = await axios.post('/api/files/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
        onUploadProgress: (evt) => {
          if (evt.total) {
            setProgress(Math.round((evt.loaded * 100) / evt.total))
          }
        }
      })

      if (res.data?.ok) {
        setStatus('✅ Upload successful!')
        setFile(null)
        setProgress(0)
        // Let FileList refresh
        window.dispatchEvent(new Event('notenexa-refresh'))
      } else {
        setStatus('❌ Upload failed.')
      }
    } catch (err) {
      console.error('Upload error:', err)
      setStatus('❌ Upload error. Check console.')
    }
  }

  return (
    <section className="p-4 border rounded-lg mb-6">
      {/* Hidden file input controlled by ref */}
      <input
        ref={fileInputRef}
        type="file"
        onChange={handleFileChange}
        style={{ display: 'none' }}
      />

      <form onSubmit={handleUpload} className="flex flex-col sm:flex-row gap-4 items-center">
        {/* Clickable dashed box */}
        <div
          onClick={handleChooseFile}
          role="button"
          tabIndex={0}
          onKeyDown={(e) => {
            if (e.key === 'Enter' || e.key === ' ') handleChooseFile()
          }}
          className="flex-1 cursor-pointer p-6 border-2 border-dashed rounded-lg text-center hover:bg-gray-50 focus:outline-none select-none"
          aria-label="Select file to upload"
        >
          {file ? (
            <>
              <div className="font-semibold">{file.name}</div>
              <div className="text-xs text-gray-500">
                {(file.size / 1024).toFixed(1)} KB
              </div>
            </>
          ) : (
            <span className="text-gray-600">
              Click to select a file (Max: 50 MB)
            </span>
          )}
        </div>

        {/* Upload button */}
        <button
          type="submit"
          className="px-5 py-2 bg-indigo-600 text-white rounded hover:bg-indigo-700 transition"
        >
          Upload
        </button>
      </form>

      {/* Progress bar */}
      {progress > 0 && (
        <div className="w-full bg-gray-200 h-2 rounded mt-3 overflow-hidden">
          <div
            className="bg-indigo-500 h-2"
            style={{
              width: `${progress}%`,
              transition: 'width 0.3s ease-in-out'
            }}
          />
        </div>
      )}

      {/* Status message */}
      {status && (
        <p className="mt-2 text-sm text-gray-700 text-center">{status}</p>
      )}
    </section>
  )
}
