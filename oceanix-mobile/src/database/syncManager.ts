import * as Network from "expo-network";
import { deletePendingAction, listPendingActions } from "./sqlite";
import { createReportInFirestore } from "../services/reportService";
import type { PendingAction, Report } from "../types/models";

export async function isOnline(): Promise<boolean> {
  try {
    const state = await Network.getNetworkStateAsync();
    return !!state.isConnected && !!state.isInternetReachable;
  } catch {
    // If network module fails, assume online and let Firestore throw if not
    return true;
  }
}

async function handleAction(action: PendingAction) {
  if (action.type === "CREATE_REPORT") {
    const report = JSON.parse(action.payload) as Report;
    await createReportInFirestore(report);
    await deletePendingAction(action.id);
    return;
  }

  // Unknown action types should not block sync
  await deletePendingAction(action.id);
}

export async function runSyncOnce(): Promise<{ synced: number; remaining: number }> {
  const online = await isOnline();
  if (!online) return { synced: 0, remaining: (await listPendingActions()).length };

  const actions = await listPendingActions();
  let synced = 0;

  for (const a of actions) {
    try {
      await handleAction(a);
      synced++;
    } catch {
      // stop early if Firestore fails (likely network)
      break;
    }
  }

  const remaining = (await listPendingActions()).length;
  return { synced, remaining };
}