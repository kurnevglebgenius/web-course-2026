import { categories, addCategory } from '../../../lib/queries.js';
import { reply } from '../../../lib/reply.js';

export function GET() { return reply(categories); }
export function POST(request) { return reply(async () => addCategory(await request.json()), 201); }
