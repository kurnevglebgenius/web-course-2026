const base = 'http://localhost:3001';

export async function request(path, method = 'GET', body) {
  try {
    const response = await fetch(base + path, {
      method,
      headers: body === undefined ? undefined : { 'Content-Type': 'application/json' },
      body: body === undefined ? undefined : JSON.stringify(body)
    });
    if (response.status === 204) return;
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'HTTP ' + response.status);
    return data;
  } catch (error) {
    if (error instanceof TypeError) throw new Error('Сервер недоступен. Проверьте запуск на порту 3001.');
    throw error;
  }
}
