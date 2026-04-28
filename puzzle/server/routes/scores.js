const express = require('express');
const router = express.Router();
const Score = require('../models/Score');

// GET /api/scores - Retrieve leaderboard
// Query params: difficulty (easy, medium, hard), limit (default 10)
router.get('/', async (req, res) => {
  try {
    const { difficulty, limit = 10 } = req.query;
    
    const query = {};
    if (difficulty) {
      query.difficulty = difficulty.toLowerCase();
    }

    const scores = await Score.find(query)
      .sort({ score: -1, time: 1, moves: 1 })
      .limit(parseInt(limit))
      .select('-__v');

    res.json({
      success: true,
      count: scores.length,
      difficulty: difficulty || 'all',
      scores
    });
  } catch (error) {
    console.error('Error fetching scores:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to fetch scores'
    });
  }
});

// POST /api/scores - Submit a new score
router.post('/', async (req, res) => {
  try {
    const { playerName, score, time, moves, difficulty, gridSize } = req.body;

    // Validation
    if (!playerName || !score === undefined || !time === undefined || !moves === undefined || !difficulty) {
      return res.status(400).json({
        success: false,
        error: 'Missing required fields: playerName, score, time, moves, difficulty'
      });
    }

    if (!['easy', 'medium', 'hard'].includes(difficulty.toLowerCase())) {
      return res.status(400).json({
        success: false,
        error: 'Difficulty must be easy, medium, or hard'
      });
    }

    const newScore = new Score({
      playerName: playerName.trim(),
      score: parseInt(score),
      time: parseInt(time),
      moves: parseInt(moves),
      difficulty: difficulty.toLowerCase(),
      gridSize: parseInt(gridSize) || (difficulty.toLowerCase() === 'easy' ? 3 : difficulty.toLowerCase() === 'medium' ? 4 : 5)
    });

    await newScore.save();

    res.status(201).json({
      success: true,
      message: 'Score submitted successfully',
      score: newScore
    });
  } catch (error) {
    console.error('Error saving score:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to save score'
    });
  }
});

module.exports = router;

