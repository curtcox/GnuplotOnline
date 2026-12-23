# Reporting a problem

**Report this problem** beside an error, or the report buttons under **More**, tell the people who run
the site what went wrong. Nothing is sent until you have seen it and choose to send it.

On a site whose owner takes reports, **Report a problem** shows exactly what would be sent:

- the app's version, the page's path, your browser, language and screen size
- the last things you did, such as “opened a plot”, “rendered a plot” or “exported”, with counts, times and
  the export format
- errors you were shown, and what you write yourself

Your script, your data files and their names, and the link's contents, which hold all of them, are left out:
write what matters into the note. Errors in the script itself are shown to you and never recorded, only how many
there were. Passwords, keys, addresses and telephone numbers are removed. Read the text before you send it, since
the app can't know which ordinary words are private.

The report is encrypted on your device and carried by [SubEtha](https://subetha.us/docs/problem-reports).
Only the site's owner, and people and agents they gave a key to, can read it. It is deleted after 30 days
unless the page says otherwise. You need no account.

Elsewhere, including a copy of this app whose owner takes no reports, the buttons open a longer
form that you can copy, download or file as a GitHub issue. That form can include the plot, if you tick it.

## For the owner of a copy

Set `feedback.problemReports` in `fragment-kit.config.json` to your own SubEtha topic, its public key and your
site's address, then run `node scripts/update-offline.mjs`. See
[the kit's guide](../vendor/fragment-kit-v0.12.1/docs/bug-reports.md). Without it there is no **Report a problem** button.
