/**
 * Penerima beacon klik affiliate. Untuk saat ini hanya menerima dan membalas 204
 * agar `navigator.sendBeacon` tidak menghasilkan 404; penyimpanan ditambahkan nanti.
 */
export async function POST(): Promise<Response> {
  return new Response(null, { status: 204 });
}
