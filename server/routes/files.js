const express = require('express')
const multer = require('multer')
const { ObjectId } = require('mongodb')
const mime = require('mime-types')
const FileMeta = require('../models/FileMeta')
const { classifyByRules } = require('../utils/classify') // our rule-based classifier

const router = express.Router()
const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } }) // 50MB

// POST /api/files/upload
router.post('/upload', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ error: 'No file provided' })

    const db = req.app.locals.db
    const GridFSBucket = req.app.locals.GridFSBucket
    if (!db || !GridFSBucket) {
      console.error('Database or GridFSBucket not initialized on app.locals')
      return res.status(500).json({ error: 'Server not initialized' })
    }

    const bucket = new GridFSBucket(db, { bucketName: 'documents' })

    const filename = req.file.originalname
    const contentType = req.file.mimetype || mime.lookup(filename) || 'application/octet-stream'

    // upload buffer to GridFS
    const uploadStream = bucket.openUploadStream(filename, { contentType })
    uploadStream.end(req.file.buffer)

    uploadStream.on('error', (err) => {
      console.error('Upload error', err)
      if (!res.headersSent) return res.status(500).json({ error: 'Upload failed' })
    })

    uploadStream.on('finish', async (file) => {
      try {
        // classify by rules (filename & extension)
        const category = classifyByRules(filename)

        // Build metadata and store in filemetas collection
        const fm = new FileMeta(db)
        const meta = {
          filename: file.filename,
          fileId: file._id,
          length: file.length,
          contentType: file.contentType,
          uploadedAt: new Date(),
          category
        }
        await fm.create(meta)

        // send client-friendly response (string ids)
        const sendMeta = { ...meta, fileId: file._id.toString() }
        res.json({ ok: true, file: sendMeta })
      } catch (e) {
        console.error('Error storing metadata', e)
        if (!res.headersSent) res.status(500).json({ error: 'Metadata save failed' })
      }
    })
  } catch (err) {
    console.error(err)
    if (!res.headersSent) res.status(500).json({ error: 'Server error' })
  }
})

// GET /api/files - list (supports ?category=... & ?q=... & pagination)
router.get('/', async (req, res) => {
  try {
    const db = req.app.locals.db
    const { category, q, page = 1, perPage = 50 } = req.query

    const filter = {}
    if (category) filter.category = category
    if (q) {
      // If you have a text index on filename/textExtract, you can use $text.
      // For now we'll do a simple case-insensitive filename search:
      filter.filename = { $regex: q, $options: 'i' }
    }

    const cursor = db.collection('filemetas').find(filter).sort({ uploadedAt: -1 }).skip((page - 1) * perPage).limit(parseInt(perPage, 10))
    const list = await cursor.toArray()

    const mapped = list.map((i) => ({
      ...i,
      _id: i._id.toString(),
      fileId: i.fileId.toString()
    }))
    res.json(mapped)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

// GET /api/files/:id - download by fileId (GridFS _id)
router.get('/:id', async (req, res) => {
  try {
    const db = req.app.locals.db
    const GridFSBucket = req.app.locals.GridFSBucket
    if (!db || !GridFSBucket) {
      console.error('Database or GridFSBucket not initialized on app.locals')
      return res.status(500).json({ error: 'Server not initialized' })
    }

    const bucket = new GridFSBucket(db, { bucketName: 'documents' })
    const fileId = new ObjectId(req.params.id)

    // Find file info
    const filesColl = db.collection('documents.files')
    const fileDoc = await filesColl.findOne({ _id: fileId })
    if (!fileDoc) return res.status(404).json({ error: 'File not found' })

    res.setHeader('Content-Type', fileDoc.contentType || 'application/octet-stream')
    res.setHeader('Content-Disposition', `attachment; filename="${fileDoc.filename}"`)

    const downloadStream = bucket.openDownloadStream(fileId)
    downloadStream.on('error', (err) => {
      console.error('Download error', err)
      if (!res.headersSent) return res.status(404).json({ error: 'Download failed' })
      res.end()
    })
    downloadStream.pipe(res)
  } catch (err) {
    console.error(err)
    res.status(500).json({ error: 'Server error' })
  }
})

module.exports = router
