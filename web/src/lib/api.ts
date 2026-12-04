export interface Project {
  name: string;
  snippets: string[];
}

export interface SnippetSource {
  code: string;
  uri: string;
}

interface Snippet extends SnippetSource {
  file: string;
}

interface RunResult {
  stdout: string;
  stderr: string;
  exitCode: number | null;
  signal: string | null;
}

async function request<Result>(path: string, options?: RequestInit): Promise<Result> {
  const response = await fetch(`/api/${path}`, options);
  const data = await response.json();
  if (!response.ok) throw new Error(data.error || 'Request failed.');
  return data;
}

function write<Result>(path: string, method: string, payload: object) {
  return request<Result>(path, {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(payload),
  });
}

export function snippetKey(project: string, file: string) {
  return new URLSearchParams({ project, file }).toString();
}

export const api = {
  projects: () => request<Project[]>('projects'),
  readSnippet: (project: string, file: string, signal?: AbortSignal) =>
    request<SnippetSource>(`snippet?${snippetKey(project, file)}`, { signal }),
  createSnippet: (project: string, name: string) =>
    write<Snippet>('snippet', 'POST', { project, file: name }),
  renameSnippet: (project: string, file: string, name: string) =>
    write<Snippet>('snippet', 'PATCH', { project, file, name }),
  saveSnippet: (project: string, file: string, code: string) =>
    write<void>('snippet', 'PUT', { project, file, code }),
  deleteSnippet: (project: string, file: string) =>
    write<void>('snippet', 'DELETE', { project, file }),
  run: (project: string, code: string, range?: { start: number; end: number }) =>
    write<RunResult>('run', 'POST', { project, code, range }),
};
