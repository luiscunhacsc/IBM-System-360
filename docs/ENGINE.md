# Engine, provenance and regression tests

[Project guide](../README.md) · [Operating instructions](OPERATING.md) · [Lab guide](../labs/README.md)

## One machine for both languages

The project ships one self-contained runtime, **index.html**. The browser and the Node.js runner use the same System/360 processor and device modules, the same two IBM 2311 images and the same job builders. A browser session keeps the 2030 panel, card reader, printer and typewriter connected to a single CPU. Each assisted submission starts from clean disk copies. The operator course retains its manual controls.

| Component | Role |
| --- | --- |
| Processor | System/360 instruction execution, 64 KB of core, interrupts, channels and hexadecimal floating point |
| Unit 130, SYSRES | DOS/360 26.2, Basic FORTRAN IV (360N-FO-451) and COBOL D (360N-CB-452, listing CBDCL3-10) |
| Unit 132, WRK11A | Compiler and linkage work space, reset for each assisted job |
| 00C, 00E and 01F | 2540 card reader, 1403 line printer and 1052 operator console |
| [Job builders](../src/jobs.js) and [COBOL support](../src/cobol.js) | Validate fixed columns, make DOS job decks and assess the actual listing and console messages |
| [Browser controller](../src/desk.js) | Attach the desk to the original machine, run IPL and serve the physical records |
| [Node host](../tools/machine.cjs) and [driver](../run360.cjs) | Verify embedded machine and pack hashes, run a job and save the records |
| [Program menu](../tools/catalog.cjs) | Read the editable examples and data from the course folders at build time |

The desk and driver use the expanded SYSRES for both compilers. A temporary change to READ COUNT on the work drive addresses the track wrap needed by COBOL. The first wrap skips R0 and can read the first user record. A second wrap without intervening qualifying I/O fails. The original handler is restored on completion, failure or cancellation. FORTRAN runs with the original handler. The upstream [installation notes](https://github.com/luiscunhacsc/IBM-System-360-Model-30-Emulator/blob/54a0c12606ef81b15714f1e81685e0a469a7bc77/cobol/BUILD.md) describe how the compiler was cataloged.

## Source records

The tutorial repository and the emulator repository have separate histories. The integration uses pinned inputs so that the teaching site can open offline and the underlying processor still has one upstream source.

| Input | Revision or artifact | Use here |
| --- | --- | --- |
| [IBM-System-360](https://github.com/luiscunhacsc/IBM-System-360/tree/5db37122c0deb6e4eec89114bda4c7d3fbf8d88d) | `5db37122c0deb6e4eec89114bda4c7d3fbf8d88d` | Patch base. Keep the three original tutorial files byte for byte and update the README. |
| [Original s360.html](https://github.com/luiscunhacsc/IBM-System-360-Model-30-Emulator/blob/4c379fceda39250fad7385eac15630d99281debf/dist/s360.html) | `4c379fceda39250fad7385eac15630d99281debf` | FORTRAN reference for comparisons and the older Volume II tools |
| [s360-cobol.html](https://github.com/luiscunhacsc/IBM-System-360-Model-30-Emulator/blob/54a0c12606ef81b15714f1e81685e0a469a7bc77/cobol/s360-cobol.html) | `54a0c12606ef81b15714f1e81685e0a469a7bc77` on [pull request 1](https://github.com/luiscunhacsc/IBM-System-360-Model-30-Emulator/pull/1) | Expanded pack, corrected cold start and original operator console. This is the build input. |
| [Teaching kits](https://github.com/luiscunhacsc/IBM-System-360---Fortran-and-Cobol/tree/5b6f074756f431a9b9fdde7a52284e192d62c271) | Basic_FORTRAN_IV_Volume_II_Kit.zip and COBOL_D_Volume_III_Kit.zip | Course cards, reports, workshop and runner. The Volume III launcher matches the pinned pull request. |

The emulator project was previously named `s360-model30-v01`. The two-language snapshot came from the feature branch. Its pull request was open when checked on January 1, 2027. The earlier standalone COBOL page lacks the reset of timer phase, program status word and disk head positions between runs. Its hash differs from the corrected version.

The original FORTRAN launcher is still required by the legacy Volume II **Batch Room** and **Run360.cjs** tools, which check the entire original file. Keep that launcher under its original name for those tools. In this repository, use the integrated desk or the lowercase **run360.cjs** instead. All 32 Volume II examples are available in the desk.

The Model 30 trainer is an independent educational reconstruction by Luís Cunha. See the [upstream sources and fidelity notes](https://github.com/luiscunhacsc/IBM-System-360-Model-30-Emulator/tree/54a0c12606ef81b15714f1e81685e0a469a7bc77) for the emulator, historical IBM software and restoration references. The integration adds no license grant for those materials.

## Rebuild or compare

Use Node.js 22 or 24, without npm packages. Work from the project root. Commit changes to the editable sources and regenerated page together when maintaining a checkout.

```sh
node tools/build.cjs --check
node tools/build.cjs
node tools/build.cjs --check
```

The first command verifies the current bundle. The second regenerates the desk, job adapters, examples and AI worksheet in the tracked page. It reads the unchanged machine and disks from the existing page and checks the surrounding template against its pinned digest. Edit [desk.html](../src/desk.html), [desk.css](../src/desk.css), [desk.js](../src/desk.js), the job modules, the [worksheet](../AI-Workshop.html) or the program files. Edits inside the generated sections of index.html will be overwritten.

To start from an independent copy of the upstream launcher, download the **raw** file from the pinned COBOL link. Pass its local path, adjusting the sample path as needed. Omit `--check` to recreate a missing index.html. The builder does not download files.

```sh
node tools/build.cjs --check --from ../s360-cobol.html
node tests/regression.cjs ../s360.html
```

The second command takes the separate original FORTRAN launcher. It compares all five built-in FORTRAN decks, compiler identification, diagnostics and output against that system. Timestamps and instruction counts may vary.

| File | SHA-256 of upstream HTML, LF line endings |
| --- | --- |
| Basic FORTRAN IV | `4a4712b37b362d3e22b4f9e871db1775186e1d8e353ec4e3f4a17a9385668fd9` |
| Expanded COBOL D | `ba350366275a09714747d90f5e93e80ce59207efaa4b664974d546cdf6967a14` |

## Tests

```sh
node tests/all.cjs
```

The command runs the build comparison, the drive and original job checks, the CLI tests, the six LOAN boundary runs, and the 58-program replay. CLI tests use temporary directories. The replay compares reports to independent records in each course folder. Reference results stay out of the application bundle.

For the optional browser checks, install Python 3 and Playwright in a test environment, then install Playwright’s Chromium or set the CHROMIUM environment variable to an existing executable.

```sh
python -m pip install playwright
python -m playwright install chromium
python tests/browser.py
python tests/browser.py --catalog
```

The first browser test checks edited source, imports, downloads, the original HELLO job, recovery, both language drafts, the AI worksheet and six viewport widths. The second submits every menu item in a single offline browser session. Both fail on script errors or HTTP requests.

## Limits

- The processor executes instructions. Timing and some panel indications are approximate. The trainer synthesizes read-only storage lamps from execution activity and simplifies some maintenance controls. It does not simulate the Model 30 microprogram.
- Assisted runs cover one COBOL D program or a FORTRAN main program with optional subprograms, sequential reader input and printed output. Unexpected requests for operator intervention can cause cancellation. Use the operator console for manual exercises.
- Each source or input deck may contain up to 2,000 cards of up to 80 columns. File imports are capped at 1 MiB per file. Execution stops at about 30 million instructions, 8,000 lines or 2,400 simulated seconds. The command-line host also imposes a 60-second execution timeout.
- CLI exit 0 means the technical checks passed. Exit 1 indicates an unsuccessful or unverified submission. Exit 2 indicates an input, setup or file error. The checker treats compiler warnings conservatively and may flag a report that looks like a system diagnostic. Inspect the complete listing and operator log if in doubt.
