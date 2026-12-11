export async function reply(action, status = 200) {
  try {
    const data = await action();
    return status === 204 ? new Response(null, { status }) : Response.json(data, { status });
  } catch (error) {
    const status = error.status || (error instanceof SyntaxError ? 400 : 500);
    const message = error.status ? error.message : status === 400 ? 'Некорректный JSON.' : 'Ошибка сервера.';
    return Response.json({ error: message }, { status });
  }
}
