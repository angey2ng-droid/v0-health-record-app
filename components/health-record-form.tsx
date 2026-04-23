"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Activity, Droplets, Heart, Loader2, TestTube } from "lucide-react";
import type { HealthRecord } from "@/lib/health-utils";

interface HealthRecordFormProps {
  patientId: string;
  onSubmit: (record: HealthRecord) => void;
  isSaving?: boolean;
}

export function HealthRecordForm({
  patientId,
  onSubmit,
  isSaving,
}: HealthRecordFormProps) {
  const [formData, setFormData] = useState({
    tanggal: new Date().toISOString().split("T")[0],
    sistolik: "",
    diastolik: "",
    gulaDarah: "",
    jenisGulaDarah: "sewaktu" as "puasa" | "sewaktu",
    kolesterolTotal: "",
    kolesterolLDL: "",
    kolesterolHDL: "",
    asamUrat: "",
    catatan: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const record: HealthRecord = {
      id: crypto.randomUUID(),
      patientId,
      tanggal: formData.tanggal,
      tekananDarah: formData.sistolik && formData.diastolik ? {
        sistolik: Number(formData.sistolik),
        diastolik: Number(formData.diastolik),
      } : undefined,
      gulaDarah: formData.gulaDarah ? {
        nilai: Number(formData.gulaDarah),
        tipe: formData.jenisGulaDarah,
      } : undefined,
      kolesterol: formData.kolesterolTotal || formData.kolesterolLDL || formData.kolesterolHDL ? {
        total: formData.kolesterolTotal ? Number(formData.kolesterolTotal) : undefined,
        ldl: formData.kolesterolLDL ? Number(formData.kolesterolLDL) : undefined,
        hdl: formData.kolesterolHDL ? Number(formData.kolesterolHDL) : undefined,
      } : undefined,
      asamUrat: formData.asamUrat ? Number(formData.asamUrat) : undefined,
      catatan: formData.catatan || undefined,
    };
    onSubmit(record);
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="bg-primary/5 rounded-t-xl">
        <CardTitle className="flex items-center gap-2 text-primary">
          <Activity className="h-5 w-5" />
          Pencatatan Kesehatan
        </CardTitle>
        <CardDescription>
          Masukkan hasil pemeriksaan kesehatan pasien
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="space-y-2">
            <Label htmlFor="tanggal">Tanggal Pemeriksaan</Label>
            <Input
              id="tanggal"
              type="date"
              value={formData.tanggal}
              onChange={(e) =>
                setFormData({ ...formData, tanggal: e.target.value })
              }
              required
              className="h-11"
            />
          </div>

          {/* Tekanan Darah */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-base font-semibold">
              <Heart className="h-5 w-5 text-red-500" />
              Tekanan Darah (mmHg)
            </Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="sistolik" className="text-sm text-muted-foreground">
                  Sistolik (atas)
                </Label>
                <Input
                  id="sistolik"
                  type="number"
                  placeholder="120"
                  value={formData.sistolik}
                  onChange={(e) =>
                    setFormData({ ...formData, sistolik: e.target.value })
                  }
                  required
                  min="50"
                  max="300"
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="diastolik" className="text-sm text-muted-foreground">
                  Diastolik (bawah)
                </Label>
                <Input
                  id="diastolik"
                  type="number"
                  placeholder="80"
                  value={formData.diastolik}
                  onChange={(e) =>
                    setFormData({ ...formData, diastolik: e.target.value })
                  }
                  required
                  min="30"
                  max="200"
                  className="h-11"
                />
              </div>
            </div>
          </div>

          {/* Gula Darah */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-base font-semibold">
              <Droplets className="h-5 w-5 text-blue-500" />
              Gula Darah (mg/dL)
            </Label>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="gulaDarah" className="text-sm text-muted-foreground">
                  Nilai
                </Label>
                <Input
                  id="gulaDarah"
                  type="number"
                  placeholder="100"
                  value={formData.gulaDarah}
                  onChange={(e) =>
                    setFormData({ ...formData, gulaDarah: e.target.value })
                  }
                  required
                  min="20"
                  max="600"
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="jenisGulaDarah" className="text-sm text-muted-foreground">
                  Jenis Pemeriksaan
                </Label>
                <Select
                  value={formData.jenisGulaDarah}
                  onValueChange={(value: "puasa" | "sewaktu") =>
                    setFormData({ ...formData, jenisGulaDarah: value })
                  }
                >
                  <SelectTrigger className="h-11">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="puasa">Gula Darah Puasa</SelectItem>
                    <SelectItem value="sewaktu">Gula Darah Sewaktu</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Kolesterol */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-base font-semibold">
              <TestTube className="h-5 w-5 text-amber-500" />
              Kolesterol (mg/dL)
            </Label>
            <div className="grid grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label htmlFor="kolesterolTotal" className="text-sm text-muted-foreground">
                  Total
                </Label>
                <Input
                  id="kolesterolTotal"
                  type="number"
                  placeholder="180"
                  value={formData.kolesterolTotal}
                  onChange={(e) =>
                    setFormData({ ...formData, kolesterolTotal: e.target.value })
                  }
                  required
                  min="50"
                  max="500"
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="kolesterolLDL" className="text-sm text-muted-foreground">
                  LDL
                </Label>
                <Input
                  id="kolesterolLDL"
                  type="number"
                  placeholder="100"
                  value={formData.kolesterolLDL}
                  onChange={(e) =>
                    setFormData({ ...formData, kolesterolLDL: e.target.value })
                  }
                  required
                  min="20"
                  max="300"
                  className="h-11"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="kolesterolHDL" className="text-sm text-muted-foreground">
                  HDL
                </Label>
                <Input
                  id="kolesterolHDL"
                  type="number"
                  placeholder="50"
                  value={formData.kolesterolHDL}
                  onChange={(e) =>
                    setFormData({ ...formData, kolesterolHDL: e.target.value })
                  }
                  required
                  min="10"
                  max="150"
                  className="h-11"
                />
              </div>
            </div>
          </div>

          {/* Asam Urat */}
          <div className="space-y-3">
            <Label className="flex items-center gap-2 text-base font-semibold">
              <TestTube className="h-5 w-5 text-purple-500" />
              Asam Urat (mg/dL)
            </Label>
            <div className="space-y-2">
              <Input
                id="asamUrat"
                type="number"
                step="0.1"
                placeholder="5.0"
                value={formData.asamUrat}
                onChange={(e) =>
                  setFormData({ ...formData, asamUrat: e.target.value })
                }
                required
                min="0.5"
                max="20"
                className="h-11"
              />
            </div>
          </div>

          {/* Catatan */}
          <div className="space-y-2">
            <Label htmlFor="catatan">Catatan (Opsional)</Label>
            <Textarea
              id="catatan"
              placeholder="Tambahkan catatan jika diperlukan..."
              value={formData.catatan}
              onChange={(e) =>
                setFormData({ ...formData, catatan: e.target.value })
              }
              className="min-h-[80px]"
            />
          </div>

          <Button type="submit" className="w-full h-11 font-semibold" disabled={isSaving}>
            {isSaving ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
                Menyimpan...
              </>
            ) : (
              "Simpan Hasil Pemeriksaan"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
