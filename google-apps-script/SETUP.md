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

## 3. Install the daily trigger
1. Select `installDailyCodingTrigger` in the function selector.
2. Click Run and approve the requested Google permissions.
3. Apps Script installs a daily trigger in the Asia/Kolkata time zone, around 08:30 AM. Google time-driven triggers can run within a time window; they are not guaranteed to fire at the exact minute.

## 4. Test it
Select `triggerDailyCoding` and click Run once. Check the GitHub Actions page:
https://github.com/Siddhartha23-stack/daily-coding/actions

A successful GitHub dispatch API request returns HTTP 204. Confirm a workflow run actually appears before considering setup complete.

## 5. Avoid duplicate daily runs
The repository's existing GitHub cron remains enabled as a backup. Until date-based idempotency is implemented and tested, both triggers can potentially start a daily run. Do not install/enable the external trigger for production use until duplicate protection is in place, or disable the GitHub schedule after validating the external trigger.

## Important
- The GitHub token is stored in Apps Script Script Properties; do not paste it into source code or commit it.
- Apps Script triggers are best-effort and may run slightly before/after 08:30.
- If you rotate/revoke the GitHub token, update the Script Property.
- The external scheduler only dispatches the workflow. The separate monitor checks whether the dedicated workflow started and whether its GitHub run succeeded or failed. SMTP acceptance is not proof that the message reached the inbox.
