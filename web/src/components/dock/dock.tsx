import { Box, UnstyledButton } from '@mantine/core';
import { IconFiles, IconHelpCircle, IconPlayerPlay } from '@tabler/icons-react';
import { useState, type RefObject } from 'react';
import { HelperReference } from './helper-reference';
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
  const [helpOpened, setHelpOpened] = useState(false);

  return (
    <Box component="aside" className={classes.dock} aria-label="Playground actions">
      <UnstyledButton
        className={classes.dockAction}
        data-primary
        disabled={!canRun}
        onClick={onRun}
        aria-label={running ? 'Running PHP' : 'Run PHP'}
        title="Run the current block or snippet"
      >
        <IconPlayerPlay size={20} stroke={1.7} aria-hidden="true" />
        {running ? 'Running' : 'Run'}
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

      <UnstyledButton
        className={classes.dockAction}
        aria-haspopup="dialog"
        onClick={() => setHelpOpened(true)}
      >
        <IconHelpCircle size={20} stroke={1.7} aria-hidden="true" />
        Help
      </UnstyledButton>

      <HelperReference opened={helpOpened} onClose={() => setHelpOpened(false)} />
    </Box>
  );
}
