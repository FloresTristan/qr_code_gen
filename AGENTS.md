# Bug fixes

When the user reports a bug or you discover a concrete problem in this repository, follow this workflow without waiting for a separate request at each step.

1. Search GitHub issues for the same symptoms and cause. Update a matching open issue or create a new issue before editing code. Use the sections in .github/ISSUE_TEMPLATE/bug.md even when filing via the CLI. Include plausible solutions, their tradeoffs and a recommended approach. Distinguish reports from confirmed findings.
2. Start investigating immediately. Reproduce the problem where possible and record the result. Work on a dedicated branch such as fix/42-short-description based on current main. Preserve unrelated work.
3. Add a regression check when practical, implement the fix and run npm test with port 5173 free. Include applicable platform checks and document any gaps.
4. Review the diff, commit only related changes and push the branch. Open a pull request against main using .github/pull_request_template.md and include Closes #42 with the actual issue number. Update an existing PR for the same fix if one exists. Leave merging to the reviewer unless explicitly requested.
5. Report the issue link, commit, PR link and verification results.

Keep secrets, real submitted URLs and personal details out of public reports. Use synthetic examples. Report sensitive vulnerabilities privately.

If GitHub access is blocked, draft the missing issue or PR locally, continue safe work and report what remains unpublished. Check for duplicates before retrying.
