'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { request } from './api.js';

export default function OperationForm({ row }) {
  const router = useRouter();
  const [categories, setCategories] = useState([]);
  const [type, setType] = useState(row?.type || 'expense');
  const [category, setCategory] = useState(String(row?.category_id || ''));
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        setCategories(await request('/categories', 'GET', undefined, controller.signal));
      } catch (error) {
        if (error.name !== 'AbortError') setError(error.message);
      }
    }
    load();
    return () => controller.abort();
  }, []);

  async function save(event) {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(event.currentTarget));
    data.amount = Number(data.amount);
    data.category_id = Number(data.category_id);
    setBusy(true);
    setError('');
    try {
      await request(row ? '/transactions/' + row.id : '/transactions', row ? 'PUT' : 'POST', data);
      router.push('/');
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function addCategory(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setBusy(true);
    setError('');
    try {
      const item = await request('/categories', 'POST', data);
      setCategories((current) => [...current, item]);
      setType(item.type);
      setCategory(String(item.id));
      form.reset();
    } catch (error) {
      setError(error.message);
    } finally {
      setBusy(false);
    }
  }

  return <>
    <p role="alert">{error}</p>
    <form onSubmit={save}>
      <h2>{row ? 'Редактирование операции' : 'Новая операция'}</h2>
      <label>Сумма <input name="amount" type="number" min="0.01" step="0.01" defaultValue={row?.amount} required /></label>
      <label>Тип <select value={type} onChange={(event) => { setType(event.target.value); setCategory(''); }}>
        <option value="expense">Расход</option><option value="income">Доход</option>
      </select></label>
      <label>Категория <select name="category_id" value={category} onChange={(event) => setCategory(event.target.value)} required>
        <option value="">Выберите</option>
        {categories.filter((c) => c.type === type).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
      </select></label>
      <label>Дата <input name="date" type="date" defaultValue={row?.date} required /></label>
      <label>Комментарий <input name="comment" defaultValue={row?.comment || ''} /></label>
      <button disabled={busy}>Сохранить</button>
    </form>
    <form onSubmit={addCategory}>
      <h2>Новая категория</h2>
      <label>Название <input name="name" required /></label>
      <label>Тип категории <select name="type"><option value="expense">Расход</option><option value="income">Доход</option></select></label>
      <button disabled={busy}>Добавить категорию</button>
    </form>
  </>;
}
