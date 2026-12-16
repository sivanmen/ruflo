# sivaninvestgroup.com — WordPress access & site notes

## Access

| What | Value |
|------|-------|
| Admin URL | https://sivaninvestgroup.com/wp-admin/ |
| User | `sivanmen` (role: administrator, user id 2) |
| Password | in `.credentials.env` in this folder — **git-ignored, never committed** |
| Application password | name `cloude`, value in `.credentials.env` |

Passwords are deliberately kept out of git: this repo is on GitHub, and anything committed stays in its history.
`.credentials.env` lives only in the working copy, so a fresh checkout or cloud session will not have it.
For lasting access from cloud sessions, keep the passwords as environment secrets (the environment already has
a network secret named "WordPress Application Password (SivanInvest)" for `sivaninvestgroup.com`).

### How to connect (what works today)

- **Cookie login works**: POST `wp-login.php` with `log` / `pwd`, then get a REST nonce from
  `/wp-admin/admin-ajax.php?action=rest-nonce` and send it as `X-WP-Nonce`.
  After login WordPress shows the "confirm admin email" screen; it can be ignored.
- **Application password (Basic auth) does NOT work yet**: the server (LiteSpeed behind Cloudflare) does not pass the
  `Authorization` header to PHP — even a wrong password gets `rest_not_logged_in` instead of `incorrect_password`.
  `SetEnvIf Authorization "(.*)" HTTP_AUTHORIZATION=$1` in `.htaccess` was added and did not help.
  Next thing to try in `.htaccess` (inside the WordPress rewrite block):
  `RewriteRule .* - [E=HTTP_AUTHORIZATION:%{HTTP:Authorization}]`

### Useful endpoints (admin only)

- `POST /wp-json/si-seo/v1/clear` — clears Elementor + FlyingPress cache (Code Snippet #7).
- `GET /wp-json/code-snippets/v1/snippets?per_page=100` — Code Snippets plugin.
- Elementor Custom Code = post type `elementor_snippet` (edit at `post.php?post=<id>&action=edit`, field `code`).

## Site stack

WordPress + Elementor Pro, JetFormBuilder, Polylang, Yoast, FlyingPress (page cache), Complianz (cookie consent),
Code Snippets. PHP 8.3, LiteSpeed, Cloudflare.

## Simulator lead gate

Pages: 25427, 26924, 27618, 27678, 27856, 29064, 30856, 30882, 19394 (hub 30777 stays open).

- Code: Elementor Custom Code **#31479** "[SI-GATE] Simulator page gate (kills popup 27595)", location `</body>` end.
  Current version: `simulator-gate/gate-31479.html`; previous version: `simulator-gate/gate-31479.before-2026-12-16.html`.
- The gate hides the old Elementor popup 27595 and shows its own form, which posts the lead to Elementor form
  `1810eb2` on popup 27595 (that form sends the lead notification).
- **Fix 2026-12-16**: form 1810eb2 has a reCAPTCHA v3 field, and the gate sent no reCAPTCHA token, so every
  submission failed with "שליחת הטופס נכשלה בגלל שגיאה" and visitors could not get in. The gate now gets a v3 token
  (site key `6Le-ziYuAAAAAHBWSdGev2zj7sGp4etOsnznHvx3`) before sending, and lets the visitor in once the input is valid,
  even if the server still refuses the lead (e.g. low reCAPTCHA score).
- Re-test the gate: add `?simgate=reset` to a simulator page URL.
- **Leads saved to the database (2026-12-16)**: the gate used to send a second copy of each lead to form `9c2f003`
  on post 30995 for saving, but that post no longer exists, so nothing was saved. Form `1810eb2` on popup 27595 now
  has the "Collect Submissions" action (`save-to-database`) itself, and the dead second request was removed from the
  gate. Simulator leads appear in Elementor → Submissions as form "טופס חדש" (popup 27595).
  Backup of the popup's Elementor data before the change: not in git (it is site content); taken locally on that day.
