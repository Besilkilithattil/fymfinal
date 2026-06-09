import { useState, useCallback } from "react";

export interface ActivityLogEntry {
  id: number;
  dateTime: string;
  userName: string;
  role: string;
  module: string;
  action: string;
  recordName: string;
  details: string;
  status: "Success" | "Failed";
}

let logIdCounter = 10000;

const currentUser = { name: "Carlos Reyes", role: "Gym Owner" };

export function useActivityLog() {
  const [logs, setLogs] = useState<ActivityLogEntry[]>([]);

  const logAction = useCallback(
    (module: string, action: string, recordName: string, details: string) => {
      const entry: ActivityLogEntry = {
        id: ++logIdCounter,
        dateTime: new Date().toISOString().replace("T", " ").slice(0, 19),
        userName: currentUser.name,
        role: currentUser.role,
        module,
        action,
        recordName,
        details,
        status: "Success",
      };
      setLogs((prev) => [entry, ...prev]);
      return entry;
    },
    []
  );

  const logFailure = useCallback(
    (module: string, action: string, recordName: string, details: string) => {
      const entry: ActivityLogEntry = {
        id: ++logIdCounter,
        dateTime: new Date().toISOString().replace("T", " ").slice(0, 19),
        userName: currentUser.name,
        role: currentUser.role,
        module,
        action,
        recordName,
        details,
        status: "Failed",
      };
      setLogs((prev) => [entry, ...prev]);
      return entry;
    },
    []
  );

  return { logs, logAction, logFailure };
}

export function useActivityLogStatic() {
  const logAction = useCallback(
    (module: string, action: string, recordName: string, details: string) => {
      const entry: ActivityLogEntry = {
        id: ++logIdCounter,
        dateTime: new Date().toISOString().replace("T", " ").slice(0, 19),
        userName: currentUser.name,
        role: currentUser.role,
        module,
        action,
        recordName,
        details,
        status: "Success",
      };
      // eslint-disable-next-line no-console
      console.log("[Activity Log]", entry);
      return entry;
    },
    []
  );

  const logFailure = useCallback(
    (module: string, action: string, recordName: string, details: string) => {
      const entry: ActivityLogEntry = {
        id: ++logIdCounter,
        dateTime: new Date().toISOString().replace("T", " ").slice(0, 19),
        userName: currentUser.name,
        role: currentUser.role,
        module,
        action,
        recordName,
        details,
        status: "Failed",
      };
      // eslint-disable-next-line no-console
      console.log("[Activity Log]", entry);
      return entry;
    },
    []
  );

  return { logAction, logFailure };
}