"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Trash2 } from "lucide-react";
import { createClient } from "@/lib/supabase/client";
import {
  deleteQuizQuestion,
  upsertQuiz,
  upsertQuizQuestion,
} from "@/lib/data/mutations";
import { useToast } from "@/components/ui/ToastProvider";
import type {
  Module,
  QuestionType,
  Quiz,
  QuizQuestion,
} from "@/lib/types/ebma";

const QUESTION_TYPES: QuestionType[] = [
  "multiple_choice",
  "term_to_meaning",
  "root_to_definition",
  "image_id",
  "classification",
];

export function QuizEditorForm({
  initialQuiz,
  initialQuestions,
  modules,
  isNew,
}: {
  initialQuiz: Quiz;
  initialQuestions: QuizQuestion[];
  modules: Module[];
  isNew: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const [quiz, setQuiz] = useState<Quiz>(initialQuiz);
  const [questions, setQuestions] = useState<QuizQuestion[]>(
    initialQuestions.filter((q) => q.quizId === initialQuiz.id),
  );
  const [savingQuiz, setSavingQuiz] = useState(false);

  const [newPrompt, setNewPrompt] = useState("");
  const [newType, setNewType] = useState<QuestionType>("multiple_choice");
  const [choiceA, setChoiceA] = useState("");
  const [choiceB, setChoiceB] = useState("");
  const [choiceC, setChoiceC] = useState("");
  const [choiceD, setChoiceD] = useState("");
  const [correctId, setCorrectId] = useState("a");
  const [explanation, setExplanation] = useState("");
  const [addingQuestion, setAddingQuestion] = useState(false);

  const handleSaveQuiz = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!quiz.title.trim()) {
      toast.show("Quiz title is required.", "error");
      return;
    }
    setSavingQuiz(true);
    try {
      const supabase = createClient();
      const payload: Quiz = quiz.id ? quiz : { ...quiz, id: `q-${Date.now()}` };
      await upsertQuiz(supabase, payload);
      setQuiz(payload);
      toast.show("Quiz metadata saved.", "success");
      if (isNew) {
        router.replace(`/admin/content/quizzes/${payload.id}`);
      }
      router.refresh();
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not save quiz.",
        "error",
      );
    } finally {
      setSavingQuiz(false);
    }
  };

  const handleAddQuestion = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !newPrompt.trim() ||
      !choiceA.trim() ||
      !choiceB.trim() ||
      !explanation.trim()
    ) {
      toast.show(
        "Enter prompt, at least two choices (A and B), and an explanation.",
        "error",
      );
      return;
    }

    const choices = [
      { id: "a", label: choiceA.trim() },
      { id: "b", label: choiceB.trim() },
      ...(choiceC.trim() ? [{ id: "c", label: choiceC.trim() }] : []),
      ...(choiceD.trim() ? [{ id: "d", label: choiceD.trim() }] : []),
    ];

    if (!choices.some((c) => c.id === correctId)) {
      toast.show("Correct choice must match one of the filled choices.", "error");
      return;
    }

    setAddingQuestion(true);
    try {
      const supabase = createClient();
      const activeQuiz: Quiz = quiz.id
        ? quiz
        : { ...quiz, id: `q-${Date.now()}` };
      if (!quiz.id) {
        setQuiz(activeQuiz);
      }
      // Ensure quiz row exists before inserting question FK
      await upsertQuiz(supabase, activeQuiz);
      const q: QuizQuestion = {
        id: `qq-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        quizId: activeQuiz.id,
        type: newType,
        prompt: newPrompt.trim(),
        choices,
        correctChoiceId: correctId,
        explanation: explanation.trim(),
        orderIndex: questions.length + 1,
      };
      await upsertQuizQuestion(supabase, q);
      setQuestions((prev) => [...prev, q]);
      setNewPrompt("");
      setChoiceA("");
      setChoiceB("");
      setChoiceC("");
      setChoiceD("");
      setCorrectId("a");
      setExplanation("");
      toast.show("Question added to quiz.", "success");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not add question.",
        "error",
      );
    } finally {
      setAddingQuestion(false);
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    try {
      const supabase = createClient();
      await deleteQuizQuestion(supabase, questionId);
      setQuestions((prev) => prev.filter((q) => q.id !== questionId));
      toast.show("Question removed.", "success");
    } catch (err) {
      toast.show(
        err instanceof Error ? err.message : "Could not remove question.",
        "error",
      );
    }
  };

  return (
    <div className="space-y-8 max-w-4xl">
      <form
        onSubmit={handleSaveQuiz}
        className="rounded-3xl border border-border bg-surface p-6 space-y-4"
      >
        <h2 className="font-display text-xl font-bold text-text">
          Quiz settings
        </h2>

        <div>
          <label
            htmlFor="quiz-title"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Quiz title
          </label>
          <input
            id="quiz-title"
            type="text"
            required
            value={quiz.title}
            onChange={(e) => setQuiz({ ...quiz, title: e.target.value })}
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div className="grid gap-4 sm:grid-cols-2 items-center">
          <div>
            <label
              htmlFor="quiz-module"
              className="block text-sm font-medium text-text mb-1.5"
            >
              Linked module (optional)
            </label>
            <select
              id="quiz-module"
              value={quiz.moduleId ?? ""}
              onChange={(e) =>
                setQuiz({ ...quiz, moduleId: e.target.value || undefined })
              }
              className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
            >
              <option value="">General / Unlinked</option>
              {modules.map((m) => (
                <option key={m.id} value={m.id}>
                  {m.code} — {m.title}
                </option>
              ))}
            </select>
          </div>

          <div className="space-y-2 pt-4">
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={quiz.isPublished ?? true}
                onChange={(e) =>
                  setQuiz({ ...quiz, isPublished: e.target.checked })
                }
                className="h-4 w-4 rounded"
              />
              <span className="text-sm font-medium text-text">
                Published to students
              </span>
            </label>
            <label className="flex items-center gap-2.5 cursor-pointer">
              <input
                type="checkbox"
                checked={quiz.isGeneralReview}
                onChange={(e) =>
                  setQuiz({ ...quiz, isGeneralReview: e.target.checked })
                }
                className="h-4 w-4 rounded"
              />
              <span className="text-sm font-medium text-text">
                General review (includes all registered questions)
              </span>
            </label>
          </div>
        </div>

        <button
          type="submit"
          disabled={savingQuiz}
          className="rounded-xl bg-primary px-5 py-2.5 text-sm font-bold text-primary-fg hover:opacity-95 disabled:opacity-60"
        >
          {savingQuiz ? "Saving…" : "Save quiz settings"}
        </button>
      </form>

      {/* Existing Questions */}
      <section className="space-y-3">
        <h2 className="font-display text-xl font-bold text-text">
          Registered questions ({questions.length})
        </h2>
        {questions.length === 0 ? (
          <p className="text-sm text-text-muted rounded-2xl border border-border bg-surface p-5">
            No questions directly assigned to this quiz yet.
          </p>
        ) : (
          <div className="space-y-3">
            {questions.map((q, idx) => (
              <div
                key={q.id}
                className="rounded-2xl border border-border bg-surface p-4 space-y-2"
              >
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <span className="font-mono-code text-xs text-primary font-bold">
                      Q{idx + 1} · {q.type}
                    </span>
                    <p className="font-semibold text-text mt-0.5">{q.prompt}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleDeleteQuestion(q.id)}
                    aria-label={`Delete question ${idx + 1}`}
                    className="rounded-lg p-1.5 text-danger hover:bg-danger/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
                <div className="grid gap-1.5 sm:grid-cols-2 text-xs">
                  {q.choices.map((c) => (
                    <div
                      key={c.id}
                      className={`rounded-lg px-2.5 py-1.5 border ${
                        c.id === q.correctChoiceId
                          ? "border-success/50 bg-primary-soft text-success font-semibold"
                          : "border-border bg-bg text-text-muted"
                      }`}
                    >
                      {c.id.toUpperCase()}. {c.label}
                    </div>
                  ))}
                </div>
                <p className="text-xs text-text-muted">{q.explanation}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      {/* Add New Question */}
      <form
        onSubmit={handleAddQuestion}
        className="rounded-3xl border border-border bg-surface p-6 space-y-4"
      >
        <div className="flex items-center gap-2">
          <Plus className="h-5 w-5 text-primary" />
          <h2 className="font-display text-xl font-bold text-text">
            Add question
          </h2>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label
              htmlFor="q-type"
              className="block text-sm font-medium text-text mb-1.5"
            >
              Question type
            </label>
            <select
              id="q-type"
              value={newType}
              onChange={(e) => setNewType(e.target.value as QuestionType)}
              className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
            >
              {QUESTION_TYPES.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label
              htmlFor="q-correct"
              className="block text-sm font-medium text-text mb-1.5"
            >
              Correct choice
            </label>
            <select
              id="q-correct"
              value={correctId}
              onChange={(e) => setCorrectId(e.target.value)}
              className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
            >
              <option value="a">Choice A</option>
              <option value="b">Choice B</option>
              <option value="c">Choice C</option>
              <option value="d">Choice D</option>
            </select>
          </div>
        </div>

        <div>
          <label
            htmlFor="q-prompt"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Question prompt
          </label>
          <input
            id="q-prompt"
            type="text"
            required
            value={newPrompt}
            onChange={(e) => setNewPrompt(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg px-3.5 py-2.5 text-text min-h-[44px]"
          />
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <input
            type="text"
            required
            aria-label="Choice A"
            placeholder="Choice A (required)"
            value={choiceA}
            onChange={(e) => setChoiceA(e.target.value)}
            className="rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text"
          />
          <input
            type="text"
            required
            aria-label="Choice B"
            placeholder="Choice B (required)"
            value={choiceB}
            onChange={(e) => setChoiceB(e.target.value)}
            className="rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text"
          />
          <input
            type="text"
            aria-label="Choice C"
            placeholder="Choice C (optional)"
            value={choiceC}
            onChange={(e) => setChoiceC(e.target.value)}
            className="rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text"
          />
          <input
            type="text"
            aria-label="Choice D"
            placeholder="Choice D (optional)"
            value={choiceD}
            onChange={(e) => setChoiceD(e.target.value)}
            className="rounded-xl border border-border bg-bg px-3.5 py-2.5 text-sm text-text"
          />
        </div>

        <div>
          <label
            htmlFor="q-explanation"
            className="block text-sm font-medium text-text mb-1.5"
          >
            Answer explanation
          </label>
          <textarea
            id="q-explanation"
            rows={2}
            required
            value={explanation}
            onChange={(e) => setExplanation(e.target.value)}
            className="w-full rounded-xl border border-border bg-bg p-3 text-sm text-text"
          />
        </div>

        <button
          type="submit"
          disabled={addingQuestion}
          className="rounded-xl border border-primary bg-primary-soft px-5 py-2.5 text-sm font-bold text-primary hover:bg-primary hover:text-primary-fg transition-colors disabled:opacity-60"
        >
          {addingQuestion ? "Adding…" : "Add question to quiz"}
        </button>
      </form>
    </div>
  );
}
