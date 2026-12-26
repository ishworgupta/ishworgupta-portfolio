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
7. Select **Deploy → New deployment → Web app**.
8. Set **Execute as** to **Me**.
9. Set **Who has access** to **Anyone**, if Google offers that option.
10. Select **Deploy**. When Google asks for permission, review the requested permission. This script requests permission to send email only; it does not read your Gmail inbox.
11. If Google shows **Google hasn't verified this app**, this is an unverified-app warning, not a deployment success message. Since you created this script for your own use, choose **Advanced → Go to Portfolio Contact Backend (unsafe)** only after confirming that the project contains the code from this repository. Then review and allow the email-sending permission.
12. Copy the Web app URL ending in `/exec`. Keep it private.

If **Anyone** is unavailable or Google blocks deployment, do not try to bypass an organisation's policy. Send the exact error text or a screenshot so the deployment setting can be diagnosed.

## Step B: Set up the Cloudflare Worker

1. In Cloudflare, open **Workers & Pages** and create a Worker named `portfolio-contact-api`.
2. Replace its starter code with the contents of [worker.js](./worker.js).
3. In Worker settings, add the variable `GAS_WEB_APP_URL` and set its value to the Apps Script `/exec` URL.
4. Deploy the Worker.
5. Copy the Worker URL (for example, its `workers.dev` URL). A custom hostname is optional.

## Step C: Connect the website

The portfolio frontend has now been updated to remove EmailJS and Web3Forms. It uses the server-side OTP API. The only remaining frontend setting is the Worker URL.

After deploying the Worker:

1. Open the repository file `index.html`.
2. Find `const CONTACT_API_URL = 'PASTE_CLOUDFLARE_WORKER_URL_HERE';`.
3. Replace the placeholder with your deployed Worker URL, including `https://` (for example, your actual `workers.dev` URL).
4. Commit the change. GitHub Pages will publish the updated site.
5. Test by requesting an OTP, entering the received code, and sending a test message.

Do not send passwords, Google verification codes, or private account tokens.

## Notes

- The Apps Script project must execute as the owner so it can send mail from the owner's account.
- The manifest requests only `https://www.googleapis.com/auth/script.send_mail`; it does not request Gmail inbox access.
- If the Apps Script code changes after deployment, update the deployment to a new version.
