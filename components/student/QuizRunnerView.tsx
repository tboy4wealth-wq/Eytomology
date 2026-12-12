"use client";

import React, { useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  RotateCcw,
  XCircle,
} from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import { submitQuizAttempt } from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import { ProgressBar } from "@/components/ui/DataState";
import type { Quiz, QuizAnswer, QuizAttempt, QuizQuestion } from "@/lib/types/ebma";

export function QuizRunnerView({
  quiz,
  questions,
}: {
  quiz: Quiz;
  questions: QuizQuestion[];
}) {
  const toast = useToast();
  const [index, setIndex] = useState(0);
  const [selectedByQuestion, setSelectedByQuestion] = useState<
    Record<string, string>
  >({});
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<QuizAttempt | null>(null);
  const startedAtRef = useRef<string>("");
  const clientAttemptIdRef = useRef<string>("");

  useEffect(() => {
    if (!startedAtRef.current) {
      startedAtRef.current = new Date().toISOString();
    }
    if (!clientAttemptIdRef.current) {
      clientAttemptIdRef.current = `att-web-${Date.now()}-${Math.random()
        .toString(36)
        .slice(2, 7)}`;
    }
  }, []);

  const currentQuestion = questions[index];
  const answeredCount = Object.keys(selectedByQuestion).length;

  const questionMap = useMemo(
    () => Object.fromEntries(questions.map((q) => [q.id, q])),
    [questions],
  );

  const handleSelect = (questionId: string, choiceId: string) => {
    setSelectedByQuestion((prev) => ({ ...prev, [questionId]: choiceId }));
  };

  const handleSubmit = async () => {
    if (answeredCount < questions.length) {
      toast.show("Answer all questions before submitting.", "error");
      return;
    }

    setSubmitting(true);
    try {
      const answers: QuizAnswer[] = questions.map((q) => ({
        questionId: q.id,
        choiceId: selectedByQuestion[q.id] ?? "",
        correct: false,
      }));

      const supabase = createClient();
      const verified = await submitQuizAttempt(supabase, {
        quizId: quiz.id,
        answers,
        clientAttemptId: clientAttemptIdRef.current,
        startedAt: startedAtRef.current,
      });

      setResult(verified);
      toast.show("Quiz scored and saved.", "success");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not submit quiz attempt.",
        "error",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetry = () => {
    setResult(null);
    setIndex(0);
    setSelectedByQuestion({});
    startedAtRef.current = new Date().toISOString();
    clientAttemptIdRef.current = `att-web-${Date.now()}-${Math.random()
      .toString(36)
      .slice(2, 7)}`;
  };

  if (result) {
    const pct = Math.round((result.score / Math.max(1, result.total)) * 100);
    const passed = pct >= 60;

    return (
      <div className="space-y-6">
        <div
          className={`rounded-3xl border p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 ${
            passed
              ? "border-success/50 bg-primary-soft"
              : "border-warning/50 bg-accent-soft"
          }`}
        >
          <div className="space-y-1.5">
            <span className="font-mono-code text-xs uppercase tracking-wider font-semibold text-text-muted">
              Server-Certified Result
            </span>
            <h2 className="font-display text-3xl font-bold text-text">
              {passed ? "Assessment Passed" : "Keep Reviewing"}
            </h2>
            <p className="text-sm text-text-muted">
              {quiz.title} · Recorded against your EBMA profile
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Award
              className={`h-12 w-12 ${
                passed ? "text-success" : "text-warning"
              }`}
            />
            <div>
              <p className="font-display text-4xl font-bold text-text">
                {result.score}/{result.total}
              </p>
              <p className="font-mono-code text-sm font-bold text-primary">
                {pct}%
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleRetry}
            className="inline-flex items-center gap-2 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95"
          >
            <RotateCcw className="h-4 w-4" /> Retake quiz
          </button>
          <Link
            href="/student/quizzes"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text hover:border-primary"
          >
            Back to quizzes
          </Link>
          <Link
            href="/student/progress"
            className="inline-flex items-center gap-2 rounded-xl border border-border bg-surface px-5 py-2.5 text-sm font-semibold text-text hover:border-primary"
          >
            View quiz history
          </Link>
        </div>

        <section className="space-y-3">
          <h3 className="font-display text-xl font-bold text-text">
            Question-by-question review
          </h3>
          <div className="space-y-3">
            {result.answers.map((ans, idx) => {
              const q = questionMap[ans.questionId];
              const picked = q?.choices.find((c) => c.id === ans.choiceId);
              const correctChoice = q?.choices.find(
                (c) => c.id === ans.correctChoiceId,
              );

              return (
                <div
                  key={ans.questionId}
                  className={`rounded-2xl border bg-surface p-5 space-y-2 ${
                    ans.correct ? "border-success/40" : "border-danger/40"
                  }`}
                >
                  <div className="flex items-start justify-between gap-3">
                    <p className="font-semibold text-text">
                      <span className="font-mono-code text-xs text-text-muted mr-2">
                        Q{idx + 1}.
                      </span>
                      {q?.prompt ?? ans.questionId}
                    </p>
                    {ans.correct ? (
                      <CheckCircle2 className="h-5 w-5 text-success shrink-0" />
                    ) : (
                      <XCircle className="h-5 w-5 text-danger shrink-0" />
                    )}
                  </div>

                  <p className="text-sm">
                    <span className="text-text-muted">Your answer: </span>
                    <span
                      className={`font-semibold ${
                        ans.correct ? "text-success" : "text-danger"
                      }`}
                    >
                      {picked?.label ?? (ans.choiceId || "No answer")}
                    </span>
                  </p>

                  {!ans.correct && correctChoice ? (
                    <p className="text-sm">
                      <span className="text-text-muted">Correct answer: </span>
                      <span className="font-semibold text-success">
                        {correctChoice.label}
                      </span>
                    </p>
                  ) : null}

                  {ans.explanation ? (
                    <p className="text-sm text-text-muted pt-1 leading-relaxed">
                      {ans.explanation}
                    </p>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="grid gap-6 lg:grid-cols-12 items-start">
      <div className="lg:col-span-8 rounded-3xl border border-border bg-surface p-6 sm:p-8 space-y-6">
        <div className="flex items-center justify-between gap-4">
          <span className="font-mono-code text-xs font-bold uppercase tracking-wider text-primary">
            Question {index + 1} of {questions.length}
          </span>
          <span className="text-xs text-text-muted">
            {answeredCount}/{questions.length} answered
          </span>
        </div>

        <ProgressBar
          value={(index + 1) / Math.max(1, questions.length)}
          label="Question progress"
        />

        <fieldset className="space-y-3">
          <legend className="font-display text-xl sm:text-2xl font-bold text-text leading-snug">
            {currentQuestion.prompt}
          </legend>

          <div className="space-y-2.5 pt-2">
            {currentQuestion.choices.map((choice) => {
              const selected =
                selectedByQuestion[currentQuestion.id] === choice.id;
              return (
                <label
                  key={choice.id}
                  className={`flex items-start gap-3 rounded-2xl border p-4 cursor-pointer transition-colors ${
                    selected
                      ? "border-primary bg-primary-soft font-semibold text-text"
                      : "border-border bg-bg hover:bg-surface-alt text-text"
                  }`}
                >
                  <input
                    type="radio"
                    name={`question-${currentQuestion.id}`}
                    value={choice.id}
                    checked={selected}
                    onChange={() => handleSelect(currentQuestion.id, choice.id)}
                    className="mt-1 h-4 w-4 shrink-0"
                  />
                  <span className="text-sm sm:text-base leading-snug">
                    {choice.label}
                  </span>
                </label>
              );
            })}
          </div>
        </fieldset>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-border">
          <button
            type="button"
            onClick={() => setIndex((i) => Math.max(0, i - 1))}
            disabled={index === 0}
            className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-surface-alt px-4 py-2.5 text-sm font-semibold text-text hover:border-primary disabled:opacity-40"
          >
            <ArrowLeft className="h-4 w-4" /> Previous
          </button>

          {index + 1 < questions.length ? (
            <button
              type="button"
              onClick={() => setIndex((i) => Math.min(questions.length - 1, i + 1))}
              className="inline-flex items-center gap-1.5 rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95"
            >
              Next question <ArrowRight className="h-4 w-4" />
            </button>
          ) : (
            <button
              type="button"
              onClick={handleSubmit}
              disabled={submitting}
              className="inline-flex items-center gap-2 rounded-xl bg-primary px-6 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60"
            >
              <CheckCircle2 className="h-4 w-4" />
              <span>{submitting ? "Scoring…" : "Submit quiz"}</span>
            </button>
          )}
        </div>
      </div>

      {/* Question Navigator Palette */}
      <aside className="lg:col-span-4 rounded-3xl border border-border bg-surface p-5 space-y-4">
        <h2 className="font-display text-base font-bold text-text">
          Question navigator
        </h2>
        <div className="grid grid-cols-5 gap-2">
          {questions.map((q, idx) => {
            const answered = Boolean(selectedByQuestion[q.id]);
            const active = idx === index;
            return (
              <button
                key={q.id}
                type="button"
                onClick={() => setIndex(idx)}
                aria-label={`Jump to question ${idx + 1}${answered ? " (answered)" : ""}`}
                aria-current={active ? "step" : undefined}
                className={`h-10 rounded-xl border font-mono-code text-xs font-bold transition-colors ${
                  active
                    ? "border-primary bg-primary text-primary-fg"
                    : answered
                      ? "border-success/50 bg-primary-soft text-success"
                      : "border-border bg-bg text-text hover:bg-surface-alt"
                }`}
              >
                {idx + 1}
              </button>
            );
          })}
        </div>
        <p className="text-xs text-text-muted leading-relaxed">
          Answers are graded securely on the server when submitted.
        </p>
      </aside>
    </div>
  );
}
