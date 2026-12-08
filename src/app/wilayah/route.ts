import { NextRequest, NextResponse } from "next/server";

const baseUrlProvince = "https://wilayah.id/api/provinces.json";

const VALID_LEVELS = ["provinces", "regencies", "districts", "villages"];

export async function GET(request: NextRequest) {
  const { searchParams } = request.nextUrl;
  const level = searchParams.get("level") ?? "provinces";
  const code = searchParams.get("code") ?? "";

  if (!VALID_LEVELS.includes(level)) {
    return NextResponse.json(
      { error: "Level wilayah tidak valid." },
      { status: 400 },
    );
  }
  if (level !== "provinces" && !code) {
    return NextResponse.json(
      { error: "Kode wilayah induk wajib diisi." },
      { status: 400 },
    );
  }

  const url =
    level === "provinces"
      ? baseUrlProvince
      : `https://wilayah.id/api/${level}/${code}.json`;

  try {
    const response = await fetch(url, { next: { revalidate: 8000 } });

    if (!response.ok) {
      return NextResponse.json(
        { error: `Gagal ${response.status}` },
        { status: response.status },
      );
    }

    const json = await response.json();
    return NextResponse.json(json);
  } catch {
    return NextResponse.json({ error: "Gagal" }, { status: 502 });
  }
}
