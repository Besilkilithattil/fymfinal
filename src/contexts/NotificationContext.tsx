import { createContext, useContext, useState, useCallback, useEffect, type ReactNode } from "react";
import { supabase } from "@/lib/supabase";

export interface StaffRequest {
  id: number;
  requestId: string;
  staffId: string;
  staffName: string;
  staffRole: string;
  staffPhoto: string;
  type: string;
  subject: string;
  description: string;
  priority: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  approvedBy: string | null;
  approvedAt: string | null;
  rejectedBy: string | null;
  rejectedAt: string | null;
  rejectionReason: string;
  category: string;
  branch: string;
  amount: number;
  attachments: string[];
  comments: { id: number; author: string; role: string; text: string; date: string }[];
  read: boolean;
}

function mapRow(row: Record<string, unknown>): StaffRequest {
  return {
    id: row.id as number,
    requestId: row.request_id as string,
    staffId: row.staff_id as string,
    staffName: row.staff_name as string,
    staffRole: row.staff_role as string,
    staffPhoto: row.staff_photo as string,
    type: row.type as string,
    subject: row.subject as string,
    description: row.description as string,
    priority: row.priority as string,
    status: row.status as string,
    createdAt: row.created_at as string,
    updatedAt: row.updated_at as string,
    approvedBy: row.approved_by as string || null,
    approvedAt: row.approved_at as string || null,
    rejectedBy: row.rejected_by as string || null,
    rejectedAt: row.rejected_at as string || null,
    rejectionReason: row.rejection_reason as string || "",
    category: row.category as string,
    branch: row.branch as string,
    amount: (row.amount as number) || 0,
    attachments: (row.attachments as string[]) || [],
    comments: (row.comments as StaffRequest["comments"]) || [],
    read: (row.read as boolean) || false,
  };
}

interface NotificationContextType {
  requests: StaffRequest[];
  unreadCount: number;
  pendingCount: number;
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  getRequestById: (id: number) => StaffRequest | undefined;
  approveRequest: (id: number, approverName: string) => Promise<void>;
  rejectRequest: (id: number, rejecterName: string, reason: string) => Promise<void>;
  markAsRead: (id: number) => Promise<void>;
  addRequest: (data: Omit<StaffRequest, "id" | "requestId" | "createdAt" | "updatedAt" | "read" | "approvedBy" | "approvedAt" | "rejectedBy" | "rejectedAt" | "rejectionReason" | "comments">) => Promise<StaffRequest>;
}

const NotificationContext = createContext<NotificationContextType | null>(null);

export function NotificationProvider({ children }: { children: ReactNode }) {
  const [requests, setRequests] = useState<StaffRequest[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadRequests = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      let gymId: string | null = null;
      try {
        const stored = sessionStorage.getItem("gymOwnerGym");
        if (stored) {
          const parsed = JSON.parse(stored);
          gymId = parsed?.id != null ? String(parsed.id) : null;
        }
      } catch { void 0; }

      const query = supabase
        .from("staff_requests")
        .select("*")
        .order("created_at", { ascending: false });

      if (gymId) query.eq("gym_id", gymId);

      const { data, error: err } = await query;

      if (err) throw err;
      setRequests((data || []).map(mapRow));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load requests");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadRequests();
  }, [loadRequests]);

  const unreadCount = requests.filter((r) => !r.read && r.status === "Pending").length;
  const pendingCount = requests.filter((r) => r.status === "Pending").length;

  const getRequestById = useCallback(
    (id: number) => requests.find((r) => r.id === id),
    [requests]
  );

  const markAsRead = useCallback(async (id: number) => {
    await supabase.from("staff_requests").update({ read: true }).eq("id", id);
    setRequests((prev) => prev.map((r) => (r.id === id ? { ...r, read: true } : r)));
  }, []);

  const approveRequest = useCallback(async (id: number, approverName: string) => {
    const now = new Date().toLocaleString("en-PH", {
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false,
    }).replace(/\//g, "-");

    const existing = requests.find((r) => r.id === id);
    const updatedComments = existing
      ? [...existing.comments, { id: Date.now(), author: approverName, role: "Gym Owner", text: "Approved.", date: now }]
      : [];

    await supabase.from("staff_requests").update({
      status: "Approved",
      approved_by: approverName,
      approved_at: now,
      updated_at: now,
      read: false,
      comments: updatedComments,
    }).eq("id", id);

    setRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: "Approved", approvedBy: approverName, approvedAt: now, updatedAt: now, read: false, comments: updatedComments }
          : r
      )
    );
  }, [requests]);

  const rejectRequest = useCallback(async (id: number, rejecterName: string, reason: string) => {
    const now = new Date().toLocaleString("en-PH", {
      year: "numeric", month: "2-digit", day: "2-digit",
      hour: "2-digit", minute: "2-digit", hour12: false,
    }).replace(/\//g, "-");

    const existing = requests.find((r) => r.id === id);
    const updatedComments = existing
      ? [...existing.comments, { id: Date.now(), author: rejecterName, role: "Gym Owner", text: `Rejected. ${reason}`, date: now }]
      : [];

    await supabase.from("staff_requests").update({
      status: "Rejected",
      rejected_by: rejecterName,
      rejected_at: now,
      rejection_reason: reason,
      updated_at: now,
      read: false,
      comments: updatedComments,
    }).eq("id", id);

    setRequests((prev) =>
      prev.map((r) =>
        r.id === id
          ? { ...r, status: "Rejected", rejectedBy: rejecterName, rejectedAt: now, rejectionReason: reason, updatedAt: now, read: false, comments: updatedComments }
          : r
      )
    );
  }, [requests]);

  const addRequest = useCallback(
    async (data: Omit<StaffRequest, "id" | "requestId" | "createdAt" | "updatedAt" | "read" | "approvedBy" | "approvedAt" | "rejectedBy" | "rejectedAt" | "rejectionReason" | "comments">) => {
      const now = new Date().toLocaleString("en-PH", {
        year: "numeric", month: "2-digit", day: "2-digit",
        hour: "2-digit", minute: "2-digit", hour12: false,
      }).replace(/\//g, "-");

      const { data: row, error: err } = await supabase
        .from("staff_requests")
        .insert({
          request_id: `REQ-2026-${String(Date.now()).slice(-4)}`,
          staff_id: data.staffId,
          staff_name: data.staffName,
          staff_role: data.staffRole,
          staff_photo: data.staffPhoto,
          type: data.type,
          subject: data.subject,
          description: data.description,
          priority: data.priority,
          status: "Pending",
          category: data.category,
          branch: data.branch,
          amount: data.amount,
          attachments: data.attachments || [],
          comments: [],
          read: false,
        })
        .select("*")
        .single();

      if (err) throw err;
      const mapped = mapRow(row);
      setRequests((prev) => [mapped, ...prev]);
      return mapped;
    },
    []
  );

  return (
    <NotificationContext.Provider
      value={{ requests, unreadCount, pendingCount, loading, error, reload: loadRequests, getRequestById, approveRequest, rejectRequest, markAsRead, addRequest }}
    >
      {children}
    </NotificationContext.Provider>
  );
}

export function useNotifications() {
  const ctx = useContext(NotificationContext);
  if (!ctx) throw new Error("useNotifications must be used within NotificationProvider");
  return ctx;
}