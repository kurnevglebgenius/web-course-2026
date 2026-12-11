import { transactions, addTransaction } from '../../../lib/queries.js';
import { reply } from '../../../lib/reply.js';

export function GET(request) {
  return reply(() => transactions(Object.fromEntries(request.nextUrl.searchParams)));
}
export function POST(request) { return reply(async () => addTransaction(await request.json()), 201); }
