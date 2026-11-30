import { useEffect, useEffectEvent, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from 'react';
import { Group, Kbd, NativeSelect, Text, Title } from '@mantine/core';
import { IconCode, IconFolder, IconGripVertical } from '@tabler/icons-react';
import { Dock } from '../components/dock/dock';
import { EditorPanel } from '../components/panels/editor-panel/editor-panel';
import { OutputPanel, type Output } from '../components/panels/output-panel/output-panel';
import { SnippetManager } from '../components/snippet-manager/snippet-manager';
import { api, snippetKey, type Project, type SnippetSource } from '../lib/api';
import { monaco } from '../lib/monaco';
import { getSnippetBlockRange } from '../lib/snippet-blocks';
import { readFavorites, sortSnippets, storeFavorites } from '../lib/snippets';
import { usePhpLanguageServer } from '../lib/use-php-language-server';
import classes from './app.module.css';

const emptyOutput: Output = { status: 'Ready' };
const minimumEditorShare = 32;
const maximumEditorShare = 75;

interface CachedSnippet {
  model: monaco.editor.ITextModel;
  savedVersion: number;
}

export function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [projectName, setProjectName] = useState('');
  const [activeFile, setActiveFile] = useState('');
  const [activeSnippet, setActiveSnippet] = useState<CachedSnippet>();
  const [favorites, setFavorites] = useState(readFavorites);
  const [favoriteNotice, setFavoriteNotice] = useState('');
  const [managerOpen, setManagerOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [dirty, setDirty] = useState(false);
  const [output, setOutput] = useState<Output>(emptyOutput);
  const [editorShare, setEditorShare] = useState(60);
  const workspace = useRef<HTMLElement>(null);
  const phpStatus = usePhpLanguageServer();
  const operationInProgress = useRef(false);
  const focusAfterManagerClose = useRef<'editor' | 'snippets-button'>('snippets-button');
  const snippetsButton = useRef<HTMLButtonElement>(null);
  const editor = useRef<monaco.editor.IStandaloneCodeEditor>(null);
  const snippetCache = useRef(new Map<string, CachedSnippet>());

  const project = projects.find(({ name }) => name === projectName);
  const files = project ? sortSnippets(project, favorites) : [];
  const projectOptions = projects.length
    ? projects.map(({ name }) => name)
    : [{ value: '', label: 'No projects' }];
  const runShortcut = /Mac/.test(navigator.platform) ? '⌘ ↵' : 'Ctrl ↵';

  function hasUnsavedChanges(snippet?: CachedSnippet) {
    if (!snippet) return false;

    const currentVersion = snippet.model.getAlternativeVersionId();
    return currentVersion !== snippet.savedVersion;
  }

  function setEditorSnippet(snippet?: CachedSnippet) {
    setActiveSnippet(snippet);
    setDirty(hasUnsavedChanges(snippet));
  }

  function cacheSnippet(project: string, file: string, source: SnippetSource) {
    const uri = monaco.Uri.parse(source.uri);
    const model = monaco.editor.createModel(source.code, 'php', uri);
    const snippet = { model, savedVersion: model.getAlternativeVersionId() };

    snippetCache.current.set(snippetKey(project, file), snippet);
    return snippet;
  }

  function disposeCachedSnippet(key: string) {
    const snippet = snippetCache.current.get(key);
    if (!snippet) return;

    if (editor.current?.getModel() === snippet.model) {
      editor.current.setModel(null);
    }

    snippet.model.dispose();
    snippetCache.current.delete(key);
  }

  function updateProjectFiles(files: string[]) {
    const sortedFiles = [...files].sort();

    setProjects((currentProjects) => currentProjects.map((project) => {
      if (project.name === projectName) {
        return { ...project, snippets: sortedFiles };
      }

      return project;
    }));
  }

  function updateFavorites(nextFavorites: Set<string>) {
    setFavorites(nextFavorites);

    try {
      storeFavorites(nextFavorites);
      setFavoriteNotice('');
    } catch {
      setFavoriteNotice('Favorite changes are available for this session.');
    }
  }

  function toggleFavorite(file: string) {
    const key = snippetKey(projectName, file);
    const nextFavorites = new Set(favorites);

    if (nextFavorites.has(key)) {
      nextFavorites.delete(key);
    } else {
      nextFavorites.add(key);
    }

    updateFavorites(nextFavorites);
  }

  async function runExclusive<Result>(operation: () => Promise<Result>, failureStatus?: string) {
    // The ref guards against a second action before React renders the disabled controls.
    if (operationInProgress.current) return;

    operationInProgress.current = true;
    setBusy(true);

    try {
      return await operation();
    } catch (error) {
      // Snippet manager actions handle their own errors inside the open form.
      if (!failureStatus) throw error;

      showError(failureStatus, error);
    } finally {
      operationInProgress.current = false;
      setBusy(false);
    }
  }

  function showError(status: string, error: unknown) {
    const message = error instanceof Error ? error.message : 'Request failed.';
    setOutput({ status, tone: 'error', text: message });
  }

  async function loadSnippet(project: string, file: string) {
    setActiveFile(file);
    setEditorSnippet();

    if (!file) {
      setOutput({ status: 'No snippets', message: 'Open Snippets to create your first snippet.' });
      return;
    }

    try {
      let snippet = snippetCache.current.get(snippetKey(project, file));

      if (!snippet) {
        const source = await api.readSnippet(project, file);
        snippet = cacheSnippet(project, file, source);
      }

      setEditorSnippet(snippet);
      setOutput(emptyOutput);
    } catch (error) {
      showError('Load failed', error);
    }
  }

  async function loadProject(project: Project) {
    setProjectName(project.name);
    const initialFile = project.snippets.includes('test.php')
      ? 'test.php'
      : sortSnippets(project, favorites)[0] ?? '';

    await loadSnippet(project.name, initialFile);
  }

  const initialize = useEffectEvent(() => {
    void runExclusive(async () => {
      const availableProjects = await api.projects();
      setProjects(availableProjects);

      const [firstProject] = availableProjects;
      if (firstProject) {
        await loadProject(firstProject);
        return;
      }

      setOutput({
        status: 'No projects',
        message: 'Add a project with a project.json under projects/.',
      });
    }, 'Load failed');
  });

  useEffect(() => {
    initialize();
    const cachedSnippets = snippetCache.current;

    return () => {
      cachedSnippets.forEach(({ model }) => model.dispose());
      cachedSnippets.clear();
    };
  }, []);

  function selectProject(name: string) {
    const selectedProject = projects.find((project) => project.name === name);
    if (!selectedProject) return;

    void runExclusive(() => loadProject(selectedProject), 'Load failed');
  }

  function selectSnippet(file: string) {
    void runExclusive(() => loadSnippet(projectName, file), 'Load failed');
  }

  function runActiveSnippet(blockLine?: number) {
    if (!activeSnippet || managerOpen) return;

    void runExclusive(async () => {
      setOutput({ status: 'Running…', tone: 'running', message: 'Waiting for PHP…' });

      const { model } = activeSnippet;
      const instance = editor.current;
      const cursor = instance?.getModel() === model ? instance.getPosition() : null;
      const range = getSnippetBlockRange(model, blockLine ?? cursor?.lineNumber ?? 1);
      const result = await api.run(projectName, model.getValue(), range);
      const succeeded = result.exitCode === 0;
      const failureStatus = result.signal || `Exit ${result.exitCode}`;
      const outputStreams = [result.stdout.trimEnd(), result.stderr.trimEnd()];

      setOutput({
        status: succeeded ? 'Finished' : failureStatus,
        tone: succeeded ? 'success' : 'error',
        text: outputStreams.filter(Boolean).join('\n'),
      });
    }, 'Run failed');
  }

  function saveActiveSnippet() {
    if (!activeSnippet || !hasUnsavedChanges(activeSnippet)) return;

    void runExclusive(async () => {
      const { model } = activeSnippet;
      const submittedVersion = model.getAlternativeVersionId();
      const code = model.getValue();

      await api.saveSnippet(projectName, activeFile, code);

      // Edits made while saving still need to be saved.
      activeSnippet.savedVersion = submittedVersion;
      setDirty(hasUnsavedChanges(activeSnippet));
      setOutput((currentOutput) => ({ ...currentOutput, status: 'Saved', tone: 'success' }));
    }, 'Save failed');
  }

  function createSnippet(name: string) {
    return runExclusive(async () => {
      const snippet = await api.createSnippet(projectName, name);
      updateProjectFiles([...files, snippet.file]);

      const cachedSnippet = cacheSnippet(projectName, snippet.file, snippet);
      editor.current?.setModel(cachedSnippet.model);
      editor.current?.setPosition({ lineNumber: 2, column: 1 });
      setActiveFile(snippet.file);
      setEditorSnippet(cachedSnippet);
      setOutput(emptyOutput);

      closeSnippetManager('editor');
    });
  }

  function renameSnippet(oldFile: string, name: string) {
    return runExclusive(async () => {
      const snippet = await api.renameSnippet(projectName, oldFile, name);
      if (snippet.file === oldFile) return oldFile;

      const oldKey = snippetKey(projectName, oldFile);
      const newKey = snippetKey(projectName, snippet.file);
      const previousSnippet = snippetCache.current.get(oldKey);
      const renamingActiveFile = oldFile === activeFile;
      const viewState = renamingActiveFile ? editor.current?.saveViewState() : null;
      const draft = previousSnippet && hasUnsavedChanges(previousSnippet)
        ? previousSnippet.model.getValue()
        : undefined;

      // Monaco keys models by URI. Renaming the file needs a new model with the old draft.
      disposeCachedSnippet(oldKey);
      const renamedSnippet = cacheSnippet(projectName, snippet.file, snippet);
      const { model } = renamedSnippet;

      if (draft !== undefined && draft !== model.getValue()) {
        const edit = { range: model.getFullModelRange(), text: draft };
        model.pushEditOperations([], [edit], () => null);
        model.pushStackElement();
      }

      if (renamingActiveFile) {
        setActiveFile(snippet.file);
        setEditorSnippet(renamedSnippet);
        editor.current?.setModel(model);

        if (viewState) {
          editor.current?.restoreViewState(viewState);
        }
      }

      const nextFavorites = new Set(favorites);
      if (nextFavorites.delete(oldKey)) {
        nextFavorites.add(newKey);
        updateFavorites(nextFavorites);
      }

      const renamedFiles = files.map((file) => file === oldFile ? snippet.file : file);
      updateProjectFiles(renamedFiles);
      return snippet.file;
    });
  }

  function deleteSnippet(deletedFile: string) {
    return runExclusive(async () => {
      await api.deleteSnippet(projectName, deletedFile);

      const key = snippetKey(projectName, deletedFile);
      const nextFavorites = new Set(favorites);

      if (nextFavorites.delete(key)) {
        updateFavorites(nextFavorites);
      }

      disposeCachedSnippet(key);
      const remainingFiles = files.filter((file) => file !== deletedFile);
      updateProjectFiles(remainingFiles);

      if (deletedFile === activeFile) {
        await loadSnippet(projectName, remainingFiles[0] ?? '');
      }
    });
  }

  function openSnippetManager() {
    setFavoriteNotice('');
    setManagerOpen(true);
  }

  function closeSnippetManager(focusTarget: 'editor' | 'snippets-button' = 'snippets-button') {
    focusAfterManagerClose.current = focusTarget;
    setManagerOpen(false);
  }

  function restoreFocusAfterManagerCloses() {
    if (focusAfterManagerClose.current === 'editor') {
      editor.current?.focus();
    } else {
      snippetsButton.current?.focus();
    }

    focusAfterManagerClose.current = 'snippets-button';
  }

  function openSnippetFromManager(file: string) {
    closeSnippetManager('editor');

    if (file !== activeFile || !activeSnippet) {
      selectSnippet(file);
    }
  }

  function resizeWorkspace(share: number) {
    const boundedShare = Math.max(minimumEditorShare, Math.min(maximumEditorShare, Math.round(share)));
    setEditorShare(boundedShare);
  }

  function dragDivider(event: PointerEvent<HTMLDivElement>) {
    if (!event.currentTarget.hasPointerCapture(event.pointerId) || !workspace.current) return;

    const bounds = workspace.current.getBoundingClientRect();
    const dividerWidth = event.currentTarget.offsetWidth;
    const editorWidth = event.clientX - bounds.left - dividerWidth / 2;
    resizeWorkspace(editorWidth / (bounds.width - dividerWidth) * 100);
  }

  function resizeFromKeyboard(event: KeyboardEvent<HTMLDivElement>) {
    const sizesByKey: Record<string, number | undefined> = {
      ArrowLeft: editorShare - 4,
      ArrowRight: editorShare + 4,
      Home: minimumEditorShare,
      End: maximumEditorShare,
    };
    const share = sizesByKey[event.key];
    if (share === undefined) return;

    event.preventDefault();
    resizeWorkspace(share);
  }

  return (
    <div className={classes.shell}>
      <Group component="header" className={classes.toolbar} gap="lg" wrap="nowrap">
        <Title order={1} className={classes.wordmark}>
          <IconCode size={17} stroke={2.25} aria-hidden="true" />
          YAPP
        </Title>
        <NativeSelect
          aria-label="Project"
          leftSection={<IconFolder size={16} aria-hidden="true" />}
          className={classes.select}
          value={projectName}
          data={projectOptions}
          disabled={busy || !projects.length}
          onChange={(event) => selectProject(event.currentTarget.value)}
        />
      </Group>

      <Dock
        canRun={Boolean(activeSnippet) && !busy}
        canManage={Boolean(project) && !busy}
        running={output.tone === 'running'}
        snippetsButton={snippetsButton}
        onRun={() => runActiveSnippet()}
        onManage={openSnippetManager}
      />

      <main
        ref={workspace}
        className={classes.workspace}
        style={{
          '--editor-share': `${editorShare}fr`,
          '--output-share': `${100 - editorShare}fr`,
        } as CSSProperties}
      >
        <EditorPanel
          editor={editor}
          model={activeSnippet?.model ?? null}
          files={files}
          file={activeFile}
          busy={busy}
          dirty={dirty}
          onFileChange={selectSnippet}
          onEdit={() => setDirty(hasUnsavedChanges(activeSnippet))}
          onSave={saveActiveSnippet}
          onRun={runActiveSnippet}
        />
        <div
          className={classes.divider}
          role="separator"
          aria-label="Resize editor and output"
          aria-controls="snippet-editor"
          aria-orientation="vertical"
          aria-valuemin={minimumEditorShare}
          aria-valuemax={maximumEditorShare}
          aria-valuenow={editorShare}
          aria-valuetext={`Editor ${editorShare}%`}
          tabIndex={0}
          onPointerDown={(event) => {
            if (event.button !== 0) return;

            event.currentTarget.setPointerCapture(event.pointerId);
          }}
          onPointerMove={dragDivider}
          onKeyDown={resizeFromKeyboard}
        >
          <IconGripVertical size={16} aria-hidden="true" />
        </div>
        <OutputPanel output={output} onClear={() => setOutput(emptyOutput)} />
      </main>

      <Group component="footer" className={classes.statusBar} justify="space-between" wrap="nowrap" gap="md">
        <Text size="xs" truncate role="status">{phpStatus}</Text>
        <Group gap="sm" wrap="nowrap">
          <Text size="xs" className={classes.shortcutLabel}>Run code</Text>
          <Kbd title="Run the current block or snippet">{runShortcut}</Kbd>
        </Group>
      </Group>

      {project && (
        <SnippetManager
          key={projectName}
          opened={managerOpen}
          project={projectName}
          files={files}
          activeFile={activeFile}
          busy={busy}
          isFavorite={(file) => favorites.has(snippetKey(projectName, file))}
          isDirty={(file) => hasUnsavedChanges(snippetCache.current.get(snippetKey(projectName, file)))}
          getCachedCode={(file) => snippetCache.current.get(snippetKey(projectName, file))?.model.getValue()}
          onFavorite={toggleFavorite}
          notice={favoriteNotice}
          onClose={closeSnippetManager}
          onCloseFocus={restoreFocusAfterManagerCloses}
          onOpen={openSnippetFromManager}
          onCreate={createSnippet}
          onRename={renameSnippet}
          onDelete={deleteSnippet}
        />
      )}
    </div>
  );
}
