-- ==============================================================================
-- PROPOSED REVIEWABLE MIGRATION (NOT APPLIED REMOTELY)
-- File: ebma-web/supabase/proposals/20261211000000_web_admin_role_and_assignment_storage.sql
--
-- Purpose:
--   1. Provide an audited RPC for active administrators to update another user's
--      role and active status safely (preventing self-lockout, ensuring
--      learner_progress exists when assigned 'student', and recording an
--      admin_audit_logs entry).
--   2. Allow owning lecturers and admins to read assignment attachments in the
--      private 'ebma-assignments' bucket even when status is 'draft' or 'closed'
--      (students remain restricted to 'published' assignments for their class).
--
-- Apply manually only after review via Supabase SQL Editor or CLI.
-- ==============================================================================

CREATE OR REPLACE FUNCTION public.admin_update_user_account(
  p_target_user_id uuid,
  p_role text,
  p_active boolean
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_actor_id uuid;
  v_updated public.profiles%ROWTYPE;
BEGIN
  v_actor_id := auth.uid();
  IF v_actor_id IS NULL OR NOT public.is_admin() THEN
    RAISE EXCEPTION 'Only active administrators can update user roles or status.';
  END IF;

  IF p_target_user_id = v_actor_id THEN
    RAISE EXCEPTION 'Administrators cannot modify their own role or active status.';
  END IF;

  IF p_role NOT IN ('student', 'lecturer', 'admin') THEN
    RAISE EXCEPTION 'Unsupported role: %', p_role;
  END IF;

  UPDATE public.profiles
  SET
    role = p_role,
    active = p_active,
    updated_at = now()
  WHERE id = p_target_user_id
  RETURNING * INTO v_updated;

  IF NOT FOUND THEN
    RAISE EXCEPTION 'Profile % not found.', p_target_user_id;
  END IF;

  IF p_role = 'student' THEN
    INSERT INTO public.learner_progress (user_id)
    VALUES (p_target_user_id)
    ON CONFLICT (user_id) DO NOTHING;
  END IF;

  INSERT INTO public.admin_audit_logs (admin_id, action, entity_type, entity_id, details)
  VALUES (
    v_actor_id,
    'update_user_account',
    'profile',
    p_target_user_id::text,
    jsonb_build_object('role', p_role, 'active', p_active)
  );

  RETURN jsonb_build_object(
    'id', v_updated.id,
    'name', v_updated.name,
    'role', v_updated.role,
    'email', v_updated.email,
    'active', v_updated.active,
    'avatar_color', v_updated.avatar_color
  );
END;
$$;

REVOKE ALL ON FUNCTION public.admin_update_user_account(uuid, text, boolean) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.admin_update_user_account(uuid, text, boolean) TO authenticated;

DROP POLICY IF EXISTS "Users read assigned attachment files" ON storage.objects;
CREATE POLICY "Users read assigned attachment files"
  ON storage.objects FOR SELECT TO authenticated
  USING (
    bucket_id = 'ebma-assignments'
    AND EXISTS (
      SELECT 1 FROM public.assignments a
      WHERE a.attachment_key = name
        AND (
          a.lecturer_id = auth.uid()
          OR public.is_admin()
          OR (
            a.status = 'published'
            AND (
              (a.class_id IS NOT NULL AND EXISTS (
                SELECT 1 FROM public.class_enrollments ce
                WHERE ce.class_id = a.class_id AND ce.student_id = auth.uid()
              ))
              OR a.target_student_ids ? auth.uid()::text
            )
          )
        )
    )
  );
