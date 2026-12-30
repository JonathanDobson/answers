# Answers

One-off pages that each answer a question, researched and written with Claude. They are served
by GitHub Pages at `answers.mrweb.dev/<folder>/` and listed at `mrweb.dev/answers`.

Everything in this repo is public, including its history.

## Add an answer

1. Copy `_template` to a new folder. Its name becomes the address: lowercase letters, numbers
   and hyphens.
2. Replace everything in [brackets], and remove the `robots` line.
3. Give each link to another site `data-name` and `data-about`, for the dialog that opens first.
4. Read it for private details, and check the facts against the sources.
5. Run both, then commit and push:

```bash
npm run index
npm test
```

The list on mrweb.dev picks it up within about 20 minutes.

## Update an answer

Change the page, then its checked date in all three places: the `answer:checked` line, and the
`<time>` near the end, which has the date in its code and in its text. Run the two commands again. In `networking-on-a-budget`, raise the `?v=`
number when you change `styles.css` or `app.js`.

`answers.json` is generated. Don't edit it by hand.
