import { useEffect, useId, useState, type SubmitEvent } from 'react';
import { ActionIcon, Button, Group, Modal, Stack, Text, TextInput, UnstyledButton } from '@mantine/core';
import { IconCode, IconFilePlus, IconStar, IconStarFilled } from '@tabler/icons-react';
import { api, snippetKey } from '../../lib/api';
import { snippetName } from '../../lib/snippets';
import classes from './snippet-manager.module.css';

interface CreateSnippetAction {
  kind: 'create';
}

interface ExistingSnippetAction {
  kind: 'rename' | 'delete';
  file: string;
}

interface SnippetManagerProps {
  opened: boolean;
  project: string;
  files: string[];
  activeFile: string;
  busy: boolean;
  isFavorite: (file: string) => boolean;
  isDirty: (file: string) => boolean;
  getCachedCode: (file: string) => string | undefined;
  onFavorite: (file: string) => void;
  onOpen: (file: string) => void;
  onClose: () => void;
  onCloseFocus: () => void;
  onCreate: (name: string) => Promise<void>;
  onRename: (file: string, name: string) => Promise<string | undefined>;
  onDelete: (file: string) => Promise<void>;
  notice: string;
}

const actionTitles = {
  create: 'New snippet',
  rename: 'Rename snippet',
  delete: 'Delete snippet',
};

type PreviewContent = { code: string } | { error: string };

function SnippetSourcePreview({ project, file, cachedCode }: {
  project: string;
  file: string;
  cachedCode: string | undefined;
}) {
  const [content, setContent] = useState<PreviewContent>();
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (cachedCode !== undefined) return;

    const controller = new AbortController();

    void api.readSnippet(project, file, controller.signal).then(
      ({ code }) => {
        if (!controller.signal.aborted) setContent({ code });
      },
      (error: unknown) => {
        if (controller.signal.aborted) return;

        const message = error instanceof Error ? error.message : 'Request failed.';
        setContent({ error: message });
      },
    );

    return () => controller.abort();
  }, [attempt, cachedCode, file, project]);

  const preview = cachedCode === undefined ? content : { code: cachedCode };

  function retryPreview() {
    setContent(undefined);
    setAttempt((previous) => previous + 1);
  }

  if (!preview) {
    return <Text className={classes.previewMessage} size="sm" role="status">Loading preview…</Text>;
  }

  if ('error' in preview) {
    return (
      <Stack className={classes.previewMessage} align="flex-start" gap="md">
        <Text size="sm" role="alert">Couldn’t load the preview. {preview.error}</Text>
        <Button size="xs" variant="default" onClick={retryPreview}>
          Retry preview
        </Button>
      </Stack>
    );
  }

  if (!preview.code) {
    return <Text className={classes.previewMessage} size="sm">This snippet is empty.</Text>;
  }

  const code = preview.code.replace(/\r\n?/g, '\n');
  const lineCount = code.split('\n').length;
  const lineNumbers = Array.from({ length: lineCount }, (_, index) => index + 1).join('\n');

  return (
    <div className={classes.source} tabIndex={0} role="region" aria-label={`Source for ${file}`}>
      <pre className={classes.lineNumbers} aria-hidden="true">{lineNumbers}</pre>
      <pre><code>{code}</code></pre>
    </div>
  );
}

export function SnippetManager(props: SnippetManagerProps) {
  const [action, setAction] = useState<CreateSnippetAction | ExistingSnippetAction>();
  const [error, setError] = useState('');
  const [selectedFile, setSelectedFile] = useState('');
  const previewId = useId();

  const { project, files, activeFile, busy, notice } = props;
  const previewFile = [selectedFile, activeFile].find((file) => files.includes(file)) ?? files[0];
  const actionFile = action && action.kind !== 'create' ? action.file : undefined;
  const actionName = actionFile ? snippetName(actionFile) : '';
  const deleting = action?.kind === 'delete';
  const actionTitle = action ? actionTitles[action.kind] : 'Snippet manager';

  let description = project;

  if (action?.kind === 'delete') {
    const unsavedEdits = props.isDirty(action.file) ? ' and its unsaved edits' : '';
    description = `“${actionName}”${unsavedEdits} will be deleted permanently.`;
  }

  function selectAction(nextAction?: CreateSnippetAction | ExistingSnippetAction) {
    setError('');
    setAction(nextAction);
  }

  function closeModal() {
    if (busy) return;

    if (action) {
      selectAction();
      return;
    }

    props.onClose();
  }

  async function submitAction(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!action || busy) return;

    const formData = new FormData(event.currentTarget);
    const enteredName = String(formData.get('name') ?? '');
    setError('');

    try {
      switch (action.kind) {
        case 'create':
          await props.onCreate(enteredName);
          break;
        case 'rename': {
          const renamedFile = await props.onRename(action.file, enteredName);
          if (renamedFile) setSelectedFile(renamedFile);
          break;
        }
        case 'delete':
          await props.onDelete(action.file);
          setSelectedFile('');
          break;
      }

      selectAction();
    } catch (error) {
      setError(error instanceof Error ? error.message : 'Request failed.');
    }
  }

  return (
    <Modal
      opened={props.opened}
      title={deleting ? `${actionTitle}?` : actionTitle}
      size={action ? 'lg' : '56rem'}
      withCloseButton={!busy}
      closeButtonProps={{ 'aria-label': 'Close' }}
      closeOnEscape={!busy}
      closeOnClickOutside={!busy}
      returnFocus={false}
      onExitTransitionEnd={() => {
        setSelectedFile('');
        props.onCloseFocus();
      }}
      onClose={closeModal}
    >
      <Stack gap="lg">
        {action && <Text size="sm" c="dimmed">{description}</Text>}

        {action ? (
          <form onSubmit={submitAction}>
            <Stack gap="lg">
              {!deleting && (
                <TextInput
                  label="Snippet name"
                  name="name"
                  defaultValue={actionName}
                  placeholder="example"
                  required
                  readOnly={busy}
                  autoFocus
                  onFocus={(event) => event.currentTarget.select()}
                />
              )}

              {error && <Text size="sm" c="var(--mantine-color-red-text)" role="alert">{error}</Text>}

              <Group justify="flex-end" gap="sm">
                <Button
                  type="button"
                  variant="default"
                  disabled={busy}
                  autoFocus={deleting}
                  onClick={() => selectAction()}
                >
                  Cancel
                </Button>
                <Button loading={busy} type="submit" color={deleting ? 'red.8' : undefined}>
                  {action.kind === 'create' ? 'Create snippet' : actionTitle}
                </Button>
              </Group>
            </Stack>
          </form>
        ) : (
          <>
            <Group justify="space-between" gap="md">
              <Text size="sm" c="dimmed" className={classes.project}>{project}</Text>
              <Button
                leftSection={<IconFilePlus size={16} aria-hidden="true" />}
                variant="light"
                disabled={busy}
                onClick={() => selectAction({ kind: 'create' })}
              >
                New snippet
              </Button>
            </Group>

            {previewFile ? (
              <div className={classes.browser}>
                <ul className={classes.snippets} aria-label="Snippets" role="list">
                  {files.map((file) => {
                    const label = snippetName(file);
                    const isFavorite = props.isFavorite(file);
                    const isActiveFile = file === activeFile;
                    const isSelected = file === previewFile;
                    const FavoriteIcon = isFavorite ? IconStarFilled : IconStar;

                    return (
                      <li className={classes.row} data-selected={isSelected || undefined} key={file}>
                        <UnstyledButton
                          className={classes.select}
                          aria-controls={previewId}
                          aria-pressed={isSelected}
                          aria-label={`Preview ${label}${isActiveFile ? ', currently in editor' : ''}`}
                          disabled={busy}
                          onClick={() => setSelectedFile(file)}
                        >
                          <IconCode size={16} aria-hidden="true" />
                          <Text component="span" truncate size="sm" fw={500} title={label}>{label}</Text>
                        </UnstyledButton>

                        <ActionIcon
                          color={isFavorite ? 'yellow' : 'var(--mantine-color-dimmed)'}
                          size="md"
                          aria-label={`Favorite ${label}`}
                          aria-pressed={isFavorite}
                          disabled={busy}
                          onClick={() => props.onFavorite(file)}
                        >
                          <FavoriteIcon size={16} aria-hidden="true" />
                        </ActionIcon>
                      </li>
                    );
                  })}
                </ul>

                <section id={previewId} className={classes.preview} aria-label="Snippet preview">
                  <div className={classes.previewHeader}>
                    <Text component="h2" size="sm" fw={600} className={classes.fileName}>{previewFile}</Text>
                    <Text size="xs" c="dimmed">
                      {props.isDirty(previewFile) ? 'Unsaved edits' : 'Source preview'}
                    </Text>
                  </div>

                  {props.opened && (
                    <SnippetSourcePreview
                      key={snippetKey(project, previewFile)}
                      project={project}
                      file={previewFile}
                      cachedCode={props.getCachedCode(previewFile)}
                    />
                  )}

                  <Group className={classes.previewActions} justify="space-between" gap="xs">
                    <Group gap="xs">
                      <Button
                        variant="subtle"
                        size="xs"
                        disabled={busy}
                        onClick={() => selectAction({ kind: 'rename', file: previewFile })}
                      >
                        Rename
                      </Button>
                      <Button
                        variant="subtle"
                        color="red"
                        size="xs"
                        disabled={busy}
                        onClick={() => selectAction({ kind: 'delete', file: previewFile })}
                      >
                        Delete
                      </Button>
                    </Group>
                    <Button size="xs" disabled={busy} onClick={() => props.onOpen(previewFile)}>
                      Open in editor
                    </Button>
                  </Group>
                </section>
              </div>
            ) : (
              <Text className={classes.empty} size="sm" c="dimmed">
                Create a snippet to start writing PHP in this project.
              </Text>
            )}

            {notice && <Text size="sm" c="dimmed" role="status">{notice}</Text>}
          </>
        )}
      </Stack>
    </Modal>
  );
}
