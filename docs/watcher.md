# The watcher

Laws change in the middle of a year. The watcher looks at the notice lists of government sites once a
day and opens an issue when something may matter. **It never changes a rule.** A person reads the
source and does that.

It looks at these pages: tax rates, the Income Tax Act and circulars (Inland Revenue Department), ordinances (Law
Commission), gazette supplements (Department of Printing), finance bills (Ministry of Finance), and
notices and allowance rates (the ministry for social security). To see the addresses:

```sh
pnpm build
node packages/watcher/dist/cli.js --list
node packages/watcher/dist/cli.js --state .watch   # one run
```

A run writes the newest notices of all sites to `.watch/latest.json`, which works as a news feed.

## Good manners

- It reads `robots.txt` first, each time, and obeys it.
- It waits at least 10 seconds between two requests to a site, and reads one page of each list a day.
- It says who it is. It does not follow redirects, retry, solve a bot check or go round a block.

## What it reports

- A notice that is new, or whose title, date or attached file changed.
- A table of rates that changed.
- Entries whose date or title it could not read.
- A memory that was damaged. The page then starts anew, so look at it yourself.
- A list on which nothing is known any more, because then notices may have been missed.
- A page that failed three times in a row. An unreadable page is never taken for "no news".

If the issue cannot be opened, the news stays new and is reported by the next run. If the watcher
itself breaks, it opens the issue "Law watch did not finish".

## What it cannot do

- It sees titles, not contents. A change inside a document that keeps its title and address is missed.
- It has been tested on sample pages, rebuilt by hand from the real ones, because the computer it
  was written on could not download from those sites. **Watch its first two weeks.** A
  government site may refuse the servers of GitHub. If so, run it on a computer in Nepal.
- The gazette page is the one for 2083. Change its address in `src/pages.ts` each new year.
- GitHub stops scheduled runs in a repository that has had no activity for 60 days.

## Where the memory is

The workflow keeps the state on the branch `watch-state`. That branch is also a public record of what
was seen when. The workflow can write to the repository for this reason, so protect `main`.
