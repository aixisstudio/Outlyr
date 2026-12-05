export async function GET() {
  return Response.json({
    ok: true,
    service: "outlyr",
    time: new Date().toISOString(),
  });
}
