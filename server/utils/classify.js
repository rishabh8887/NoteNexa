// server/utils/classify.js
// Simple rule-based classifier by extension + filename keywords.

const extensionMap = {
  pdf: 'pdf',
  doc: 'document',
  docx: 'document',
  txt: 'text',
  ppt: 'presentation',
  pptx: 'presentation',
  jpg: 'image',
  jpeg: 'image',
  png: 'image',
  csv: 'spreadsheet',
  xls: 'spreadsheet',
  xlsx: 'spreadsheet'
}

// keyword rules: if filename contains any keyword, assign that category
const keywordMap = [
  { keywords: ['assignment', 'hw', 'homework'], category: 'assignment' },
  { keywords: ['lecture', 'lecture-notes', 'slides', 'notes'], category: 'lecture-notes' },
  { keywords: ['invoice', 'bill', 'receipt'], category: 'invoice' },
  { keywords: ['resume', 'cv', 'curriculum vitae'], category: 'resume' },
  { keywords: ['solution', 'answer key', 'solutions'], category: 'solution' },
  { keywords: ['syllabus', 'curriculum'], category: 'syllabus' }
]

function getExt(filename) {
  if (!filename || typeof filename !== 'string') return ''
  const parts = filename.split('.')
  if (parts.length === 1) return ''
  return parts.pop().toLowerCase()
}

function classifyByRules(filename = '') {
  const ext = getExt(filename)
  if (ext && extensionMap[ext]) {
    return extensionMap[ext]
  }

  const name = (filename || '').toLowerCase()
  for (const rule of keywordMap) {
    for (const kw of rule.keywords) {
      if (name.includes(kw)) return rule.category
    }
  }

  return 'unknown'
}

module.exports = { classifyByRules }
