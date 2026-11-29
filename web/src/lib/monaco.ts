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
    'editorLineNumber.foreground': '#7e988a',
    'editor.lineHighlightBackground': '#172a22',
    'editorIndentGuide.background1': '#2b4238',
    'editor.selectionBackground': '#285640',
    'editorCursor.foreground': '#80d6a6',
  },
});

export { monaco };
