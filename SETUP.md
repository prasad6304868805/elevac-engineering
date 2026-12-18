# ELEVAC Engineering website

This version removes the map and uses manual address entry. Customer booking requests are sent to Google Sheets through Google Apps Script.

## Google Sheet setup

The spreadsheet must contain a tab named `Bookings` with these columns in row 1:

Booking ID, Timestamp, Customer Name, Phone, Service, Preferred Date, Preferred Time, Equipment, Problem Description, House/Flat, Street, Area/Locality, City, Pincode, Landmark, Status, Assigned Employee

## Apps Script setup

1. Open the spreadsheet and choose Extensions → Apps Script.
2. Paste the `doPost(e)` script provided during setup.
3. Deploy as a Web app:
   - Execute as: Me
   - Who has access: Anyone
4. Copy the Web app URL ending in `/exec`.
5. The current `index.html` is configured with the URL supplied by the site owner. If you redeploy a new Apps Script deployment, update `GOOGLE_APPS_SCRIPT_URL` in `index.html`.

## Important browser limitation

The website submits to Apps Script using `fetch` with `mode: "no-cors"` to avoid a cross-origin preflight. Browsers do not expose the response body or status in this mode, so the website cannot independently verify that the row was successfully written. Test with a dummy booking and confirm it appears in the `Bookings` tab before accepting real bookings. The confirmation message means the browser sent the request, not that Google Sheets confirmed the write.

After submission, the website does not open WhatsApp. It displays an on-page confirmation message. The Apps Script request is sent directly to Google Sheets.

## Admin and employee dashboard

The old Supabase-dependent dashboard has been removed from this version. Google Sheets is the booking store, but it does not by itself provide secure role-based admin and employee dashboards. Those can be added as a separate authenticated Apps Script web app or backend later. Do not expose private spreadsheet access or credentials in the public website.

## Deployment

Upload the updated `index.html` to the root of the existing GitHub repository and commit the change. Render should automatically redeploy the static site.
