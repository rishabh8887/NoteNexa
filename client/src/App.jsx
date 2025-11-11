import React from 'react'
import UploadForm from './components/UploadForm'
import FileList from './components/FileList'


export default function App(){
return (
<div className="min-h-screen flex items-start justify-center p-6">
<div className="max-w-4xl w-full bg-white/80 backdrop-blur rounded-2xl shadow-xl p-6">
<header className="flex items-center justify-between mb-6">
<h1 className="text-3xl font-extrabold tracking-tight">NoteNexa</h1>
<p className="text-sm text-gray-600">Upload & share documents — no login required</p>
</header>


<main className="space-y-6">
<UploadForm />
<FileList />
</main>


<footer className="mt-6 text-xs text-gray-500">
Built with ❤️ — files are stored in MongoDB GridFS. Use responsibly and don't upload sensitive personal data.
</footer>
</div>
</div>
)
}