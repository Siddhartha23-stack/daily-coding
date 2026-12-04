# Daily Coding — GitHub Actions only

This version requires no Railway, Render, VPS, Docker host, approval server, or persistent external storage. GitHub Actions runs both the scheduled generator and the approval/archive workflow.

## Workflow

1. The scheduled GitHub Actions workflow runs daily at 08:30 Asia/Kolkata and fetches the LeetCode Daily Challenge. When you start the workflow manually, choose LeetCode or Codeforces; it selects a random problem not previously sent for that platform.
2. It asks Gemini to generate a solution for the selected problem. Manual runs scan previous Daily Coding issues using platform-qualified problem IDs to avoid repeats.
3. It runs automated validation when a supported test path is available, then creates a GitHub issue containing the platform, problem link, solution, approach, complexity, edge cases, test cases, and validation status.
4. It emails the same material to you through Gmail SMTP, with a link to that issue.
5. You test and submit the code yourself on LeetCode.
6. Only after LeetCode visibly shows **Accepted**, comment exactly `ACCEPTED` on the issue.
7. A second GitHub Actions workflow checks that the comment author is the repository owner, checks that the issue is not already archived, and archives the solution and README under `problems/<platform>/`.

The workflows never submit code to any coding platform. AI-generated solutions are not guaranteed correct and must be tested by you. Automated PASS means only that the available local tests passed; it is not an official Accepted verdict.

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
- The scheduled workflow is configured for 08:30 India time. GitHub scheduled events can be delayed during high load. **Run workflow** lets you choose LeetCode or Codeforces for a random unseen problem.

## Approval safety

- Only the repository owner can trigger archival with the exact comment `ACCEPTED`.
- Opening or viewing an issue does not archive anything.
- The archival workflow does not submit to LeetCode.
- The generated issue includes a hidden machine-readable payload used by the archive workflow. Treat the issue as the canonical review record.
- The issue and its contents are public if the repository is public.

## Troubleshooting

Check **Actions → workflow run → job logs**. Common causes include missing secrets, Gemini API quota/errors, Gmail SMTP authentication, or LeetCode changing its GraphQL response.


## Automated validation

- The current isolated runner supports Python only and uses a Docker container with no network access, memory/CPU limits, and a read-only source mount.
- Codeforces validation compares the generated program's output against public sample input/output pairs.
- LeetCode validation runs a Gemini-generated test harness if one is supplied.
- Other languages and platforms show **NOT RUN** until a matching safe test adapter is implemented.
- **PASS** is not equivalent to LeetCode/Codeforces Accepted. Always verify on the platform yourself.

## Supported manual platforms

- **LeetCode:** existing GraphQL daily/random problem fetching.
- **Codeforces:** public problemset API metadata plus public problem statement/sample extraction.
- **CodeChef, HackerRank, GeeksforGeeks:** not yet integrated. They are intentionally not selected until stable, permitted data sources and platform-specific statement/test adapters are implemented.
