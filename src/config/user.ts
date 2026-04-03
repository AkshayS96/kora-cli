import fs from 'fs';
import path from 'path';
import os from 'os';
import { z } from 'zod';

export const UserConfigSchema = z.object({
  ui: z.object({
    theme: z.enum(['default', 'bright', 'neon', 'mono', 'matrix', 'dracula', 'sunset', 'light']).default('bright'),
  }).default({}),
});

export type UserConfig = z.infer<typeof UserConfigSchema>;

function getUserConfigPath(): string {
  const koraDir = path.join(os.homedir(), '.kora');
  if (!fs.existsSync(koraDir)) {
    fs.mkdirSync(koraDir, { recursive: true });
  }
  return path.join(koraDir, 'config.json');
}

export function getUserConfig(): UserConfig {
  const configPath = getUserConfigPath();
  if (!fs.existsSync(configPath)) {
    return UserConfigSchema.parse({});
  }

  try {
    const raw = JSON.parse(fs.readFileSync(configPath, 'utf8'));
    const result = UserConfigSchema.safeParse(raw);
    if (result.success) {
      return result.data;
    }
    return UserConfigSchema.parse({});
  } catch (e) {
    return UserConfigSchema.parse({});
  }
}

export function setUserTheme(theme: UserConfig['ui']['theme']): void {
  const configPath = getUserConfigPath();
  const currentConfig = getUserConfig();
  
  currentConfig.ui.theme = theme;
  
  fs.writeFileSync(configPath, JSON.stringify(currentConfig, null, 2), 'utf8');
}
