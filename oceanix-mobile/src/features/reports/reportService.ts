import { supabase } from "../../shared/supabase/client";
import type { Report } from "./types";

const COMMUNITY_LIMIT = 50;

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
};

function toReport(row: ReportRow): Report {
  return {
    id: row.id,
    createdBy: row.created_by,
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

export async function createReport(report: Report) {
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
  return (data as ReportRow[]).map(toReport);
}

export async function listCommunityReports(uid: string): Promise<Report[]> {
  const { data, error } = await supabase
    .from("reports")
    .select("*")
    .neq("created_by", uid)
    .order("created_at", { ascending: false })
    .limit(COMMUNITY_LIMIT);
  if (error) throw error;
  return (data as ReportRow[]).map(toReport);
}
