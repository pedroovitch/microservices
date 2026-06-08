const express = require('express')
const { MongoClient, ObjectId } = require('mongodb')

const app = express()
app.use(express.json())

const URI = 'mongodb://localhost:27017'
let db

MongoClient.connect(URI).then(client => {
  db = client.db('bibliotheque')
  app.listen(3001, () => console.log('Livre service démarré sur le port 3001'))
})

app.get('/livres', async (req, res) => {
  try {
    const livres = await db.collection('livres').find().toArray()
    res.json(livres)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.get('/livres/:id', async (req, res) => {
  try {
    const livre = await db.collection('livres').findOne({ _id: new ObjectId(req.params.id) })
    if (!livre) return res.status(404).json({ message: 'Livre non trouvé' })
    res.json(livre)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.post('/livres', async (req, res) => {
  try {
    const result = await db.collection('livres').insertOne(req.body)
    res.status(201).json({ _id: result.insertedId, ...req.body })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.put('/livres/:id', async (req, res) => {
  try {
    const result = await db.collection('livres').findOneAndUpdate(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body },
      { returnDocument: 'after' }
    )
    if (!result) return res.status(404).json({ message: 'Livre non trouvé' })
    res.json(result)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.delete('/livres/:id', async (req, res) => {
  try {
    const result = await db.collection('livres').findOneAndDelete({ _id: new ObjectId(req.params.id) })
    if (!result) return res.status(404).json({ message: 'Livre non trouvé' })
    res.json({ message: 'Livre supprimé' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})