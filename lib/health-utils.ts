export type HealthStatus = "rendah" | "normal" | "tinggi" | "sangat_tinggi";

export interface HealthRange {
  low: number;
  normalMin: number;
  normalMax: number;
  high: number;
}

export interface HealthResult {
  status: HealthStatus;
  label: string;
  color: string;
  bgColor: string;
  advice: string[];
}

// Referensi nilai kesehatan standar
export const healthRanges = {
  sistolik: { low: 90, normalMin: 90, normalMax: 120, high: 140 },
  diastolik: { low: 60, normalMin: 60, normalMax: 80, high: 90 },
  gulaDarahPuasa: { low: 70, normalMin: 70, normalMax: 100, high: 126 },
  gulaDarahSewaktu: { low: 70, normalMin: 70, normalMax: 140, high: 200 },
  kolesterolTotal: { low: 0, normalMin: 0, normalMax: 200, high: 240 },
  kolesterolLDL: { low: 0, normalMin: 0, normalMax: 100, high: 160 },
  kolesterolHDL: { low: 40, normalMin: 40, normalMax: 60, high: 999 },
  asamUratPria: { low: 2.5, normalMin: 2.5, normalMax: 7.0, high: 8.5 },
  asamUratWanita: { low: 1.5, normalMin: 1.5, normalMax: 6.0, high: 7.5 },
};

export function evaluateHealth(
  value: number,
  range: HealthRange,
  isHDL: boolean = false
): HealthResult {
  // HDL kolesterol berbeda - semakin tinggi semakin baik
  if (isHDL) {
    if (value < range.low) {
      return {
        status: "rendah",
        label: "Rendah",
        color: "text-red-600",
        bgColor: "bg-red-100",
        advice: [
          "HDL rendah meningkatkan risiko penyakit jantung",
          "Perbanyak aktivitas fisik seperti jalan kaki atau berenang",
          "Konsumsi lemak sehat seperti alpukat dan ikan salmon",
          "Hindari makanan olahan dan gorengan",
        ],
      };
    }
    return {
      status: "normal",
      label: "Baik",
      color: "text-green-600",
      bgColor: "bg-green-100",
      advice: [
        "Kadar HDL baik - pertahankan gaya hidup sehat",
        "Terus konsumsi makanan bergizi seimbang",
        "Lanjutkan olahraga rutin minimal 30 menit/hari",
      ],
    };
  }

  if (value < range.normalMin) {
    return {
      status: "rendah",
      label: "Rendah",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      advice: [
        "Nilai terlalu rendah dari normal",
        "Konsultasikan dengan dokter untuk evaluasi lebih lanjut",
        "Pastikan asupan nutrisi tercukupi",
        "Istirahat yang cukup dan hindari stres berlebihan",
      ],
    };
  }

  if (value <= range.normalMax) {
    return {
      status: "normal",
      label: "Normal",
      color: "text-green-600",
      bgColor: "bg-green-100",
      advice: [
        "Nilai dalam batas normal - pertahankan!",
        "Terus jaga pola makan sehat dan seimbang",
        "Lakukan olahraga rutin minimal 150 menit per minggu",
        "Periksa kesehatan secara berkala",
      ],
    };
  }

  if (value <= range.high) {
    return {
      status: "tinggi",
      label: "Tinggi",
      color: "text-amber-600",
      bgColor: "bg-amber-100",
      advice: [
        "Nilai di atas normal - perlu perhatian",
        "Kurangi konsumsi garam, gula, dan makanan berlemak",
        "Tingkatkan konsumsi sayur dan buah",
        "Kelola stres dengan baik dan tidur cukup",
        "Konsultasikan dengan dokter untuk penanganan lebih lanjut",
      ],
    };
  }

  return {
    status: "sangat_tinggi",
    label: "Sangat Tinggi",
    color: "text-red-600",
    bgColor: "bg-red-100",
    advice: [
      "PERINGATAN: Nilai sangat tinggi!",
      "Segera konsultasikan dengan dokter",
      "Hindari aktivitas berat sampai kondisi stabil",
      "Ikuti anjuran pengobatan dari dokter",
      "Perubahan gaya hidup segera diperlukan",
    ],
  };
}

export function getBloodPressureResult(
  sistolik: number,
  diastolik: number
): HealthResult {
  if (sistolik < 90 || diastolik < 60) {
    return {
      status: "rendah",
      label: "Hipotensi",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      advice: [
        "Tekanan darah rendah (hipotensi)",
        "Minum air putih yang cukup (8-10 gelas/hari)",
        "Hindari berdiri terlalu cepat",
        "Konsumsi makanan bergizi dengan garam cukup",
        "Konsultasikan dengan dokter jika sering pusing",
      ],
    };
  }

  if (sistolik <= 120 && diastolik <= 80) {
    return {
      status: "normal",
      label: "Normal",
      color: "text-green-600",
      bgColor: "bg-green-100",
      advice: [
        "Tekanan darah ideal - pertahankan!",
        "Terus jaga pola makan rendah garam",
        "Olahraga teratur untuk kesehatan jantung",
        "Kelola stres dengan baik",
      ],
    };
  }

  if (sistolik <= 139 || diastolik <= 89) {
    return {
      status: "tinggi",
      label: "Pra-Hipertensi",
      color: "text-amber-600",
      bgColor: "bg-amber-100",
      advice: [
        "Tekanan darah di atas normal (pra-hipertensi)",
        "Kurangi konsumsi garam dan makanan asin",
        "Batasi kafein dan alkohol",
        "Tingkatkan aktivitas fisik",
        "Kelola berat badan ideal",
        "Monitor tekanan darah secara rutin",
      ],
    };
  }

  return {
    status: "sangat_tinggi",
    label: "Hipertensi",
    color: "text-red-600",
    bgColor: "bg-red-100",
    advice: [
      "PERINGATAN: Hipertensi!",
      "Segera konsultasikan dengan dokter",
      "Hindari makanan tinggi garam dan lemak",
      "Berhenti merokok jika merokok",
      "Kurangi stres dan istirahat cukup",
      "Minum obat sesuai anjuran dokter",
      "Periksa tekanan darah setiap hari",
    ],
  };
}

export function getBloodSugarAdvice(type: "puasa" | "sewaktu"): string[] {
  if (type === "puasa") {
    return [
      "Gula darah puasa diukur setelah puasa 8-12 jam",
      "Normal: 70-100 mg/dL",
      "Pre-diabetes: 100-125 mg/dL",
      "Diabetes: ≥126 mg/dL",
    ];
  }
  return [
    "Gula darah sewaktu diukur kapan saja",
    "Normal: <140 mg/dL",
    "Pre-diabetes: 140-199 mg/dL",
    "Diabetes: ≥200 mg/dL",
  ];
}

export function getCholesterolAdvice(): string[] {
  return [
    "Kolesterol Total: <200 mg/dL (ideal)",
    "LDL (kolesterol jahat): <100 mg/dL (optimal)",
    "HDL (kolesterol baik): >40 mg/dL (pria), >50 mg/dL (wanita)",
    "Trigliserida: <150 mg/dL (normal)",
  ];
}

export function getUricAcidAdvice(gender: "pria" | "wanita"): string[] {
  if (gender === "pria") {
    return [
      "Asam urat normal pria: 2.5-7.0 mg/dL",
      "Di atas 7.0 mg/dL dianggap tinggi",
      "Hindari makanan tinggi purin (jeroan, seafood)",
      "Minum air putih minimal 2-3 liter/hari",
    ];
  }
  return [
    "Asam urat normal wanita: 1.5-6.0 mg/dL",
    "Di atas 6.0 mg/dL dianggap tinggi",
    "Hindari makanan tinggi purin (jeroan, seafood)",
    "Minum air putih minimal 2-3 liter/hari",
  ];
}

export interface Patient {
  id: string;
  nama: string;
  tanggalLahir: string;
  jenisKelamin: "pria" | "wanita";
  alamat?: string;
  telepon?: string;
}

export interface HealthRecord {
  id: string;
  patientId: string;
  tanggal: string;
  tekananDarah?: {
    sistolik: number;
    diastolik: number;
  };
  gulaDarah?: {
    nilai: number;
    tipe: "puasa" | "sewaktu";
  };
  kolesterol?: {
    total?: number;
    ldl?: number;
    hdl?: number;
  };
  asamUrat?: number;
  catatan?: string;
}

export function calculateAge(birthDate: string): number {
  const today = new Date();
  const birth = new Date(birthDate);
  let age = today.getFullYear() - birth.getFullYear();
  const monthDiff = today.getMonth() - birth.getMonth();
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
    age--;
  }
  return age;
}

export function formatDate(dateString: string): string {
  return new Date(dateString).toLocaleDateString("id-ID", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
}
