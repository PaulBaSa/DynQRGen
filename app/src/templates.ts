const STORAGE_KEY = "dynqrgen_templates";

export interface SavedTemplate {
  id: string;
  name: string;
  template: string;
}

function readAll(): SavedTemplate[] {
  const raw = localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as SavedTemplate[]) : [];
}

function writeAll(templates: SavedTemplate[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(templates));
}

export function listTemplates(): SavedTemplate[] {
  return readAll();
}

export function saveTemplate(name: string, template: string): SavedTemplate {
  const trimmedName = name.trim();
  if (!trimmedName) {
    throw new Error("Template name is required.");
  }
  const templates = readAll();
  if (templates.some((t) => t.name === trimmedName)) {
    throw new Error(`A template named "${trimmedName}" already exists.`);
  }
  const saved: SavedTemplate = { id: crypto.randomUUID(), name: trimmedName, template };
  writeAll([...templates, saved]);
  return saved;
}

export function deleteTemplate(id: string): void {
  writeAll(readAll().filter((t) => t.id !== id));
}
