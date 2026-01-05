-- =====================================================
-- MOON CRM - CONFIGURACIÓN DE STORAGE BUCKETS
-- =====================================================
-- Este script crea los buckets y políticas de Storage
-- Ejecutar en el SQL Editor de Supabase
-- =====================================================

-- =====================================================
-- PARTE 1: CREAR BUCKETS DE STORAGE
-- =====================================================

-- Bucket para avatares de usuarios
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'avatars',
  'avatars',
  true,
  5242880, -- 5MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Bucket para imágenes de propiedades
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'properties',
  'properties',
  true,
  10485760, -- 10MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Bucket para documentos de propiedades (contratos, etc.)
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'documents',
  'documents',
  false,
  20971520, -- 20MB
  ARRAY['application/pdf', 'application/msword', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 'image/jpeg', 'image/png']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Bucket para logos de tenants
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'tenant-branding',
  'tenant-branding',
  true,
  2097152, -- 2MB
  ARRAY['image/jpeg', 'image/png', 'image/svg+xml', 'image/webp']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Bucket para adjuntos de notas/comunicaciones
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'attachments',
  'attachments',
  false,
  15728640, -- 15MB
  ARRAY['image/jpeg', 'image/png', 'image/webp', 'application/pdf', 'video/mp4', 'audio/mpeg', 'audio/wav']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Bucket para videos de propiedades
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'videos',
  'videos',
  true,
  104857600, -- 100MB
  ARRAY['video/mp4', 'video/webm', 'video/quicktime']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- Bucket para imports/exports CSV
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
  'imports',
  'imports',
  false,
  52428800, -- 50MB
  ARRAY['text/csv', 'application/vnd.ms-excel', 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet']
)
ON CONFLICT (id) DO UPDATE SET
  public = EXCLUDED.public,
  file_size_limit = EXCLUDED.file_size_limit,
  allowed_mime_types = EXCLUDED.allowed_mime_types;

-- =====================================================
-- PARTE 2: POLÍTICAS DE STORAGE - AVATARS
-- =====================================================

-- Cualquiera puede ver avatares (es público)
CREATE POLICY "Avatars: Public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'avatars');

-- Usuarios pueden subir su propio avatar
CREATE POLICY "Avatars: Users can upload own avatar"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'avatars' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Usuarios pueden actualizar su propio avatar
CREATE POLICY "Avatars: Users can update own avatar"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'avatars' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- Usuarios pueden eliminar su propio avatar
CREATE POLICY "Avatars: Users can delete own avatar"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'avatars' 
  AND (storage.foldername(name))[1] = auth.uid()::text
);

-- =====================================================
-- PARTE 3: POLÍTICAS DE STORAGE - PROPERTIES
-- =====================================================

-- Cualquiera puede ver imágenes de propiedades (es público)
CREATE POLICY "Properties: Public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'properties');

-- Usuarios autenticados pueden subir imágenes a propiedades de su tenant
-- La estructura es: {tenant_id}/{property_id}/{filename}
CREATE POLICY "Properties: Tenant users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'properties'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
);

-- Usuarios del tenant pueden actualizar
CREATE POLICY "Properties: Tenant users can update"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'properties'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
);

-- Admins pueden eliminar
CREATE POLICY "Properties: Admins can delete"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'properties'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
);

-- =====================================================
-- PARTE 4: POLÍTICAS DE STORAGE - DOCUMENTS
-- =====================================================

-- Solo usuarios del tenant pueden ver documentos
-- Estructura: {tenant_id}/{document_type}/{id}/{filename}
CREATE POLICY "Documents: Tenant users can read"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'documents'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
);

-- Usuarios del tenant pueden subir documentos
CREATE POLICY "Documents: Tenant users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'documents'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
);

-- Usuarios del tenant pueden actualizar documentos
CREATE POLICY "Documents: Tenant users can update"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'documents'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
);

-- Admins pueden eliminar documentos
CREATE POLICY "Documents: Admins can delete"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'documents'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid()
    AND r.name = 'admin'
  )
);

-- =====================================================
-- PARTE 5: POLÍTICAS DE STORAGE - TENANT BRANDING
-- =====================================================

-- Cualquiera puede ver logos (para whitelabel)
CREATE POLICY "Tenant Branding: Public read"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'tenant-branding');

-- Admins del tenant pueden subir branding
-- Estructura: {tenant_id}/{logo|favicon|...}
CREATE POLICY "Tenant Branding: Admins can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'tenant-branding'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid()
    AND r.name = 'admin'
  )
);

-- Admins pueden actualizar
CREATE POLICY "Tenant Branding: Admins can update"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'tenant-branding'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid()
    AND r.name = 'admin'
  )
);

-- Admins pueden eliminar
CREATE POLICY "Tenant Branding: Admins can delete"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'tenant-branding'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid()
    AND r.name = 'admin'
  )
);

-- =====================================================
-- PARTE 6: POLÍTICAS DE STORAGE - ATTACHMENTS
-- =====================================================

-- Solo usuarios del tenant pueden ver adjuntos
CREATE POLICY "Attachments: Tenant users can read"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'attachments'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
);

-- Usuarios del tenant pueden subir adjuntos
CREATE POLICY "Attachments: Tenant users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'attachments'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
);

-- Usuario que subió puede actualizar
CREATE POLICY "Attachments: Owner can update"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'attachments'
  AND owner = auth.uid()
);

-- Usuario que subió o admin puede eliminar
CREATE POLICY "Attachments: Owner or admin can delete"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'attachments'
  AND (
    owner = auth.uid()
    OR EXISTS (
      SELECT 1 FROM user_roles ur
      JOIN roles r ON r.id = ur.role_id
      WHERE ur.user_id = auth.uid()
      AND r.name = 'admin'
    )
  )
);

-- =====================================================
-- PARTE 7: POLÍTICAS DE STORAGE - VIDEOS
-- =====================================================

-- Cualquiera puede ver videos (es público)
CREATE POLICY "Videos: Public read access"
ON storage.objects FOR SELECT
TO public
USING (bucket_id = 'videos');

-- Usuarios del tenant pueden subir
CREATE POLICY "Videos: Tenant users can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'videos'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
);

-- Usuarios del tenant pueden actualizar
CREATE POLICY "Videos: Tenant users can update"
ON storage.objects FOR UPDATE
TO authenticated
USING (
  bucket_id = 'videos'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
);

-- Admins pueden eliminar
CREATE POLICY "Videos: Admins can delete"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'videos'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid()
    AND r.name = 'admin'
  )
);

-- =====================================================
-- PARTE 8: POLÍTICAS DE STORAGE - IMPORTS
-- =====================================================

-- Solo admins pueden ver imports
CREATE POLICY "Imports: Admins can read"
ON storage.objects FOR SELECT
TO authenticated
USING (
  bucket_id = 'imports'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid()
    AND r.name IN ('admin', 'manager')
  )
);

-- Admins pueden subir
CREATE POLICY "Imports: Admins can upload"
ON storage.objects FOR INSERT
TO authenticated
WITH CHECK (
  bucket_id = 'imports'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid()
    AND r.name IN ('admin', 'manager')
  )
);

-- Admins pueden eliminar
CREATE POLICY "Imports: Admins can delete"
ON storage.objects FOR DELETE
TO authenticated
USING (
  bucket_id = 'imports'
  AND (storage.foldername(name))[1] = (
    SELECT tenant_id::text FROM users WHERE id = auth.uid()
  )
  AND EXISTS (
    SELECT 1 FROM user_roles ur
    JOIN roles r ON r.id = ur.role_id
    WHERE ur.user_id = auth.uid()
    AND r.name = 'admin'
  )
);

-- =====================================================
-- FIN DE CONFIGURACIÓN DE STORAGE
-- =====================================================
