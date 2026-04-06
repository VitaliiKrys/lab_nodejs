export function buildFileUrl(req, filePath) {
  if (!filePath) return null;

  return `${req.protocol}://${req.headers.host}${filePath}`;
}
