import { supabase } from "../../shared/supabase/client";
import type { Report } from "./types";

const COMMUNITY_LIMIT = 50;
const PHOTO_BUCKET = "report-photos";
const PHOTO_LINK_SECONDS = 60 * 60;

type ReportRow = {
  id: string;
  created_by: string;
  type: Report["type"];
  description: string;
  severity: Report["severity"];
  status: Report["status"];
  latitude: number;
  longitude: number;
  evidence_meta: Report["evidenceMeta"] | null;
  created_at: string;
  synced_at: string;
  photo_path: string | null;
};

function toReport(row: ReportRow): Report {
  return {
    id: row.id,
    createdBy: row.created_by,
    photoPath: row.photo_path ?? undefined,
    type: row.type,
    description: row.description,
    severity: row.severity,
    status: row.status,
    location: { latitude: row.latitude, longitude: row.longitude },
    evidenceMeta: row.evidence_meta ?? undefined,
    createdAt: Date.parse(row.created_at),
    syncedAt: Date.parse(row.synced_at),
  };
}

async function uploadPhoto(report: Report, uri: string) {
  const path = `${report.createdBy}/${report.id}`;
  const body = await (await fetch(uri)).arrayBuffer();
  const { error } = await supabase.storage.from(PHOTO_BUCKET).upload(path, body, {
    contentType: report.evidenceMeta?.mimeType ?? "image/jpeg",
    upsert: true,
  });
  if (error) throw error;
  return path;
}

/** Adds a viewing link to each report that has a photo. */
async function withPhotoUrls(reports: Report[]) {
  const paths = reports.flatMap((r) => (r.photoPath ? [r.photoPath] : []));
  if (paths.length === 0) return reports;

  const { data, error } = await supabase.storage
    .from(PHOTO_BUCKET)
    .createSignedUrls(paths, PHOTO_LINK_SECONDS);
  // The list is still useful without pictures
  if (error) return reports;

  const urls = new Map(data.map((item) => [item.path, item.signedUrl]));
  return reports.map((r) => ({ ...r, photoUrl: urls.get(r.photoPath ?? "") || undefined }));
}

export async function createReport(report: Report, photoUri?: string) {
  const photoPath = photoUri ? await uploadPhoto(report, photoUri) : null;

  // Sending the same id again does nothing, so offline retries are safe.
  const { error } = await supabase.from("reports").upsert(
    {
      id: report.id,
      created_by: report.createdBy,
      type: report.type,
      description: report.description,
      severity: report.severity,
      latitude: report.location.latitude,
      longitude: report.location.longitude,
      evidence_meta: report.evidenceMeta ?? null,
      photo_path: photoPath,
      created_at: new Date(report.createdAt).toISOString(),
    },
    { onConflict: "id", ignoreDuplicates: true },
  );
  if (error) throw error;
}

export async function listMyReports(uid: string): Promise<Report[]> {
  const { data, error } = await supabase
    .from("reports")
    .select("*")
    .eq("created_by", uid)
    .order("created_at", { ascending: false });
  if (error) throw error;
  return withPhotoUrls((data as ReportRow[]).map(toReport));
}

export async function listCommunityReports(uid: string): Promise<Report[]> {
  const { data, error } = await supabase
    .from("reports")
    .select("*")
    .neq("created_by", uid)
    .order("created_at", { ascending: false })
    .limit(COMMUNITY_LIMIT);
  if (error) throw error;
  return withPhotoUrls((data as ReportRow[]).map(toReport));
}
