<?php

function yappGetSnippetBlock(string $snippet, int $start, int $end): string
{
    $openingTag = '<?php ';
    $tokens = PhpToken::tokenize($openingTag . $snippet);
    $blockCode = substr($snippet, $start, $end - $start);
    $imports = [];
    $braceDepth = 0;

    foreach ($tokens as $index => $token) {
        if ($token->is([ord('{'), T_CURLY_OPEN, T_DOLLAR_OPEN_CURLY_BRACES])) {
            $braceDepth++;
        } elseif ($token->is(ord('}'))) {
            $braceDepth--;
        }

        if ($braceDepth !== 0 || !$token->is(T_USE)) {
            continue;
        }

        // Imports start with a name, `function`, or `const`. Closure captures start with `(`.
        $next = $index + 1;
        while (isset($tokens[$next]) && $tokens[$next]->isIgnorable()) {
            $next++;
        }
        if (!isset($tokens[$next]) || !$tokens[$next]->is([
            T_STRING, T_NAME_QUALIFIED, T_NAME_FULLY_QUALIFIED, T_FUNCTION, T_CONST,
        ])) {
            continue;
        }

        while (isset($tokens[$next]) && !$tokens[$next]->is([ord(';'), T_CLOSE_TAG, T_USE])) {
            $next++;
        }
        $terminator = $tokens[$next] ?? null;
        if (!$terminator || $terminator->is(T_USE)) {
            continue;
        }

        $importStart = $token->pos - strlen($openingTag);
        $importEnd = $terminator->pos - strlen($openingTag);
        if ($terminator->is(ord(';'))) {
            $importEnd++;
            $imports[] = substr($snippet, $importStart, $importEnd - $importStart);
        } else {
            $imports[] = substr($snippet, $importStart, $importEnd - $importStart) . "\n;";
        }

        // Preserve offsets while removing any import already covered by the block.
        $overlapStart = max($start, $importStart);
        $overlapEnd = min($end, $importEnd);
        if ($overlapStart < $overlapEnd) {
            $offset = $overlapStart - $start;
            $length = $overlapEnd - $overlapStart;
            $whitespace = preg_replace('/[^\r\n]/', ' ', substr($blockCode, $offset, $length));
            $blockCode = substr_replace($blockCode, $whitespace, $offset, $length);
        }
    }

    return implode("\n", $imports) . "\n" . $blockCode;
}
