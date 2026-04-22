"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import {
  Activity,
  ArrowLeft,
  Heart,
  Pencil,
  Plus,
  Stethoscope,
  User,
  Users,
} from "lucide-react";
import { PatientForm } from "@/components/patient-form";
import { PatientList } from "@/components/patient-list";
import { HealthRecordForm } from "@/components/health-record-form";
import { HealthResultCard } from "@/components/health-result-card";
import { RecordsHistory } from "@/components/records-history";
import type { HealthRecord, Patient } from "@/lib/health-utils";
import { calculateAge } from "@/lib/health-utils";

const STORAGE_KEYS = {
  patients: "health-app-patients",
  records: "health-app-records",
};

export default function HealthApp() {
  const [patients, setPatients] = useState<Patient[]>([]);
  const [records, setRecords] = useState<HealthRecord[]>([]);
  const [selectedPatient, setSelectedPatient] = useState<Patient | null>(null);
  const [showPatientForm, setShowPatientForm] = useState(false);
  const [showRecordForm, setShowRecordForm] = useState(false);
  const [latestRecord, setLatestRecord] = useState<HealthRecord | null>(null);
  const [deleteConfirm, setDeleteConfirm] = useState<{
    type: "patient" | "record";
    id: string;
  } | null>(null);
  const [activeTab, setActiveTab] = useState("list");
  const [editingPatient, setEditingPatient] = useState<Patient | null>(null);

  // Load data from localStorage
  useEffect(() => {
    const savedPatients = localStorage.getItem(STORAGE_KEYS.patients);
    const savedRecords = localStorage.getItem(STORAGE_KEYS.records);

    if (savedPatients) {
      setPatients(JSON.parse(savedPatients));
    }
    if (savedRecords) {
      setRecords(JSON.parse(savedRecords));
    }
  }, []);

  // Save patients to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.patients, JSON.stringify(patients));
  }, [patients]);

  // Save records to localStorage
  useEffect(() => {
    localStorage.setItem(STORAGE_KEYS.records, JSON.stringify(records));
  }, [records]);

  const handleAddPatient = (patient: Patient) => {
    setPatients((prev) => [...prev, patient]);
    setShowPatientForm(false);
  };

  const handleUpdatePatient = (updatedPatient: Patient) => {
    setPatients((prev) =>
      prev.map((p) => (p.id === updatedPatient.id ? updatedPatient : p))
    );
    // Update selectedPatient if it's the one being edited
    if (selectedPatient?.id === updatedPatient.id) {
      setSelectedPatient(updatedPatient);
    }
    setEditingPatient(null);
  };

  const handleDeletePatient = (patientId: string) => {
    setPatients((prev) => prev.filter((p) => p.id !== patientId));
    setRecords((prev) => prev.filter((r) => r.patientId !== patientId));
    if (selectedPatient?.id === patientId) {
      setSelectedPatient(null);
    }
    setDeleteConfirm(null);
  };

  const handleAddRecord = (record: HealthRecord) => {
    setRecords((prev) => [...prev, record]);
    setLatestRecord(record);
    setShowRecordForm(false);
  };

  const handleDeleteRecord = (recordId: string) => {
    setRecords((prev) => prev.filter((r) => r.id !== recordId));
    setDeleteConfirm(null);
  };

  const patientRecords = selectedPatient
    ? records.filter((r) => r.patientId === selectedPatient.id)
    : [];

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              {selectedPatient ? (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setSelectedPatient(null);
                    setLatestRecord(null);
                  }}
                >
                  <ArrowLeft className="h-5 w-5" />
                </Button>
              ) : (
                <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center">
                  <Stethoscope className="h-5 w-5 text-primary-foreground" />
                </div>
              )}
              <div>
                <h1 className="text-xl font-bold text-foreground">
                  {selectedPatient ? selectedPatient.nama : "Health Tracker"}
                </h1>
                <p className="text-sm text-muted-foreground">
                  {selectedPatient
                    ? `${calculateAge(selectedPatient.tanggalLahir)} tahun • ${
                        selectedPatient.jenisKelamin === "pria"
                          ? "Laki-laki"
                          : "Perempuan"
                      }`
                    : "Aplikasi Pencatatan Kesehatan"}
                </p>
              </div>
            </div>
            {!selectedPatient && (
              <Button onClick={() => setShowPatientForm(true)} className="gap-2">
                <Plus className="h-4 w-4" />
                <span className="hidden sm:inline">Tambah Pasien</span>
              </Button>
            )}
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="container mx-auto px-4 py-6">
        {!selectedPatient ? (
          // Patient List View
          <div className="max-w-2xl mx-auto space-y-6">
            {/* Stats */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-card rounded-xl p-4 shadow border-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                    <Users className="h-5 w-5 text-primary" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{patients.length}</p>
                    <p className="text-sm text-muted-foreground">Total Pasien</p>
                  </div>
                </div>
              </div>
              <div className="bg-card rounded-xl p-4 shadow border-0">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-accent/10 flex items-center justify-center">
                    <Activity className="h-5 w-5 text-accent" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{records.length}</p>
                    <p className="text-sm text-muted-foreground">
                      Total Pemeriksaan
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Patient List */}
            <div>
              <h2 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Daftar Pasien
              </h2>
              <PatientList
                patients={patients}
                records={records}
                onSelectPatient={setSelectedPatient}
                onEditPatient={setEditingPatient}
                onDeletePatient={(id) =>
                  setDeleteConfirm({ type: "patient", id })
                }
                selectedPatientId={selectedPatient?.id}
              />
            </div>
          </div>
        ) : (
          // Patient Detail View
          <div className="max-w-2xl mx-auto space-y-6">
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="grid w-full grid-cols-3 mb-6">
                <TabsTrigger value="list" className="gap-2">
                  <Heart className="h-4 w-4" />
                  <span className="hidden sm:inline">Pemeriksaan</span>
                </TabsTrigger>
                <TabsTrigger value="history" className="gap-2">
                  <Activity className="h-4 w-4" />
                  <span className="hidden sm:inline">Riwayat</span>
                </TabsTrigger>
                <TabsTrigger value="profile" className="gap-2">
                  <User className="h-4 w-4" />
                  <span className="hidden sm:inline">Profil</span>
                </TabsTrigger>
              </TabsList>

              <TabsContent value="list" className="space-y-4">
                <Button
                  onClick={() => setShowRecordForm(true)}
                  className="w-full gap-2"
                  size="lg"
                >
                  <Plus className="h-5 w-5" />
                  Tambah Pencatatan Baru
                </Button>

                {latestRecord && latestRecord.patientId === selectedPatient.id && (
                  <div className="space-y-2">
                    <h3 className="text-lg font-semibold">
                      Hasil Pemeriksaan Terakhir
                    </h3>
                    <HealthResultCard
                      record={latestRecord}
                      patient={selectedPatient}
                    />
                  </div>
                )}

                {!latestRecord && patientRecords.length === 0 && (
                  <div className="bg-card rounded-xl p-8 text-center shadow">
                    <Stethoscope className="h-12 w-12 mx-auto text-muted-foreground mb-3" />
                    <p className="text-muted-foreground">
                      Belum ada data pemeriksaan
                    </p>
                    <p className="text-sm text-muted-foreground">
                      Klik tombol di atas untuk menambah pencatatan
                    </p>
                  </div>
                )}
              </TabsContent>

              <TabsContent value="history">
                <RecordsHistory
                  records={patientRecords}
                  patient={selectedPatient}
                  onDeleteRecord={(id) =>
                    setDeleteConfirm({ type: "record", id })
                  }
                />
              </TabsContent>

              <TabsContent value="profile">
                <div className="bg-card rounded-xl p-6 shadow space-y-4">
                  <div className="flex items-start justify-between">
                    <div className="flex items-center gap-4">
                      <div
                        className={`w-16 h-16 rounded-full flex items-center justify-center ${
                          selectedPatient.jenisKelamin === "pria"
                            ? "bg-blue-100 text-blue-600"
                            : "bg-pink-100 text-pink-600"
                        }`}
                      >
                        <User className="h-8 w-8" />
                      </div>
                      <div>
                        <h2 className="text-xl font-bold">{selectedPatient.nama}</h2>
                        <p className="text-muted-foreground">
                          {selectedPatient.jenisKelamin === "pria"
                            ? "Laki-laki"
                            : "Perempuan"}{" "}
                          • {calculateAge(selectedPatient.tanggalLahir)} tahun
                        </p>
                      </div>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="gap-2"
                      onClick={() => setEditingPatient(selectedPatient)}
                    >
                      <Pencil className="h-4 w-4" />
                      Edit
                    </Button>
                  </div>
                  <div className="divide-y">
                    <div className="py-3">
                      <p className="text-sm text-muted-foreground">
                        Tanggal Lahir
                      </p>
                      <p className="font-medium">
                        {new Date(selectedPatient.tanggalLahir).toLocaleDateString(
                          "id-ID",
                          {
                            day: "numeric",
                            month: "long",
                            year: "numeric",
                          }
                        )}
                      </p>
                    </div>
                    <div className="py-3">
                      <p className="text-sm text-muted-foreground">No. Telepon</p>
                      <p className="font-medium">{selectedPatient.noTelepon}</p>
                    </div>
                    <div className="py-3">
                      <p className="text-sm text-muted-foreground">Alamat</p>
                      <p className="font-medium">{selectedPatient.alamat}</p>
                    </div>
                    <div className="py-3">
                      <p className="text-sm text-muted-foreground">
                        Total Pemeriksaan
                      </p>
                      <p className="font-medium">{patientRecords.length} kali</p>
                    </div>
                  </div>
                </div>
              </TabsContent>
            </Tabs>
          </div>
        )}
      </main>

      {/* Add Patient Dialog */}
      <Dialog open={showPatientForm} onOpenChange={setShowPatientForm}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="sr-only">Tambah Pasien Baru</DialogTitle>
          </DialogHeader>
          <PatientForm onSubmit={handleAddPatient} />
        </DialogContent>
      </Dialog>

      {/* Edit Patient Dialog */}
      <Dialog open={!!editingPatient} onOpenChange={(open) => !open && setEditingPatient(null)}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle className="sr-only">Edit Data Pasien</DialogTitle>
          </DialogHeader>
          {editingPatient && (
            <PatientForm 
              onSubmit={handleUpdatePatient} 
              initialData={editingPatient} 
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Add Record Dialog */}
      <Dialog open={showRecordForm} onOpenChange={setShowRecordForm}>
        <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="sr-only">Pencatatan Kesehatan</DialogTitle>
          </DialogHeader>
          {selectedPatient && (
            <HealthRecordForm
              patientId={selectedPatient.id}
              onSubmit={handleAddRecord}
            />
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={!!deleteConfirm}
        onOpenChange={() => setDeleteConfirm(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Konfirmasi Hapus</AlertDialogTitle>
            <AlertDialogDescription>
              {deleteConfirm?.type === "patient"
                ? "Apakah Anda yakin ingin menghapus pasien ini? Semua data pemeriksaan pasien juga akan dihapus."
                : "Apakah Anda yakin ingin menghapus data pemeriksaan ini?"}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (deleteConfirm?.type === "patient") {
                  handleDeletePatient(deleteConfirm.id);
                } else if (deleteConfirm?.type === "record") {
                  handleDeleteRecord(deleteConfirm.id);
                }
              }}
            >
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
