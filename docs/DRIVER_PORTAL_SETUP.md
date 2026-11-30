# TravelMate Driver Portal setup

## What this adds
- Separate driver registration and sign-in at `/driver`.
- New driver registrations are stored with status `pending`.
- Only approved drivers can sign in and see requests for their registered vehicle type.
- A driver can accept a matching ride request. The ride record is updated with the driver's ID, name and phone number.
- Customer authentication continues to use `tmToken`; driver authentication uses a separate `tmDriverToken`.

## Local setup
1. Pull the feature branch after reviewing/merging its pull request:
   `git pull origin main`
2. Start MongoDB, the backend and the frontend as usual.
3. Open `http://localhost:5173/driver`.
4. Register a driver. The account remains pending until an administrator approves it.

No new package or paid API is required.

## Administrator approval
The backend exposes:
- `GET /api/admin/drivers/pending`
- `POST /api/admin/drivers/:id/approve`

Both endpoints require a normal TravelMate account whose MongoDB `users` document has `role: "admin"`. Do not give this role to public users. An existing trusted administrator can be assigned this field in MongoDB Compass by editing their own user document. Then use that administrator's TravelMate bearer token to list pending drivers and approve a specific driver ID.

Example PowerShell request after obtaining an administrator token and pending driver ID:

```powershell
$headers = @{ Authorization = "Bearer YOUR_ADMIN_TOKEN" }
Invoke-RestMethod -Uri "http://localhost:5000/api/admin/drivers/pending" -Headers $headers
Invoke-RestMethod -Uri "http://localhost:5000/api/admin/drivers/DRIVER_ID/approve" -Method Post -Headers $headers
```

## Important limitations
This is an academic in-app request/accept workflow, not a commercial ride-hailing service. It does not verify licence documents, integrate with Rapido/Uber, provide live driver GPS tracking, process payments, or guarantee a driver. Licence number is collected as a registration field but is not independently verified. Add a proper identity/document verification and privacy process before any real-world launch.
