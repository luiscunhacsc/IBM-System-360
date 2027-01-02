# IBM System/360 Model 30

Run **IBM Basic FORTRAN IV** and **IBM COBOL D** on one emulated Model 30. Watch DOS/360 read a deck, compile it, link it, and send the report to the IBM 1403 printer. You can also take over at the 2030 operator panel.

**[Open the emulator](https://luiscunhacsc.github.io/IBM-System-360/)** to start at the **Operator Console**. Choose **Begin my first job** for a guided session, or go straight to [FORTRAN IV](https://luiscunhacsc.github.io/IBM-System-360/#fortran) or [COBOL D](https://luiscunhacsc.github.io/IBM-System-360/#cobol).

**To work offline**, download the project as a ZIP, extract it and open [index.html](index.html) in a current desktop browser. The HTML file alone contains both disk packs, the console, the compilers and 58 editable examples.

## Arquivo 360 · Interactive exhibition

[Português](https://ibm-system-360.luiscunha85.chatgpt.site/) · [English](https://ibm-system-360.luiscunha85.chatgpt.site/en) · [Source and local setup](arquivo-360/README.md)

Explore the Model 30 in 3D, see records from Portugal, punch a card or follow the guided SEATS exercise. [Open the console with exhibition navigation](https://ibm-system-360.luiscunha85.chatgpt.site/en#console) to keep Home, the lab and the manuals within reach.

## Your first two jobs

The box office has sold 87 tickets for a theater that seats 120 people. Predict how many more tickets you can sell.

1. Select **COBOL D**, keep **SEATS** and click **Run COBOL**. The printer reports `SEATS LEFT  033`.
2. Select **FORTRAN IV** and click **Run FORTRAN**. You should see ` 33 SEATS LEFT`. The COBOL picture fills the field with zeros. The FORTRAN format uses spaces.
3. In FORTRAN, change `SOLD=87` to `SOLD=109`. In COBOL, change `VALUE 87.` on card 000100 to `VALUE 109.` Keep the period. Run each job again. Do the two programs agree on the 11 seats left?
4. Open **1403 printer**. Find the line containing only `// EXEC`. The lines below it are the program’s report. The source and compiler messages appear higher up.

| I want to… | Where to go |
| --- | --- |
| Work through the examples | [Lab guide](labs/README.md) with 24 COBOL and 34 FORTRAN programs |
| Load my own source or data cards | [Card layout, input and troubleshooting](docs/OPERATING.md) |
| Learn the physical controls | **Operator Console** → **Begin my first job**, or choose a panel lesson |
| Ask an AI assistant to write and test a program | **AI Workshop** or [the standalone worksheet](AI-Workshop.html) and [instructions](AI-ASSISTED.md) |
| Rebuild the page or check the original trainer | [Engine, provenance and regression tests](docs/ENGINE.md) |

A desk submission starts DOS from clean disk copies. The console shows the latest physical job. Each language keeps its own edits during the session. Save source, data and records before closing the page or replacing a job.

## Run from a terminal

Use Node.js 22 or 24 in the extracted project root. No npm installation is required.

```sh
node run360.cjs cobol labs/02_SEATS.cob
node run360.cjs fortran fortran/02_SEATS.for
node run360.cjs cobol labs/20_BOOKS.cob labs/20_BOOKS.data.txt
node run360.cjs fortran fortran/29_SHOW.for fortran/29_SHOW.data.txt
```

BOOKS posts four cards and rejects three. The net shipment is 50 books. SHOW uses a subroutine and one data card to calculate a running time of 93 minutes with two minutes to spare.

Every submitted job creates a separate directory under `runs/` with the source, optional data, 80-column job deck, console log, printer listing, extracted report and JSON status. Run `node run360.cjs --help` for options and limits. Run `node tests/all.cjs` to check the build, machine, runner, boundary cases and all 58 menu programs.

## Original Portuguese tutorials

Start with the [introduction in Markdown](introducao_ao_ibm_360.md) or read Tutorial 1 in [Word](IBM%20System%20360%20Tutorial%201.docx) or [PDF](IBM%20System%20360%20Tutorial%201.pdf). These are the original files. The Hercules and TK4- material covers a separate route to MVS 3.8j. The browser exercises run DOS/360 26.2.

## Project history

[Luís Cunha](https://github.com/luiscunhacsc) maintains this educational project. The integrated desk uses the processor, operator lessons and disk images from the [Model 30 emulator project](https://github.com/luiscunhacsc/IBM-System-360-Model-30-Emulator/tree/54a0c12606ef81b15714f1e81685e0a469a7bc77). Timing, internal lamps and some service controls are approximate. See the [implementation notes](docs/ENGINE.md) for the exact builds and limitations.

The original tutorial README identifies the tutorial project as MIT-licensed. For the emulator and historical software, see the [source records](docs/ENGINE.md#source-records). For more mainframe resources, browse [Awesome Mainframes](https://github.com/FuzzyMainframes/Awesome-Mainframes).
