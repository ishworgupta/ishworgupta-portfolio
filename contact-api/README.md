# Portfolio contact form backend

This backend verifies a visitor's email on the server before accepting a contact message.

## What it does

1. Visitor enters name and email.
2. Apps Script sends a 6-digit code to that email.
3. Visitor enters the code. The server checks it, with a 10-minute expiry and five-attempt limit.
4. After successful verification, the visitor sends the subject and message.
5. The message is delivered to `guptaishwor949@gmail.com`, and a confirmation is sent to the visitor.

The code is stored in Apps Script CacheService. A new code can be requested once per minute. The verification token expires after 10 minutes and can be used once.

## Step A: Set up Google Apps Script

Use the personal Google account `guptaishwor949@gmail.com`.

1. Open https://script.google.com/ and create a project named **Portfolio Contact Backend**.
2. Open the repository file [Code.gs](./Code.gs), copy all its contents, and replace the starter code in Apps Script.
3. In Apps Script, open **Project Settings** (gear icon).
4. Enable **Show "appsscript.json" manifest file in editor**.
5. Return to the editor. Open `appsscript.json`, replace its contents with the repository file [appsscript.json](./appsscript.json), and save.
6. Save all files.
7. In the function selector, choose `testMailPermission` and click **Run**. Approve the Google permission request after checking that the script is the code from this repository. This sends one test email to your own address, `guptaishwor949@gmail.com`.
8. Confirm that the test email arrives. If the function fails, open **Executions** in Apps Script and inspect the error.
9. Select **Deploy → Manage deployments**. Edit the existing Web App deployment, choose **New version**, and deploy it. (Editing the source code alone does not update an already deployed version.)
10. Set **Execute as** to **Me**.
11. Set **Who has access** to **Anyone**, if Google offers that option.
12. Select **Deploy**. When Google asks for permission, review the requested permission. This script requests permission to send email only; it does not read your Gmail inbox.
13. If Google shows **Google hasn't verified this app**, proceed only after confirming the project contains the code from this repository. Then review and allow the email-sending permission.
14. Copy the Web app URL ending in `/exec`. Keep it private.

If **Anyone** is unavailable or Google blocks deployment, do not try to bypass an organisation's policy. Send the exact error text or a screenshot so the deployment setting can be diagnosed.

## Step B: Set up the Cloudflare Worker

The Worker has already been deployed to your connected Cloudflare account.

- Worker name: `ishwor-portfolio-contact-api`
- Worker URL: `https://ishwor-portfolio-contact-api.guptaishwor949.workers.dev`
- The Apps Script URL is stored in the Worker as the secret `GAS_WEB_APP_URL`. Do not add it to frontend JavaScript or publish it in the repository.
- The Worker allows requests from `https://ishworgupta.com.np` and `https://www.ishworgupta.com.np`.

## Step C: Connect the website

The portfolio frontend has been updated to remove EmailJS and Web3Forms. It now calls the deployed Worker URL above. The frontend URL has already been committed to `index.html`.

GitHub Pages should publish the update automatically if the repository's Pages deployment is enabled. After the site refreshes, hard-refresh the page (Ctrl + Shift + R). Test by requesting an OTP, entering the received code, and sending a test message. The email address validator and OTP validator are included in the current frontend fix.

Do not send passwords, Google verification codes, or private account tokens.

## Notes

- The Apps Script project must execute as the owner so it can send mail from the owner's account.
- The manifest requests only `https://www.googleapis.com/auth/script.send_mail`; it does not request Gmail inbox access.
- If the Apps Script code changes after deployment, update the deployment to a new version.
