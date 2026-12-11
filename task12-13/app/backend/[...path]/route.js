import * as categories from '../../api/categories/route.js';
import * as transactions from '../../api/transactions/route.js';
import * as transaction from '../../api/transactions/[id]/route.js';

const routes = {
  categories,
  transactions,
  'transactions/:id': transaction
};

async function handle(request, { params }) {
  const { path } = await params;
  const [resource, id] = path;
  const key = id ? resource + '/:id' : resource;
  if (path.length > 2 || !Object.hasOwn(routes, key)) {
    return Response.json({ error: 'Маршрут не найден.' }, { status: 404 });
  }

  const handlers = routes[key];
  const method = request.method;
  if (!Object.hasOwn(handlers, method)) {
    return Response.json({ error: 'Метод не поддерживается.' }, {
      status: 405,
      headers: { Allow: Object.keys(handlers).join(', ') }
    });
  }
  return handlers[method](request, { params: Promise.resolve({ id }) });
}

export { handle as GET, handle as POST, handle as PUT, handle as DELETE };
