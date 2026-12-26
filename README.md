# Ishwor Gupta | Portfolio

Personal portfolio and academic profile website for Ishwor Gupta, a Bachelor of Computer Engineering student at Mega College of Engineering, affiliated with Purbanchal University.

## Website and source

- Portfolio: https://ishworgupta.com.np/
- Source code: https://github.com/ishworgupta/ishworgupta-portfolio
- PU Computer Engineering Notes (Blogger): https://pucomputerengineeringnotes.blogspot.com/

The Blogspot address is the direct Blogger publishing address. A custom Notes domain may be configured separately.

## Website features

- Responsive single-page portfolio
- About, education, skills, projects, and leadership sections
- Filterable skill categories
- Resume modal with browser print / Save as PDF
- Social and project links
- Contact form with email verification (OTP) before message submission
- Contact backend using a Cloudflare Worker and Google Apps Script
- Optional Supabase inquiry archive and authenticated admin dashboard at `/admin/` (requires project configuration)
- GitHub Actions deployment to GitHub Pages

## Contact form architecture

The browser sends requests to the Cloudflare Worker. The Worker forwards requests to the Google Apps Script web app, which handles OTP verification and email delivery.

The contact flow supports:
- Sending a six-digit email verification code
- Verifying the code before accepting a message
- Sending the verified inquiry to the site owner's inbox
- Sending a visitor confirmation email when the mail service accepts it

The Supabase schema and setup instructions are in `contact-api/supabase/`. The dashboard is not ready for administrator sign-in until its public project settings, Auth user, admin allowlist entry, and Worker service-role secret have been configured.

Do not place deployment secrets, Apps Script URLs, API tokens, or credentials in this repository.

## Technology

- HTML5
- Tailwind CSS (CDN)
- Vanilla JavaScript
- Font Awesome
- Cloudflare Workers
- Google Apps Script MailApp
- Supabase PostgreSQL (optional inquiry archive)
- GitHub Pages / GitHub Actions

## Deployment

The production site is deployed from the `main` branch through GitHub Actions.

Review deployment status on the [GitHub Actions page](https://github.com/ishworgupta/ishworgupta-portfolio/actions).

## Related links

- GitHub: https://github.com/ishworgupta
- LinkedIn: https://www.linkedin.com/in/ishwor-gupta-02989a3b2
- PU Computer Engineering Notes: https://pucomputerengineeringnotes.blogspot.com/
- Facebook: https://www.facebook.com/ishworgupta949
- Instagram: https://www.instagram.com/ishworgupta949/

## Maintenance notes

- Keep personal contact details and service credentials out of source control.
- Test OTP and contact submission after changing the Apps Script deployment or Worker.
- Verify the custom domain and HTTPS after DNS changes.
- Keep the Notes blog and portfolio as separate projects.
