import { useEffect, useRef } from 'react';
import { Badge, Box, Button, Group, Paper, Text, Title } from '@mantine/core';
import AnsiToHtml from 'ansi-to-html';
import { codeColors } from '../../../theme';
import panelClasses from '../panels.module.css';
import classes from './output-panel.module.css';

export interface Output {
  status: string;
  tone?: 'success' | 'error' | 'running';
  text?: string;
  message?: string;
}

interface OutputPanelProps {
  output: Output;
  onClear: () => void;
}

const statusColors = { success: 'fern', error: 'red', running: 'yellow' };

export function OutputPanel({ output, onClear }: OutputPanelProps) {
  const outputSurface = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (outputSurface.current) {
      outputSurface.current.scrollTop = 0;
    }
  }, [output]);

  const statusColor = output.tone ? statusColors[output.tone] : 'gray';
  const emptyMessage = output.text === ''
    ? 'The snippet produced no output.'
    : 'Run a snippet to see its output here.';

  let outputHtml: string | undefined;

  if (output.text) {
    // Escape PHP output before adding ANSI color markup.
    const converter = new AnsiToHtml({ escapeXML: true, fg: codeColors.foreground, bg: codeColors.background });
    outputHtml = converter.toHtml(output.text);
  }

  return (
    <Paper component="section" className={panelClasses.panel} aria-labelledby="output-title">
      <Group component="header" className={panelClasses.panelHeader} justify="space-between" gap="sm">
        <Title order={2} id="output-title" size="sm">Output</Title>
        <Group gap="sm">
          <Badge
            variant="light"
            color={statusColor}
            c={output.tone ? undefined : 'var(--mantine-color-text)'}
            tt="none"
            role="status"
          >
            {output.status}
          </Badge>
          <Button variant="default" size="xs" disabled={output.text === undefined} onClick={onClear}>
            Clear
          </Button>
        </Group>
      </Group>
      <Box className={classes.outputSurface} ref={outputSurface} tabIndex={0} aria-label="PHP output">
        {outputHtml !== undefined ? (
          <pre dangerouslySetInnerHTML={{ __html: outputHtml }} />
        ) : (
          <Text size="sm" c="gray.5">{output.message ?? emptyMessage}</Text>
        )}
      </Box>
    </Paper>
  );
}
