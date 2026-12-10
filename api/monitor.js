import { handleApmApi } from '../apm.js';

export default async function handler(req, res) {
  return handleApmApi(req, res);
}
