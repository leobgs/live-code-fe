"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { SelectWilayah } from "@/components/SelectWilayah";
import {
  CartesianGrid,
  Legend,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

type ApiResponse<T> = {
  data?: T;
  lokasi?: Lokasi;
  error?: string;
};

type Wilayah = {
  code: string;
  name: string;
};

type Lokasi = Record<string, string | number | undefined>;

type Cuaca = {
  local_datetime?: string;
  t?: number;
  hu?: number;
  ws?: number;
  wd?: string;
  weather_desc?: string;
};

async function fetcher<T>(url: string): Promise<T> {
  const res = await fetch(url);
  const json = (await res.json()) as T & { error?: string };
  if (!res.ok) throw new Error(json.error || "Gagal mengambil data");
  return json;
}

export default function Home() {
  const [province, setProvince] = useState("");
  const [regency, setRegency] = useState("");
  const [district, setDistrict] = useState("");
  const [village, setVillage] = useState("");

  const provincesQuery = useQuery({
    queryKey: ["wilayah", "provinces"],
    queryFn: () => fetcher<ApiResponse<Wilayah[]>>("/wilayah?level=provinces"),
  });

  const regenciesQuery = useQuery({
    queryKey: ["wilayah", "regencies", province],
    queryFn: () =>
      fetcher<ApiResponse<Wilayah[]>>(
        `/wilayah?level=regencies&code=${encodeURIComponent(province)}`,
      ),
    enabled: Boolean(province),
  });

  const districtsQuery = useQuery({
    queryKey: ["wilayah", "districts", regency],
    queryFn: () =>
      fetcher<ApiResponse<Wilayah[]>>(
        `/wilayah?level=districts&code=${encodeURIComponent(regency)}`,
      ),
    enabled: Boolean(regency),
  });

  const villagesQuery = useQuery({
    queryKey: ["wilayah", "villages", district],
    queryFn: () =>
      fetcher<ApiResponse<Wilayah[]>>(
        `/wilayah?level=villages&code=${encodeURIComponent(district)}`,
      ),
    enabled: Boolean(district),
  });

  const weatherQuery = useQuery({
    queryKey: ["weather", village],
    queryFn: () =>
      fetcher<
        ApiResponse<Array<{ lokasi?: Lokasi; cuaca?: Cuaca[][] | Cuaca[] }>>
      >(`/weather?adm4=${encodeURIComponent(village)}`),
    enabled: Boolean(village),
  });

  const provinces = provincesQuery.data?.data ?? [];
  const regencies = regenciesQuery.data?.data ?? [];
  const districts = districtsQuery.data?.data ?? [];
  const villages = villagesQuery.data?.data ?? [];

  const wilayahError =
    provincesQuery.error ||
    regenciesQuery.error ||
    districtsQuery.error ||
    villagesQuery.error;

  const rawCuaca = weatherQuery.data?.data?.[0]?.cuaca ?? [];
  const listCuaca: Cuaca[] = Array.isArray(rawCuaca[0])
    ? (rawCuaca as Cuaca[][]).flat()
    : (rawCuaca as Cuaca[]);

  const lokasi: Lokasi =
    weatherQuery.data?.lokasi ?? weatherQuery.data?.data?.[0]?.lokasi ?? {};

  const chartData = listCuaca.map((item) => ({
    waktu: item.local_datetime?.slice(5, 16) ?? "-",
    suhu: item.t ?? 0,
    kelembapan: item.hu ?? 0,
  }));

  return (
    <main className="min-h-screen bg-white p-6 text-black">
      <div className="mx-auto max-w-4xl space-y-6">
        <h1 className="text-xl font-bold">Prakiraan Cuaca</h1>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 md:grid-cols-4">
          <SelectWilayah
            id="province"
            label="Provinsi"
            placeholder="Pilih Provinsi"
            value={province}
            options={provinces}
            loading={provincesQuery.isLoading}
            onChange={(val) => {
              setProvince(val);
              setRegency("");
              setDistrict("");
              setVillage("");
            }}
          />

          <SelectWilayah
            id="regency"
            label="Kabupaten / Kota"
            placeholder="Pilih Kab/Kota"
            value={regency}
            options={regencies}
            loading={regenciesQuery.isLoading}
            disabled={!province}
            onChange={(val) => {
              setRegency(val);
              setDistrict("");
              setVillage("");
            }}
          />

          <SelectWilayah
            id="district"
            label="Kecamatan"
            placeholder="Pilih Kecamatan"
            value={district}
            options={districts}
            loading={districtsQuery.isLoading}
            disabled={!regency}
            onChange={(val) => {
              setDistrict(val);
              setVillage("");
            }}
          />

          <SelectWilayah
            id="village"
            label="Kelurahan / Desa"
            placeholder="Pilih Kelurahan/Desa"
            value={village}
            options={villages}
            loading={villagesQuery.isLoading}
            disabled={!district}
            onChange={setVillage}
          />
        </div>

        {wilayahError && (
          <p className="text-sm text-red-600">
            Error wilayah:{" "}
            {wilayahError instanceof Error
              ? wilayahError.message
              : "Gagal memuat wilayah"}
          </p>
        )}

        {!village && (
          <p className="text-sm text-gray-600">
            Pilih wilayah sampai tingkat kelurahan/desa untuk melihat cuaca.
          </p>
        )}

        {village && weatherQuery.isLoading && (
          <p className="text-sm">Loading data cuaca...</p>
        )}

        {village && weatherQuery.isError && (
          <div className="border border-gray-300 p-3 text-sm">
            <p className="text-red-600">
              Error:{" "}
              {weatherQuery.error instanceof Error
                ? weatherQuery.error.message
                : "Gagal mengambil data cuaca"}
            </p>
            <button
              type="button"
              onClick={() => weatherQuery.refetch()}
              className="mt-2 border border-gray-400 px-3 py-1 text-xs"
            >
              Coba lagi
            </button>
          </div>
        )}

        {village && weatherQuery.isSuccess && (
          <>
            <div className="space-y-1 border border-gray-300 p-4 text-sm">
              <h2 className="mb-2 text-base font-semibold">Informasi Lokasi</h2>
              <p>Desa / Kelurahan: {lokasi.desa ?? "-"}</p>
              <p>Kecamatan: {lokasi.kecamatan ?? "-"}</p>
              <p>Kabupaten / Kota: {lokasi.kotkab ?? "-"}</p>
              <p>Provinsi: {lokasi.provinsi ?? "-"}</p>
              <p>Kode ADM4: {lokasi.adm4 ?? village}</p>
              <p>
                Koordinat: {lokasi.lat ?? "-"}, {lokasi.lon ?? "-"}
              </p>
              <p>Timezone: {lokasi.timezone ?? "-"}</p>
            </div>

            {listCuaca.length === 0 ? (
              <p className="text-sm text-gray-600">
                Data prakiraan cuaca tidak tersedia.
              </p>
            ) : (
              <>
                <div className="border border-gray-300 p-4">
                  <h2 className="mb-3 text-base font-semibold">
                    Grafik Cuaca
                  </h2>
                  <div className="h-64 w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={chartData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="waktu" fontSize={11} />
                        <YAxis fontSize={11} />
                        <Tooltip />
                        <Legend />
                        <Line
                          type="monotone"
                          dataKey="suhu"
                          name="Suhu (°C)"
                          stroke="#111111"
                        />
                        <Line
                          type="monotone"
                          dataKey="kelembapan"
                          name="Kelembapan (%)"
                          stroke="#737373"
                        />
                      </LineChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                <div className="overflow-x-auto">
                  <table className="w-full border-collapse border border-gray-300 text-sm">
                    <thead>
                      <tr className="bg-gray-100 text-left">
                        <th className="border border-gray-300 px-3 py-2">
                          Waktu
                        </th>
                        <th className="border border-gray-300 px-3 py-2">
                          Cuaca
                        </th>
                        <th className="border border-gray-300 px-3 py-2">
                          Suhu
                        </th>
                        <th className="border border-gray-300 px-3 py-2">
                          Kelembapan
                        </th>
                        <th className="border border-gray-300 px-3 py-2">
                          Angin
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {listCuaca.map((item, idx) => (
                        <tr key={`${item.local_datetime ?? idx}-${idx}`}>
                          <td className="border border-gray-300 px-3 py-2">
                            {item.local_datetime ?? "-"}
                          </td>
                          <td className="border border-gray-300 px-3 py-2">
                            {item.weather_desc ?? "-"}
                          </td>
                          <td className="border border-gray-300 px-3 py-2">
                            {item.t ?? "-"} °C
                          </td>
                          <td className="border border-gray-300 px-3 py-2">
                            {item.hu ?? "-"}%
                          </td>
                          <td className="border border-gray-300 px-3 py-2">
                            {item.ws ?? "-"} km/jam ({item.wd ?? "-"})
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </>
            )}
          </>
        )}

        <p className="text-xs text-gray-500">
          Sumber data: BMKG (https://www.bmkg.go.id) &amp; wilayah.id
        </p>
      </div>
    </main>
  );
}
