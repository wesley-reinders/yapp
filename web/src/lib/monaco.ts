import * as monaco from 'monaco-editor';
import EditorWorker from 'monaco-editor/editor/editor.worker.js?worker';
import { codeColors } from '../theme';

globalThis.MonacoEnvironment = { getWorker: () => new EditorWorker() };

monaco.editor.defineTheme('yapp-dark', {
  base: 'vs-dark',
  inherit: true,
  rules: [],
  colors: {
    'editor.background': codeColors.background,
    'editor.foreground': codeColors.foreground,
    'editorLineNumber.foreground': '#9398b0',
    'editor.lineHighlightBackground': '#2b2d47',
    'editorIndentGuide.background1': '#3b435c',
    'editor.selectionBackground': '#484274',
    'editorCursor.foreground': '#c3b4fa',
    'editorCodeLens.foreground': '#c3b4fa',
  },
});

export { monaco };
