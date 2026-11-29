# YAPP

**Yet Another PHP Playground**

YAPP is a local browser playground for trying Laravel queries, inspecting values, and running PHP snippets. Write PHP in Monaco on the left and see colorized output on the right.

## Run locally

```sh
bun install
bun run dev
```

Open the local URL printed by Vite. Select a project and use **Snippets** in the dock to create, rename, favorite, or delete snippets. Favorites appear first in the manager and snippet dropdown and are saved in your browser. Use **Save** to write changes to disk. Use **Play** in the dock or press Ctrl+Enter (Command+Enter on macOS) in the editor to run the current contents.

Run `bun run typecheck` and `bun run build` to check the project and build the frontend.

YAPP stores snippets in `projects/<project>/snippets/` and creates the folder when needed. PHP files in a project’s root still open. Saving one writes its updated contents to `snippets/`, where YAPP looks first.

Each project runs snippets in its configured Docker container with Laravel bootstrapped. Intelephense reads the local checkout so you get autocomplete for your app’s models and dependencies as you type.
