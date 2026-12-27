# ops

launchd agents, Tailscale serve config, backup scripts. See `../plans/20261212-uros-overall-scope/design-06-security-networking.md`.

## backup-vault.sh

Snapshots the vault into a local git repo outside iCloud, one commit per run that has changes. iCloud syncs deletions to every device; this keeps history sync can't take away.

```bash
PERSONAL_OS_VAULT=/path/to/vault PERSONAL_OS_BACKUP=/path/to/backup-repo ops/backup-vault.sh
git -C /path/to/backup-repo log --oneline | head
```

Without the two variables it uses the defaults at the top of the script. Run it before any risky change to the vault (a server switch, a migration). It skips, with a message, when the vault has no notes or iCloud hasn't downloaded every file yet.
