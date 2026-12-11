import { transaction, updateTransaction, deleteTransaction } from '../../../../lib/queries.js';
import { reply } from '../../../../lib/reply.js';

export async function GET(request, { params }) {
  const { id } = await params;
  return reply(() => transaction(id));
}
export async function PUT(request, { params }) {
  const { id } = await params;
  return reply(async () => updateTransaction(id, await request.json()));
}
export async function DELETE(request, { params }) {
  const { id } = await params;
  return reply(() => deleteTransaction(id), 204);
}
