import { events } from '@/lib/db';

export async function GET() {
  return Response.json(events);
}
