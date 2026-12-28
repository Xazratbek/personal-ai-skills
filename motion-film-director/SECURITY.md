# Security notes

This skill was written after a review of public motion graphics skills for coding agents, mainly [mattypark/Motion-graphics-skill](https://github.com/mattypark/Motion-graphics-skill) at commit `5db5896`, read as text on 2026-12-28. That repository has no license file, so none of its text, code or images are copied here. This is an independent implementation with a smaller purpose. The findings describe that commit only, and later versions may differ.

| Common pattern | Risk | Handling here |
|---|---|---|
| MCP servers started with `npx -y` or `@latest` | Any new release of a package runs with the user's keys | No MCP servers and no packages. The scripts use Node and FFmpeg only |
| Keys in `-e KEY=value`, config files or `?key=` addresses | Keys reach process lists, shell history, proxies and logs | Keys travel only in a request header or body, from one module |
| `.env` loaded with the shell | A value such as `$(command)` is executed | Parsed as text, covered by a test |
| `.env` created with default permissions | Other local users can read it | Refuses to run unless the mode is 600 |
| A logged-in browser that collects references by itself | Web text can steer an agent that holds live sessions | No browsing. Web text is treated as data |
| Full-size originals taken from picture boards and streams | Copyright and terms violations in paid work | Licensed libraries only, an allowed license list and a credits file |
| Downloads from any address with redirects and no size limit | Requests can be steered to internal addresses | Named HTTPS hosts, checked redirects, limits on size and time |
| Output written wherever the agent chooses | Files outside the project can be replaced | Output stays inside the project and never overwrites |

## Check it yourself

```sh
node --test tests/*.test.mjs     # in the skill folder, uses a throwaway project
node scripts/check.mjs           # in your project, also checks .env, tracked files and Git history
```

The gate checks code patterns, contacted hosts, file permissions, and that no key from `.env` appears in tracked files or Git history. It never prints a value. It cannot prove that a model follows written rules. Replace any key that has ever been pasted into a chat.
