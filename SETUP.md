# ELEVAC Engineering website

This website uses manual address entry (no map/location picker). Customer booking requests are submitted to Google Sheets through Google Apps Script. The customer-facing website, Admin Portal and Agent Portal are all part of the same `index.html` file.

## Google Sheet setup

Create or use a spreadsheet with a tab named `Bookings`. Row 1 must contain these 12 columns in this exact order:

1. Booking ID
2. Customer Name
3. Mobile Number
4. House / Flat Number
5. Street Name
6. Area / Locality
7. City
8. Pincode
9. Landmark
10. Agent Name
11. Booking Status
12. Date of Completion

Do not add or reorder columns unless you also update the Apps Script.

## Apps Script setup

1. Open the spreadsheet and choose **Extensions → Apps Script**.
2. Replace the project code with the supplied private `Code.gs` backend file.
3. In `Code.gs`, confirm `SPREADSHEET_ID` and `SHEET_NAME` point to your spreadsheet and `Bookings` tab.
4. Set `ADMIN_TOKEN` to the private admin code supplied to the site owner. You may replace it with another private code before deploying. Never put the admin code in `index.html`, GitHub, or a public copy of this setup file.
5. Keep the `AGENT_TOKEN` value in `Code.gs` and the matching value in `index.html` unchanged unless you update both.
6. Click **Deploy → Manage deployments**. Edit the existing web app deployment, choose **New version**, and deploy.
   - Execute as: **Me**
   - Who has access: **Anyone**
7. Keep the same Web app URL ending in `/exec`. If the URL changes, update `GOOGLE_APPS_SCRIPT_URL` in `index.html`.

The Apps Script backend must contain both `doPost(e)` and `doGet(e)`: `doPost` receives new customer bookings; `doGet` serves the portal list and status actions. The backend enforces status transitions and uses a script lock so two agents cannot accept the same booking simultaneously.

## Booking and portal workflow

1. A customer selects a service and submits their name, mobile number and manually entered address.
2. The request is added to the `Bookings` sheet with status **Received**.
3. The administrator opens the Admin Portal using the private admin link, enters the admin code, reviews the request and can click the customer's mobile number to call.
4. After speaking with the customer, the administrator clicks **Confirm**. The status changes from **Received** to **Pending**.
5. Agents open the Agent Portal. All agents can see the confirmed **Pending** bookings.
6. An agent enters their name and clicks **Accept**. The first successful acceptance assigns the job to that agent and changes the status to **Assigned**. Other agents cannot accept that booking afterward.
7. To finish the job, the assigned agent enters the same name and selects the completion date. The status changes to **Completed**, and the agent name and completion date are saved in the sheet.
8. The Admin Portal displays all bookings and their current status, assigned agent and completion date.

## Portal links

Both portals are routed through the same website file:

- Admin: `https://YOUR-WEBSITE-URL/?portal=admin`
- Agent: `https://YOUR-WEBSITE-URL/?portal=agent`

Replace `YOUR-WEBSITE-URL` with the actual Render website address. The admin link opens a code prompt. The agent link does not require a password; agents enter their name when accepting or completing a job.

The Agent Portal is intentionally accessible without an agent password. Anyone who has the agent link can view confirmed/assigned booking information, so share it only with your service team. The admin code is checked by Apps Script and must remain private.

## Important browser and security notes

- The customer form uses `fetch` with `mode: "no-cors"`. The browser cannot read the Apps Script response in this mode. The success popup means the request was sent by the browser; verify a test booking appears in the `Bookings` tab before going live.
- Portal reads and status changes use JSONP through the Apps Script `doGet(e)` endpoint.
- Do not publish the Apps Script editor access, spreadsheet sharing permissions, or admin code.
- The public website does not contain private spreadsheet credentials. The Agent Portal is open by design, so protect customer data by sharing its URL only with authorized agents.

## Deployment

1. Upload the updated `index.html` to the root of the existing GitHub repository.
2. Upload this `SETUP.md` file if you want the setup instructions stored in the repository.
3. Commit and push. Render should automatically redeploy the static site.
4. Test a dummy customer booking, admin confirmation, agent acceptance, and job completion. Check that all 12 sheet columns are populated as expected.
