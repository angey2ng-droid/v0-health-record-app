"use client";

import { useState, useEffect, useCallback } from "react";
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
  Loader2,
  Pencil,
  Plus,
  RefreshCw,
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
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);

  // Fetch data from database
  const fetchData = useCallback(async () => {
    setIsLoading(true);
    try {
      const [patientsRes, recordsRes] = await Promise.all([
        fetch("/api/patients"),
        fetch("/api/health-records"),
      ]);

      if (patientsRes.ok) {
        const patientsData = await patientsRes.json();
        setPatients(patientsData);
      }

      if (recordsRes.ok) {
        const recordsData = await recordsRes.json();
        setRecords(recordsData);
      }
    } catch (error) {
      console.error("Error fetching data:", error);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleAddPatient = async (patient: Patient) => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/patients", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(patient),
      });

      if (res.ok) {
        const newPatient = await res.json();
        setPatients((prev) => [newPatient, ...prev]);
        setShowPatientForm(false);
      }
    } catch (error) {
      console.error("Error adding patient:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleUpdatePatient = async (updatedPatient: Patient) => {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/patients/${updatedPatient.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updatedPatient),
      });

      if (res.ok) {
        const patient = await res.json();
        setPatients((prev) =>
          prev.map((p) => (p.id === patient.id ? patient : p))
        );
        if (selectedPatient?.id === patient.id) {
          setSelectedPatient(patient);
        }
        setEditingPatient(null);
      }
    } catch (error) {
      console.error("Error updating patient:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeletePatient = async (patientId: string) => {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/patients/${patientId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setPatients((prev) => prev.filter((p) => p.id !== patientId));
        setRecords((prev) => prev.filter((r) => r.patientId !== patientId));
        if (selectedPatient?.id === patientId) {
          setSelectedPatient(null);
        }
        setDeleteConfirm(null);
      }
    } catch (error) {
      console.error("Error deleting patient:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddRecord = async (record: HealthRecord) => {
    setIsSaving(true);
    try {
      const res = await fetch("/api/health-records", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(record),
      });

      if (res.ok) {
        const newRecord = await res.json();
        setRecords((prev) => [newRecord, ...prev]);
        setLatestRecord(newRecord);
        setShowRecordForm(false);
      }
    } catch (error) {
      console.error("Error adding record:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDeleteRecord = async (recordId: string) => {
    setIsSaving(true);
    try {
      const res = await fetch(`/api/health-records/${recordId}`, {
        method: "DELETE",
      });

      if (res.ok) {
        setRecords((prev) => prev.filter((r) => r.id !== recordId));
        setDeleteConfirm(null);
      }
    } catch (error) {
      console.error("Error deleting record:", error);
    } finally {
      setIsSaving(false);
    }
  };

  const patientRecords = selectedPatient
    ? records.filter((r) => r.patientId === selectedPatient.id)
    : [];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="h-10 w-10 animate-spin mx-auto text-primary" />
          <p className="text-muted-foreground">Memuat data...</p>
        </div>
      </div>
    );
  }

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
            <div className="flex items-center gap-2">
              {!selectedPatient && (
                <>
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={fetchData}
                    disabled={isLoading}
                  >
                    <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
                    <span className="sr-only">Refresh</span>
                  </Button>
                  <Button onClick={() => setShowPatientForm(true)} className="gap-2">
                    <Plus className="h-4 w-4" />
                    <span className="hidden sm:inline">Tambah Pasien</span>
                  </Button>
                </>
              )}
            </div>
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
                  disabled={isSaving}
                >
                  {isSaving ? (
                    <Loader2 className="h-5 w-5 animate-spin" />
                  ) : (
                    <Plus className="h-5 w-5" />
                  )}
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
                      disabled={isSaving}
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
                      <p className="font-medium">{selectedPatient.telepon || "-"}</p>
                    </div>
                    <div className="py-3">
                      <p className="text-sm text-muted-foreground">Alamat</p>
                      <p className="font-medium">{selectedPatient.alamat || "-"}</p>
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
          <PatientForm onSubmit={handleAddPatient} isSaving={isSaving} />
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
              isSaving={isSaving}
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
              isSaving={isSaving}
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
            <AlertDialogCancel disabled={isSaving}>Batal</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              disabled={isSaving}
              onClick={() => {
                if (deleteConfirm?.type === "patient") {
                  handleDeletePatient(deleteConfirm.id);
                } else if (deleteConfirm?.type === "record") {
                  handleDeleteRecord(deleteConfirm.id);
                }
              }}
            >
              {isSaving ? (
                <Loader2 className="h-4 w-4 animate-spin mr-2" />
              ) : null}
              Hapus
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
