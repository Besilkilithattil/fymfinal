import { createContext, useContext, useState, useCallback, ReactNode, useMemo, useEffect } from "react";
import { supabase } from "@/lib/supabase";

export type MasterDataCategory =
  | "Inquiry Type"
  | "Lead Source"
  | "Lead Stage"
  | "Lead Status"
  | "Customer Category"
  | "Membership Status"
  | "Plan Category"
  | "Workout Category"
  | "Diet Category"
  | "Event Category"
  | "Expense Category"
  | "Product Category"
  | "Payment Mode"
  | "Staff Role"
  | "Follow-up Status";

export interface MasterDataItem {
  id: string;
  category: MasterDataCategory;
  value: string;
  description: string;
  color: string;
  icon: string;
  sortOrder: number;
  isActive: boolean;
  isDefault: boolean;
  createdAt: string;
  updatedAt: string;
}

interface MasterDataContextType {
  items: MasterDataItem[];
  loading: boolean;
  error: string | null;
  reload: () => Promise<void>;
  getByCategory: (category: MasterDataCategory) => MasterDataItem[];
  getActiveByCategory: (category: MasterDataCategory) => MasterDataItem[];
  getValues: (category: MasterDataCategory, activeOnly?: boolean) => string[];
  addItem: (item: Omit<MasterDataItem, "id" | "createdAt" | "updatedAt">) => Promise<MasterDataItem>;
  updateItem: (id: string, data: Partial<MasterDataItem>) => Promise<void>;
  deleteItem: (id: string) => Promise<void>;
  toggleActive: (id: string) => Promise<void>;
  reorderItem: (id: string, direction: "up" | "down") => Promise<void>;
}

const MasterDataContext = createContext<MasterDataContextType | undefined>(undefined);

function mapRow(row: Record<string, unknown>): MasterDataItem {
  return {
    id: row.id as string,
    category: row.category as MasterDataCategory,
    value: row.value as string,
    description: (row.description as string) || "",
    color: (row.color as string) || "#D4AF37",
    icon: (row.icon as string) || "ri-user-line",
    sortOrder: (row.sort_order as number) || 0,
    isActive: (row.is_active as boolean) ?? true,
    isDefault: (row.is_default as boolean) ?? false,
    createdAt: (row.created_at as string) || "",
    updatedAt: (row.updated_at as string) || "",
  };
}

export function MasterDataProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<MasterDataItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const loadData = useCallback(async () => {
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
        .from("master_data_items")
        .select("*")
        .order("sort_order", { ascending: true });

      if (gymId) query.eq("gym_id", gymId);

      const { data, error: err } = await query;

      if (err) throw err;
      setItems((data || []).map(mapRow));
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Failed to load data");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const getByCategory = useCallback(
    (category: MasterDataCategory) =>
      items.filter((i) => i.category === category).sort((a, b) => a.sortOrder - b.sortOrder),
    [items]
  );

  const getActiveByCategory = useCallback(
    (category: MasterDataCategory) =>
      items.filter((i) => i.category === category && i.isActive).sort((a, b) => a.sortOrder - b.sortOrder),
    [items]
  );

  const getValues = useCallback(
    (category: MasterDataCategory, activeOnly = true) => {
      const filtered = activeOnly
        ? items.filter((i) => i.category === category && i.isActive)
        : items.filter((i) => i.category === category);
      return filtered.sort((a, b) => a.sortOrder - b.sortOrder).map((i) => i.value);
    },
    [items]
  );

  const addItem = useCallback(
    async (data: Omit<MasterDataItem, "id" | "createdAt" | "updatedAt">): Promise<MasterDataItem> => {
      const catItems = items.filter((i) => i.category === data.category);
      const maxOrder = catItems.length > 0 ? Math.max(...catItems.map((i) => i.sortOrder)) : 0;
      const { data: row, error: err } = await supabase
        .from("master_data_items")
        .insert({
          category: data.category,
          value: data.value,
          description: data.description,
          color: data.color,
          icon: data.icon,
          sort_order: data.sortOrder || maxOrder + 1,
          is_active: data.isActive,
          is_default: data.isDefault,
        })
        .select("*")
        .single();

      if (err) throw err;
      const mapped = mapRow(row);
      setItems((prev) => [...prev, mapped]);
      return mapped;
    },
    [items]
  );

  const updateItem = useCallback(async (id: string, data: Partial<MasterDataItem>) => {
    const payload: Record<string, unknown> = {};
    if (data.value !== undefined) payload.value = data.value;
    if (data.description !== undefined) payload.description = data.description;
    if (data.color !== undefined) payload.color = data.color;
    if (data.icon !== undefined) payload.icon = data.icon;
    if (data.sortOrder !== undefined) payload.sort_order = data.sortOrder;
    if (data.isActive !== undefined) payload.is_active = data.isActive;
    if (data.isDefault !== undefined) payload.is_default = data.isDefault;
    payload.updated_at = new Date().toISOString();

    const { error: err } = await supabase.from("master_data_items").update(payload).eq("id", id);
    if (err) throw err;

    setItems((prev) =>
      prev.map((item) => (item.id === id ? { ...item, ...data, updatedAt: new Date().toISOString().split("T")[0] } : item))
    );
  }, []);

  const deleteItem = useCallback(async (id: string) => {
    const { error: err } = await supabase.from("master_data_items").delete().eq("id", id);
    if (err) throw err;
    setItems((prev) => prev.filter((item) => item.id !== id));
  }, []);

  const toggleActive = useCallback(async (id: string) => {
    const item = items.find((i) => i.id === id);
    if (!item) return;
    const newActive = !item.isActive;
    const { error: err } = await supabase
      .from("master_data_items")
      .update({ is_active: newActive, updated_at: new Date().toISOString() })
      .eq("id", id);
    if (err) throw err;

    setItems((prev) =>
      prev.map((i) => (i.id === id ? { ...i, isActive: newActive, updatedAt: new Date().toISOString().split("T")[0] } : i))
    );
  }, [items]);

  const reorderItem = useCallback(async (id: string, direction: "up" | "down") => {
    setItems((prev) => {
      const item = prev.find((i) => i.id === id);
      if (!item) return prev;
      const catItems = prev
        .filter((i) => i.category === item.category)
        .sort((a, b) => a.sortOrder - b.sortOrder);
      const idx = catItems.findIndex((i) => i.id === id);
      if (direction === "up" && idx === 0) return prev;
      if (direction === "down" && idx === catItems.length - 1) return prev;
      const swapIdx = direction === "up" ? idx - 1 : idx + 1;
      const swapItem = catItems[swapIdx];
      const newOrder = item.sortOrder;
      const swapOrder = swapItem.sortOrder;

      supabase.from("master_data_items").update({ sort_order: swapOrder }).eq("id", id);
      supabase.from("master_data_items").update({ sort_order: newOrder }).eq("id", swapItem.id);

      return prev.map((i) => {
        if (i.id === id) return { ...i, sortOrder: swapOrder };
        if (i.id === swapItem.id) return { ...i, sortOrder: newOrder };
        return i;
      });
    });
  }, []);

  const value = useMemo(
    () => ({ items, loading, error, reload: loadData, getByCategory, getActiveByCategory, getValues, addItem, updateItem, deleteItem, toggleActive, reorderItem }),
    [items, loading, error, loadData, getByCategory, getActiveByCategory, getValues, addItem, updateItem, deleteItem, toggleActive, reorderItem]
  );

  return <MasterDataContext.Provider value={value}>{children}</MasterDataContext.Provider>;
}

export function useMasterData(): MasterDataContextType {
  const ctx = useContext(MasterDataContext);
  if (!ctx) throw new Error("useMasterData must be used within MasterDataProvider");
  return ctx;
}