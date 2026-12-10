import { getPublicStatus } from '../apm.js';

export function GET() {
  return Response.json(getPublicStatus(), {
    status: 200,
    headers: {
      'Cache-Control': 'no-store',
      'Access-Control-Allow-Origin': '*',
    },
  });
}
