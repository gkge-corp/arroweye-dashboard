"use client";

import { useMutation, useQuery } from "@tanstack/react-query";
import { isAxiosError } from "axios";
import { useState } from "react";
import { getReply, submitReply } from "@/services/api/chaser";
import type { ReplyAnswer } from "@/types/chaser";

const ANSWERS: ReplyAnswer[] = ["done", "new_date", "blocked"];

const isAnswer = (value: string | undefined): value is ReplyAnswer => ANSWERS.includes(value as ReplyAnswer);

const errorMessage = (error: unknown) =>
  (isAxiosError(error) && typeof error.response?.data?.message === "string" && error.response.data.message) ||
  "Something went wrong. Try again in a moment.";

export function useFollowUpReply(token: string, initialAnswer: string | undefined) {
  const query = useQuery({ queryKey: ["chaser-reply", token], queryFn: () => getReply(token), retry: false });
  const [answer, setAnswer] = useState<ReplyAnswer>(isAnswer(initialAnswer) ? initialAnswer : "done");
  const [date, setDate] = useState("");
  const [note, setNote] = useState("");

  const submit = useMutation({
    mutationFn: () =>
      submitReply(token, {
        answer,
        date: answer === "new_date" ? date : undefined,
        note: answer !== "done" && note.trim() ? note.trim() : undefined,
      }),
  });

  return {
    summary: query.data,
    isLoading: query.isLoading,
    loadError: query.isError ? errorMessage(query.error) : null,
    answer,
    setAnswer,
    date,
    setDate,
    note,
    setNote,
    canSubmit: answer !== "new_date" || Boolean(date),
    submit: () => submit.mutate(),
    isSubmitting: submit.isPending,
    submitted: submit.isSuccess,
    submitError: submit.isError ? errorMessage(submit.error) : null,
  };
}

export type FollowUpReplyState = ReturnType<typeof useFollowUpReply>;
