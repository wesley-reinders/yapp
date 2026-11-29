<?php

function dump_json(mixed $value): void
{
    echo json_encode($value, JSON_PRETTY_PRINT | JSON_THROW_ON_ERROR), PHP_EOL;
}

function dump_json_rows(array $rows): void
{
    dump_json([
        'count' => count($rows),
        'rows' => $rows,
    ]);
}

function dump_preview(array|\Illuminate\Support\Collection $rows, int $limit = 10): void
{
    if ($limit < 0) {
        throw new \ValueError('The preview limit must be zero or greater.');
    }

    $items = $rows instanceof \Illuminate\Support\Collection ? $rows->all() : $rows;
    $preview = array_slice($items, 0, $limit, true);

    dump_json([
        'count' => count($items),
        'shown' => count($preview),
        'rows' => $preview,
    ]);
}

function dump_sql(\Illuminate\Database\Eloquent\Builder|\Illuminate\Database\Query\Builder $query): void
{
    $builder = clone ($query instanceof \Illuminate\Database\Eloquent\Builder ? $query->toBase() : $query);

    dump_json([
        'sql' => $builder->toSql(),
        'bindings' => $builder->getBindings(),
    ]);
}
