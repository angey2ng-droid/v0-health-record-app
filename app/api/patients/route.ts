import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("patients")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Transform to match frontend format
  const patients = data.map((p) => ({
    id: p.id,
    nama: p.nama,
    tanggalLahir: p.tanggal_lahir,
    jenisKelamin: p.jenis_kelamin,
    telepon: p.telepon || "",
    alamat: p.alamat || "",
  }));

  return NextResponse.json(patients);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();

  const { data, error } = await supabase
    .from("patients")
    .insert({
      nama: body.nama,
      tanggal_lahir: body.tanggalLahir,
      jenis_kelamin: body.jenisKelamin,
      telepon: body.telepon || null,
      alamat: body.alamat || null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Transform to match frontend format
  const patient = {
    id: data.id,
    nama: data.nama,
    tanggalLahir: data.tanggal_lahir,
    jenisKelamin: data.jenis_kelamin,
    telepon: data.telepon || "",
    alamat: data.alamat || "",
  };

  return NextResponse.json(patient);
}
