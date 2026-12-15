"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { getRsvp, submitRsvp } from "@/services/api/chaser-invitations";
import type { RsvpAnswer } from "@/types/chaser-invitations";

const errorMessage = (error: unknown) =>
  (isAxiosError(error) && typeof error.response?.data?.message === "string" && error.response.data.message) ||
  "Something went wrong. Try again in a moment.";

export const isRsvpAnswer = (value: unknown): value is RsvpAnswer => value === "accept" || value === "decline";

/** A guest's Accept / Decline link: what it is for, and confirming the answer. */
export function useRsvp(token: string, answer: RsvpAnswer) {
  const query = useQuery({ queryKey: ["chaser-rsvp", token], queryFn: () => getRsvp(token), retry: false, enabled: Boolean(token) });
  const submit = useMutation({ mutationFn: () => submitRsvp(token, answer) });

  return {
    summary: query.data,
    isLoading: query.isLoading,
    loadError: query.isError ? errorMessage(query.error) : null,
    submit: () => submit.mutate(),
    isSubmitting: submit.isPending,
    doneMessage: submit.data?.message ?? null,
    submitError: submit.isError ? errorMessage(submit.error) : null,
  };
}
