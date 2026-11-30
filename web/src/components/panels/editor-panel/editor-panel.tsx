import { useEffect, useEffectEvent, useRef, type RefObject } from 'react';
import { Box, Button, Group, NativeSelect, Text, Title } from '@mantine/core';
import { IconDeviceFloppy, IconFileCode } from '@tabler/icons-react';
import { monaco } from '../../../lib/monaco';
import { getSnippetBlockStarts } from '../../../lib/snippet-blocks';
import panelClasses from '../panels.module.css';
import classes from './editor-panel.module.css';

interface EditorPanelProps {
  editor: RefObject<monaco.editor.IStandaloneCodeEditor | null>;
  model: monaco.editor.ITextModel | null;
  files: string[];
  file: string;
  busy: boolean;
  dirty: boolean;
  onFileChange: (file: string) => void;
  onEdit: () => void;
  onSave: () => void;
  onRun: (blockLine?: number) => void;
}

export function EditorPanel({
  editor,
  model,
  files,
  file,
  busy,
  dirty,
  onFileChange,
  onEdit,
  onSave,
  onRun,
}: EditorPanelProps) {
  const host = useRef<HTMLDivElement>(null);
  const run = useEffectEvent(onRun);
  const edit = useEffectEvent(onEdit);

  useEffect(() => {
    if (!host.current) return;

    const instance = monaco.editor.create(host.current, {
      model: null,
      theme: 'yapp-dark',
      automaticLayout: true,
      ariaLabel: 'PHP snippet editor',
      fontFamily: 'Menlo, Consolas, monospace',
      fontSize: 14,
      lineHeight: 24,
      minimap: { enabled: false },
      padding: { top: 14 },
      scrollBeyondLastLine: false,
      tabSize: 4,
    });

    editor.current = instance;
    const contentListener = instance.onDidChangeModelContent(() => edit());
    instance.addCommand(monaco.KeyMod.CtrlCmd | monaco.KeyCode.Enter, () => run());
    const runBlockCommand = monaco.editor.registerCommand('yapp.runSnippetBlock', (_accessor, model, lineNumber) => {
      if (instance.getModel() === model) run(lineNumber);
    });
    const codeLenses = monaco.languages.registerCodeLensProvider('php', {
      provideCodeLenses(model) {
        if (instance.getModel() !== model) return { lenses: [] };

        const lenses = getSnippetBlockStarts(model).map((lineNumber) => ({
          range: new monaco.Range(lineNumber, 1, lineNumber, 1),
          command: {
            id: 'yapp.runSnippetBlock',
            title: 'Run block',
            arguments: [model, lineNumber],
          },
        }));

        return { lenses };
      },
    });

    return () => {
      codeLenses.dispose();
      runBlockCommand.dispose();
      contentListener.dispose();
      instance.dispose();
      editor.current = null;
    };
  }, [editor]);

  useEffect(() => {
    const instance = editor.current;

    if (instance && instance.getModel() !== model) {
      instance.setModel(model);
    }
  }, [editor, model]);

  const snippetOptions = files.length
    ? files.map((name) => ({ value: name, label: name }))
    : [{ value: '', label: 'No snippets' }];

  return (
    <section id="snippet-editor" className={panelClasses.panel} aria-labelledby="editor-title">
      <Group component="header" className={panelClasses.panelHeader} justify="space-between" gap="sm">
        <Title order={2} id="editor-title" size="sm">Editor</Title>
        <Group gap="sm" wrap="nowrap">
          {dirty && <Text size="xs" c="dimmed" className={classes.unsaved}>Unsaved</Text>}
          <NativeSelect
            aria-label="Snippet"
            leftSection={<IconFileCode size={15} aria-hidden="true" />}
            className={classes.select}
            value={file}
            data={snippetOptions}
            disabled={busy || !files.length}
            onChange={(event) => onFileChange(event.currentTarget.value)}
          />
          <Button
            variant="default"
            size="xs"
            leftSection={<IconDeviceFloppy size={16} aria-hidden="true" />}
            disabled={busy || !dirty}
            onClick={onSave}
          >
            Save
          </Button>
        </Group>
      </Group>

      <Box className={classes.editorSurface} ref={host} />

    </section>
  );
}
