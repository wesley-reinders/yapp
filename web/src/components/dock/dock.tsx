import { Box, Stack, ThemeIcon, UnstyledButton } from '@mantine/core';
import { IconCode, IconFiles, IconPlayerPlay, IconSettings } from '@tabler/icons-react';
import type { RefObject } from 'react';
import classes from './dock.module.css';

interface DockProps {
  canRun: boolean;
  canManage: boolean;
  running: boolean;
  snippetsButton: RefObject<HTMLButtonElement | null>;
  onRun: () => void;
  onManage: () => void;
}

export function Dock({ canRun, canManage, running, snippetsButton, onRun, onManage }: DockProps) {
  return (
    <Box component="aside" className={classes.dock} aria-label="Playground actions">
      <Stack align="stretch" gap="sm" h="100%">
        <ThemeIcon size={36} variant="light" mx="auto" my="xs">
          <IconCode size={21} stroke={1.7} aria-hidden="true" />
        </ThemeIcon>

        <UnstyledButton
          className={classes.dockAction}
          data-primary
          disabled={!canRun}
          onClick={onRun}
          aria-label="Run snippet"
          title="Run snippet"
        >
          <IconPlayerPlay size={20} stroke={1.7} aria-hidden="true" />
          {running ? 'Running' : 'Play'}
        </UnstyledButton>

        <UnstyledButton
          ref={snippetsButton}
          className={classes.dockAction}
          disabled={!canManage}
          onClick={onManage}
          aria-haspopup="dialog"
        >
          <IconFiles size={20} stroke={1.7} aria-hidden="true" />
          Snippets
        </UnstyledButton>

        <UnstyledButton className={classes.dockAction} mt="auto" disabled>
          <IconSettings size={20} stroke={1.7} aria-hidden="true" />
          Settings
        </UnstyledButton>
      </Stack>
    </Box>
  );
}
