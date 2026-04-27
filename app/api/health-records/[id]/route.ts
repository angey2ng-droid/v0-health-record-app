import { createClient } from "@/lib/supabase/server";
import { NextResponse } from "next/server";

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const supabase = await createClient();
    const { id } = await params;
    const body = await request.json();

    // Map frontend field names to database column names
    const recordData = {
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
    };

    const { data, error } = await supabase
      .from("health_records")
      .update(recordData)
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 400 });
    }

    // Map back to frontend format
    return NextResponse.json({
      id: data.id,
      patientId: data.patient_id,
      tanggal: data.tanggal,
      tekananDarah: data.sistolik && data.diastolik ? {
        sistolik: data.sistolik,
        diastolik: data.diastolik,
      } : undefined,
      gulaDarah: data.gula_darah ? {
        nilai: data.gula_darah,
        tipe: data.tipe_gula_darah,
      } : undefined,
      kolesterol: data.kolesterol_total || data.kolesterol_ldl || data.kolesterol_hdl ? {
        total: data.kolesterol_total,
        ldl: data.kolesterol_ldl,
        hdl: data.kolesterol_hdl,
      } : undefined,
      asamUrat: data.asam_urat,
      catatan: data.catatan,
    });
  } catch (error) {
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabase = await createClient();
  const { id } = await params;

  const { error } = await supabase.from("health_records").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ success: true });
}
