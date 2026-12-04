# Daily Coding approval service

## Workflow

1. GitHub Actions runs in the cloud at 08:30 Asia/Kolkata (or manually).
2. It fetches the LeetCode Daily Challenge and asks Gemini to generate a solution.
3. The solution, explanation, complexity, edge cases, and test cases are sent to the approval service.
4. The service emails the complete solution and a one-time review link.
5. Opening the link only displays a confirmation page. It does not archive anything.
6. Only a POST after the user checks the confirmation that LeetCode shows **Accepted** archives the solution and README to this repository.
7. No code is ever submitted automatically to LeetCode or another coding platform.

## Deploy the approval service

Deploy the `automation/` directory as a Docker service on a host that supports persistent storage and HTTPS.

- Build from `automation/Dockerfile`.
- Expose port `3000`.
- Mount a persistent volume at `/data`.
- Set the environment variables from `.env.example`.
- Set `PUBLIC_BASE_URL` to the public HTTPS service URL.
- Generate a long random `APPROVAL_API_SECRET` and use the same value in the GitHub Actions secret.
- Set `EMAIL_USER`, `EMAIL_PASS`, and optionally `EMAIL_TO`. Use a newly generated Gmail App Password; never commit it.
- Create a GitHub fine-grained personal access token restricted to this repository with **Contents: Read and write**. Put it only in the service's `GITHUB_TOKEN` environment variable.

## GitHub Actions secrets

In repository Settings → Secrets and variables → Actions, create:

- `GEMINI_API_KEY`: your Gemini API key.
- `APPROVAL_SERVICE_URL`: public HTTPS URL of the deployed service.
- `APPROVAL_API_SECRET`: same value configured on the approval service.

## Health check

After deployment, open `https://YOUR-SERVICE/health`. It should return `ok`.

## Current scope and limitations

- This first cloud workflow supports the LeetCode Daily Challenge only. Codeforces is deliberately disabled until a reliable full problem-statement fetcher is implemented.
- The AI-generated solution is not guaranteed correct. Test it yourself on LeetCode before confirming Accepted.
- The approval service must use a persistent volume at `/data`; ephemeral storage can lose pending approvals after a restart.
- The review link is a bearer secret. Keep it private.
- This service does not automate submissions or inspect LeetCode verdicts; the user supplies the Accepted confirmation.
