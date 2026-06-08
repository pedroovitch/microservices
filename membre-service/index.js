const express = require('express')
const { MongoClient, ObjectId } = require('mongodb')

const app = express()
app.use(express.json())

const URI = 'mongodb://localhost:27017'
let db

MongoClient.connect(URI).then(client => {
  db = client.db('bibliotheque')
  app.listen(3002, () => console.log('Membre service démarré sur le port 3002'))
})

app.get('/membres', async (req, res) => {
  try {
    const membres = await db.collection('membres').find().toArray()
    res.json(membres)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.get('/membres/:id', async (req, res) => {
  try {
    const membre = await db.collection('membres').findOne({ _id: new ObjectId(req.params.id) })
    if (!membre) return res.status(404).json({ message: 'Membre non trouvé' })
    res.json(membre)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.post('/membres', async (req, res) => {
  try {
    const result = await db.collection('membres').insertOne(req.body)
    res.status(201).json({ _id: result.insertedId, ...req.body })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.put('/membres/:id', async (req, res) => {
  try {
    const result = await db.collection('membres').findOneAndUpdate(
      { _id: new ObjectId(req.params.id) },
      { $set: req.body },
      { returnDocument: 'after' }
    )
    if (!result) return res.status(404).json({ message: 'Membre non trouvé' })
    res.json(result)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.delete('/membres/:id', async (req, res) => {
  try {
    const result = await db.collection('membres').findOneAndDelete({ _id: new ObjectId(req.params.id) })
    if (!result) return res.status(404).json({ message: 'Membre non trouvé' })
    res.json({ message: 'Membre supprimé' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})