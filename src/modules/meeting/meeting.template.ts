import fs from "fs";
import path from "path";

const escapeHtml = (value: string): string =>
  value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export function getMeetingLogoAttachment() {
  const candidates = [
    path.resolve(__dirname, "../../assets/logo-white.png"),
    path.resolve(process.cwd(), "src/assets/logo-white.png"),
  ];
  const logoPath = candidates.find((p) => fs.existsSync(p));
  if (!logoPath) return [];
  return [{ filename: "logo-white.png", path: logoPath, cid: "gmit-logo" }];
}

export interface MeetingInviteEmailParams {
  leadName: string;
  recipientEmail: string;
  title: string;
  formattedTime: string;
  durationMinutes: number;
  meetLink: string;
  notes?: string;
}

export function getMeetingInviteHtml({
  leadName,
  recipientEmail,
  title,
  formattedTime,
  durationMinutes,
  meetLink,
  notes,
}: MeetingInviteEmailParams): string {
  const brandName = "GM IT Solution";
  const currentYear = new Date().getFullYear();
  const safeName = escapeHtml(leadName || "there");
  const safeTitle = escapeHtml(title);
  const safeTime = escapeHtml(formattedTime);
  const safeNotes = notes ? escapeHtml(notes).replace(/\n/g, "<br />") : "";
  const safeMeetLink = escapeHtml(meetLink);
  const safeRecipient = escapeHtml(recipientEmail);

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${safeTitle} - ${brandName}</title>
  <style>
    @media only screen and (max-width: 600px) {
      .email-container {
        width: 100% !important;
        padding: 16px !important;
      }
      .email-card {
        padding: 24px 20px !important;
      }
      .cta-button {
        display: block !important;
        width: 100% !important;
        text-align: center !important;
        box-sizing: border-box !important;
      }
    }
  </style>
</head>
<body style="margin: 0; padding: 0; background-color: #F4F3EF; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; color: #2D3748; -webkit-font-smoothing: antialiased;">
  <div style="display: none; max-height: 0; overflow: hidden; opacity: 0; mso-hide: all; font-size: 1px; line-height: 1px; color: #fff;">
    ${safeTitle} scheduled for ${safeTime} (${durationMinutes} minutes). Join via Google Meet.
  </div>

  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F4F3EF; padding: 40px 16px;">
    <tr>
      <td align="center" valign="top">
        <table role="presentation" class="email-container" width="560" cellpadding="0" cellspacing="0" border="0" style="max-width: 560px; width: 100%; margin: 0 auto;">
          <!-- Brand Header -->
          <tr>
            <td align="center" style="padding: 0 0 28px 0;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="background-color: #1C2E24; border-radius: 12px; padding: 10px 14px; text-align: center; vertical-align: middle;">
                    <img
                      src="cid:gmit-logo"
                      alt="${brandName}"
                      width="84"
                      style="display: block; width: 84px; height: auto; border: 0;"
                    />
                  </td>
                  <td style="padding-left: 12px; text-align: left;">
                    <span style="font-size: 20px; font-weight: 700; color: #1C2E24; letter-spacing: -0.5px; display: block;">
                      ${brandName}
                    </span>
                    <span style="font-size: 11px; font-weight: 600; color: #52796F; text-transform: uppercase; letter-spacing: 0.8px; display: block; margin-top: 1px;">
                      Online Meeting Invitation
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Main Content Card -->
          <tr>
            <td>
              <table role="presentation" class="email-card" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #FCFBF8; border-radius: 20px; border: 1px solid #E5E2DA; padding: 36px 32px; box-shadow: 0 8px 30px rgba(0, 0, 0, 0.04);">
                <tr>
                  <td align="left" style="padding-bottom: 18px;">
                    <div style="display: inline-block; background-color: #EBF3ED; border: 1px solid #D1E5D5; border-radius: 10px; padding: 6px 12px; margin-bottom: 14px;">
                      <span style="font-size: 12px; font-weight: 600; color: #2D5A3C;">Google Meet Scheduled</span>
                    </div>
                    <h1 style="margin: 0; font-size: 23px; font-weight: 700; color: #1C2E24; line-height: 1.3; letter-spacing: -0.3px;">
                      ${safeTitle}
                    </h1>
                  </td>
                </tr>

                <tr>
                  <td style="font-size: 15px; line-height: 1.65; color: #4A5568; padding-bottom: 20px;">
                    <p style="margin: 0 0 12px 0;">Hello <strong>${safeName}</strong>,</p>
                    <p style="margin: 0;">
                      Your online meeting with <strong>${brandName}</strong> has been confirmed. Here are your session details:
                    </p>
                  </td>
                </tr>

                <!-- Schedule Details Box -->
                <tr>
                  <td style="padding-bottom: 24px;">
                    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color: #F7F6F2; border-radius: 12px; border: 1px solid #E8E5DD; padding: 16px 18px;">
                      <tr>
                        <td style="font-size: 13px; color: #718096; padding-bottom: 6px;">
                          <strong style="color: #1C2E24;">Date &amp; Time:</strong> ${safeTime}
                        </td>
                      </tr>
                      <tr>
                        <td style="font-size: 13px; color: #718096;${safeNotes ? " padding-bottom: 6px;" : ""}">
                          <strong style="color: #1C2E24;">Duration:</strong> ${durationMinutes} minutes
                        </td>
                      </tr>
                      ${
                        safeNotes
                          ? `<tr>
                        <td style="font-size: 13px; color: #4A5568; padding-top: 6px; border-top: 1px solid #E8E5DD;">
                          <strong style="color: #1C2E24;">Agenda:</strong> ${safeNotes}
                        </td>
                      </tr>`
                          : ""
                      }
                    </table>
                  </td>
                </tr>

                <!-- CTA Button -->
                <tr>
                  <td align="left" style="padding-bottom: 28px;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td align="center" style="border-radius: 12px; background-color: #1C2E24;">
                          <a href="${safeMeetLink}" target="_blank" class="cta-button" style="display: inline-block; padding: 14px 32px; font-size: 15px; font-weight: 600; color: #FFFFFF; text-decoration: none; border-radius: 12px; background-color: #1C2E24; letter-spacing: 0.2px;">
                            Join Google Meet &rarr;
                          </a>
                        </td>
                      </tr>
                    </table>
                  </td>
                </tr>

                <!-- Fallback Link Section -->
                <tr>
                  <td style="border-top: 1px solid #EFECE6; padding-top: 20px; padding-bottom: 20px;">
                    <p style="margin: 0 0 6px 0; font-size: 12px; font-weight: 600; color: #718096; text-transform: uppercase; letter-spacing: 0.5px;">
                      Button not working?
                    </p>
                    <p style="margin: 0; font-size: 13px; line-height: 1.5; color: #4A5568;">
                      Copy and paste this Google Meet link into your browser:
                    </p>
                    <div style="margin-top: 8px; padding: 12px; background-color: #F7F6F2; border-radius: 8px; border: 1px solid #E8E5DD; word-break: break-all;">
                      <a href="${safeMeetLink}" target="_blank" style="font-size: 12px; color: #2D5A3C; text-decoration: none; font-family: monospace;">
                        ${safeMeetLink}
                      </a>
                    </div>
                  </td>
                </tr>

                <!-- Calendar Note -->
                <tr>
                  <td style="background-color: #F9F8F5; border-radius: 12px; padding: 14px 16px; border: 1px solid #ECE8DF;">
                    <p style="margin: 0; font-size: 12px; line-height: 1.5; color: #718096;">
                      <strong style="color: #2D3748;">Calendar Invite Attached:</strong> A calendar file (<code style="font-family: monospace;">invite.ics</code>) is attached so you can add this meeting directly to your calendar.
                    </p>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td align="center" style="padding: 28px 16px 0 16px; font-size: 12px; line-height: 1.6; color: #8C8B85;">
              <p style="margin: 0 0 6px 0;">
                &copy; ${currentYear} <strong>${brandName}</strong>. All rights reserved.
              </p>
              <p style="margin: 0; font-size: 11px; color: #A09E96;">
                This meeting invitation was sent to ${safeRecipient}.
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();
}

export function getMeetingInviteText({
  leadName,
  title,
  formattedTime,
  durationMinutes,
  meetLink,
  notes,
}: Omit<MeetingInviteEmailParams, "recipientEmail">): string {
  return [
    `Hello ${leadName || "there"},`,
    "",
    `Your online meeting (${title}) with GM IT Solution is scheduled for ${formattedTime} (${durationMinutes} min).`,
    notes?.trim() ? `\nAgenda: ${notes.trim()}` : "",
    `\nJoin Google Meet: ${meetLink}`,
  ]
    .filter((line) => line !== undefined)
    .join("\n");
}
