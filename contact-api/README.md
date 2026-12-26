# Portfolio contact form backend

This folder contains the server-side email verification backend for the portfolio.

## Email flow

1. The visitor enters their name and email and requests an OTP.
2. Google Apps Script generates a 6-digit code and sends it using the authorized Gmail account.
3. The visitor submits the code. Apps Script validates it server-side, limits attempts, and returns a short-lived verification token.
4. The visitor submits the message with that token. Apps Script consumes the token and sends the message to `guptaishwor949@gmail.com`.
5. A confirmation email is sent to the visitor.

OTP codes and verification tokens are stored server-side in Apps Script CacheService. Codes expire after 10 minutes. Five incorrect attempts invalidate a code. OTP requests have a 60-second cooldown. A verification token can be used once and expires after 10 minutes.

## 1. Create the Google Apps Script

1. Sign in to the Google account `guptaishwor949@gmail.com`.
2. Open https://script.google.com/ and create a new project named `Portfolio Contact Backend`.
3. Replace the starter code with the contents of `Code.gs`.
4. Save the project.
5. Select **Deploy → New deployment**.
6. Choose **Web app**.
7. Set **Execute as** to **Me**.
8. Set **Who has access** to **Anyone**.
9. Deploy and authorize the requested Gmail permissions using your own Google account.
10. Copy the Web app URL ending in `/exec`. Never share your Google password or authorization code.

The web app must execute as your account so GmailApp can send email from your Gmail address.

## 2. Configure the Cloudflare Worker

Create a Worker named `portfolio-contact-api` in the Cloudflare account used for the domain.

1. Paste the contents of `worker.js` as the Worker code.
2. Add a Worker variable named `GAS_WEB_APP_URL` with the Apps Script Web app URL from step 1. It is an endpoint URL, not your Google password.
3. Deploy the Worker.
4. In Worker Settings → Domains & Routes, enable a workers.dev URL or bind a custom hostname such as `contact-api.ishworgupta.com.np`.
5. Test the endpoint with a POST request before connecting the public form.

The Worker provides CORS handling for the static GitHub Pages site. Apps Script handles all OTP generation, validation, expiry, rate limiting, and Gmail delivery.

## 3. Connect the portfolio

After the Apps Script deployment and Worker URL are available, configure the frontend API URL and replace the old browser-generated OTP flow. Do not put Gmail credentials, OTP values, or verification secrets in the public HTML.

## Security notes

- Do not put your Gmail password, Google OAuth token, or Apps Script authorization details in GitHub.
- Keep the Apps Script deployment set to execute as you.
- Do not bypass the server-side OTP check.
- If you change the Apps Script code after deployment, create a new deployment version or update the existing deployment.
