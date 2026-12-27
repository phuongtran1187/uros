# ops

launchd agents, Tailscale serve config, backup scripts. See `../plans/20261212-uros-overall-scope/design-06-security-networking.md`.

## backup-vault.sh

Snapshots the vault into a local git repo outside iCloud (`~/Backups/phuong-os`), one commit per run that has changes. iCloud syncs deletions to every device; this keeps history sync can't take away.

```bash
ops/backup-vault.sh                 # PERSONAL_OS_VAULT and PERSONAL_OS_BACKUP override the paths
git -C ~/Backups/phuong-os log --oneline | head
```

Run it before any risky change to the vault (a server switch, a migration). It skips, with a message, when the vault has no notes or iCloud hasn't downloaded every file yet.
