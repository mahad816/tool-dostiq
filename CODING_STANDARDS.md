# Coding standards

- Keep it simple (KISS). Build what is needed now.
- One source for each rule or piece of knowledge (DRY). Do not merge code only because it looks similar; wait until the shared idea is clear.
- Reuse existing code, then the standard library, then installed packages, before adding a dependency.
- Validate input where it enters the system. Handle errors that could lose data.
- Never remove validation, security, error handling or tests to shorten code.
- New behaviour has a test. Each bug fix has a regression test. Test behaviour, not internals.
- Fix the root cause. Never weaken a check to get green.
- No unrelated edits in a change.
