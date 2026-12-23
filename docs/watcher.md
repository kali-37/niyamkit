# The watcher

Laws change in the middle of a year. The watcher looks at the notice lists of government sites every
3 days and opens an issue when something may matter. **It never changes a rule.** A person reads the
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
- It waits at least 10 seconds between two requests to a site, and reads one page of each list a run.
- It says who it is. It does not follow redirects, retry, solve a bot check or go round a block.

## What it reports

- A notice that is new, or whose title, date or attached file changed.
- A table of rates that changed.
- Entries whose date or title it could not read.
- A memory that was damaged. The page then starts anew, so look at it yourself.
- A list on which nothing is known any more, because then notices may have been missed.
- A page that failed three times in a row. An unreadable page is never taken for "no news".

## The AI reading

When there is an issue, a second step opens each new notice and its attached PDF or picture, and asks
a free model on OpenRouter (Gemma 4 by default) to compare it with the saved rules in
`packages/nepal/src/data`. It adds a short summary and a suggested change to the issue, under
"AI reading, not verified". **It only suggests.** No code path from it can change a rule.

- PDFs go to the model as text and as pictures of their first 4 pages, because many notices are scans,
  and old Nepali fonts turn into garbled text.
- At most 10 notices a run, and no new one after 20 minutes. OpenRouter's free models allow 50
  requests a day, and the watcher runs every 3 days.
- The key is the repository secret `OPENROUTER_API_KEY`. Only this step gets it, and it gets no
  GitHub token, because it reads foreign files. Without the key, the issue goes out without the
  reading.
- The model can misread a number, and a notice could try to instruct it. Its answer is shortened and
  made inert like every title. Check the source before you change anything.
- To try it on your own computer: `OPENROUTER_API_KEY=… node packages/watcher/dist/read-cli.js --state .watch`
  after a run that wrote `.watch/issue.json`. It needs `pdftotext` and `pdftoppm` from poppler.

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
