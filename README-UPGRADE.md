# Daily Coding automation upgrade (overlay)

This is a prepared overlay for `Siddhartha23-stack/daily-coding`. It is not pushed to GitHub because the connected GitHub integration denied branch creation. Apply these files to a local clone, test, then push a branch and open a PR.

## Changes

- Python 3 generation for LeetCode and Codeforces.
- OpenAI-compatible endpoint first (`AI_API_KEY`, `AI_BASE_URL`, `AI_MODEL`); Ollama fallback (`OLLAMA_BASE_URL`, `OLLAMA_MODEL`).
- Generator strips Python comments and rejects obvious placeholder output.
- `python -m py_compile` syntax validation.
- Generated drafts stay under `automation/problems/pending/` and are uploaded as a 14-day Actions artifact. Daily workflow performs no platform submission and no Git push.
- New `accept-solution.yml` requires a draft run ID, problem key, platform submission URL, and your explicit `confirm_accepted=yes`. It copies only the selected solution to `problems/` and commits/pushes it.
- Email script reads `EMAIL_USER`, `EMAIL_PASS`, and `EMAIL_TO` secrets; no credentials or recipient are hardcoded.

## Important limitations

The workflow cannot independently verify a platform verdict through a supported official submission API. The `Accepted` gate is an explicit user attestation: check the result page yourself, then dispatch the accepted workflow. The submission URL is recorded as audit metadata, not proof automatically fetched from the platform.

Ollama fallback is available when the script runs on a machine/self-hosted runner where the configured Ollama endpoint is reachable. A standard GitHub-hosted runner cannot reach your own PC's `127.0.0.1`; the hosted scheduled workflow uses the cloud endpoint. If the cloud provider fails there, the run fails safely and uploads no solution artifact.

Codeforces public problem metadata is available from its API, but the statement page may change or fail to parse. If generation fails, open the problem and use the local workflow with the statement supplied to the model; no push happens on failure.

## Apply

1. Download/extract this ZIP.
2. Copy the included `.github/` and `automation/` paths over the matching paths in a fresh clone of your repository. The included files are replacements except the new `accept-solution.yml` and `README-UPGRADE.md`.
3. Revoke the previously exposed Gmail App Password and generate a new one. Never reuse the exposed credential.
4. Add repository Actions secrets: `AI_API_KEY`, optional `AI_BASE_URL`, optional `AI_MODEL`, `EMAIL_USER`, `EMAIL_PASS`, and `EMAIL_TO`. Set `AI_API_KEY` to a compatible provider key. If using Ollama locally, install/run Ollama and pull the model named in `OLLAMA_MODEL`.
5. Run `npm ci` in `automation`, then `node src/main.js` locally to test draft generation.
6. Push to a new branch, inspect the workflow runs, then open a PR. Do not merge until both workflows and the email configuration have been tested.

## Use

- Daily Coding workflow: generates draft artifact only.
- Submit the displayed code manually on LeetCode/Codeforces.
- Check that the platform says **Accepted**.
- Run **Record Accepted Solution and Push** from Actions, enter the draft run ID, artifact subfolder `problem_key`, accepted submission URL, and select `yes` only after verifying the verdict.
- Email is sent after the accepted solution has been pushed.
