export async function jwtAuth(req) {
  await req.jwtVerify();
}
