[![make.fun bounty](https://make.fun/badge/makefun-x-reposts-02.svg)](https://make.fun/bounty/makefun-x-reposts-02)
[![rank](https://make.fun/badge/makefun-x-reposts-02/sibetzy07/makefun-x-reposts-02-rektc/rank.svg)](https://make.fun/bounty/makefun-x-reposts-02)
[![reward](https://make.fun/badge/makefun-x-reposts-02/sibetzy07/makefun-x-reposts-02-rektc/reward.svg)](https://make.fun/bounty/makefun-x-reposts-02)

# makefun-x-reposts-02

Entry for the make.fun bounty "Get the most reposts and likes on make.fun's newest X posts" ($500, top 50).

The entry is the X posts themselves: posts of your own on X, all from one public account, each one a quote of, or a direct reply to, a different one of make.fun's newest posts on x.com/makefunai, each carrying make.fun (a link or written out) and/or @makefunai and your play code in its own words. Score: 2 points per repost, 2 per quote, 1 per like, summed over all your posts. The top 50 share $500.

## How POSTS.json gets filled

1. Post on X from one public account (here: @astropowerss), quoting or directly replying to a different pool post each time — the pool is make.fun's own posts from https://x.com/makefunai/status/2125053632605196760 on, including any new post @makefunai makes during the window.
2. Keep the posts up and public until the results are out (~13 Dec 2026).
3. Copy each of your posts' URLs into `POSTS.json`, up to 15:
   `{"posts": ["https://x.com/astropowerss/status/<id>", "..."]}`
   The file holds the 5 submitted posts — five real, verified post URLs, each quoting or directly replying to a different one of make.fun's newest posts. Do not invent URLs.

Draft texts for the five pool posts verified at preparation time are in the preparation notes (not part of this repo).

## How to run

Node 22, standard library only — nothing to install, no network, no clock.

```sh
mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts
```

`main.ts` reads `POSTS.json` next to itself, checks it is an object with a `posts` array of valid `https://x.com/<handle>/status/<id>` URLs (at most 15), and copies it byte-for-byte to `$MAKEFUN_OUTPUT_DIR/POSTS.json` (default `/output`). It exits 1 with a clear error if the file is missing, unparsable, or holds an invalid entry.

## License

MIT — see `LICENSE`.
