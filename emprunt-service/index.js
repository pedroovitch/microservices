const express = require('express')
const { MongoClient, ObjectId } = require('mongodb')

const app = express()
app.use(express.json())

const URI = 'mongodb://localhost:27017'
let db

MongoClient.connect(URI).then(client => {
  db = client.db('bibliotheque')
  app.listen(3003, () => console.log('Emprunt service démarré sur le port 3003'))
})

app.get('/emprunts', async (req, res) => {
  try {
    const emprunts = await db.collection('emprunts').find().toArray()
    res.json(emprunts)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.get('/emprunts/en-cours', async (req, res) => {
  try {
    const emprunts = await db.collection('emprunts').find({ dateRetour: null }).toArray()
    res.json(emprunts)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.get('/emprunts/membre/:id', async (req, res) => {
  try {
    const emprunts = await db.collection('emprunts').find({ membreId: req.params.id }).toArray()
    res.json(emprunts)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.post('/emprunts', async (req, res) => {
  try {
    const { livreId, membreId } = req.body
    if (!livreId || !membreId) {
      return res.status(400).json({ message: 'livreId et membreId sont requis' })
    }

    const dejaEmprunte = await db.collection('emprunts').findOne({
      livreId,
      dateRetour: null
    })
    if (dejaEmprunte) {
      return res.status(400).json({ message: 'Ce livre est déjà emprunté' })
    }

    const emprunt = {
      livreId,
      membreId,
      dateEmprunt: new Date(),
      dateRetour: null
    }
    const result = await db.collection('emprunts').insertOne(emprunt)
    res.status(201).json({ _id: result.insertedId, ...emprunt })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.patch('/emprunts/:id/retour', async (req, res) => {
  try {
    const result = await db.collection('emprunts').findOneAndUpdate(
      { _id: new ObjectId(req.params.id), dateRetour: null },
      { $set: { dateRetour: new Date() } },
      { returnDocument: 'after' }
    )
    if (!result) return res.status(404).json({ message: 'Emprunt non trouvé ou déjà retourné' })
    res.json(result)
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})

app.delete('/emprunts/:id', async (req, res) => {
  try {
    const result = await db.collection('emprunts').findOneAndDelete({ _id: new ObjectId(req.params.id) })
    if (!result) return res.status(404).json({ message: 'Emprunt non trouvé' })
    res.json({ message: 'Emprunt supprimé' })
  } catch (err) {
    res.status(500).json({ message: err.message })
  }
})