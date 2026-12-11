'use client';
import { useEffect, useState } from 'react';
import { request } from './api.js';
import OperationForm from './OperationForm.js';

export default function Details({ id }) {
  const [row, setRow] = useState(null);
  const [message, setMessage] = useState('Загрузка…');

  useEffect(() => {
    const controller = new AbortController();
    async function load() {
      try {
        setRow(await request('/transactions/' + encodeURIComponent(id), 'GET', undefined, controller.signal));
      } catch (error) {
        if (error.name !== 'AbortError') setMessage(error.message);
      }
    }
    load();
    return () => controller.abort();
  }, [id]);

  if (!row) return <p role="status">{message}</p>;
  return <>
    <article><h2>Операция №{row.id}</h2><p>{row.category} · {row.amount.toFixed(2)} · {row.date}</p><p>{row.comment || 'Без комментария'}</p></article>
    <OperationForm key={row.id} row={row} />
  </>;
}
