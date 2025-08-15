const express = require('express')
const app = express()
const cors = require('cors')
require('dotenv').config()

app.use(cors())
app.use(express.static('public'))
app.get('/', (req, res) => {
  res.sendFile(__dirname + '/views/index.html')
});

app.use(express.urlencoded({ extended: true}))

const users = [];
let userIdCounter = 0;

app.post('/api/users', (req, res) => {
  const username = req.body.username;
  if (!username) {
    return  res.status(400).json({ error: 'Username is required'});
  }
  
  const user = {
    username,
    _id: userIdCounter.toString()
  };

  users.push(user);
  userIdCounter++;

  res.json(user);
})

app.get('/api/users', (req, res) => {
  res.json(users)
})

const exercises = [];

app.post('/api/users/:_id/exercices', (req, res) => {
  const userId = req.params._id;
  const user = users.find(u => u._id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  const { description, duration, date } = req.body;

  if (!description || !duration) { 
    return res.status(400).json({ error: 'Description and duration are required' });
  }

  const exerciseDate = date ? new Date(date) : new Date();

  const exercise = {
    userId,
    description,
    duration: Number(duration),
    date: exerciseDate
  }

  exercises.push(exercise);

  res.json({
    username: user.username,
    description: exercise.description,
    duration: exercise.duration,
    date: exerciseDate.toDateString(),
    _id: user._id
  });

})

app.get('/api/users/:_id/logs', (req, res) => {
  const userId = req.params._id;
  const user = users.find(u => u._id === userId);
  if (!user) {
    return res.status(404).json({ error: 'User not found' });
  }

  let userExercises = exercises.filter(ex => ex.userId === userId);

  const from = req.query.from ? new Date(req.query.from) : null;
  const to = req.query.to ? new Date(req.query.to) : null;
  const limit = parseInt(req.query.limit) || 0;
  const logs = [];
  if (from) {
    userExercises = userExercises.filter(ex => ex.date >= from);
  }

  if (to) {
    userExercises = userExercises.filter(ex => ex.date <= to);
  }
  
  if (limit) {
    userExercises = userExercises.slice(0, limit);
  }

  const log = userExercises.map(log => ({
    description : ex.description,
    duration: ex.duration,
    date: ex.date.toDateString()
  }))

  res.json({
    username: user.username,
    count: log.length,
    _id: user._id,
    log
  })
})


const listener = app.listen(process.env.PORT || 3000, () => {
  console.log('Your app is listening on port ' + listener.address().port)
})
