"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useState } from "react";
import { getReply, submitReply } from "@/services/api/chaser";
import type { ReplyAnswer } from "@/types/chaser";

const ANSWERS: ReplyAnswer[] = ["done", "new_date", "blocked", "other"];

const isAnswer = (value: string | undefined): value is ReplyAnswer => ANSWERS.includes(value as ReplyAnswer);

const errorMessage = (error: unknown) =>
  (isAxiosError(error) && typeof error.response?.data?.message === "string" && error.response.data.message) ||
  "Something went wrong. Try again in a moment.";

export type ReplyLoadProblem = "invalid" | "expired" | "failed";

function loadProblemOf(error: unknown): ReplyLoadProblem {
  const status = isAxiosError(error) ? error.response?.status : undefined;
  if (status === 404) return "invalid";
  return status === 410 ? "expired" : "failed";
}

export function useFollowUpReply(token: string, initialAnswer: string | undefined) {
  const query = useQuery({ queryKey: ["chaser-reply", token], queryFn: () => getReply(token), retry: false, refetchOnWindowFocus: false });
  const [answer, setAnswer] = useState<ReplyAnswer>(isAnswer(initialAnswer) ? initialAnswer : "done");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");
  const [ownAnswer, setOwnAnswer] = useState("");
  const notes: Record<ReplyAnswer, string> = { done: "", new_date: note, blocked: note, other: ownAnswer };

  const canSubmit = { done: true, new_date: Boolean(date), blocked: true, other: Boolean(ownAnswer.trim()) }[answer];

  const submit = useMutation({
    mutationFn: () =>
      submitReply(token, {
        answer,
        date: answer === "new_date" ? date : undefined,
        note: notes[answer].trim() || undefined,
      }),
  });

  return {
    summary: query.data,
    isLoading: query.isFetching && !query.data,
    loadProblem: query.isError ? loadProblemOf(query.error) : null,
    retry: () => query.refetch(),
    answer,
    setAnswer,
    date,
    setDate,
    note,
    setNote,
    ownAnswer,
    setOwnAnswer,
    canSubmit,
    submit: () => submit.mutate(),
    isSubmitting: submit.isPending,
    submittedMessage: submit.data?.message ?? null,
    submitError: submit.isError ? errorMessage(submit.error) : null,
  };
}

export type FollowUpReplyState = ReturnType<typeof useFollowUpReply>;
