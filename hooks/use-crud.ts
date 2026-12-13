"use client";

import { apiRequest, jsonRequest } from "@/lib/api-client";
import { queryKeys } from "@/lib/query-keys";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useCallback, useMemo } from "react";
import { toast } from "sonner";

type UseCrudResourceOptions = {
  resource: string;
  labels: { singular: string; plural: string };
};

/** A create/update body. It is validated server-side, so it is not tied to the list item type. */
export type CrudPayload = Record<string, unknown>;

const EMPTY: never[] = [];

const capitalize = (value: string) =>
  value.charAt(0).toUpperCase() + value.slice(1);

/**
 * TanStack Query CRUD for an admin list resource served by
 * `/api/<resource>` (GET list, POST, PUT, PATCH reorder, DELETE `?id=`).
 */
export function useCrudResource<T extends { id: string }>({
  resource,
  labels,
}: UseCrudResourceOptions) {
  const queryClient = useQueryClient();
  const queryKey = useMemo(() => queryKeys.resource(resource), [resource]);
  const endpoint = `/api/${resource}`;
  const singular = capitalize(labels.singular);

  const listQuery = useQuery({
    queryKey,
    queryFn: () =>
      apiRequest<T[]>(endpoint, undefined, `Failed to load ${labels.plural}`),
  });

  const items: T[] = listQuery.data ?? EMPTY;

  const invalidate = useCallback(
    () => queryClient.invalidateQueries({ queryKey }),
    [queryClient, queryKey],
  );

  const toastError = (error: Error) => toast.error(error.message);

  const createMutation = useMutation({
    mutationFn: (payload: CrudPayload) =>
      apiRequest<T>(
        endpoint,
        jsonRequest("POST", payload),
        `Failed to add ${labels.singular}`,
      ),
    onSuccess: () => {
      invalidate();
      toast.success(`${singular} added successfully!`);
    },
    onError: toastError,
  });

  const updateMutation = useMutation({
    mutationFn: (payload: CrudPayload & { id: string }) =>
      apiRequest<T>(
        endpoint,
        jsonRequest("PUT", payload),
        `Failed to update ${labels.singular}`,
      ),
    onSuccess: () => {
      invalidate();
      toast.success(`${singular} updated successfully!`);
    },
    onError: toastError,
  });

  const deleteMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest(
        `${endpoint}?id=${encodeURIComponent(id)}`,
        { method: "DELETE" },
        `Failed to delete ${labels.singular}`,
      );
      return id;
    },
    onSuccess: () => {
      invalidate();
      toast.success(`${singular} deleted successfully!`);
    },
    onError: toastError,
  });

  // Optimistic: the list reorders at once and rolls back if the server refuses.
  const reorderMutation = useMutation({
    mutationFn: (ordered: T[]) =>
      apiRequest(
        endpoint,
        jsonRequest("PATCH", {
          items: ordered.map((item, order) => ({ id: item.id, order })),
        }),
        "Failed to update order",
      ),
    onMutate: async (ordered) => {
      await queryClient.cancelQueries({ queryKey });
      const previous = queryClient.getQueryData<T[]>(queryKey);
      queryClient.setQueryData(queryKey, ordered);
      return { previous };
    },
    onError: (error, _ordered, context) => {
      queryClient.setQueryData(queryKey, context?.previous);
      toast.error(error.message);
    },
    onSettled: invalidate,
  });

  /** Moves the item at `index` by `delta` positions (-1 up, +1 down); ignored at the ends. */
  const move = useCallback(
    async (index: number, delta: -1 | 1) => {
      const target = index + delta;
      if (target < 0 || target >= items.length) return;

      const ordered = [...items];
      [ordered[index], ordered[target]] = [ordered[target], ordered[index]];
      try {
        await reorderMutation.mutateAsync(ordered);
      } catch {
        // Rolled back and toasted by the mutation.
      }
    },
    [items, reorderMutation],
  );

  return {
    items,
    isLoading: listQuery.isLoading,
    isError: listQuery.isError,
    create: createMutation.mutateAsync,
    update: updateMutation.mutateAsync,
    remove: deleteMutation.mutateAsync,
    move,
    invalidate,
    isMutating:
      createMutation.isPending ||
      updateMutation.isPending ||
      deleteMutation.isPending ||
      reorderMutation.isPending,
  };
}
