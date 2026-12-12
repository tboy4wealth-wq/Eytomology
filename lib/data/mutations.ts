import type { SupabaseClient } from "@supabase/supabase-js";
import type {
  Assignment,
  BiologicalTerm,
  ClassCourse,
  Lesson,
  MediaResource,
  Module,
  Quiz,
  QuizAnswer,
  QuizAttempt,
  QuizQuestion,
  UserProfile,
  UserRole,
} from "@/lib/types/ebma";

const NOTE_DOC_MIME_BY_EXT: Record<string, string> = {
  pdf: "application/pdf",
  doc: "application/msword",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  ppt: "application/vnd.ms-powerpoint",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

const ASSIGNMENT_MIME_BY_EXT: Record<string, string> = {
  ...NOTE_DOC_MIME_BY_EXT,
  png: "image/png",
  jpg: "image/jpeg",
  jpeg: "image/jpeg",
};

export async function setLastVisited(
  supabase: SupabaseClient,
  userId: string,
  lessonId: string,
  moduleId: string,
): Promise<void> {
  const { error } = await supabase.from("learner_progress").upsert(
    {
      user_id: userId,
      last_lesson_id: lessonId,
      last_module_id: moduleId,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );
  if (error) throw new Error(error.message);
}

export async function markLessonComplete(
  supabase: SupabaseClient,
  userId: string,
  lessonId: string,
  moduleId: string,
): Promise<{
  completedLessonIds: string[];
  completedModuleIds: string[];
  moduleJustCompleted: boolean;
}> {
  const [{ data: prog }, { data: modLessons }] = await Promise.all([
    supabase
      .from("learner_progress")
      .select("completed_lesson_ids, completed_module_ids")
      .eq("user_id", userId)
      .maybeSingle(),
    supabase.from("lessons").select("id").eq("module_id", moduleId),
  ]);

  const currentLessons = Array.isArray(prog?.completed_lesson_ids)
    ? (prog.completed_lesson_ids as string[])
    : [];
  const currentModules = Array.isArray(prog?.completed_module_ids)
    ? (prog.completed_module_ids as string[])
    : [];

  const nextLessons = Array.from(new Set([...currentLessons, lessonId]));
  const moduleLessonIds = (modLessons ?? []).map((l) => l.id);
  const allDone =
    moduleLessonIds.length > 0 &&
    moduleLessonIds.every((id) => nextLessons.includes(id));

  const nextModules = allDone
    ? Array.from(new Set([...currentModules, moduleId]))
    : currentModules;

  const { error } = await supabase.from("learner_progress").upsert(
    {
      user_id: userId,
      completed_lesson_ids: nextLessons,
      completed_module_ids: nextModules,
      last_lesson_id: lessonId,
      last_module_id: moduleId,
      updated_at: new Date().toISOString(),
    },
    { onConflict: "user_id" },
  );

  if (error) throw new Error(error.message);

  return {
    completedLessonIds: nextLessons,
    completedModuleIds: nextModules,
    moduleJustCompleted: allDone && !currentModules.includes(moduleId),
  };
}

export async function submitQuizAttempt(
  supabase: SupabaseClient,
  input: {
    quizId: string;
    answers: QuizAnswer[];
    clientAttemptId: string;
    startedAt: string;
  },
): Promise<QuizAttempt> {
  const { data, error } = await supabase.rpc("submit_quiz_attempt", {
    p_quiz_id: input.quizId,
    p_answers: input.answers.map((a) => ({
      questionId: a.questionId,
      choiceId: a.choiceId,
    })),
    p_client_attempt_id: input.clientAttemptId,
    p_started_at: input.startedAt,
  });

  if (error || !data) {
    throw new Error(error?.message ?? "Could not submit quiz attempt.");
  }

  return {
    id: data.id,
    clientAttemptId: input.clientAttemptId,
    quizId: data.quiz_id || input.quizId,
    userId: data.user_id,
    score: Number(data.score) || 0,
    total: Number(data.total) || 0,
    answers: Array.isArray(data.answers) ? data.answers : [],
    startedAt: input.startedAt,
    finishedAt: data.finished_at || new Date().toISOString(),
  };
}

export async function enrollInCourse(
  supabase: SupabaseClient,
  classId: string,
  studentId: string,
): Promise<void> {
  const { error } = await supabase
    .from("class_enrollments")
    .insert({ class_id: classId, student_id: studentId });
  if (error && error.code !== "23505") {
    throw new Error(error.message);
  }
}

export async function createCourse(
  supabase: SupabaseClient,
  input: {
    code: string;
    name: string;
    lecturerId: string;
    academicSession: string;
  },
): Promise<ClassCourse> {
  const { data, error } = await supabase
    .from("classes")
    .insert({
      code: input.code.trim().toUpperCase(),
      name: input.name.trim(),
      lecturer_id: input.lecturerId,
      academic_session: input.academicSession.trim(),
    })
    .select("id, code, name, lecturer_id, academic_session, created_at")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Could not create course.");
  }

  return {
    id: data.id,
    code: data.code,
    name: data.name,
    lecturerId: data.lecturer_id,
    academicSession: data.academic_session,
    createdAt: data.created_at,
    enrolledCount: 0,
  };
}

export async function submitAssignment(
  supabase: SupabaseClient,
  assignmentId: string,
  studentId: string,
  notes?: string,
): Promise<void> {
  const { error } = await supabase.from("assignment_submissions").upsert(
    {
      assignment_id: assignmentId,
      student_id: studentId,
      notes: notes?.trim() || null,
      submitted_at: new Date().toISOString(),
    },
    { onConflict: "assignment_id,student_id" },
  );
  if (error) throw new Error(error.message);
}

export async function getAssignmentAttachmentSignedUrl(
  supabase: SupabaseClient,
  attachmentKey: string,
): Promise<string> {
  const { data, error } = await supabase.storage
    .from("ebma-assignments")
    .createSignedUrl(attachmentKey, 300);

  if (error || !data?.signedUrl) {
    throw new Error(error?.message ?? "Could not generate attachment download URL.");
  }
  return data.signedUrl;
}

export async function createAssignmentWithFile(
  supabase: SupabaseClient,
  input: {
    lecturerId: string;
    classId: string;
    title: string;
    moduleIds: string[];
    quizIds: string[];
    dueDate?: string;
    file: File;
  },
): Promise<Assignment> {
  if (input.file.size > 40 * 1024 * 1024) {
    throw new Error("Assignment files must be 40 MB or smaller.");
  }

  const cleanName =
    input.file.name.replace(/[^\w.() -]/g, "_").slice(0, 120) ||
    "assignment-file";
  const extension = cleanName.split(".").pop()?.toLowerCase() || "";
  const contentType =
    input.file.type && input.file.type !== "application/octet-stream"
      ? input.file.type
      : ASSIGNMENT_MIME_BY_EXT[extension];

  if (!contentType || !ASSIGNMENT_MIME_BY_EXT[extension]) {
    throw new Error("Choose a PDF, Word, PowerPoint, PNG, or JPEG file.");
  }

  const { data: draft, error: draftError } = await supabase
    .from("assignments")
    .insert({
      lecturer_id: input.lecturerId,
      class_id: input.classId,
      title: input.title.trim(),
      module_ids: input.moduleIds,
      quiz_ids: input.quizIds,
      target_student_ids: [],
      due_date: input.dueDate ? new Date(input.dueDate).toISOString() : null,
      status: "draft",
    })
    .select("*")
    .single();

  if (draftError || !draft) {
    throw new Error(draftError?.message ?? "Could not create draft assignment.");
  }

  const key = `${input.lecturerId}/${draft.id}/${cleanName}`;
  let uploaded = false;

  try {
    const { error: uploadError } = await supabase.storage
      .from("ebma-assignments")
      .upload(key, input.file, { contentType, upsert: false });

    if (uploadError) throw new Error(uploadError.message);
    uploaded = true;

    const { data: published, error: updateErr } = await supabase
      .from("assignments")
      .update({
        attachment_key: key,
        attachment_name: cleanName,
        attachment_mime_type: contentType,
        attachment_size: input.file.size,
        status: "published",
      })
      .eq("id", draft.id)
      .select("*")
      .single();

    if (updateErr || !published) {
      throw new Error(updateErr?.message ?? "Could not publish assignment.");
    }

    return {
      id: published.id,
      lecturerId: published.lecturer_id,
      title: published.title,
      moduleIds: Array.isArray(published.module_ids) ? published.module_ids : [],
      quizIds: Array.isArray(published.quiz_ids) ? published.quiz_ids : [],
      createdAt: published.created_at,
      classId: published.class_id || undefined,
      dueDate: published.due_date || undefined,
      status: published.status,
      targetStudentIds: Array.isArray(published.target_student_ids)
        ? published.target_student_ids
        : [],
      attachmentKey: published.attachment_key || undefined,
      attachmentName: published.attachment_name || undefined,
      attachmentMimeType: published.attachment_mime_type || undefined,
      attachmentSize: published.attachment_size ?? undefined,
    };
  } catch (err) {
    if (uploaded) {
      await supabase.storage.from("ebma-assignments").remove([key]);
    }
    await supabase.from("assignments").delete().eq("id", draft.id);
    throw err;
  }
}

export async function uploadNoteDocument(
  supabase: SupabaseClient,
  input: {
    id: string;
    title: string;
    moduleId: string;
    authorId: string;
    file: File;
  },
): Promise<MediaResource> {
  if (input.file.size > 40 * 1024 * 1024) {
    throw new Error("Note documents must be 40 MB or smaller.");
  }

  const cleanName =
    input.file.name.replace(/[^\w.() -]/g, "_").slice(0, 120) ||
    "note-document";
  const extension = cleanName.split(".").pop()?.toLowerCase() || "";
  const contentType =
    input.file.type && input.file.type !== "application/octet-stream"
      ? input.file.type
      : NOTE_DOC_MIME_BY_EXT[extension];

  if (!contentType || !NOTE_DOC_MIME_BY_EXT[extension]) {
    throw new Error("Attach a PDF, Word, or PowerPoint document.");
  }

  const key = `${input.authorId}/notes/${input.id}/${cleanName}`;
  const { error: uploadError } = await supabase.storage
    .from("ebma-media")
    .upload(key, input.file, { contentType, upsert: false });

  if (uploadError) throw new Error(uploadError.message);

  const media: MediaResource = {
    id: input.id,
    title: input.title,
    type: "document",
    topicModuleId: input.moduleId,
    authorId: input.authorId,
    assetKey: key,
    remoteUrl: supabase.storage.from("ebma-media").getPublicUrl(key).data
      .publicUrl,
    caption: "Attached to lecturer note",
    offlineAvailable: false,
  };

  try {
    return await upsertMedia(supabase, media);
  } catch (err) {
    await supabase.storage.from("ebma-media").remove([key]);
    throw err;
  }
}

export async function upsertMedia(
  supabase: SupabaseClient,
  m: MediaResource,
): Promise<MediaResource> {
  const { error } = await supabase.from("media_resources").upsert({
    id: m.id,
    title: m.title.trim(),
    type: m.type,
    topic_module_id: m.topicModuleId || null,
    display_order: m.displayOrder ?? null,
    author_id: m.authorId || null,
    asset_key: m.assetKey || null,
    remote_url: m.remoteUrl || null,
    caption: m.caption?.trim() || null,
    offline_available: Boolean(m.offlineAvailable),
  });
  if (error) throw new Error(error.message);
  return m;
}

export async function deleteMedia(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { data: existing } = await supabase
    .from("media_resources")
    .select("asset_key")
    .eq("id", id)
    .maybeSingle();

  if (existing?.asset_key) {
    const { error: storageErr } = await supabase.storage
      .from("ebma-media")
      .remove([existing.asset_key]);
    if (storageErr) throw new Error(storageErr.message);
  }

  const { error } = await supabase
    .from("media_resources")
    .delete()
    .eq("id", id);
  if (error) throw new Error(error.message);
}

export async function upsertLesson(
  supabase: SupabaseClient,
  lesson: Lesson,
  authorId: string,
): Promise<Lesson> {
  const { error: lessonErr } = await supabase.from("lessons").upsert({
    id: lesson.id,
    module_id: lesson.moduleId,
    title: lesson.title.trim(),
    order_index: lesson.orderIndex ?? 0,
    author_id: lesson.authorId ?? authorId,
  });

  if (lessonErr) throw new Error(lessonErr.message);

  // Sync sections cleanly: remove deleted sections before upserting current ones
  const { data: existingSections } = await supabase
    .from("lesson_sections")
    .select("id")
    .eq("lesson_id", lesson.id);

  const keepIds = new Set(lesson.sections.map((s) => s.id));
  const removeIds = (existingSections ?? [])
    .map((s) => s.id)
    .filter((id) => !keepIds.has(id));

  if (removeIds.length > 0) {
    const { error: delErr } = await supabase
      .from("lesson_sections")
      .delete()
      .in("id", removeIds);
    if (delErr) throw new Error(delErr.message);
  }

  if (lesson.sections.length > 0) {
    const rows = lesson.sections.map((s, idx) => ({
      id: s.id,
      lesson_id: lesson.id,
      title: s.title.trim(),
      body: s.body.trim(),
      term_ids: s.termIds ?? [],
      media_ids: s.mediaIds ?? [],
      order_index: idx,
      author_id: lesson.authorId ?? authorId,
    }));
    const { error: secErr } = await supabase
      .from("lesson_sections")
      .upsert(rows);
    if (secErr) throw new Error(secErr.message);
  }

  return lesson;
}

export async function deleteLesson(
  supabase: SupabaseClient,
  lessonId: string,
): Promise<void> {
  const { error } = await supabase.from("lessons").delete().eq("id", lessonId);
  if (error) throw new Error(error.message);
}

export async function upsertModule(
  supabase: SupabaseClient,
  m: Module,
): Promise<Module> {
  const { error } = await supabase.from("modules").upsert({
    id: m.id,
    title: m.title.trim(),
    code: m.code.trim().toUpperCase(),
    overview: m.overview.trim(),
    objectives: m.objectives.map((o) => o.trim()).filter(Boolean),
    estimated_minutes: Number(m.estimatedMinutes) || 20,
    order_index: Number(m.order) || 0,
    related_module_ids: m.relatedModuleIds ?? [],
    is_published: m.isPublished ?? true,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
  return m;
}

export async function deleteModule(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase.from("modules").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function upsertTerm(
  supabase: SupabaseClient,
  t: BiologicalTerm,
): Promise<BiologicalTerm> {
  const { error: termErr } = await supabase.from("terms").upsert({
    id: t.id,
    term: t.term.trim(),
    pronunciation: t.pronunciation?.trim() || "",
    origin: t.origin?.trim() || "",
    literal_meaning: t.literalMeaning.trim(),
    biological_definition: t.biologicalDefinition.trim(),
    relevance: t.relevance.trim(),
    examples: t.examples ?? [],
    category: t.category.trim(),
    related_term_ids: t.relatedTermIds ?? [],
    uncertain_etymology: Boolean(t.uncertainEtymology),
    image_key: t.imageKey?.trim() || null,
    pronunciation_audio_key: t.pronunciationAudioKey?.trim() || null,
    updated_at: new Date().toISOString(),
  });
  if (termErr) throw new Error(termErr.message);

  const { error: delRootErr } = await supabase
    .from("word_roots")
    .delete()
    .eq("term_id", t.id);
  if (delRootErr) throw new Error(delRootErr.message);

  const validRoots = (t.roots ?? []).filter((r) => r.part.trim());
  if (validRoots.length > 0) {
    const { error: insRootErr } = await supabase.from("word_roots").insert(
      validRoots.map((r, idx) => ({
        term_id: t.id,
        part: r.part.trim(),
        language: r.language.trim(),
        meaning: r.meaning.trim(),
        uncertain: Boolean(r.uncertain),
        order_index: idx,
      })),
    );
    if (insRootErr) throw new Error(insRootErr.message);
  }

  return t;
}

export async function deleteTerm(
  supabase: SupabaseClient,
  id: string,
): Promise<void> {
  const { error } = await supabase.from("terms").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function upsertQuiz(
  supabase: SupabaseClient,
  quiz: Quiz,
): Promise<Quiz> {
  const { error: quizErr } = await supabase.from("quizzes").upsert({
    id: quiz.id,
    title: quiz.title.trim(),
    module_id: quiz.moduleId || null,
    is_general_review: Boolean(quiz.isGeneralReview),
    is_published: quiz.isPublished ?? true,
  });
  if (quizErr) throw new Error(quizErr.message);

  return quiz;
}

export async function upsertQuizQuestion(
  supabase: SupabaseClient,
  question: QuizQuestion,
): Promise<QuizQuestion> {
  const { error } = await supabase.from("quiz_questions").upsert({
    id: question.id,
    quiz_id: question.quizId || null,
    type: question.type,
    prompt: question.prompt.trim(),
    choices: question.choices,
    correct_choice_id: question.correctChoiceId,
    explanation: question.explanation.trim(),
    image_media_id: question.imageMediaId || null,
    order_index: question.orderIndex ?? 0,
  });
  if (error) throw new Error(error.message);
  return question;
}

export async function deleteQuizQuestion(
  supabase: SupabaseClient,
  questionId: string,
): Promise<void> {
  const { error } = await supabase
    .from("quiz_questions")
    .delete()
    .eq("id", questionId);
  if (error) throw new Error(error.message);
}

export async function deleteQuiz(
  supabase: SupabaseClient,
  quizId: string,
): Promise<void> {
  const { error } = await supabase.from("quizzes").delete().eq("id", quizId);
  if (error) throw new Error(error.message);
}

export async function updateOwnProfile(
  supabase: SupabaseClient,
  userId: string,
  input: { name: string; avatarColor?: string },
): Promise<UserProfile> {
  const payload: Record<string, unknown> = {
    name: input.name.trim(),
    updated_at: new Date().toISOString(),
  };
  if (input.avatarColor) payload.avatar_color = input.avatarColor;

  const { data, error } = await supabase
    .from("profiles")
    .update(payload)
    .eq("id", userId)
    .select("id, name, role, email, active, avatar_color")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Could not update profile.");
  }

  return {
    id: data.id,
    name: data.name,
    role: data.role as UserRole,
    email: data.email || undefined,
    active: Boolean(data.active),
    avatarColor: data.avatar_color || "#0F6B52",
  };
}

export async function adminUpdateUser(
  supabase: SupabaseClient,
  input: { id: string; name: string; role: UserRole; active: boolean },
): Promise<UserProfile> {
  const { data, error } = await supabase
    .from("profiles")
    .update({
      name: input.name.trim(),
      role: input.role,
      active: input.active,
      updated_at: new Date().toISOString(),
    })
    .eq("id", input.id)
    .select("id, name, role, email, active, avatar_color")
    .single();

  if (error || !data) {
    throw new Error(error?.message ?? "Could not update user account.");
  }

  // Ensure student learner_progress exists if assigned student role
  if (input.role === "student") {
    await supabase
      .from("learner_progress")
      .upsert({ user_id: data.id }, { onConflict: "user_id", ignoreDuplicates: true });
  }

  return {
    id: data.id,
    name: data.name,
    role: data.role as UserRole,
    email: data.email || undefined,
    active: Boolean(data.active),
    avatarColor: data.avatar_color || "#0F6B52",
  };
}

export async function adminCreateUser(
  supabase: SupabaseClient,
  input: { name: string; email: string; password: string; role: UserRole },
): Promise<UserProfile> {
  const { data, error } = await supabase.functions.invoke("admin-create-user", {
    body: {
      name: input.name.trim(),
      email: input.email.trim().toLowerCase(),
      password: input.password,
      role: input.role,
    },
  });

  if (error) throw new Error(error.message || "Could not create user.");
  if (data?.error) throw new Error(String(data.error));

  return data.user as UserProfile;
}
