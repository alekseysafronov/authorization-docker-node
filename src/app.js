require('dotenv').config();
const express = require('express');
const session = require('express-session');
const RedisStore = require('connect-redis').default;
const redis = require('redis');

// Создание Redis-клиента
const redisClient = redis.createClient({
  url: `redis://${process.env.REDIS_HOST}:6379`
});
redisClient.connect().catch(console.error);

// Настройка сессии
const sessionMiddleware = session({
  store: new RedisStore({ client: redisClient }),
  secret: process.env.SESSION_SECRET,
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 3600000 } // 1 час
});

const app = express();
app.use(express.json());
app.use(sessionMiddleware);

// Маршрут входа
app.post('/login', (req, res) => {
  const { username, password } = req.body;
  
  // Фиктивная проверка (замените на реальную)
  if (username === "admin" && password === "password") {
    req.session.user = { username, role: "admin" };
    return res.json({ message: "Logged in successfully" });
  }
  res.status(401).json({ error: "Invalid credentials" });
});

// Маршрут проверки авторизации
app.get('/profile', (req, res) => {
  if (req.session.user) {
    return res.json(req.session.user);
  }
  res.status(401).json({ error: "Unauthorized" });
});

// Маршрут выхода
app.post('/logout', (req, res) => {
  req.session.destroy(err => {
    if (err) return res.status(500).json({ error: "Logout failed" });
    res.clearCookie('connect.sid');
    res.json({ message: "Logged out" });
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Auth service running on port ${PORT}`));