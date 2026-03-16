# PayWallet - E-Wallet App

## Current State
New project with no existing code.

## Requested Changes (Diff)

### Add
- User authentication with role-based access (standard users)
- Wallet with balance tracking per user
- Add money to wallet (top-up simulation)
- Send money to other users by username/ID
- Request money from other users
- Transaction history (sent, received, top-ups)
- QR code for receiving payments
- Dashboard with balance, quick actions, recent transactions
- Contacts list for quick transfers
- Bill payment simulation (electricity, water, mobile recharge)
- Notifications for received payments

### Modify
N/A

### Remove
N/A

## Implementation Plan
1. Select `authorization` and `qr-code` components
2. Generate Motoko backend with:
   - User wallet (balance, userId mapping)
   - Transfer funds between users
   - Top-up wallet balance
   - Transaction history records (type: send/receive/topup/bill)
   - Bill payment simulation
   - Contacts management
3. Frontend:
   - Login/Register flow
   - Dashboard: balance card, quick action buttons
   - Send Money modal with user lookup
   - Add Money modal with amount input
   - Transaction history list with filters
   - QR code display for receiving
   - Bill payments section
   - Profile page
