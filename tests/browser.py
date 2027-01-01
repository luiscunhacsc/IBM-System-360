"""Offline regression checks for the same index.html a student opens."""
import argparse
import json
import os
from pathlib import Path
import re
from playwright.sync_api import sync_playwright

ROOT = Path(__file__).resolve().parents[1]
URL = (ROOT / 'index.html').as_uri()


def download(p, button):
    with p.expect_download() as save:
        p.click(button)
    return save.value.path().read_text(encoding='utf-8')


def submit(p, expected, success=True):
    p.click('#cbRun')
    p.wait_for_selector('#cbRun:enabled')
    label = p.inner_text('#cbLamp')
    report = p.text_content('#cbPrint')
    if success:
        assert label == 'Job complete', (label, p.inner_text('#cbMessage'), report[:500])
        assert report == expected, (report, expected)
    else:
        assert label == 'Check job', label
        assert expected in report, (expected, p.inner_text('#cbMessage'))


def catalog(p):
    answers = {}
    for folder in ('fortran', 'labs'):
        saved = json.loads((ROOT / folder / 'results.json').read_text(encoding='utf-8'))
        for filename, report in saved.items():
            name = re.sub(r'^\d+_', '', Path(filename).stem)
            answers[('cobol' if filename.endswith('.cob') else 'fortran', name)] = report
    count = 0
    for language, button in [('cobol', '#cbDeskBtn'), ('fortran', '#cbFortranBtn')]:
        p.click(button)
        names = p.locator('#cbSample option').all_text_contents()
        for index, option in enumerate(names):
            name = option.split('/')[0].strip()
            p.select_option('#cbSample', str(index))
            submit(p, answers.pop((language, name)))
            print('PASS', language, name, flush=True)
            count += 1
    assert not answers and count == 58
    print('PASS all 58 menu programs on a single page', flush=True)


def entry_points(p):
    for fragment, button in [('#fortran', '#cbFortranBtn'), ('#cobol', '#cbDeskBtn'),
                             ('#console', '#cbMachineBtn'), ('', '#cbMachineBtn')]:
        p.goto('about:blank')  # Test a fresh launch, not just a change of fragment.
        p.goto(URL + fragment)
        p.wait_for_selector('#cbRun:enabled', state='attached')
        assert p.locator('.cbNav [aria-pressed=true]').count() == 1
        assert p.get_attribute(button, 'aria-pressed') == 'true'
        if button == '#cbMachineBtn':
            assert p.is_visible('#console') and p.is_hidden('#cbDesk')
        else:
            assert p.is_visible('#cbDesk') and p.get_attribute('#cbDesk', 'data-language') == fragment[1:]
            assert p.input_value('#cbSource')
    p.goto(URL + '#fortran')
    p.wait_for_selector('#cbDesk[data-language=fortran]')
    p.goto(URL)
    p.wait_for_selector('#console:visible')
    print('PASS default Operator Console, direct workspace links and in-page navigation', flush=True)


def interaction(p):
    p.evaluate("localStorage.setItem('s360-source','ORIGINAL DRAFT')")
    p.evaluate("localStorage.setItem('cobd-edition-s360-source','COBOL DRAFT')")
    submit(p, 'SEATS LEFT  033')
    status = json.loads(download(p, '#cbStatus'))
    assert status['language'] == 'cobol' and status['clean'] and status['linked'] and status['returnedToReader']
    original = p.input_value('#cbSource')
    assert download(p, '#cbSave').rstrip('\n') == original
    for tab, needle in [('printer','IJS705I'), ('console','EOJ COBD'), ('job','// EXEC COBOL')]:
        p.click(f'[data-cb="{tab}"]')
        record = download(p, '#cbExport')
        assert needle in record, needle
        if tab == 'job':
            assert all(len(line) == 80 for line in record.splitlines())
    p.fill('#cbSource', original.replace('VALUE 87', 'VALUE 109'))
    submit(p, 'SEATS LEFT  011')
    p.click('#cbFortranBtn')
    assert p.input_value('#cbData') == ''
    fortran = p.input_value('#cbSource')
    submit(p, ' 33 SEATS LEFT')
    p.fill('#cbSource', fortran.replace('SOLD=87', 'SOLD=109'))
    submit(p, ' 11 SEATS LEFT')
    assert download(p, '#cbExport') == ' 11 SEATS LEFT\n'
    p.click('#cbDeskBtn')
    assert 'VALUE 109' in p.input_value('#cbSource')
    assert p.text_content('#cbPrint') == 'SEATS LEFT  011'
    print('PASS edits, language drafts, records and downloads', flush=True)

    p.fill('#cbSource', original.replace('PICTURE', 'PIC'))
    submit(p, 'IJS194I', False)
    p.fill('#cbSource', original + '\n // EXEC COBOL')
    p.click('#cbRun')
    assert 'control cards' in p.inner_text('#cbMessage') and p.is_disabled('#cbStatus')
    p.click('#cbReset')
    p.click('#cbRun')
    assert p.is_disabled('#cbMachineBtn') and p.is_disabled('#cbFortranBtn')
    p.click('#cbStop')
    assert 'Stopped' in p.inner_text('#cbMessage')
    submit(p, 'SEATS LEFT  033')
    p.select_option('#cbSample','4')
    p.fill('#cbData','Coimbra 030\n')
    submit(p,'CITY      BOOKS\nCoimbra   030\n01 CRATES  00030 BOOKS')
    p.set_input_files('#cbFile', ROOT / 'labs/13_SHIP.cob')
    p.wait_for_function("document.querySelector('#cbData').value === ''")
    p.set_input_files('#cbDataFile', ROOT / 'labs/13_SHIP.data.txt')
    p.wait_for_function("document.querySelector('#cbData').value.includes('COIMBRA')")
    submit(p, 'CITY      BOOKS\nPORTO     042\nCOIMBRA   018\nLISBON    067\n03 CRATES  00127 BOOKS')
    print('PASS COBOL errors, stop, recovery, case-sensitive data and file import', flush=True)

    p.click('#cbMachineBtn')
    assert '03 CRATES' in p.text_content('#paper') and 'EOJ COBD' in p.text_content('#typePaper')
    p.click('#firstStart')
    p.wait_for_selector('#workshop:visible')
    p.click('#workLeave')
    p.click('[data-s="2000"]')
    p.click('[data-id="dosjob"]')
    p.click('[data-key="dos_fhello"]')
    p.click('#rdrStart')
    p.wait_for_function("document.querySelector('#paper').textContent.includes('EOJ HELLO')")
    assert '2.2361' in p.text_content('#paper') and 'COMPILATION COMPLETE' in p.text_content('#paper')
    assert p.evaluate("localStorage.getItem('s360-source')") == 'ORIGINAL DRAFT'
    assert p.evaluate("localStorage.getItem('cobd-edition-s360-source')") == 'COBOL DRAFT'
    print('PASS shared 1403, 1052, first-session tour, original HELLO and storage isolation', flush=True)

    p.click('#cbFortranBtn')
    assert 'SOLD=109' in p.input_value('#cbSource')
    p.fill('#cbSource', '      WRITE (3,10)\n   10 FORMAT (14H HELLO WORLD)\n      STOP\n      END')
    submit(p, 'SYNTAX', False)
    p.fill('#cbSource', '      K=0\n      I=2/K\n      STOP\n      END')
    submit(p, 'IJT225I', False)
    p.set_input_files('#cbFile', ROOT / 'fortran/29_SHOW.for')
    p.wait_for_function("document.querySelector('#cbSource').value.includes('CALL LENGTH')")
    p.set_input_files('#cbDataFile', ROOT / 'fortran/29_SHOW.data.txt')
    p.wait_for_function("document.querySelector('#cbData').value.includes('021032028')")
    submit(p, 'RUN  93 MIN  SPARE    2\nTIME TO SPARE')
    status = json.loads(download(p, '#cbStatus'))
    assert status['units'] == status['compiled'] == 2 and status['language'] == 'fortran'
    p.fill('#cbData', '021032033006095')
    submit(p, 'RUN  98 MIN  SPARE   -3\nTOO LATE')
    p.click('#cbDeskBtn')
    p.select_option('#cbSample','0')
    submit(p, 'SEATS LEFT  033')
    print('PASS FORTRAN diagnostics, subroutine, edited data and return to COBOL', flush=True)

    for language, button in [('cobol','#cbDeskBtn'), ('fortran','#cbFortranBtn')]:
        p.click(button)
        p.click('#cbAI')
        frame = p.frame_locator('#cbFrame')
        frame.locator('#' + language + '[aria-pressed=true]').wait_for()
        assert 'node run360.cjs ' + language in frame.locator('#request').input_value()
        frame.locator('#goal').fill('Count 120 tickets')
        frame.locator('#apply').click()
        with p.expect_download() as event:
            frame.locator('#save').click()
        assert 'Count 120 tickets' in event.value.path().read_text(encoding='utf-8')
        p.click('#cbClose')
        for width in [320, 390, 600, 800, 1024, 1440]:
            p.set_viewport_size({'width':width,'height':860})
            assert p.evaluate('document.documentElement.scrollWidth <= innerWidth'), (width, language)
    print('PASS AI worksheet, both drafts and six screen widths', flush=True)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--catalog', action='store_true', help='Run all 58 programs instead of interaction tests.')
    args = parser.parse_args()
    with sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.environ.get('CHROMIUM'))
        p = browser.new_page(viewport={'width':1400,'height':910}, offline=True)
        errors = []
        p.set_default_timeout(45000)
        p.on('pageerror', lambda e: errors.append(str(e)))
        p.on('request', lambda r: errors.append(r.url) if r.url.startswith(('http:', 'https:')) else None)
        p.on('dialog', lambda d: d.accept())
        entry_points(p)
        p.click('#cbDeskBtn')
        p.wait_for_selector('#cbRun:enabled')
        if args.catalog:
            catalog(p)
        else:
            interaction(p)
        assert not errors, errors
        print('PASS offline with no page errors or HTTP requests', flush=True)
        browser.close()


if __name__ == '__main__':
    main()
