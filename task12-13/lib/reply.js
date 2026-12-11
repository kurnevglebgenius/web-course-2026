export async function reply(action, status = 200) {
  const headers = { 'Cache-Control': 'no-store' };
  try {
    const data = await action();
    return status === 204 ? new Response(null, { status, headers }) : Response.json(data, { status, headers });
  } catch (error) {
    const status = error.status || (error instanceof SyntaxError ? 400 : 500);
    const message = error.status ? error.message : status === 400 ? 'Некорректный JSON.' : 'Ошибка сервера.';
    return Response.json({ error: message }, { status, headers });
  }
}
