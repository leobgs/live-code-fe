import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const adm4 = (request.nextUrl.searchParams.get("adm4") ?? "").trim();
  if (!adm4) {
    return NextResponse.json(
      { error: "Parameter 'adm4' wajib diisi (contoh: 31.71.03.1001)." },
      { status: 400 },
    );
  }

  try {
    const url = `https://api.bmkg.go.id/publik/prakiraan-cuaca?adm4=${encodeURIComponent(adm4)}`;
    const res = await fetch(url, { next: { revalidate: 900 } });

    if (!res.ok) {
      return NextResponse.json(
        { error: `Gagal memuat cuaca BMKG (HTTP ${res.status}).` },
        { status: res.status },
      );
    }
    const json = await res.json();
    return NextResponse.json(json);
  } catch {
    return NextResponse.json(
      { error: "Tidak dapat terhubung ke server BMKG." },
      { status: 502 },
    );
  }
}
