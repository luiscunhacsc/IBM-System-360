# Night Shift labs

Open [index.html](../index.html) locally. Choose **COBOL D** or **Basic FORTRAN IV**, select a program by name, and click **Run COBOL** or **Run FORTRAN**. Each of the 58 examples loads its source and any matching data cards. When importing your own files, choose **Open .cob** or **Open .for** first, then **Open data**. Opening new source clears the imported data.

## Start with the same problem in both languages

A theater has 120 seats and has sold 87 tickets. Run SEATS in each language. How many tickets can you still sell?

| Source | First printout | Try next |
| --- | --- | --- |
| [COBOL D](02_SEATS.cob) | `SEATS LEFT  033` | On card 000100, change `VALUE 87.` to `VALUE 109.` |
| [Basic FORTRAN IV](SEATS.for) | ` 33 SEATS LEFT` | Change `SOLD=87` to `SOLD=109`. Keep the initial spaces. |

Both changes leave 11 seats. COBOL uses `PICTURE 999` to fill all three digits. FORTRAN prints an integer in a field three columns wide with `I3`. Compare the leading zeros with the leading blanks.

For a second comparison, run [COBOL LOAN](21_LOAN.cob) and [FORTRAN LOAN](LOAN.for) with requests for 15, 16, and 17 copies. The shelf holds exactly 16. The order for 16 should go through. Which branch implements that rule in each language?

## COBOL D · Volume III

| Lab | Source | Experiment |
| --- | --- | --- |
| 01 | [HELLO](01_HELLO.cob) | Change the 16-character greeting. |
| 02 | [SEATS](02_SEATS.cob) | Subtract admissions from capacity. |
| 03 | [LABEL](03_LABEL.cob) | Copy a group and change its original fields. |
| 04 | [GROSS](04_GROSS.cob) | Compare packed decimal storage with the edited print field. |
| 05 | [CHANGE](05_CHANGE.cob) | Test a customer paying the exact amount due. |
| 06 | [SHARE](06_SHARE.cob) | Divide cents and account for the remainder. |
| 07 | [LIMIT](07_LIMIT.cob) | Test attendance below, at, and above capacity. |
| 08 | [SIZE](08_SIZE.cob) | Catch a total that will not fit in two digits. |
| 09 | [FUND](09_FUND.cob) | Round each year and print five balances. |
| 10 | [STOCK](10_STOCK.cob) | Fill boxes until too few items remain. |
| 11 | [ROWS](11_ROWS.cob) | Traverse three occurrences and count admissions. |
| 12 | [PEAK](12_PEAK.cob) | Choose the first show in a tie. |
| 13 | [SHIP](13_SHIP.cob) | Read one city and quantity per [card](13_SHIP.data.txt). |
| 14 | [GROUP](14_GROUP.cob) | Print one subtotal per [contiguous group](14_GROUP.data.txt). |
| 15 | [WAGES](15_WAGES.cob) | Multiply whole hours by a [rate with implied cents](15_WAGES.data.txt). |
| 16 | [TALLY](16_TALLY.cob) | Count a [trusted deck](16_TALLY.data.txt) of outgoing crates. |
| 17 | [SPLIT](17_SPLIT.cob) | Route quantities by [transaction type](17_SPLIT.data.txt). |
| 18 | [CHECK](18_CHECK.cob) | Check the [input](18_CHECK.data.txt) before treating it as digits. |
| 19 | [AUDIT](19_AUDIT.cob) | Count and locate [bad records](19_AUDIT.data.txt). |
| 20 | [BOOKS](20_BOOKS.cob) | Reconcile [every card](20_BOOKS.data.txt) and print a signed net. |
| 21 | [LOAN](21_LOAN.cob) | Apply a lending rule in both languages. |
| 22 | [DISCNT](22_DISCNT.cob) | Apply a group discount and round to cents. |
| 23 | [STUBS](23_STUBS.cob) | Print an inclusive range without rolling over. |
| 24 | [VOTE](24_VOTE.cob) | Count exact uppercase Y and N votes and flag [other cards](24_VOTE.data.txt). |

Use one line per record with spaces in fixed columns. The runner pads short cards to 80 columns and supplies DOS control cards. Read each FD for the field layout. Labs 13–17 assume trusted numeric fields. Labs 16–20 use the city in columns 1–8, transaction type in 9, and three quantity digits in 10–12.

BOOKS checks for a nonblank city, S or R, a positive three-digit quantity, and blank columns 13–80. It accepts repeated transactions and does not check cities against a directory. Try adding a character in column 13 of the first data card. Why can the report still say `CARDS BALANCE`?

## Basic FORTRAN IV · Volumes II and III

The [32 numbered programs](../fortran/) follow Volume II. The [Volume III copy of SEATS](SEATS.for) is identical to [02_SEATS](../fortran/02_SEATS.for) and appears once in the menu. [LOAN](LOAN.for) and [REEL](REEL.for) bring the FORTRAN total to 34.

| Programs | Focus | Try this |
| --- | --- | --- |
| 01–07 | Arithmetic and printing | In [RATES](../fortran/04_RATES.for), compare integer division with `FLOAT(N)/2.0`. |
| 08–13 | Branches and loops | In [CHECK](../fortran/08_CHECK.for), test each sign of `N-K`. |
| 14–21 | Arrays, functions, and precision | In [PREC](../fortran/19_PREC.for), compare single and double precision after adding one. |
| 22–25 | Formatted card input | In [SCAN](../fortran/22_SCAN.for), find both four-column fields in [01200087](../fortran/22_SCAN.data.txt). |
| 26–29 | Multiple program units | In [SHOW](../fortran/29_SHOW.for), replace 028 in the [data card](../fortran/29_SHOW.data.txt) with 030, then 033. Can you catch the last bus? |
| 30–32 | Timing and input checks | In [ECHO](../fortran/32_ECHO.for), change the first [time](../fortran/32_ECHO.data.txt) and keep the last card at 00.00. |
| LOAN and REEL | Library orders and projection speeds | In [REEL](REEL.for), divide 2,160 frames by each of the three speeds and compare your answers with the printout. |

## Run from the repository root

```sh
node run360.cjs cobol labs/02_SEATS.cob
node run360.cjs fortran fortran/02_SEATS.for
node run360.cjs cobol labs/20_BOOKS.cob labs/20_BOOKS.data.txt
node run360.cjs fortran fortran/29_SHOW.for fortran/29_SHOW.data.txt
node tests/lessons.cjs
```

The last command runs all 58 distinct jobs in a temporary directory. It compares each report, including spacing, with the recorded [Volume II](../fortran/results.json) and [Volume III](results.json) answers. Neither the runner nor the program menu reads those test answers.
