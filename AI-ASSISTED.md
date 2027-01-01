# Writing a program with an AI assistant

Select **AI Workshop** in the emulator or open [AI-Workshop.html](AI-Workshop.html). Choose the target language, then **Use example** or **New topic**. Specify your inputs, units, output, one known answer and one boundary case. Select **Build request**. Review the text and copy or download it.

The worksheet builds text locally. It sends nothing and has no model or API key. Use fictional records. To let an external assistant execute the program, give it a trusted project copy with Node.js 22 or 24. A standalone HTML file is enough for the browser. The command-line path also needs the project files.

## Try a boundary case

> Compare labs/21_LOAN.cob and labs/LOAN.for. The shelf holds 16 copies. Honor an order only if it can be filled completely. Predict the decisions for requests of 15, 16 and 17. Make separate copies of the sources and edit only REQUEST-QTY or WANTED. Run all six cases with this project’s run360.cjs. Preserve fixed columns. Return the exact commands, program reports, compiler identifiers and status for each case. Explain why the two languages print different spacing. Label any unexecuted cases as predictions.

Run the original pair yourself from the project root.

```sh
node run360.cjs cobol labs/21_LOAN.cob
node run360.cjs fortran labs/LOAN.for
node tests/paired.cjs
```

The last command checks the three quantities against an independent rule. The order for 16 should go through, leaving zero. At 17 the order should be held.

## Verify the evidence

Read the new job directory printed by each CLI submission. Check `source.cob` or `source.for`, optional `data.txt` and the generated `job.jcl`. Inspect the compiler listing and link step in `printer.txt`, the operator messages in `console.txt`, the extracted report in `result.txt` and the flags in `status.json`. Check the value and formatting independently. If a job fails, provide the first relevant diagnostic and the card it refers to.

Use [the operating guide](docs/OPERATING.md) to check columns and dialect. For input records, start from [SHIP](labs/13_SHIP.cob) or [SHOW](fortran/29_SHOW.for). The driver creates all DOS control cards.
