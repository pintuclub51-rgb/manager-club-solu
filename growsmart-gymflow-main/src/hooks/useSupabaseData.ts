import { useState, useCallback } from "react";
import { supabase } from "@/integrations/supabase/client";

type TableName = "members" | "staff" | "attendance" | "payments" | "gyms" | "leads" | "plans" | "workout_plans" | "diet_plans";

const RESOURCE_TABLE_MAP: Record<string, TableName | null> = {
  members: "members",
  staff: "staff",
  attendance: "attendance",
  fees: "payments",
  payments: "payments",
  gyms: "gyms",
  leads: "leads",
  plans: "plans",
  workouts: "workout_plans",
  "workout_plans": "workout_plans",
  "diet-plans": "diet_plans",
  "diet_plans": "diet_plans",
  reports: null,
};

function getTable(resource: string): TableName | null {
  return RESOURCE_TABLE_MAP[resource] ?? null;
}

export function useApiList<T = Record<string, unknown>>(
  resource: string,
  filters: Record<string, unknown> = {}
) {
  const [data, setData] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    const table = getTable(resource);
    if (!table) {
      setData([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    try {
      let query = (supabase.from as any)(table).select("*");

      for (const [key, value] of Object.entries(filters)) {
        if (value !== undefined && value !== null && value !== "") {
          if (key === "date" && table === "attendance") {
            const dateStr = String(value);
            query = query.gte("check_in", `${dateStr}T00:00:00`).lt("check_in", `${dateStr}T23:59:59`);
          } else {
            query = query.eq(key, value);
          }
        }
      }

      const { data: rows, error: fetchError } = await query;
      if (fetchError) throw fetchError;
      setData((rows as T[]) || []);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
      setData([]);
    }
    setLoading(false);
  }, [resource, JSON.stringify(filters)]);

  return { data, loading, error, refresh };
}

export function useApiMutation(resource: string) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const create = useCallback(async (payload: Record<string, unknown>) => {
    const table = getTable(resource);
    if (!table) throw new Error(`No table for resource: ${resource}`);

    setLoading(true);
    setError(null);
    try {
      const { data, error: insertError } = await (supabase.from as any)(table).insert(payload).select().single();
      if (insertError) throw insertError;
      return data;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed";
      setError(msg);
      throw e;
    } finally {
      setLoading(false);
    }
  }, [resource]);

  const update = useCallback(async (id: string, payload: Record<string, unknown>) => {
    const table = getTable(resource);
    if (!table) throw new Error(`No table for resource: ${resource}`);

    setLoading(true);
    setError(null);
    try {
      const { data, error: updateError } = await (supabase.from as any)(table).update(payload).eq("id", id).select().single();
      if (updateError) throw updateError;
      return data;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed";
      setError(msg);
      throw e;
    } finally {
      setLoading(false);
    }
  }, [resource]);

  const remove = useCallback(async (id: string) => {
    const table = getTable(resource);
    if (!table) throw new Error(`No table for resource: ${resource}`);

    setLoading(true);
    setError(null);
    try {
      const { error: deleteError } = await (supabase.from as any)(table).delete().eq("id", id);
      if (deleteError) throw deleteError;
    } catch (e) {
      const msg = e instanceof Error ? e.message : "Failed";
      setError(msg);
      throw e;
    } finally {
      setLoading(false);
    }
  }, [resource]);

  return { create, update, remove, loading, error };
}
