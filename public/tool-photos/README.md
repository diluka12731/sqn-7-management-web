Put tool images here so the app can serve them from /tool-photos/.

For the Ring Spanner you just provided, save the image as:

- public/tool-photos/ring_spanner_01.jpg

Then run the import script to upload tool metadata to Firebase:

PowerShell:
```
$env:NEXT_PUBLIC_FIREBASE_DATABASE_URL="https://<your-project>.firebaseio.com"
$env:FIREBASE_DATABASE_SECRET="<OPTIONAL_DB_SECRET>"
node scripts/import-tools.js scripts/tools.csv
```

Make sure the image filename in `scripts/tools.csv` matches the file you place here.
