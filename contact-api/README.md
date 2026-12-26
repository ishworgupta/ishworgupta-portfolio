# Portfolio contact form backend

This backend verifies a visitor's email on the server before accepting a contact message.

## What it does

1. Visitor enters name and email.
2. Apps Script sends a 6-digit code to that email.
3. Visitor enters the code. The server checks it, with a 10-minute expiry and five-attempt limit.
4. After successful verification, the visitor sends the subject and message.
5. The message is delivered to `guptaishwor949@gmail.com`, and a confirmation is sent to the visitor.

The code is stored in Apps Script CacheService. A new code can be requested once per minute. The verification token expires after 10 minutes and can be used once.

## Step A: Update Google Apps Script

The Web App has already been created. Update that same project so the deployed version uses the latest code.

1. Sign in to https://script.google.com/ using `guptaishwor949@gmail.com`.
2. Open your existing **Portfolio Contact Backend** project.
3. Replace all contents of `Code.gs` with the latest code in this repository: [Code.gs](./Code.gs).
4. In Project Settings, make sure **Show "appsscript.json" manifest file in editor** is enabled. Open `appsscript.json`, replace its contents with [appsscript.json](./appsscript.json), and save.
5. In the function selector, choose `testMailPermission` and click **Run**. Review the code and approve the email-sending permission. This sends one test email to your own address, `guptaishwor949@gmail.com`.
6. Confirm that the test email arrives. If it fails, open **Executions** and inspect the error.
7. Select **Deploy → Manage deployments**. Edit the existing Web App deployment, choose **New version**, and deploy it.
8. Keep **Execute as: Me** and **Who has access: Anyone** (if Google offers that option).
9. The existing `/exec` URL should remain the same when you update that deployment. The Cloudflare Worker already stores this URL as the `GAS_WEB_APP_URL` secret, so you do not need to change the Worker secret.

If Google shows an unverified-app warning, proceed only after confirming that the project contains the code from this repository. If Google blocks public access or the deployment, do not bypass the restriction.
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
