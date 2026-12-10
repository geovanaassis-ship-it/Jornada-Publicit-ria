"use client";

import { useEffect } from "react";
import { toast } from "sonner";
import type { ActionState } from "@/lib/types";

/** Mostra o aviso de sucesso e chama onDone quando a ação dá certo. */
export function useActionFeedback<T>(state: ActionState<T>, onDone?: (state: ActionState<T>) => void) {
  useEffect(() => {
    if (state.ok) {
      if (state.message) toast.success(state.message);
      onDone?.(state);
    }
  }, [state, onDone]);
}
