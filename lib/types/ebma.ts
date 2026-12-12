export type UserRole = "student" | "lecturer" | "admin";

export interface UserProfile {
  id: string;
  name: string;
  role: UserRole;
  email?: string;
  active: boolean;
  avatarColor: string;
}

export interface ClassCourse {
  id: string;
  code: string;
  name: string;
  lecturerId: string;
  academicSession: string;
  createdAt?: string;
  enrolledCount?: number;
  isEnrolled?: boolean;
}

export interface WordRoot {
  id?: string;
  part: string;
  language: string;
  meaning: string;
  uncertain?: boolean;
}

export interface BiologicalTerm {
  id: string;
  term: string;
  pronunciation?: string;
  origin?: string;
  roots: WordRoot[];
  literalMeaning: string;
  biologicalDefinition: string;
  relevance: string;
  examples: string[];
  category: string;
  relatedTermIds: string[];
  imageKey?: string;
  pronunciationAudioKey?: string;
  uncertainEtymology: boolean;
}

export interface LessonSection {
  id: string;
  title: string;
  body: string;
  termIds: string[];
  mediaIds: string[];
  orderIndex?: number;
}

export interface Lesson {
  id: string;
  moduleId: string;
  title: string;
  authorId?: string;
  orderIndex?: number;
  sections: LessonSection[];
}

export interface Module {
  id: string;
  title: string;
  code: string;
  overview: string;
  objectives: string[];
  estimatedMinutes: number;
  relatedModuleIds: string[];
  order: number;
  isPublished?: boolean;
}

export type MediaType =
  | "image"
  | "diagram"
  | "animation"
  | "audio"
  | "video"
  | "document";

export interface MediaResource {
  id: string;
  title: string;
  type: MediaType;
  topicModuleId?: string;
  authorId?: string;
  displayOrder?: number;
  assetKey?: string;
  remoteUrl?: string;
  caption?: string;
  offlineAvailable: boolean;
}

export type QuestionType =
  | "multiple_choice"
  | "term_to_meaning"
  | "root_to_definition"
  | "image_id"
  | "classification";

export interface QuizChoice {
  id: string;
  label: string;
}

export interface QuizQuestion {
  id: string;
  quizId?: string;
  type: QuestionType;
  prompt: string;
  choices: QuizChoice[];
  correctChoiceId: string;
  explanation: string;
  imageMediaId?: string;
  orderIndex?: number;
}

export interface Quiz {
  id: string;
  title: string;
  moduleId?: string;
  questionIds: string[];
  isGeneralReview: boolean;
  isPublished?: boolean;
}

export interface QuizAnswer {
  questionId: string;
  choiceId: string;
  correct: boolean;
  explanation?: string;
  correctChoiceId?: string;
}

export interface QuizAttempt {
  id: string;
  clientAttemptId?: string;
  quizId: string;
  userId: string;
  startedAt: string;
  finishedAt: string;
  answers: QuizAnswer[];
  score: number;
  total: number;
}

export interface LearnerProgress {
  userId: string;
  completedLessonIds: string[];
  completedModuleIds: string[];
  lastLessonId?: string;
  lastModuleId?: string;
  quizAttempts: QuizAttempt[];
}

export interface Achievement {
  id: string;
  title: string;
  description: string;
}

export interface Assignment {
  id: string;
  lecturerId: string;
  title: string;
  moduleIds: string[];
  quizIds: string[];
  createdAt: string;
  classId?: string;
  dueDate?: string;
  status: "draft" | "published" | "closed";
  targetStudentIds: string[];
  isCompleted?: boolean;
  submissionNotes?: string;
  submittedAt?: string;
  attachmentKey?: string;
  attachmentName?: string;
  attachmentMimeType?: string;
  attachmentSize?: number;
}

export interface LecturerModuleSummary {
  moduleId: string;
  moduleTitle: string;
  avgScore: number;
  completionRate: number;
  enrolledStudents: number;
}

export interface SupportTopic {
  moduleId: string;
  moduleTitle: string;
  reason: string;
}

export type RolePermission =
  | "view_modules"
  | "read_lessons"
  | "take_quizzes"
  | "view_own_progress"
  | "view_class_reports"
  | "view_any_progress"
  | "manage_content"
  | "manage_users"
  | "manage_settings"
  | "assign_work";
