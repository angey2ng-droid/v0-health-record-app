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
import { User, Phone, MapPin, Calendar, Loader2 } from "lucide-react";
import type { Patient } from "@/lib/health-utils";

interface PatientFormProps {
  onSubmit: (patient: Patient) => void;
  initialData?: Patient;
  isSaving?: boolean;
}

export function PatientForm({ onSubmit, initialData, isSaving }: PatientFormProps) {
  const [formData, setFormData] = useState({
    nama: initialData?.nama || "",
    tanggalLahir: initialData?.tanggalLahir || "",
    jenisKelamin: initialData?.jenisKelamin || ("pria" as "pria" | "wanita"),
    alamat: initialData?.alamat || "",
    telepon: initialData?.telepon || "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const patient: Patient = {
      id: initialData?.id || crypto.randomUUID(),
      nama: formData.nama,
      tanggalLahir: formData.tanggalLahir,
      jenisKelamin: formData.jenisKelamin,
      alamat: formData.alamat,
      telepon: formData.telepon,
    };
    onSubmit(patient);
  };

  return (
    <Card className="border-0 shadow-lg">
      <CardHeader className="bg-primary/5 rounded-t-xl">
        <CardTitle className="flex items-center gap-2 text-primary">
          <User className="h-5 w-5" />
          {initialData ? "Edit Data Pasien" : "Tambah Pasien Baru"}
        </CardTitle>
        <CardDescription>
          Lengkapi data diri pasien dengan benar
        </CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="space-y-2">
            <Label htmlFor="nama" className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              Nama Lengkap
            </Label>
            <Input
              id="nama"
              placeholder="Masukkan nama lengkap"
              value={formData.nama}
              onChange={(e) =>
                setFormData({ ...formData, nama: e.target.value })
              }
              required
              className="h-11"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div className="space-y-2">
              <Label htmlFor="tanggalLahir" className="flex items-center gap-2">
                <Calendar className="h-4 w-4 text-muted-foreground" />
                Tanggal Lahir
              </Label>
              <Input
                id="tanggalLahir"
                type="date"
                value={formData.tanggalLahir}
                onChange={(e) =>
                  setFormData({ ...formData, tanggalLahir: e.target.value })
                }
                required
                className="h-11"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="jenisKelamin">Jenis Kelamin</Label>
              <Select
                value={formData.jenisKelamin}
                onValueChange={(value: "pria" | "wanita") =>
                  setFormData({ ...formData, jenisKelamin: value })
                }
              >
                <SelectTrigger className="h-11">
                  <SelectValue placeholder="Pilih jenis kelamin" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="pria">Laki-laki</SelectItem>
                  <SelectItem value="wanita">Perempuan</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="telepon" className="flex items-center gap-2">
              <Phone className="h-4 w-4 text-muted-foreground" />
              No. Telepon
            </Label>
            <Input
              id="telepon"
              type="tel"
              placeholder="08xxxxxxxxxx"
              value={formData.telepon}
              onChange={(e) =>
                setFormData({ ...formData, telepon: e.target.value })
              }
              className="h-11"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="alamat" className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-muted-foreground" />
              Alamat
            </Label>
            <Textarea
              id="alamat"
              placeholder="Masukkan alamat lengkap"
              value={formData.alamat}
              onChange={(e) =>
                setFormData({ ...formData, alamat: e.target.value })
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
            ) : initialData ? (
              "Simpan Perubahan"
            ) : (
              "Tambah Pasien"
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
}
