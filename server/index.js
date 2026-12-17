const express = require('express');
const { DatabaseSync } = require('node:sqlite');
const { randomBytes } = require('node:crypto');
const { readFileSync } = require('node:fs');
const path = require('node:path');

function createApp(db) {
  const app = express();
  const origins = new Set(['http://localhost:8100', 'http://localhost:4200']);
  const sessions = new Map();
  const version = readFileSync(path.join(__dirname, 'v1.txt'), 'utf8').trim();
  const login = db.prepare('SELECT id, username FROM users WHERE username = ? AND password = ?');
  const messages = db.prepare('SELECT * FROM messages WHERE user_id = ?');

  app.disable('x-powered-by');
  app.use((req, res, next) => {
    res.vary('Origin');
    const origin = req.get('Origin');
    if (origins.has(origin)) {
      res.set('Access-Control-Allow-Origin', origin);
      res.set('Access-Control-Allow-Headers', 'Content-Type, Authorization');
      res.set('Access-Control-Allow-Methods', 'GET, POST');
    }
    if (req.method === 'OPTIONS') return res.sendStatus(204);
    next();
  });
  app.use(express.json({limit: '8kb'}));

  app.get('/check-updates', (req, res) => {
    if (req.query.versionFile !== 'v1') return res.sendStatus(400);
    res.json({version});
  });

  app.post('/login', (req, res) => {
    const {username, password} = req.body || {};
    if (typeof username !== 'string' || typeof password !== 'string' || !username || !password) {
      return res.sendStatus(400);
    }
    const user = login.get(username, password);
    if (!user) return res.sendStatus(401);
    const token = randomBytes(32).toString('hex');
    sessions.set(token, user.id);
    setTimeout(() => sessions.delete(token), 15 * 60 * 1000).unref();
    res.set('Cache-Control', 'no-store').json({...user, token});
  });

  app.get('/messages', (req, res) => {
    const auth = req.get('Authorization') || '';
    const id = auth.startsWith('Bearer ') && sessions.get(auth.slice(7));
    if (!id) return res.sendStatus(401);
    res.set('Cache-Control', 'no-store').json(messages.all(id));
  });

  app.use((err, req, res, next) => {
    res.sendStatus(err.status === 400 || err.status === 413 ? err.status : 500);
  });
  return app;
}

if (require.main === module) {
  const db = new DatabaseSync(path.join(__dirname, 'server.db'), {readOnly: true});
  createApp(db).listen(8080, () => console.log('Server started on port 8080'));
}

module.exports = { createApp };
