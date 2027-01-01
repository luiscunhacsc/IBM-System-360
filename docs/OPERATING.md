# Using the Model 30

[Return to the project guide](../README.md) · [Browse the labs](../labs/README.md)

## Two desks, one machine

Open the extracted **index.html**. The language buttons switch the source editor, field guides, sample list, compiler and data assignment. Each desk keeps its current program and its latest job records while you visit the other desk. The physical 1403 and 1052 on **Operator console** always show the machine’s latest activity.

Choose a program from the menu. The matching input loads automatically. The editor keeps changes to each example during the tab’s lifetime. **Reset example** restores that program’s supplied source and data. A new selection or edit clears the displayed job records for that desk. Save the records you want to keep first.

To bring your own job, open the source file first, then use **Open data** if the program reads cards. A new source import clears that desk’s imported data. There is one imported program slot per language. Use **Save .for**, **Save .cob** and **Save data** before closing the page.

Use plain ASCII and spaces. Put one card on each line. Keep each card within 80 columns. The ruler repeats every ten columns and the status line tracks the cursor. The job builder supplies DOS control statements, assignments and delimiters. Keep them out of source and data.

| Card field | IBM Basic FORTRAN IV | IBM COBOL D |
| --- | --- | --- |
| Left margin | Labels in 1–5, continuation in 6, C in 1 for a comment | Optional sequence in 1–6, indicator in 7, usually blank |
| Program | Start in 7 and finish by 72 | Headings in 8 and statements in 12, finish by 72 |
| Columns 73–80 | Optional numeric sequence | Optional alphanumeric sequence |
| Source conversion | Uppercase, including quoted strings | Uppercase, including quoted strings |
| Reader | Formatted READ on unit 1, data folded to uppercase | SYS004 assigned to the 2540, data retains case |
| Output | WRITE on unit 3, with printer control in the first position | DISPLAY to the report |
| Program units | Main first, then functions or subroutines, each with a separate END | One program, with STOP RUN. |

## Read a real card

In **Basic FORTRAN IV**, select **SHOW**. The five three-digit fields in `021032028006095` mean films of 21, 32 and 28 minutes, two breaks of 6 minutes each, and a 95-minute window. The subroutine adds the times. Change the third field while leaving the others in place.

| Data card | Total minutes | Expected last line |
| --- | ---: | --- |
| `021032028006095` | 93 | `TIME TO SPARE` |
| `021032030006095` | 95 | `JUST IN TIME` |
| `021032033006095` | 98 | `TOO LATE` |

In **COBOL D**, try **SHIP**. Each record contains a city in columns 1–8 and a three-digit count in 9–11. Add `FARO    025` on a new line. With four spaces after FARO, the report should count four crates and 152 books. Try a lowercase city and check the printed case.

## Follow the machine

Click **Run COBOL** or **Run FORTRAN**. The trainer loads DOS from drive 130, feeds the job to the 2540 reader, calls the compiler and linkage editor, then executes the object program. A new assisted run resets the console and work disk. The desk asks before interrupting an active lesson or pending job.

| Record | Look for |
| --- | --- |
| **Result** | Just the verified report, with leading spaces preserved |
| **1403 printer** | Compiler identification, source listing, diagnostics, link map, then the report after the bare `// EXEC` |
| **1052 console** | Startup commands, operator responses, job completion and a new request for the card reader |
| **Job deck** | The source, input and generated DOS control cards. Download it to inspect all 80 positions. |
| **Save status** | Compiler, card counts, completion flags and diagnostics, saved as JSON |

To practice as the operator, choose **Operator console**. Start with **Begin my first job** or select **Compile and run a Fortran IV job** in the lessons. Choose the fastest speed, place **HELLO** in the reader, and press **Start** on the 2540. Check the square root of five on the 1403. It should read `2.2361`. The panel course has its own FORTRAN editor. Use the language desks for multi-unit jobs and data cards.

## Recover from a failed job

- **Check cards** means the reader has not received a job. Fix the indicated card, remove tabs and check column positions.
- **Check job** means the result could not be verified. Open the full printer and console logs. In COBOL SEATS, replacing `PICTURE` with `PIC` should provoke `IJS194I`. Restore the full spelling and resubmit.
- **Stop** interrupts an assisted run. A subsequent run starts with clean disk copies. In manual mode, WAIT can be normal. Check the reader and the 1052 before resetting the machine.
- A clean job can still give the wrong answer. Compare LOAN in both languages for 15, 16 and 17 requested copies. The library has 16 and issues only complete orders.
- If the disks fail to mount, open the full HTML file outside the ZIP in a modern browser that supports gzip decompression through DecompressionStream. The file viewer on a hosting site may show only source or block scripts.
