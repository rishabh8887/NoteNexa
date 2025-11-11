// server/server.js
require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { MongoClient, GridFSBucket } = require('mongodb');
const routes = require('./routes/files');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error('MONGO_URI not set in environment. See .env.example');
  process.exit(1);
}

const client = new MongoClient(MONGO_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true
});

async function start() {
  try {
    await client.connect();
    console.log('Connected to MongoDB Atlas');

    const db = client.db(); // use default DB name from URI
    app.locals.db = db;
    app.locals.GridFSBucket = GridFSBucket;

    // mount routes
    app.use('/api/files', routes);

    app.get('/', (req, res) => {
      res.send('NoteNexa backend running');
    });

    app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));
  } catch (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
}

start();
