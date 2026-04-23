import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;
  const body = await request.json();

  const { data, error } = await supabase
    .from("patients")
    .update({
      nama: body.nama,
      tanggal_lahir: body.tanggalLahir,
      jenis_kelamin: body.jenisKelamin,
      telepon: body.telepon || null,
      alamat: body.alamat || null,
    })
    .eq("id", id)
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

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;

  const { error } = await supabase.from("patients").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
