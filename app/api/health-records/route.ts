import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function GET() {
  const supabase = await createClient();

  const { data, error } = await supabase
    .from("health_records")
    .select("*")
    .order("tanggal", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Transform to match frontend format
  const records = data.map((r) => ({
    id: r.id,
    patientId: r.patient_id,
    tanggal: r.tanggal,
    tekananDarah: r.sistolik && r.diastolik
      ? { sistolik: r.sistolik, diastolik: r.diastolik }
      : undefined,
    gulaDarah: r.gula_darah
      ? { nilai: Number(r.gula_darah), tipe: r.tipe_gula_darah }
      : undefined,
    kolesterol: r.kolesterol_total || r.kolesterol_ldl || r.kolesterol_hdl
      ? {
          total: r.kolesterol_total ? Number(r.kolesterol_total) : undefined,
          ldl: r.kolesterol_ldl ? Number(r.kolesterol_ldl) : undefined,
          hdl: r.kolesterol_hdl ? Number(r.kolesterol_hdl) : undefined,
        }
      : undefined,
    asamUrat: r.asam_urat ? Number(r.asam_urat) : undefined,
    catatan: r.catatan || undefined,
  }));

  return NextResponse.json(records);
}

export async function POST(request: Request) {
  const supabase = await createClient();
  const body = await request.json();

  const { data, error } = await supabase
    .from("health_records")
    .insert({
      patient_id: body.patientId,
      tanggal: body.tanggal,
      sistolik: body.tekananDarah?.sistolik || null,
      diastolik: body.tekananDarah?.diastolik || null,
      gula_darah: body.gulaDarah?.nilai || null,
      tipe_gula_darah: body.gulaDarah?.tipe || null,
      kolesterol_total: body.kolesterol?.total || null,
      kolesterol_ldl: body.kolesterol?.ldl || null,
      kolesterol_hdl: body.kolesterol?.hdl || null,
      asam_urat: body.asamUrat || null,
      catatan: body.catatan || null,
    })
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  // Transform to match frontend format
  const record = {
    id: data.id,
    patientId: data.patient_id,
    tanggal: data.tanggal,
    tekananDarah: data.sistolik && data.diastolik
      ? { sistolik: data.sistolik, diastolik: data.diastolik }
      : undefined,
    gulaDarah: data.gula_darah
      ? { nilai: Number(data.gula_darah), tipe: data.tipe_gula_darah }
      : undefined,
    kolesterol: data.kolesterol_total || data.kolesterol_ldl || data.kolesterol_hdl
      ? {
          total: data.kolesterol_total ? Number(data.kolesterol_total) : undefined,
          ldl: data.kolesterol_ldl ? Number(data.kolesterol_ldl) : undefined,
          hdl: data.kolesterol_hdl ? Number(data.kolesterol_hdl) : undefined,
        }
      : undefined,
    asamUrat: data.asam_urat ? Number(data.asam_urat) : undefined,
    catatan: data.catatan || undefined,
  };

  return NextResponse.json(record);
}
