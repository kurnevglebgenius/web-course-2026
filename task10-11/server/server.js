import express from 'express';
import cors from 'cors';
import { getDb } from './db.js';
import * as money from './queries.js';

const app = express();
app.use(cors());
app.use(express.json());

function route(action, status = 200) {
  return (req, res) => {
    try {
      const data = action(req);
      if (status === 204) res.status(204).end();
      else res.status(status).json(data);
    } catch (error) {
      res.status(error.status || 500).json({ error: error.status ? error.message : 'Ошибка сервера.' });
    }
  };
}

app.get('/categories', route(money.categories));
app.post('/categories', route((req) => money.addCategory(req.body), 201));
app.get('/transactions', route((req) => money.transactions(req.query)));
app.post('/transactions', route((req) => money.addTransaction(req.body), 201));
app.put('/transactions/:id', route((req) => money.updateTransaction(req.params.id, req.body)));
app.delete('/transactions/:id', route((req) => money.deleteTransaction(req.params.id), 204));

app.use((error, req, res, next) => {
  const status = error.status === 400 ? 400 : 500;
  res.status(status).json({ error: status === 400 ? 'Некорректный JSON.' : 'Ошибка сервера.' });
});

getDb();
app.listen(3001, () => console.log('Zen-Money API: http://localhost:3001'));
