# Google Apps Script external scheduler setup

This is an independent trigger for the dedicated GitHub Actions workflow (`daily-coding-external.yml`), which selects a fresh unseen free LeetCode problem on each trigger. It does not submit solutions to LeetCode/Codeforces and does not bypass the explicit ACCEPTED archival gate.

## 1. Create a GitHub token
Create a fine-grained personal access token for the `Siddhartha23-stack/daily-coding` repository with **Actions: Read and write** permission. Keep the token private.

## 2. Create the Apps Script project
1. Open https://script.google.com/ and create a new project.
2. Copy the contents of `google-apps-script/daily-coding-scheduler.gs` into the editor.
3. In Project Settings, open Script Properties and add:
   - Property: `GITHUB_TOKEN`
   - Value: your GitHub token
4. Save the project.

## 3. Install the self-recovery trigger
1. Select `installDailyCodingTrigger` in the function selector.
2. Click Run and approve the requested Google permissions.
3. This installs a 15-minute watchdog trigger. It checks GitHub after 08:30 Asia/Kolkata and dispatches the workflow if today's run is missing or failed.
4. It waits if a run is queued/in progress, stops after any successful run that day, and limits accepted dispatches to 3 per day.
5. Run `triggerDailyCoding` manually once to test the GitHub API connection. Do not repeatedly run it while a workflow is queued or in progress.

## 4. Test it
Select `triggerDailyCoding` and click Run once. Check the GitHub Actions page:
https://github.com/Siddhartha23-stack/daily-coding/actions

A successful GitHub dispatch API request returns HTTP 204. Confirm a workflow run actually appears before considering setup complete.

## 5. Prevent duplicate schedulers
The repository's original GitHub cron in `.github/workflows/daily-coding.yml` is still enabled. For the new Apps Script watchdog to be the only daily scheduler, disable the `schedule` block in that workflow (keep `workflow_dispatch` enabled for manual runs) after confirming the external workflow works. Otherwise the GitHub cron can create a second, different daily challenge/email.

## Important
- The GitHub token is stored in Apps Script Script Properties; do not paste it into source code or commit it.
- Apps Script triggers are best-effort; the 15-minute watchdog reduces missed-run risk but is not an uptime or exact-time guarantee.
- The watchdog checks GitHub Actions status. It cannot prove SMTP email delivery or inbox placement.
- The 3-dispatch limit is per local calendar day and protects against runaway retries. If all attempts fail, inspect GitHub Actions and Apps Script Executions.
- If you rotate/revoke the GitHub token, update the Script Property.
- No solution is submitted to LeetCode/Codeforces automatically. Archival still requires your exact `ACCEPTED` issue comment.
