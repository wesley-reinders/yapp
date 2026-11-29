import { useEffect, useEffectEvent, useRef, type RefObject } from 'react';
import { Box, Button, Group, NativeSelect, Paper, Text, Title } from '@mantine/core';
import { IconDeviceFloppy } from '@tabler/icons-react';
import { monaco } from '../../../lib/monaco';
import { snippetName } from '../../../lib/snippets';
import { usePhpLanguageServer } from '../../../lib/use-php-language-server';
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
  onRun: () => void;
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
  const phpStatus = usePhpLanguageServer();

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

    return () => {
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
    ? files.map((name) => ({ value: name, label: snippetName(name) }))
    : [{ value: '', label: 'No snippets' }];

  return (
    <Paper component="section" className={panelClasses.panel} aria-labelledby="editor-title">
      <Group component="header" className={panelClasses.panelHeader} justify="space-between" gap="sm">
        <Title order={2} id="editor-title" size="sm">Editor</Title>
        <Group gap="sm" wrap="nowrap">
          <NativeSelect
            aria-label="Snippet"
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

      <Group component="footer" className={classes.panelFooter} justify="space-between" gap="sm">
        <Text size="xs" c="dimmed">PHP</Text>
        <Text size="xs" c="dimmed" role="status">{phpStatus}</Text>
      </Group>
    </Paper>
  );
}
