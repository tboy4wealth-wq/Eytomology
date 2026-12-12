import type { SupabaseClient } from "@supabase/supabase-js";
import { SUPABASE_URL, isSupabaseConfigured } from "@/lib/supabase/config";
import type {
  Achievement,
  Assignment,
  BiologicalTerm,
  ClassCourse,
  LearnerProgress,
  LecturerModuleSummary,
  Lesson,
  MediaResource,
  Module,
  Quiz,
  QuizAttempt,
  QuizQuestion,
  SupportTopic,
  UserProfile,
  UserRole,
} from "@/lib/types/ebma";

function asStringArray(value: unknown): string[] {
  return Array.isArray(value) ? value.map((item) => String(item)) : [];
}

export function getTermImageUrls(imageKey?: string): {
  remoteUrl?: string;
  fallbackUrl?: string;
} {
  if (!imageKey) return {};
  const fallbackUrl = `/term-library/${imageKey}`;
  if (!isSupabaseConfigured || !SUPABASE_URL) {
    return { fallbackUrl };
  }
  const encoded = imageKey
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  return {
    remoteUrl: `${SUPABASE_URL}/storage/v1/object/public/term-images/${encoded}`,
    fallbackUrl,
  };
}

export async function listModules(
  supabase: SupabaseClient,
  options?: { includeUnpublished?: boolean },
): Promise<Module[]> {
  let query = supabase
    .from("modules")
    .select("*")
    .order("order_index", { ascending: true });

  if (!options?.includeUnpublished) {
    query = query.eq("is_published", true);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  return (data ?? []).map((m) => ({
    id: m.id,
    title: m.title,
    code: m.code,
    overview: m.overview,
    objectives: asStringArray(m.objectives),
    estimatedMinutes: Number(m.estimated_minutes) || 20,
    relatedModuleIds: asStringArray(m.related_module_ids),
    order: Number(m.order_index) || 0,
    isPublished: Boolean(m.is_published),
  }));
}

export async function getModuleById(
  supabase: SupabaseClient,
  id: string,
): Promise<Module | null> {
  const { data, error } = await supabase
    .from("modules")
    .select("*")
    .eq("id", id)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    id: data.id,
    title: data.title,
    code: data.code,
    overview: data.overview,
    objectives: asStringArray(data.objectives),
    estimatedMinutes: Number(data.estimated_minutes) || 20,
    relatedModuleIds: asStringArray(data.related_module_ids),
    order: Number(data.order_index) || 0,
    isPublished: Boolean(data.is_published),
  };
}

export async function listLessons(
  supabase: SupabaseClient,
  moduleId?: string,
): Promise<Lesson[]> {
  let lessonsQuery = supabase
    .from("lessons")
    .select("*")
    .order("order_index", { ascending: true });

  if (moduleId) {
    lessonsQuery = lessonsQuery.eq("module_id", moduleId);
  }

  const { data: lessonRows, error: lessonErr } = await lessonsQuery;
  if (lessonErr) throw new Error(lessonErr.message);

  const lessonIds = (lessonRows ?? []).map((l) => l.id);
  if (lessonIds.length === 0) return [];

  const { data: sectionRows, error: secErr } = await supabase
    .from("lesson_sections")
    .select("*")
    .in("lesson_id", lessonIds)
    .order("order_index", { ascending: true });

  if (secErr) throw new Error(secErr.message);

  return (lessonRows ?? []).map((l) => ({
    id: l.id,
    moduleId: l.module_id,
    title: l.title,
    authorId: l.author_id || undefined,
    orderIndex: Number(l.order_index) || 0,
    sections: (sectionRows ?? [])
      .filter((s) => s.lesson_id === l.id)
      .map((s) => ({
        id: s.id,
        title: s.title,
        body: s.body,
        termIds: asStringArray(s.term_ids),
        mediaIds: asStringArray(s.media_ids),
        orderIndex: Number(s.order_index) || 0,
      })),
  }));
}

export async function getLessonById(
  supabase: SupabaseClient,
  lessonId: string,
): Promise<Lesson | null> {
  const { data: lessonRow, error } = await supabase
    .from("lessons")
    .select("*")
    .eq("id", lessonId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!lessonRow) return null;

  const { data: sectionRows, error: secErr } = await supabase
    .from("lesson_sections")
    .select("*")
    .eq("lesson_id", lessonId)
    .order("order_index", { ascending: true });

  if (secErr) throw new Error(secErr.message);

  return {
    id: lessonRow.id,
    moduleId: lessonRow.module_id,
    title: lessonRow.title,
    authorId: lessonRow.author_id || undefined,
    orderIndex: Number(lessonRow.order_index) || 0,
    sections: (sectionRows ?? []).map((s) => ({
      id: s.id,
      title: s.title,
      body: s.body,
      termIds: asStringArray(s.term_ids),
      mediaIds: asStringArray(s.media_ids),
      orderIndex: Number(s.order_index) || 0,
    })),
  };
}

export async function listTerms(
  supabase: SupabaseClient,
): Promise<BiologicalTerm[]> {
  const [{ data: termRows, error: termErr }, { data: rootRows, error: rootErr }] =
    await Promise.all([
      supabase.from("terms").select("*").order("term", { ascending: true }),
      supabase
        .from("word_roots")
        .select("*")
        .order("order_index", { ascending: true }),
    ]);

  if (termErr) throw new Error(termErr.message);
  if (rootErr) throw new Error(rootErr.message);

  return (termRows ?? []).map((t) => ({
    id: t.id,
    term: t.term,
    pronunciation: t.pronunciation || undefined,
    origin: t.origin || undefined,
    roots: (rootRows ?? [])
      .filter((r) => r.term_id === t.id)
      .map((r) => ({
        id: r.id,
        part: r.part,
        language: r.language,
        meaning: r.meaning,
        uncertain: Boolean(r.uncertain),
      })),
    literalMeaning: t.literal_meaning,
    biologicalDefinition: t.biological_definition,
    relevance: t.relevance,
    examples: asStringArray(t.examples),
    category: t.category,
    relatedTermIds: asStringArray(t.related_term_ids),
    imageKey: t.image_key || undefined,
    pronunciationAudioKey: t.pronunciation_audio_key || undefined,
    uncertainEtymology: Boolean(t.uncertain_etymology),
  }));
}

export async function getTermById(
  supabase: SupabaseClient,
  id: string,
): Promise<BiologicalTerm | null> {
  const [{ data: termRow, error: termErr }, { data: rootRows, error: rootErr }] =
    await Promise.all([
      supabase.from("terms").select("*").eq("id", id).maybeSingle(),
      supabase
        .from("word_roots")
        .select("*")
        .eq("term_id", id)
        .order("order_index", { ascending: true }),
    ]);

  if (termErr) throw new Error(termErr.message);
  if (rootErr) throw new Error(rootErr.message);
  if (!termRow) return null;

  return {
    id: termRow.id,
    term: termRow.term,
    pronunciation: termRow.pronunciation || undefined,
    origin: termRow.origin || undefined,
    roots: (rootRows ?? []).map((r) => ({
      id: r.id,
      part: r.part,
      language: r.language,
      meaning: r.meaning,
      uncertain: Boolean(r.uncertain),
    })),
    literalMeaning: termRow.literal_meaning,
    biologicalDefinition: termRow.biological_definition,
    relevance: termRow.relevance,
    examples: asStringArray(termRow.examples),
    category: termRow.category,
    relatedTermIds: asStringArray(termRow.related_term_ids),
    imageKey: termRow.image_key || undefined,
    pronunciationAudioKey: termRow.pronunciation_audio_key || undefined,
    uncertainEtymology: Boolean(termRow.uncertain_etymology),
  };
}

export async function listMedia(
  supabase: SupabaseClient,
): Promise<MediaResource[]> {
  const { data, error } = await supabase
    .from("media_resources")
    .select("*")
    .order("display_order", { ascending: true, nullsFirst: false })
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((m) => ({
    id: m.id,
    title: m.title,
    type: m.type,
    topicModuleId: m.topic_module_id || undefined,
    authorId: m.author_id || undefined,
    displayOrder: m.display_order ?? undefined,
    assetKey: m.asset_key || undefined,
    remoteUrl:
      m.remote_url ||
      (m.asset_key
        ? supabase.storage.from("ebma-media").getPublicUrl(m.asset_key).data
            .publicUrl
        : undefined),
    caption: m.caption || undefined,
    offlineAvailable: Boolean(m.offline_available),
  }));
}

export async function listQuizzes(
  supabase: SupabaseClient,
  options?: { includeUnpublished?: boolean },
): Promise<Quiz[]> {
  let query = supabase
    .from("quizzes")
    .select("id, title, module_id, is_general_review, is_published, quiz_questions(id)");

  if (!options?.includeUnpublished) {
    query = query.eq("is_published", true);
  }

  const { data, error } = await query;
  if (error) throw new Error(error.message);

  return (data ?? []).map((q) => ({
    id: q.id,
    title: q.title,
    moduleId: q.module_id || undefined,
    isGeneralReview: Boolean(q.is_general_review),
    isPublished: Boolean(q.is_published),
    questionIds: Array.isArray(q.quiz_questions)
      ? q.quiz_questions.map((item: { id: string }) => item.id)
      : [],
  }));
}

export async function getQuizById(
  supabase: SupabaseClient,
  quizId: string,
): Promise<Quiz | null> {
  const { data, error } = await supabase
    .from("quizzes")
    .select("id, title, module_id, is_general_review, is_published, quiz_questions(id)")
    .eq("id", quizId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!data) return null;

  return {
    id: data.id,
    title: data.title,
    moduleId: data.module_id || undefined,
    isGeneralReview: Boolean(data.is_general_review),
    isPublished: Boolean(data.is_published),
    questionIds: Array.isArray(data.quiz_questions)
      ? data.quiz_questions.map((item: { id: string }) => item.id)
      : [],
  };
}

export async function getStudentQuizQuestions(
  supabase: SupabaseClient,
  quizId: string,
): Promise<QuizQuestion[]> {
  const { data, error } = await supabase.rpc("get_student_quiz_questions", {
    p_quiz_id: quizId,
  });

  if (error) throw new Error(error.message);

  return (data ?? []).map((q: Record<string, unknown>) => ({
    id: String(q.id),
    type: q.type as QuizQuestion["type"],
    prompt: String(q.prompt),
    choices: Array.isArray(q.choices)
      ? (q.choices as QuizQuestion["choices"])
      : [],
    correctChoiceId: "",
    explanation: "",
    imageMediaId: q.image_media_id ? String(q.image_media_id) : undefined,
    orderIndex: Number(q.order_index) || 0,
  }));
}

export async function listAllQuizQuestions(
  supabase: SupabaseClient,
): Promise<QuizQuestion[]> {
  const { data, error } = await supabase
    .from("quiz_questions")
    .select("*")
    .order("order_index", { ascending: true })
    .order("id", { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((q) => ({
    id: q.id,
    quizId: q.quiz_id || undefined,
    type: q.type,
    prompt: q.prompt,
    choices: Array.isArray(q.choices) ? q.choices : [],
    correctChoiceId: q.correct_choice_id,
    explanation: q.explanation,
    imageMediaId: q.image_media_id || undefined,
    orderIndex: Number(q.order_index) || 0,
  }));
}

export async function listAttemptsForUser(
  supabase: SupabaseClient,
  userId: string,
): Promise<QuizAttempt[]> {
  const { data, error } = await supabase
    .from("quiz_attempts")
    .select("*")
    .eq("user_id", userId)
    .order("finished_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((a) => ({
    id: a.id,
    clientAttemptId: a.client_attempt_id || undefined,
    quizId: a.quiz_id,
    userId: a.user_id,
    startedAt: a.started_at,
    finishedAt: a.finished_at,
    answers: Array.isArray(a.answers) ? a.answers : [],
    score: Number(a.score) || 0,
    total: Number(a.total) || 0,
  }));
}

export async function getLearnerProgress(
  supabase: SupabaseClient,
  userId: string,
): Promise<LearnerProgress> {
  const [{ data: progRow, error: progErr }, attempts] = await Promise.all([
    supabase
      .from("learner_progress")
      .select("*")
      .eq("user_id", userId)
      .maybeSingle(),
    listAttemptsForUser(supabase, userId),
  ]);

  if (progErr) throw new Error(progErr.message);

  return {
    userId,
    completedLessonIds: asStringArray(progRow?.completed_lesson_ids),
    completedModuleIds: asStringArray(progRow?.completed_module_ids),
    lastLessonId: progRow?.last_lesson_id || undefined,
    lastModuleId: progRow?.last_module_id || undefined,
    quizAttempts: attempts,
  };
}

export function deriveAchievements(
  progress: LearnerProgress,
  totalModules: number,
): Achievement[] {
  const achievements: Achievement[] = [];

  if (progress.completedModuleIds.length >= 1) {
    achievements.push({
      id: "ach-first-module",
      title: "First Module Complete",
      description: "Completed all lessons or passed the module check in your first Chordata unit.",
    });
  }
  if (progress.quizAttempts.length >= 1) {
    achievements.push({
      id: "ach-first-quiz",
      title: "First Assessment Taken",
      description: "Submitted your first server-certified Chordata quiz attempt.",
    });
  }
  if (progress.completedModuleIds.length >= Math.min(5, Math.max(1, totalModules))) {
    achievements.push({
      id: "ach-halfway",
      title: "Halfway Through Chordata",
      description: "Completed at least five Chordata curriculum modules.",
    });
  }
  if (totalModules > 0 && progress.completedModuleIds.length >= totalModules) {
    achievements.push({
      id: "ach-master",
      title: "Chordata Master",
      description: "Completed every published module in the Chordata learning path.",
    });
  }

  return achievements;
}

export async function listCoursesForLecturer(
  supabase: SupabaseClient,
  lecturerId: string,
): Promise<ClassCourse[]> {
  const { data, error } = await supabase
    .from("classes")
    .select("id, code, name, lecturer_id, academic_session, created_at, class_enrollments(count)")
    .eq("lecturer_id", lecturerId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    lecturerId: row.lecturer_id,
    academicSession: row.academic_session,
    createdAt: row.created_at,
    enrolledCount:
      Array.isArray(row.class_enrollments) && row.class_enrollments[0]
        ? Number((row.class_enrollments[0] as { count: number }).count)
        : 0,
  }));
}

export async function listAvailableCoursesForStudent(
  supabase: SupabaseClient,
): Promise<ClassCourse[]> {
  const [{ data: classes, error: classErr }, { data: enrollments, error: enrollErr }] =
    await Promise.all([
      supabase
        .from("classes")
        .select("id, code, name, lecturer_id, academic_session, created_at")
        .order("name", { ascending: true }),
      supabase.from("class_enrollments").select("class_id"),
    ]);

  if (classErr) throw new Error(classErr.message);
  if (enrollErr) throw new Error(enrollErr.message);

  const enrolledIds = new Set((enrollments ?? []).map((e) => e.class_id));

  return (classes ?? []).map((row) => ({
    id: row.id,
    code: row.code,
    name: row.name,
    lecturerId: row.lecturer_id,
    academicSession: row.academic_session,
    createdAt: row.created_at,
    isEnrolled: enrolledIds.has(row.id),
  }));
}

export async function listAssignmentsForStudent(
  supabase: SupabaseClient,
  studentId: string,
): Promise<Assignment[]> {
  const { data, error } = await supabase
    .from("assignments")
    .select(
      `
      *,
      assignment_submissions (
        id,
        student_id,
        submitted_at,
        notes
      )
    `,
    )
    .eq("status", "published")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((a) => {
    const subs = Array.isArray(a.assignment_submissions)
      ? a.assignment_submissions
      : [];
    const own = subs.find(
      (s: { student_id: string }) => s.student_id === studentId,
    );
    return {
      id: a.id,
      lecturerId: a.lecturer_id,
      title: a.title,
      moduleIds: asStringArray(a.module_ids),
      quizIds: asStringArray(a.quiz_ids),
      createdAt: a.created_at,
      classId: a.class_id || undefined,
      dueDate: a.due_date || undefined,
      status: a.status,
      targetStudentIds: asStringArray(a.target_student_ids),
      attachmentKey: a.attachment_key || undefined,
      attachmentName: a.attachment_name || undefined,
      attachmentMimeType: a.attachment_mime_type || undefined,
      attachmentSize: a.attachment_size ?? undefined,
      isCompleted: Boolean(own),
      submissionNotes: own?.notes || undefined,
      submittedAt: own?.submitted_at || undefined,
    };
  });
}

export async function listAssignmentsForLecturer(
  supabase: SupabaseClient,
  lecturerId: string,
): Promise<Assignment[]> {
  const { data, error } = await supabase
    .from("assignments")
    .select("*")
    .eq("lecturer_id", lecturerId)
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((a) => ({
    id: a.id,
    lecturerId: a.lecturer_id,
    title: a.title,
    moduleIds: asStringArray(a.module_ids),
    quizIds: asStringArray(a.quiz_ids),
    createdAt: a.created_at,
    classId: a.class_id || undefined,
    dueDate: a.due_date || undefined,
    status: a.status,
    targetStudentIds: asStringArray(a.target_student_ids),
    attachmentKey: a.attachment_key || undefined,
    attachmentName: a.attachment_name || undefined,
    attachmentMimeType: a.attachment_mime_type || undefined,
    attachmentSize: a.attachment_size ?? undefined,
  }));
}

export async function getLecturerClassSummary(
  supabase: SupabaseClient,
): Promise<LecturerModuleSummary[]> {
  const { data, error } = await supabase.rpc("get_lecturer_class_summary");
  if (error) throw new Error(error.message);

  return (data ?? []).map((row: Record<string, unknown>) => ({
    moduleId: String(row.module_id),
    moduleTitle: String(row.module_title),
    avgScore: Number(row.avg_score) || 0,
    completionRate: Number(row.completion_rate) || 0,
    enrolledStudents: Number(row.enrolled_students) || 0,
  }));
}

export function deriveSupportTopics(
  summary: LecturerModuleSummary[],
): SupportTopic[] {
  const topics: SupportTopic[] = [];
  for (const item of summary) {
    if (item.avgScore > 0 && item.avgScore < 60) {
      topics.push({
        moduleId: item.moduleId,
        moduleTitle: item.moduleTitle,
        reason: `Low average quiz score (${Math.round(item.avgScore)}%)`,
      });
    } else if (item.completionRate > 0 && item.completionRate < 60) {
      topics.push({
        moduleId: item.moduleId,
        moduleTitle: item.moduleTitle,
        reason: `Low module completion rate (${Math.round(item.completionRate)}%)`,
      });
    }
  }
  return topics;
}

export async function listLecturerStudents(
  supabase: SupabaseClient,
): Promise<UserProfile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, role, email, active, avatar_color")
    .eq("role", "student")
    .order("name", { ascending: true });

  if (error) throw new Error(error.message);

  return (data ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    role: p.role as UserRole,
    email: p.email || undefined,
    active: Boolean(p.active),
    avatarColor: p.avatar_color || "#0F6B52",
  }));
}

export async function getStudentSnapshot(
  supabase: SupabaseClient,
  studentId: string,
): Promise<{ profile: UserProfile; progress: LearnerProgress } | null> {
  const { data: p, error } = await supabase
    .from("profiles")
    .select("id, name, role, email, active, avatar_color")
    .eq("id", studentId)
    .maybeSingle();

  if (error) throw new Error(error.message);
  if (!p) return null;

  const progress = await getLearnerProgress(supabase, studentId);

  return {
    profile: {
      id: p.id,
      name: p.name,
      role: p.role as UserRole,
      email: p.email || undefined,
      active: Boolean(p.active),
      avatarColor: p.avatar_color || "#0F6B52",
    },
    progress,
  };
}

export async function listAllUsers(
  supabase: SupabaseClient,
): Promise<UserProfile[]> {
  const { data, error } = await supabase
    .from("profiles")
    .select("id, name, role, email, active, avatar_color")
    .order("created_at", { ascending: false });

  if (error) throw new Error(error.message);

  return (data ?? []).map((p) => ({
    id: p.id,
    name: p.name,
    role: p.role as UserRole,
    email: p.email || undefined,
    active: Boolean(p.active),
    avatarColor: p.avatar_color || "#0F6B52",
  }));
}
