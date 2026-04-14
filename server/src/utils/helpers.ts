export function getParam(req: { params: Record<string, unknown> }, name: string): string {
  const val = req.params[name];
  return typeof val === 'string' ? val : String(val ?? '');
}

export function getBody<T>(req: { body: unknown }): T {
  return req.body as T;
}
