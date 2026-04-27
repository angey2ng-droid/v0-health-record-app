"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Calendar, Eye, FileText, Trash2, Pencil } from "lucide-react";
import type { HealthRecord, Patient } from "@/lib/health-utils";
import {
  evaluateHealth,
  formatDate,
  getBloodPressureResult,
  healthRanges,
} from "@/lib/health-utils";
import { HealthResultCard } from "./health-result-card";

interface RecordsHistoryProps {
  records: HealthRecord[];
  patient: Patient;
  onDeleteRecord: (recordId: string) => void;
  onEditRecord: (record: HealthRecord) => void;
}

export function RecordsHistory({
  records,
  patient,
  onDeleteRecord,
  onEditRecord,
}: RecordsHistoryProps) {
  const [selectedRecord, setSelectedRecord] = useState<HealthRecord | null>(
    null
  );

  const sortedRecords = [...records].sort(
    (a, b) => new Date(b.tanggal).getTime() - new Date(a.tanggal).getTime()
  );

  const getOverallStatus = (record: HealthRecord) => {
    const statuses: string[] = [];

    if (record.tekananDarah) {
      const bloodPressureResult = getBloodPressureResult(
        record.tekananDarah.sistolik,
        record.tekananDarah.diastolik
      );
      statuses.push(bloodPressureResult.status);
    }

    if (record.gulaDarah) {
      const bloodSugarRange =
        record.gulaDarah.tipe === "puasa"
          ? healthRanges.gulaDarahPuasa
          : healthRanges.gulaDarahSewaktu;
      const bloodSugarResult = evaluateHealth(record.gulaDarah.nilai, bloodSugarRange);
      statuses.push(bloodSugarResult.status);
    }

    if (record.kolesterol?.total) {
      const cholesterolResult = evaluateHealth(
        record.kolesterol.total,
        healthRanges.kolesterolTotal
      );
      statuses.push(cholesterolResult.status);
    }

    if (record.asamUrat) {
      const uricAcidRange =
        patient.jenisKelamin === "pria"
          ? healthRanges.asamUratPria
          : healthRanges.asamUratWanita;
      const uricAcidResult = evaluateHealth(record.asamUrat, uricAcidRange);
      statuses.push(uricAcidResult.status);
    }

    if (statuses.some((s) => s === "sangat_tinggi")) return "sangat_tinggi";
    if (statuses.some((s) => s === "tinggi")) return "tinggi";
    if (statuses.some((s) => s === "rendah")) return "rendah";
    return "normal";
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "normal":
        return (
          <Badge className="bg-green-100 text-green-700 hover:bg-green-100">
            Normal
          </Badge>
        );
      case "rendah":
        return (
          <Badge className="bg-blue-100 text-blue-700 hover:bg-blue-100">
            Rendah
          </Badge>
        );
      case "tinggi":
        return (
          <Badge className="bg-amber-100 text-amber-700 hover:bg-amber-100">
            Tinggi
          </Badge>
        );
      case "sangat_tinggi":
        return (
          <Badge className="bg-red-100 text-red-700 hover:bg-red-100">
            Perlu Perhatian
          </Badge>
        );
      default:
        return <Badge variant="secondary">-</Badge>;
    }
  };

  const getRecordSummary = (record: HealthRecord) => {
    const parts: string[] = [];
    if (record.tekananDarah) {
      parts.push(`TD: ${record.tekananDarah.sistolik}/${record.tekananDarah.diastolik}`);
    }
    if (record.gulaDarah) {
      parts.push(`GD: ${record.gulaDarah.nilai}`);
    }
    if (record.kolesterol?.total) {
      parts.push(`Kol: ${record.kolesterol.total}`);
    }
    if (record.asamUrat) {
      parts.push(`AU: ${record.asamUrat}`);
    }
    return parts.join(" • ");
  };

  if (sortedRecords.length === 0) {
    return (
      <Card className="border-dashed border-2">
        <CardContent className="py-10 text-center">
          <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
          <p className="text-muted-foreground">Belum ada riwayat pemeriksaan</p>
          <p className="text-sm text-muted-foreground">
            Tambahkan pencatatan kesehatan untuk memulai
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <Card className="border-0 shadow-lg">
        <CardHeader className="bg-primary/5">
          <CardTitle className="flex items-center gap-2 text-primary">
            <FileText className="h-5 w-5" />
            Riwayat Pemeriksaan
          </CardTitle>
        </CardHeader>
        <CardContent className="p-0">
          <div className="divide-y">
            {sortedRecords.map((record) => (
              <div
                key={record.id}
                className="p-4 hover:bg-muted/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">{formatDate(record.tanggal)}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        {getRecordSummary(record) || "Tidak ada data"}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    {getStatusBadge(getOverallStatus(record))}
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => onEditRecord(record)}
                    >
                      <Pencil className="h-4 w-4" />
                      <span className="sr-only">Edit pemeriksaan</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => setSelectedRecord(record)}
                    >
                      <Eye className="h-4 w-4" />
                      <span className="sr-only">Lihat detail</span>
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="text-muted-foreground hover:text-destructive"
                      onClick={() => onDeleteRecord(record.id)}
                    >
                      <Trash2 className="h-4 w-4" />
                      <span className="sr-only">Hapus pemeriksaan</span>
                    </Button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Dialog
        open={!!selectedRecord}
        onOpenChange={() => setSelectedRecord(null)}
      >
        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Detail Pemeriksaan</DialogTitle>
          </DialogHeader>
          {selectedRecord && (
            <HealthResultCard record={selectedRecord} patient={patient} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
