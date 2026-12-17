# Rent records and WhatsApp reminders: setup

## 1. The spreadsheet (free)
1. Create a new Google Sheet in the owner's account. Keep it private: do not share it publicly.
2. Extensions > Apps Script. Replace the code with `Code.gs`. In Project Settings tick "Show appsscript.json" and paste `appsscript.json`.
3. Reload the sheet. Use the **PG Rent** menu: *Set up sheets*, then *Turn on daily reminders* (runs about 10 am India time).

You can now type students into **Student Records** (name, number, PG, room, registration date as dd/mm/yyyy, rent, consent Yes/No).
Then use *PG Rent > Update due dates now*, or wait for the daily run.
To record a payment, set the month's **Status** to `Paid` in **Rent Schedule**, or press "Mark paid" on the website dashboard.

## 2. Connect the website dashboard (free)
1. Apps Script > Project Settings > Script Properties: add `API_SECRET` (a random string of 32+ characters).
2. Deploy > New deployment > Web app. Execute as **Me**, access **Anyone**. Copy the `/exec` URL.
   ("Anyone" is needed so the website's server can call it; every request is refused without the secret.)
3. On your website host set `APPS_SCRIPT_URL` and `APPS_SCRIPT_SECRET` (same value). Redeploy.

After editing the code, use Deploy > Manage deployments > edit > New version.

## 3. Automatic WhatsApp messages (Meta charges per message)
Google Sheets cannot send WhatsApp messages by itself. Until this section is done, reminders appear as **Pending**
and the dashboard gives a one-tap "Remind" button that opens WhatsApp with the message ready.

1. Create a Meta Business account and an app with the WhatsApp product at developers.facebook.com.
2. Add a phone number for the business API (use one not already active in the WhatsApp app unless Meta's coexistence option is offered to you) and a payment method.
3. Create a **Utility** message template named `rent_reminder`, language English, with this body:

       Hello {{1}},

       This is a friendly reminder that your monthly PG rent of {{2}} is due on {{3}}.

       Please complete your payment on time. If you have already paid, please ignore this message.

       Thank you,
       Maa Jagdamba PG

4. After approval, add Script Properties: `WA_TOKEN` (permanent system-user token), `WA_PHONE_ID`, `WA_TEMPLATE`=`rent_reminder`,
   `WA_TEMPLATE_LANG`=`en` (must match the template), optionally `REMINDER_OFFSETS`=`-3,0,3` and `WA_API_VERSION`.
5. Record consent: only students with `WhatsApp Consent = Yes` are messaged.
6. Test with your own number first.

## 4. Delivery receipts (optional)
In the Meta app set the webhook URL to `https://YOUR-SITE/api/whatsapp/webhook`, with the verify token you set as
`WHATSAPP_VERIFY_TOKEN`; set `WHATSAPP_APP_SECRET` to the app secret; subscribe to `messages`.

## What the statuses mean
| Status | Meaning |
|---|---|
| Pending | Due, not sent. The reason is in the Error column |
| Sent | Accepted by WhatsApp (not yet proof of delivery) |
| Delivered / Read | Only with the webhook in section 4 |
| Failed | Retried on later runs, at most 3 attempts within a 2-day window |
| Sending | The script stopped mid-send. Not retried, to avoid a duplicate: check with the student |
| Sent manually | You used the Remind button |
