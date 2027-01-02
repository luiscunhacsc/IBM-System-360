# Arquivo 360 · IBM System/360 Model 30

[Visitar em português](https://ibm-system-360.luiscunha85.chatgpt.site/) · [Visit in English](https://ibm-system-360.luiscunha85.chatgpt.site/en) · [Operator Console with Home navigation](https://ibm-system-360.luiscunha85.chatgpt.site/en#console)

This is the bilingual exhibition by Luís Cunha, as published on January 2, 2027 (v9). It brings together the history of the Model 30 in Portugal, a 3D reconstruction, a punched-card lab, the SEATS programming lesson and the three English *Night Shift* manuals. For the standalone emulator, use the [parent project](../README.md).

## Run locally · Executar localmente

From this repository's root, with Node.js 22 or 24, run:

```sh
node arquivo-360/verify.cjs
node arquivo-360/preview.cjs
```

Open [Português](http://127.0.0.1:8080/) or [English](http://127.0.0.1:8080/en). No package installation is needed. Stop with Ctrl+C. To use another port, append its number to the second command. Run from a local server, not by opening the HTML files individually: the language switch, clean URLs and the guided lesson rely on routing and same-origin access.

**Em português:** executa os dois comandos na raiz do projeto e abre a ligação «Português». O guia SEATS usa a cópia local. A consola livre usa o emulador publicado no GitHub Pages e requer Internet. Na barra superior, escolhe **Início** para regressar à exposição. Guarda o teu trabalho antes de recarregares ou fechares o separador.

## Where to make changes

- **Exhibition:** `dist/index.html` (PT-PT) and `dist/en.html` (EN-US). Update both documents and the live translations in `idioma.js` together. The HTML, CSS and JavaScript are the source; there is no compilation step.
- **Navigation and cards:** `arquivo.js`, `estilo.css`, `inicio.css` and `idioma.css`. The URLs ending in `#console`, `#fortran` and `#cobol` open the workspace within the exhibition. Free mode loads the [live emulator](https://luiscunhacsc.github.io/IBM-System-360/) over the Internet. Returning Home and reopening Emulator in the same tab keeps that frame alive.
- **Guided SEATS:** `guia.js`, `guia.css` and the local snapshot `sessao.html`. This is separate from the live emulator. The lesson uses the same-origin frame to point to the controls. Try [FORTRAN IV](https://ibm-system-360.luiscunha85.chatgpt.site/en#guia-fortran) or [COBOL D](https://ibm-system-360.luiscunha85.chatgpt.site/en#guia-cobol). The companion pages are `programar-ibm-360.html` and `programming-ibm-360.html`.
- **3D viewer:** `modelo.html`, `model-30.html` and `idioma-modelo.js`. The reconstruction has fallback views for browsers without WebGL.
- **Assets:** `dist/assets/` includes the fonts, flags, illustrations, historical excerpts, and the original English PDFs. Keep the sources and credits shown in the [exhibition](https://ibm-system-360.luiscunha85.chatgpt.site/en#fontes). See the [Plex license](dist/assets/Plex-LICENSE.txt) and [emulator source records](../docs/ENGINE.md#source-records). Inclusion does not grant a new license to third-party material.

## Reproducing this snapshot

`files.json` lists the SHA-256 digest of every file in `dist/`. The check verifies those bytes, local HTML links, clean routes and the navigation markup. Review and update the manifest after intentional edits. To run the separate emulator regression suite from the repository root, use `node tests/all.cjs`.

For hosting, serve **only this folder's dist directory as the site root**, with extensionless HTML routes (e.g. /en → en.html), index.html and a 404 fallback. The canonical URLs, language alternates, social metadata, structured data, robots.txt and sitemap.xml identify the original public exhibition. This archive is a snapshot, not an automatic deployment or sync of the exhibition. The root index.html in the repository remains the standalone emulator.
