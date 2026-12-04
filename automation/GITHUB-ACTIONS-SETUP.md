# Daily Coding — GitHub Actions only

This version requires no Railway, Render, VPS, Docker host, approval server, or persistent external storage. GitHub Actions runs both the scheduled generator and the approval/archive workflow.

## Workflow

1. The scheduled GitHub Actions workflow runs daily at 08:30 Asia/Kolkata and fetches the LeetCode Daily Challenge. When you start the workflow manually, it selects a random free LeetCode problem that has not appeared in a previous Daily Coding issue.
2. It asks Gemini to generate a solution for the selected problem. Manual runs scan previous Daily Coding issues to avoid previously sent problem IDs.
3. It creates a GitHub issue containing the problem link, complete solution, approach, complexity, edge cases, and test cases.
4. It emails the same material to you through Gmail SMTP, with a link to that issue.
5. You test and submit the code yourself on LeetCode.
6. Only after LeetCode visibly shows **Accepted**, comment exactly `ACCEPTED` on the issue.
7. A second GitHub Actions workflow checks that the comment author is the repository owner, checks that the issue is not already archived, and archives the solution and README under `problems/leetcode/`.

The workflows never submit code to LeetCode or any other coding platform. AI-generated solutions are not guaranteed correct and must be tested by you.

## One-time GitHub setup

In the repository, open **Settings → Secrets and variables → Actions → New repository secret** and add:

- `GEMINI_API_KEY`: your Gemini API key.
- `EMAIL_USER`: the Gmail address used to send the email.
- `EMAIL_PASS`: a newly generated Gmail App Password. Do not put it in source code, issues, or chat.
- `EMAIL_TO`: destination email address (optional; defaults to `EMAIL_USER`).

The workflow uses GitHub's built-in `GITHUB_TOKEN`. Its permissions are declared in the workflow files; no separate GitHub personal access token is needed.

## Enable Actions

- Open **Settings → Actions → General** and ensure Actions are allowed for this repository.
- Open **Actions** and enable workflows if GitHub prompts you.
- The scheduled workflow is configured for 08:30 India time. GitHub scheduled events can be delayed during high load. **Run workflow** starts a random unseen free LeetCode problem instead of repeating that day's Daily Challenge.

## Approval safety

- Only the repository owner can trigger archival with the exact comment `ACCEPTED`.
- Opening or viewing an issue does not archive anything.
- The archival workflow does not submit to LeetCode.
- The generated issue includes a hidden machine-readable payload used by the archive workflow. Treat the issue as the canonical review record.
- The issue and its contents are public if the repository is public.

## Troubleshooting

Check **Actions → workflow run → job logs**. Common causes include missing secrets, Gemini API quota/errors, Gmail SMTP authentication, or LeetCode changing its GraphQL response.
