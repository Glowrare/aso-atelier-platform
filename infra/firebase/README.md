# Local Firebase emulators only

Run `pnpm emulators` from the repository root. This named configuration is for synthetic fixtures only. User rules protect administrator role integrity and owner profile access; other collections remain permissive. There is intentionally no default firebase.json, project binding or production deployment configuration. Never deploy the emulator rules. See [Firebase Admin foundation](../../docs/FIREBASE_ADMIN_FOUNDATION.md) for trusted provisioning, local configuration and verification. Upload authorization and production database security remain separate work.
