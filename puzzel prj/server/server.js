import express from 'express'
import cors from 'cors'
import mongoose from 'mongoose'
import dotenv from 'dotenv'

dotenv.config()
const app = express()
const PORT = process.env.PORT || 3001

app.use(cors({ origin: '*' }))
app.use(express.json())

const scoreSchema = new mongoose.Schema({
  playerName: { type: String, required: true, maxlength: 20 },
  score: { type: Number, required: true }, // time
  moves: { type: Number, required: true }, // matches made
  remaining: { type: Number, default: 0 },
  difficulty: { type: String, required: true, enum: ['easy', 'medium', 'hard'] },
  date: { type: Date, default: Date.now }
})

const Score = mongoose.model('MahjongScore', scoreSchema)

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('✅ Mahjong DB connected'))
  .catch(err => console.error('❌ DB error:', err))

app.post('/api/scores', async (req, res) => {
  try {
    const score = new Score(req.body)
    await score.save()
    res.status(201).json({ message: '🀄️ Score saved!' })
  } catch (error) {
    res.status(400).json({ error: 'Save failed' })
  }
})

app.get('/api/scores', async (req, res) => {
  try {
    const { difficulty } = req.query
    const filter = difficulty ? { difficulty } : {}
    const scores = await Score.find(filter)
      .sort({ score: 1, moves: -1 }) // fastest + most matches
      .limit(10)
      .lean()
    res.json(scores)
  } catch (error) {
    res.status(500).json({ error: 'Leaderboard failed' })
  }
})

app.listen(PORT, () => console.log(`🀄️ Mahjong Server: ${PORT}`))
