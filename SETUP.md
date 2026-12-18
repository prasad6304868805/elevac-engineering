# ELEVAC Engineering website

A responsive single-page public website with a booking form, map pin selection, manual address fields, WhatsApp handoff, and a starter team dashboard.

## Important before publishing

The public website can be hosted free, but bookings will **not** be saved until you connect a Supabase project. The included dashboard requires Supabase Auth and the SQL schema. Do not publish the Supabase service-role key in this website. Only the project's public anon key belongs in the browser.

## 1. Create the free backend

1. Create a project at https://supabase.com and choose the Free plan.
2. Open **SQL Editor** → **New query**.
3. Copy all of `supabase-schema.sql` into the editor and run it.
4. Open **Project Settings → API** (or **Connect**) and copy:
   - Project URL
   - anon / publishable public key
5. In `index.html`, replace:
   - `YOUR_SUPABASE_URL`
   - `YOUR_SUPABASE_ANON_KEY`

## 2. Create admin and employee logins

1. In Supabase, open **Authentication → Users** and create a user with email and password.
2. Copy that user's UUID.
3. In **Table Editor → profiles**, insert a row:
   - `id`: copied auth user UUID
   - `full_name`: person's name
   - `role`: `admin` for the owner, or `employee`
4. Repeat for each employee.

The dashboard is opened using the **Admin / Employee login** link at the bottom of the public website. Admins can see all bookings and assign a booking by entering an employee's profile UUID in the Assigned to field. Employees see only bookings assigned to their own account.

## 3. Publish free

### GitHub Pages
1. Create a GitHub repository, e.g. `elevac-engineering`.
2. Upload `index.html` to the repository root.
3. Open **Settings → Pages**.
4. Under Build and deployment, choose **Deploy from a branch**, branch `main`, folder `/ (root)`, then Save.
5. GitHub will provide a public URL like `https://YOUR-USERNAME.github.io/elevac-engineering/`.

You can also deploy the same folder to Netlify Drop (free static hosting) by visiting https://app.netlify.com/drop and dragging the project folder/ZIP contents there.

## 4. WhatsApp booking handoff

After a booking is saved, the website opens WhatsApp with a prefilled message to 9550527683. The customer must press Send. The database save happens first and does not depend on WhatsApp.

To change the WhatsApp recipient, edit `WHATSAPP_NUMBERS` in `index.html`. Numbers use country code and digits only. The second number currently listed is 919381435358; the starter handoff sends to the first number.

**Automatic WhatsApp API messages** are not included in this free starter. They require WhatsApp Business Platform setup and may involve provider charges or usage limits.

## 5. Maps and privacy

- The map uses Leaflet and OpenStreetMap tiles. It does not require a Google Maps API key.
- A visitor's GPS location is requested only after they click **Use my current location** and grant browser permission.
- Customers must still enter house/flat, street, area, city and pincode manually.
- Browser geolocation generally requires HTTPS; GitHub Pages and Netlify provide HTTPS.
- Nominatim search is a public geocoding service with usage limits. For a high-traffic production site, use a provider with an appropriate usage plan and follow its usage policy.

## Current starter limitations

- Service cards and the booking service dropdown are edited in `index.html`.
- The starter dashboard supports booking list, status updates and admin assignment by employee UUID.
- It does not yet include advanced reporting, invoice generation, payment collection, automated SMS, or automatic WhatsApp API delivery.
- Configure Supabase Auth email settings and test with dummy bookings before sharing the site publicly.
- Review privacy/legal requirements before collecting customer contact details and precise location data.
