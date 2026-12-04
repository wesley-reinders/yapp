import type { monaco } from './monaco';

const blockMarker = /^\/\/\?[ \t]*$/;

export function getSnippetBlockStarts(model: monaco.editor.ITextModel) {
  const starts: number[] = [];
  model.getLinesContent().forEach((line, index) => {
    if (blockMarker.test(line)) starts.push(index + 1);
  });

  if (starts.length && starts[0] !== 1) {
    starts.unshift(1);
  }

  return starts;
}

export function getSnippetBlockIndex(starts: number[], lineNumber: number) {
  const nextBlockIndex = starts.findIndex((start) => start > lineNumber);
  return nextBlockIndex === -1 ? starts.length - 1 : nextBlockIndex - 1;
}

export function getSnippetBlockRange(model: monaco.editor.ITextModel, lineNumber: number) {
  const starts = getSnippetBlockStarts(model);
  const blockIndex = getSnippetBlockIndex(starts, lineNumber);
  if (blockIndex < 0) return;

  const start = model.getOffsetAt({ lineNumber: starts[blockIndex], column: 1 });
  const nextBlock = starts[blockIndex + 1];
  const end = nextBlock
    ? model.getOffsetAt({ lineNumber: nextBlock, column: 1 })
    : model.getValueLength();

  return { start, end };
}
