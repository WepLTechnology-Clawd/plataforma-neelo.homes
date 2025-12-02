-- Crear tabla app_settings para almacenar configuración de la aplicación
-- Ejecutar en Supabase SQL Editor

CREATE TABLE IF NOT EXISTS app_settings (
  id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
  username TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  charge_pin TEXT NOT NULL DEFAULT '1234',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Crear índice único para asegurar solo un registro de configuración
CREATE UNIQUE INDEX IF NOT EXISTS app_settings_singleton ON app_settings ((true));

-- Habilitar RLS (Row Level Security)
ALTER TABLE app_settings ENABLE ROW LEVEL SECURITY;

-- Política para permitir lectura anónima (el hash de password es seguro)
CREATE POLICY "Allow anonymous read" ON app_settings
  FOR SELECT
  USING (true);

-- Política para permitir inserción anónima (primera configuración)
CREATE POLICY "Allow anonymous insert" ON app_settings
  FOR INSERT
  WITH CHECK (true);

-- Política para permitir actualización anónima
CREATE POLICY "Allow anonymous update" ON app_settings
  FOR UPDATE
  USING (true)
  WITH CHECK (true);

-- Comentarios de la tabla
COMMENT ON TABLE app_settings IS 'Configuración de la aplicación (credenciales y PIN)';
COMMENT ON COLUMN app_settings.username IS 'Nombre de usuario para login';
COMMENT ON COLUMN app_settings.password_hash IS 'Hash SHA-256 de la contraseña';
COMMENT ON COLUMN app_settings.charge_pin IS 'PIN de 4 dígitos para confirmar cobros';
