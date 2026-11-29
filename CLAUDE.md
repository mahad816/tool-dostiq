@AGENTS.md

# How to work here

## Start and end of a session
- Start: read `docs/STATUS.md` (if present), then `git status` and `git log -5`. Git wins if they disagree.
- End, or after a meaningful step: update `docs/STATUS.md`.

## Learning
The user does not need to type the code but must understand it. Before building: agree the logic together (input, steps, output, what can fail). After building: trace one real input through the code, then ask the user to explain it back.

## Loop
Understand, plan with acceptance criteria, branch, build small, verify by running the real thing, review the diff, explain, pull request, green CI.
Commit, push and pull request only when the user asks; until then list GitHub CI as pending.
Ask the user one question at a time. Check browser changes in a real browser with made-up media and text only.
Tiny fixes skip the written plan. Bugs: reproduce with a failing test first.
If a mistake repeats: prevent it in the design; else add a lint rule or test; only then add a written rule here.

## When instructions disagree
1. Safety, privacy and spending limits. 2. The user's current request. 3. This project's rules. 4. Workflow skills. 5. Style skills.
A "write less code" rule (such as Ponytail) never removes required tests, validation, error handling or security. Where it allows "one small test", this project still needs tests for changed behaviour and a regression test for each fix.

## Limits
- Ask before spending money, pushing, deploying, deleting, or sending project data to an outside service.
- Never read or print `.env` or credentials. Never commit secrets or private data.
- Report only checks that were really run.
