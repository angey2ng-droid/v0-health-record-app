"use client";

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Activity,
  AlertTriangle,
  CheckCircle2,
  Droplets,
  Heart,
  Info,
  TestTube,
  TrendingDown,
  TrendingUp,
} from "lucide-react";
import type { HealthRecord, Patient } from "@/lib/health-utils";
import {
  evaluateHealth,
  formatDate,
  getBloodPressureResult,
  healthRanges,
} from "@/lib/health-utils";

interface HealthResultCardProps {
  record: HealthRecord;
  patient: Patient;
}

function StatusIcon({ status }: { status: string }) {
  switch (status) {
    case "normal":
      return <CheckCircle2 className="h-5 w-5 text-green-600" />;
    case "rendah":
      return <TrendingDown className="h-5 w-5 text-blue-600" />;
    case "tinggi":
      return <TrendingUp className="h-5 w-5 text-amber-600" />;
    case "sangat_tinggi":
      return <AlertTriangle className="h-5 w-5 text-red-600" />;
    default:
      return <Info className="h-5 w-5 text-gray-600" />;
  }
}

function ResultItem({
  icon,
  title,
  value,
  unit,
  status,
  label,
  advice,
  bgColor,
}: {
  icon: React.ReactNode;
  title: string;
  value: string | number;
  unit: string;
  status: string;
  label: string;
  advice: string[];
  bgColor: string;
}) {
  return (
    <AccordionItem value={title} className="border-0">
      <AccordionTrigger className="hover:no-underline py-3 px-4 rounded-lg hover:bg-muted/50 data-[state=open]:bg-muted/50">
        <div className="flex items-center justify-between w-full pr-4">
          <div className="flex items-center gap-3">
            {icon}
            <div className="text-left">
              <p className="font-medium">{title}</p>
              <p className="text-sm text-muted-foreground">
                {value} {unit}
              </p>
            </div>
          </div>
          <Badge
            variant="secondary"
            className={`${bgColor} border-0 font-medium`}
          >
            <StatusIcon status={status} />
            <span className="ml-1">{label}</span>
          </Badge>
        </div>
      </AccordionTrigger>
      <AccordionContent className="px-4 pt-2 pb-4">
        <div className="bg-muted/30 rounded-lg p-4 space-y-2">
          <p className="text-sm font-medium text-foreground mb-2 flex items-center gap-2">
            <Info className="h-4 w-4" />
            Saran Kesehatan:
          </p>
          <ul className="space-y-1.5">
            {advice.map((item, index) => (
              <li
                key={index}
                className="text-sm text-muted-foreground flex items-start gap-2"
              >
                <span className="text-primary mt-0.5">•</span>
                {item}
              </li>
            ))}
          </ul>
        </div>
      </AccordionContent>
    </AccordionItem>
  );
}

export function HealthResultCard({ record, patient }: HealthResultCardProps) {
  const bloodPressureResult = getBloodPressureResult(
    record.sistolik,
    record.diastolik
  );

  const bloodSugarRange =
    record.jenisGulaDarah === "puasa"
      ? healthRanges.gulaDarahPuasa
      : healthRanges.gulaDarahSewaktu;
  const bloodSugarResult = evaluateHealth(record.gulaDarah, bloodSugarRange);

  const cholesterolTotalResult = evaluateHealth(
    record.kolesterolTotal,
    healthRanges.kolesterolTotal
  );
  const cholesterolLDLResult = evaluateHealth(
    record.kolesterolLDL,
    healthRanges.kolesterolLDL
  );
  const cholesterolHDLResult = evaluateHealth(
    record.kolesterolHDL,
    healthRanges.kolesterolHDL,
    true
  );

  const uricAcidRange =
    patient.jenisKelamin === "pria"
      ? healthRanges.asamUratPria
      : healthRanges.asamUratWanita;
  const uricAcidResult = evaluateHealth(record.asamUrat, uricAcidRange);

  // Calculate overall health status
  const allStatuses = [
    bloodPressureResult.status,
    bloodSugarResult.status,
    cholesterolTotalResult.status,
    cholesterolLDLResult.status,
    cholesterolHDLResult.status,
    uricAcidResult.status,
  ];
  const hasHighRisk = allStatuses.some(
    (s) => s === "tinggi" || s === "sangat_tinggi"
  );
  const hasLowRisk = allStatuses.some((s) => s === "rendah");
  const isAllNormal = allStatuses.every((s) => s === "normal");

  return (
    <Card className="border-0 shadow-lg overflow-hidden">
      <CardHeader
        className={`${
          isAllNormal
            ? "bg-green-50"
            : hasHighRisk
            ? "bg-red-50"
            : "bg-amber-50"
        }`}
      >
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-primary" />
              Hasil Pemeriksaan
            </CardTitle>
            <CardDescription className="mt-1">
              {formatDate(record.tanggal)}
            </CardDescription>
          </div>
          <Badge
            variant="secondary"
            className={`text-sm py-1.5 px-3 ${
              isAllNormal
                ? "bg-green-100 text-green-700"
                : hasHighRisk
                ? "bg-red-100 text-red-700"
                : "bg-amber-100 text-amber-700"
            }`}
          >
            {isAllNormal
              ? "Semua Normal"
              : hasHighRisk
              ? "Perlu Perhatian"
              : hasLowRisk
              ? "Ada Nilai Rendah"
              : "Normal"}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-0">
        <Accordion type="multiple" className="divide-y">
          <ResultItem
            icon={<Heart className="h-5 w-5 text-red-500" />}
            title="Tekanan Darah"
            value={`${record.sistolik}/${record.diastolik}`}
            unit="mmHg"
            status={bloodPressureResult.status}
            label={bloodPressureResult.label}
            advice={bloodPressureResult.advice}
            bgColor={bloodPressureResult.bgColor}
          />

          <ResultItem
            icon={<Droplets className="h-5 w-5 text-blue-500" />}
            title={`Gula Darah ${
              record.jenisGulaDarah === "puasa" ? "Puasa" : "Sewaktu"
            }`}
            value={record.gulaDarah}
            unit="mg/dL"
            status={bloodSugarResult.status}
            label={bloodSugarResult.label}
            advice={bloodSugarResult.advice}
            bgColor={bloodSugarResult.bgColor}
          />

          <ResultItem
            icon={<TestTube className="h-5 w-5 text-amber-500" />}
            title="Kolesterol Total"
            value={record.kolesterolTotal}
            unit="mg/dL"
            status={cholesterolTotalResult.status}
            label={cholesterolTotalResult.label}
            advice={cholesterolTotalResult.advice}
            bgColor={cholesterolTotalResult.bgColor}
          />

          <ResultItem
            icon={<TestTube className="h-5 w-5 text-orange-500" />}
            title="Kolesterol LDL"
            value={record.kolesterolLDL}
            unit="mg/dL"
            status={cholesterolLDLResult.status}
            label={cholesterolLDLResult.label}
            advice={cholesterolLDLResult.advice}
            bgColor={cholesterolLDLResult.bgColor}
          />

          <ResultItem
            icon={<TestTube className="h-5 w-5 text-green-500" />}
            title="Kolesterol HDL"
            value={record.kolesterolHDL}
            unit="mg/dL"
            status={cholesterolHDLResult.status}
            label={cholesterolHDLResult.label}
            advice={cholesterolHDLResult.advice}
            bgColor={cholesterolHDLResult.bgColor}
          />

          <ResultItem
            icon={<TestTube className="h-5 w-5 text-purple-500" />}
            title="Asam Urat"
            value={record.asamUrat}
            unit="mg/dL"
            status={uricAcidResult.status}
            label={uricAcidResult.label}
            advice={uricAcidResult.advice}
            bgColor={uricAcidResult.bgColor}
          />
        </Accordion>

        {record.catatan && (
          <div className="p-4 border-t bg-muted/20">
            <p className="text-sm font-medium mb-1">Catatan:</p>
            <p className="text-sm text-muted-foreground">{record.catatan}</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
