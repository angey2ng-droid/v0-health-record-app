"use client";

import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Calendar,
  ChevronRight,
  FileText,
  Pencil,
  Phone,
  Trash2,
  User,
} from "lucide-react";
import type { HealthRecord, Patient } from "@/lib/health-utils";
import { calculateAge } from "@/lib/health-utils";

interface PatientListProps {
  patients: Patient[];
  records: HealthRecord[];
  onSelectPatient: (patient: Patient) => void;
  onEditPatient: (patient: Patient) => void;
  onDeletePatient: (patientId: string) => void;
  selectedPatientId?: string;
}

export function PatientList({
  patients,
  records,
  onSelectPatient,
  onEditPatient,
  onDeletePatient,
  selectedPatientId,
}: PatientListProps) {
  const getRecordCount = (patientId: string) => {
    return records.filter((r) => r.patientId === patientId).length;
  };

  if (patients.length === 0) {
    return (
      <Card className="border-dashed border-2">
        <CardContent className="py-10 text-center">
          <User className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">Belum ada data pasien</p>
          <p className="text-sm text-muted-foreground">
            Tambahkan pasien baru untuk memulai
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-3">
      {patients.map((patient) => (
        <Card
          key={patient.id}
          className={`cursor-pointer transition-all hover:shadow-md ${
            selectedPatientId === patient.id
              ? "ring-2 ring-primary border-primary"
              : "border-0 shadow"
          }`}
          onClick={() => onSelectPatient(patient)}
        >
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <div
                  className={`w-12 h-12 rounded-full flex items-center justify-center ${
                    patient.jenisKelamin === "pria"
                      ? "bg-blue-100 text-blue-600"
                      : "bg-pink-100 text-pink-600"
                  }`}
                >
                  <User className="h-6 w-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-foreground">
                    {patient.nama}
                  </h3>
                  <div className="flex items-center gap-3 text-sm text-muted-foreground mt-0.5">
                    <span className="flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {calculateAge(patient.tanggalLahir)} tahun
                    </span>
                    <span className="flex items-center gap-1">
                      <Phone className="h-3.5 w-3.5" />
                      {patient.noTelepon}
                    </span>
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Badge variant="secondary" className="gap-1">
                  <FileText className="h-3.5 w-3.5" />
                  {getRecordCount(patient.id)} catatan
                </Badge>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-primary"
                  onClick={(e) => {
                    e.stopPropagation();
                    onEditPatient(patient);
                  }}
                >
                  <Pencil className="h-4 w-4" />
                  <span className="sr-only">Edit pasien</span>
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  className="text-muted-foreground hover:text-destructive"
                  onClick={(e) => {
                    e.stopPropagation();
                    onDeletePatient(patient.id);
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                  <span className="sr-only">Hapus pasien</span>
                </Button>
                <ChevronRight className="h-5 w-5 text-muted-foreground" />
              </div>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
