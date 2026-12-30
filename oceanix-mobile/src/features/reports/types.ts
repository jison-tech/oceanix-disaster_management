export type ReportSeverity = "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";

export type ReportStatus = "OPEN" | "IN_PROGRESS" | "RESOLVED";

export type ReportType =
  "FLOOD" | "FIRE" | "CYCLONE" | "EARTHQUAKE" | "LANDSLIDE" | "ACCIDENT" | "OTHER";

export type ReportLocation = {
  latitude: number;
  longitude: number;
  address?: string;
  city?: string;
  district?: string;
  state?: string;
};

export type ReportEvidenceMeta = {
  fileName?: string;
  mimeType?: string;
  width?: number;
  height?: number;
  source?: "CAMERA" | "GALLERY";
};

export type Report = {
  id: string;
  type: ReportType;
  description: string;
  severity: ReportSeverity;
  status: ReportStatus;

  location: ReportLocation;

  createdBy: string;
  photoPath?: string;
  photoUrl?: string; // short-lived link for showing the photo
  createdAt: number;
  syncedAt?: number;

  // because Storage is unavailable right now, store only metadata
  evidenceMeta?: ReportEvidenceMeta;

  // ML fields (future)
  transcript?: string;
  detectedLanguage?: string;
  translatedText?: string;
  predictedType?: string;
  predictedSeverity?: string;
  modelVersion?: string;
};

export type PendingActionType = "CREATE_REPORT";

export type PendingAction = {
  id: string;
  type: PendingActionType;
  payload: string;
  createdAt: number;
};
