import { collection, doc, getDocs, query, setDoc, where } from "firebase/firestore";
import { db } from "../../shared/firebase/firebase";
import type { Report } from "./types";

function mapDocToReport(d: any): Report {
  const data: any = d.data();

  const createdAtMs =
    typeof data?.createdAtMs === "number"
      ? data.createdAtMs
      : data?.createdAt?.toDate?.()?.getTime?.() ??
        (typeof data?.createdAt === "number" ? data.createdAt : Date.now());

  const syncedAtMs =
    typeof data?.syncedAtMs === "number"
      ? data.syncedAtMs
      : data?.syncedAt?.toDate?.()?.getTime?.() ??
        (typeof data?.syncedAt === "number" ? data.syncedAt : undefined);

  return {
    id: d.id,
    type: data.type,
    description: data.description,
    severity: data.severity,
    status: data.status ?? "OPEN",
    location: data.location,
    createdBy: data.createdBy,
    createdAt: createdAtMs,
    syncedAt: syncedAtMs,
    evidenceMeta: data.evidenceMeta ?? undefined,
    transcript: data.transcript ?? undefined,
    detectedLanguage: data.detectedLanguage ?? undefined,
    translatedText: data.translatedText ?? undefined,
    predictedType: data.predictedType ?? undefined,
    predictedSeverity: data.predictedSeverity ?? undefined,
    modelVersion: data.modelVersion ?? undefined,
  };
}

export async function createReportInFirestore(report: Report) {
  const ref = doc(db, "reports", report.id);

  await setDoc(ref, {
    type: report.type,
    description: report.description,
    severity: report.severity,
    status: report.status,
    location: report.location,
    createdBy: report.createdBy,

    createdAt: new Date(report.createdAt),
    createdAtMs: report.createdAt,

    syncedAt: new Date(),
    syncedAtMs: Date.now(),

    evidenceMeta: report.evidenceMeta ?? null,

    transcript: report.transcript ?? null,
    detectedLanguage: report.detectedLanguage ?? null,
    translatedText: report.translatedText ?? null,
    predictedType: report.predictedType ?? null,
    predictedSeverity: report.predictedSeverity ?? null,
    modelVersion: report.modelVersion ?? null,
  });
}

export async function listMyReportsFromFirestore(uid: string): Promise<Report[]> {
  const q = query(collection(db, "reports"), where("createdBy", "==", uid));
  const snap = await getDocs(q);

  const items = snap.docs.map(mapDocToReport);
  items.sort((a, b) => b.createdAt - a.createdAt);

  return items;
}

export async function listCommunityReportsFromFirestore(uid: string): Promise<Report[]> {
  const snap = await getDocs(collection(db, "reports"));

  const items = snap.docs
    .map(mapDocToReport)
    .filter((item) => item.createdBy !== uid);

  items.sort((a, b) => b.createdAt - a.createdAt);

  return items;
}