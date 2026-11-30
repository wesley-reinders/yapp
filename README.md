# YAPP

**Yet Another PHP Playground**

YAPP is a local browser playground for trying Laravel queries, inspecting values, and running PHP snippets. Write PHP in Monaco on the left and see colorized output on the right.

## Run locally

```sh
bun install
bun run dev
```

Open the local URL printed by Vite. Select a project and use **Snippets** in the dock to create, rename, favorite, or delete snippets. Favorites appear first in the manager and snippet dropdown and are saved in your browser. Use **Save** to write changes to disk. Use **Play** in the dock or press Ctrl+Enter (Command+Enter on macOS) in the editor to run the current contents.

Start a code block with `// %%` at the beginning of a line. Add a title after it if you like, for example `// %% Inspect customers`. Click **Run block** above a block to run it directly, or place the cursor inside it and use the regular Run action. Code above the first marker forms its own block. Each block runs with the snippet’s `use` imports. A snippet without markers runs in full.

Run `bun run typecheck` and `bun run build` to check the project and build the frontend.

YAPP stores snippets in `projects/<project>/snippets/` and creates the folder when needed. PHP files in a project’s root still open. Saving one writes its updated contents to `snippets/`, where YAPP looks first.

Each project runs snippets in its configured Docker container with Laravel bootstrapped. Intelephense reads the local checkout so you get autocomplete for your app’s models and dependencies as you type.

## Snippet helpers

Every snippet can call these helpers from `helpers.php`.

| Call | Output |
| --- | --- |
| `dump_json($value)` | Any JSON-serializable value as formatted JSON. |
| `dump_json_rows($rows)` | The count and contents of an array. |
| `dump_preview($rows, 5)` | The total count, the number shown, and the first five entries of an array or Laravel collection. The default is ten entries. |
| `dump_sql(User::query()->where('id', 42))` | The compiled SQL and bindings for an Eloquent or query builder. The helper leaves the query unexecuted. |
