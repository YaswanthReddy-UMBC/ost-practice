# Send results to a Google Sheet (about 10 minutes)

When this is set up, every test a student submits adds one row to your sheet. Rows go in a tab named after the subject: **Algebra I** or **Geometry**.

Each row has: date and time, first name, last name, period, subject, test, score, out of, percent, minutes, points for each question, and a submission ID.

## 1. Make the sheet

1. Go to [sheets.google.com](https://sheets.google.com) and create a **Blank spreadsheet**.
2. Name it something like **OST Practice Results**.

## 2. Add the script

1. In the sheet, click **Extensions → Apps Script**. A new tab opens with a file called `Code.gs`.
2. Delete everything in that file.
3. Open `google-sheet/Code.gs` from this project, copy all of it, and paste it in.
4. Click the **Save** (disk) icon. If it asks for a project name, use **OST Practice Results**.

## 3. Turn it on (deploy)

1. Click **Deploy → New deployment**.
2. Click the gear icon next to "Select type" and choose **Web app**.
3. Set:
   - **Description:** OST results
   - **Execute as:** Me
   - **Who has access:** Anyone
4. Click **Deploy**.
5. Google asks you to **Authorize access**. Choose your account.
   - If you see "Google hasn't verified this app", click **Advanced → Go to OST Practice Results (unsafe)**, then **Allow**.
   - This warning appears for every personal script. You're approving your own script to add rows to your own sheet.
6. Copy the **Web app URL**. It ends in `/exec`.

## 4. Connect the site

Open `js/config.js` and paste the URL between the quotes on the `resultsUrl` line:

```js
resultsUrl: "https://script.google.com/macros/s/XXXXXXXX/exec",
```

Save the file. Or just send the URL to Claude and it will do this step for you.

## 5. Check it works

1. Paste the Web app URL into your browser's address bar. You should see: `{"ok":true,"message":"OST Practice results receiver is running."}`
2. Take a short test on the site and submit it. The results screen should say **"✓ Your results were sent to your teacher."**
3. A new **Algebra I** or **Geometry** tab should appear in your sheet with the row.

## Good to know

- **"Anyone" missing in step 3?** Your school account blocks public web apps. Make the sheet with a personal Gmail account instead.
- **Opening in Excel:** in the sheet, click **File → Download → Microsoft Excel (.xlsx)**.
- **Keep the sheet itself private.** It has student names. The web app URL only lets the site *add* rows; nobody can read the sheet through it.
- **If the internet drops when a student submits:** the result is kept on that computer and sent automatically the next time the site is opened there. The sheet skips any duplicates.
- **If you ever change the script:** go to **Deploy → Manage deployments**, click the pencil icon, set **Version: New version**, and click **Deploy**. The URL stays the same.
