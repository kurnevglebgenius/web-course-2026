'use client';
import Link from 'next/link';
import { useEffect, useState } from 'react';
import { request } from './api.js';

export default function Entries() {
  const [rows, setRows] = useState([]);
  const [categories, setCategories] = useState([]);
  const [categoryError, setCategoryError] = useState('');
  const [query, setQuery] = useState('');
  const [message, setMessage] = useState('Загрузка…');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    async function loadCategories() {
      try {
        setCategories(await request('/categories', 'GET', undefined, controller.signal));
      } catch (error) {
        if (error.name !== 'AbortError') setCategoryError(error.message);
      }
    }
    loadCategories();
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        const path = query ? '/transactions?' + query : '/transactions';
        setRows(await request(path, 'GET', undefined, controller.signal));
        setMessage('');
      } catch (error) {
        if (error.name !== 'AbortError') setMessage(error.message);
      }
    }
    load();
    return () => controller.abort();
  }, [query]);

  function apply(event) {
    event.preventDefault();
    const params = new URLSearchParams(new FormData(event.currentTarget));
    for (const [key, value] of [...params]) if (!value) params.delete(key);
    if (query !== params.toString()) setMessage('Загрузка…');
    setQuery(params.toString());
  }

  async function remove(id) {
    setBusy(true);
    try {
      await request('/transactions/' + id, 'DELETE');
      setRows((current) => current.filter((row) => row.id !== id));
      setMessage('');
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  const income = rows.reduce((sum, row) => sum + (row.type === 'income' ? row.amount : 0), 0);
  const expense = rows.reduce((sum, row) => sum + (row.type === 'expense' ? row.amount : 0), 0);

  return <>
    {categoryError && <p role="alert">{categoryError}</p>}
    <section className="summary" aria-label="Сводка по выбранным операциям">
      <div className="balance">Баланс<strong>{(income - expense).toFixed(2)}</strong></div>
      <div className="income">Доходы<strong>{income.toFixed(2)}</strong></div>
      <div className="expense">Расходы<strong>{expense.toFixed(2)}</strong></div>
    </section>
    <div className="dashboard">
      <form onSubmit={apply} onReset={() => setQuery('')}>
        <h2>Фильтры</h2>
        <label>Тип <select name="type"><option value="">Все</option><option value="income">Доходы</option><option value="expense">Расходы</option></select></label>
        <label>Категория <select name="category_id"><option value="">Все</option>{categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label>
        <label>С даты <input type="date" name="from" /></label>
        <label>По дату <input type="date" name="to" /></label>
        <button>Применить</button> <button type="reset">Сбросить</button>
      </form>
      <section className="history">
        <h2>История операций</h2>
        <p role="status">{message}</p>
        {!message && rows.length === 0 && <p className="empty">Нет операций.</p>}
        {rows.map((row) => <article key={row.id}>
          <h3>{row.category}</h3>
          <strong className={row.type}>{row.type === 'income' ? '+' : '−'}{row.amount.toFixed(2)}</strong>
          <p>{row.date}{row.comment ? ' · ' + row.comment : ''}</p>
          <Link href={'/transaction/' + row.id}>Подробнее / редактировать</Link>
          <button type="button" disabled={busy} onClick={() => remove(row.id)}>Удалить</button>
        </article>)}
      </section>
    </div>
  </>;
}
