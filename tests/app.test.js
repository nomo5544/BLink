// Запуск: npm install && npm test   (потрібен jsdom; bibleTextUK.json має лежати в корені проєкту)
const fs = require('fs');
const path = require('path');
const assert = require('assert');
const { JSDOM } = require('jsdom');

const root = path.join(__dirname, '..');
const html = fs.readFileSync(path.join(root, 'index.html'), 'utf8');
const script = ['bibleI18nData.js', 'bibleRefs.js', 'pageStorage.js', 'textPage.js']
    .map(f => fs.readFileSync(path.join(root, f), 'utf8'))
    .join('\n');
const importScript = fs.readFileSync(path.join(root, 'importFile.js'), 'utf8');
const fixture = (name) => fs.readFileSync(path.join(__dirname, 'fixtures', name));
const toArrayBuffer = (b) => b.buffer.slice(b.byteOffset, b.byteOffset + b.byteLength);
const bible = JSON.parse(fs.readFileSync(path.join(root, 'bibleTextUK.json'), 'utf8'));

async function makeApp(store, touch, envSetup) {
    const dom = new JSDOM(html, { runScripts: 'outside-only', url: 'http://localhost/' });
    await new Promise(r => dom.window.addEventListener('load', r));
    if (touch) dom.window.matchMedia = (q) => ({ matches: !/hover:\s*hover/.test(q) });
    for (const k in (store || {})) dom.window.localStorage.setItem(k, store[k]);
    dom.window.fflate = require('fflate');
    dom.window.TextDecoder = require('util').TextDecoder; // у справжньому браузері він є
    dom.window.scrollTo = (x, y) => {
        const top = typeof x === 'object' && x !== null ? (x.top || 0) : (y || 0);
        dom.window.scrollY = top;
        dom.window.document.documentElement.scrollTop = top;
    };
    dom.window.requestAnimationFrame = (fn) => dom.window.setTimeout(fn, 0);
    dom.window.cancelAnimationFrame = (id) => dom.window.clearTimeout(id);
    Object.defineProperty(dom.window.navigator, 'language', { value: 'uk', configurable: true });
    Object.defineProperty(dom.window.navigator, 'languages', { value: ['uk'], configurable: true });
    if (envSetup) envSetup(dom.window);
    dom.window.eval(script + '\nwindow.__bookLookup = bookLookup; window.__bibleBooks = BIBLE_BOOKS; window.__pagesPersistPromise = () => pagesPersistPromise; window.__pagesHydratePromise = () => pagesHydratePromise;');
    dom.window.eval(importScript);
    return dom.window;
}

let passed = 0, failed = 0;
const queue = [];
function test(name, fn) { queue.push({ name, fn }); }
function section(title) { queue.push({ title }); }
// масиви з jsdom належать іншому realm, тому порівнюємо через JSON
const same = (a, b) => assert.strictEqual(JSON.stringify(a), JSON.stringify(b));

let w;
const refs = (text) => Array.from(w.findReferences(text)).map(r => [r.book, r.chapter, r.verses].join('|'));

section('Розпізнавання посилань');
test('базові форми', () => {
    same(refs('Матвія 5:3'), ['Від Матвія|5|3']);
    same(refs('Буття 1.1'), ['Буття|1|1']);
    same(refs('2Кор 3.4-6'), ['2 до Коринтян|3|4-6']);
    same(refs('Рим. 8:28'), ['До Римлян|8|28']);
});
test('«1Петр 4:11» та «1 Петра 4:11»', () => {
    same(refs('1Петр 4:11'), ['1 Петра|4|11']);
    same(refs('1 Петра 4:11'), ['1 Петра|4|11']);
});
test('«Об\'явлення» з прямим і типографським апострофом', () => {
    same(refs("Об'явлення 21:4").map(x => x.split('|').slice(1).join('|')), ['21|4']);
    same(refs('Об’явлення 21:4').map(x => x.split('|').slice(1).join('|')), ['21|4']);
});
test('списки віршів і довге тире', () => {
    same(refs('Мт 5:3,5'), ['Від Матвія|5|3,5']);
    same(refs('Мт 5:3—5'), ['Від Матвія|5|3-5']);
    same(refs('Мт 5:3-5, 7'), ['Від Матвія|5|3-5,7']);
});
test('короткі скорочення розпізнаються без обмежень: «як 5», «ам 3», «об 8», «іс 53»', () => {
    same(refs('Я купив як 5 яблук').map(x => x.split('|').slice(1).join('|')), ['5|']);
    same(refs('ам 3').map(x => x.split('|').slice(1).join('|')), ['3|']);
    same(refs('Це було об 8 годині').map(x => x.split('|').slice(1).join('|')), ['8|']);
    same(refs('іс 53:5').map(x => x.split('|').slice(1).join('|')), ['53|5']);
    assert.ok(refs('Я купив як 5 яблук')[0].startsWith('Якова'), refs('Я купив як 5 яблук')[0]);
    assert.ok(refs('ам 3')[0].startsWith('Амос'));
    assert.ok(refs('Як 5:16')[0].startsWith('Якова'));
});
test('слова, що лише містять скорочення, як і раніше, не чіпаються', () => {
    same(refs('Усіх 3 рази'), []);
    same(refs('Сам 5 разів'), []);
});
test('слово-частина не дає Амос (Филип’янам)', () => {
    const r = refs('Филип’янам 4:13');
    assert.ok(r.every(x => !x.startsWith('Амос')), r.join());
});
section('DOM: посилання, розділене тегами, та атрибути');
test('<b>Мт</b> 5:3 розпізнається', () => {
    const el = w.document.createElement('div');
    el.innerHTML = '<p><b>Мт</b> 5:3 і ще</p>';
    w.linkifyReferences(el);
    const spans = el.querySelectorAll('.bible-link');
    assert.ok(spans.length >= 1);
    assert.strictEqual(spans[0].dataset.book, 'Від Матвія');
    assert.strictEqual(el.textContent, 'Мт 5:3 і ще');
});
test('атрибути не чіпаються', () => {
    const el = w.document.createElement('div');
    el.innerHTML = '<span title="Ос 5 Мт 5:3" data-x="Пс 23:1">текст</span>';
    w.linkifyReferences(el);
    assert.strictEqual(el.querySelectorAll('.bible-link').length, 0);
    assert.strictEqual(el.firstChild.getAttribute('title'), 'Ос 5 Мт 5:3');
});
test('кілька посилань в одному вузлі', () => {
    const el = w.document.createElement('div');
    el.textContent = 'Пс 23:1 та Ів 3:16 і Рим 8:28';
    w.linkifyReferences(el);
    assert.strictEqual(el.querySelectorAll('.bible-link').length, 3);
    assert.strictEqual(el.textContent, 'Пс 23:1 та Ів 3:16 і Рим 8:28');
});

section('Санітизація');
test('прибирає скрипти, картинки, обробники подій', () => {
    const out = w.sanitizeHtml('<p onclick="x()">Привіт<script>alert(1)</script><img src=x onerror=alert(1)></p>').innerHTML;
    assert.strictEqual(out, '<p>Привіт</p>');
});
test('javascript: у посиланнях блокується, https дозволений', () => {
    assert.ok(!/href/.test(w.sanitizeHtml('<a href="javascript:alert(1)">x</a>').innerHTML));
    assert.ok(/href="https:\/\/a\.b"/.test(w.sanitizeHtml('<a href="https://a.b">x</a>').innerHTML));
});
test('стилі: лишаються кольори, url() прибирається', () => {
    const out = w.sanitizeHtml('<span style="color: red; background: url(x); font-weight: bold; position: fixed">a</span>').innerHTML;
    assert.ok(out.includes('color: red') && out.includes('font-weight: bold'));
    assert.ok(!out.includes('url') && !out.includes('position'));
});
test('форматування зберігається: шрифт, розмір, відступ, <font>, вирівнювання', () => {
    const out = w.sanitizeHtml('<p align="center" style="text-indent: 20px; margin: 0"><font color="blue" face="Arial" size="4">a</font> <span style="font-family: \'Times New Roman\', serif; font-size: 14pt; color: rgb(192, 0, 0); font-weight: 700; font-style: italic">b</span></p>').innerHTML;
    for (const part of ['align="center"', 'text-indent: 20px', '<font', 'color="blue"', 'face="Arial"', 'Times New Roman', 'font-size: 14pt', 'rgb(192, 0, 0)', 'font-weight: 700', 'font-style: italic']) {
        assert.ok(out.includes(part), 'втрачено: ' + part + '\n' + out);
    }
});
test('небезпечні стилі все одно відсікаються', () => {
    const out = w.sanitizeHtml('<p style="position: fixed; background: url(http://x); width: expression(alert(1)); color: red">a</p>').innerHTML;
    assert.ok(out.includes('color: red') && !/position|url|expression/.test(out), out);
});
test('Google Docs: списки, інтервали, таблиця, картинки зберігаються', () => {
    const html = '<b style="font-weight:normal;" id="docs-internal-guid-1"><h1 dir="ltr" style="line-height:1.38;margin-top:20pt;margin-bottom:6pt;"><span style="font-size:20pt;font-family:Arial,sans-serif;font-weight:400;white-space:pre-wrap;">Заголовок</span></h1>' +
        '<ul style="margin-top:0;margin-bottom:0;padding-inline-start:48px;"><li style="list-style-type:disc;font-size:11pt;" aria-level="1"><p style="line-height:1.38;text-align:justify;margin-top:0pt;margin-bottom:0pt;"><span style="font-size:11pt;">Пункт</span></p></li></ul>' +
        '<table style="border:none;border-collapse:collapse;table-layout:fixed;width:468pt"><colgroup><col width="100" /><col width="300" /></colgroup><tbody><tr><td style="border-left:solid #000000 1pt;vertical-align:top;padding:5pt 5pt 5pt 5pt;">A</td></tr></tbody></table>' +
        '<img src="https://lh7.googleusercontent.com/abc" width="200"><img src="data:image/png;base64,AAAA"></b>';
    const out = w.sanitizeHtml(html).innerHTML;
    for (const part of ['margin-top: 20pt', 'margin-bottom: 6pt', 'line-height: 1.38', 'padding-inline-start: 48px',
        'list-style-type: disc', 'text-align: justify', 'table-layout: fixed', 'border-left: solid #000000 1pt',
        'padding: 5pt 5pt 5pt 5pt', '<col width="100">', 'https://lh7.googleusercontent.com/abc', 'font-weight: normal']) {
        assert.ok(out.includes(part), 'втрачено: ' + part + '\n' + out);
    }
    assert.ok(!out.includes('data:image'), 'data: картинки мають відсікатись');
});
test('розміри з Docs масштабуються пропорційно, стовпці стають відсотками', () => {
    const el = w.sanitizeHtml('<h1 style="margin-top:20pt"><span style="font-size:20pt">A</span></h1><p style="margin:0pt 0pt 10pt 36pt"><span style="font-size:11pt">B</span></p><table><colgroup><col width="100"><col width="300"></colgroup><tbody><tr><td>x</td><td>y</td></tr></tbody></table><h2>Без розміру</h2>');
    w.scaleDocUnits(el);
    const html = el.innerHTML;
    assert.ok(html.includes('font-size: calc(20pt * var(--k-pt))'), html);
    assert.ok(html.includes('calc(36pt * var(--k-pt))'), html);
    assert.ok(/<col style="width: 25%;?">/.test(html) && /<col style="width: 75%;?">/.test(html), html);
    assert.ok(el.querySelector('h2').classList.contains('plain-h'));
    assert.ok(!el.querySelector('h1').classList.contains('plain-h'));
});
test('Word: одиниці cm/in переводяться в масштабовані pt', () => {
    const el = w.sanitizeHtml('<p style="margin: 0cm 0cm 8pt 1.27cm; text-indent: -0.5in">a</p>');
    w.scaleDocUnits(el);
    const h = el.innerHTML;
    assert.ok(h.includes('calc(0pt * var(--k-pt))') && h.includes('calc(36pt * var(--k-pt))') && h.includes('calc(-36pt * var(--k-pt))'), h);
});
test('Word: абзаци-пункти стають справжніми вкладеними списками', () => {
    const bullet = (lvl, mark, text, ml) => `<p class="MsoListParagraph" style="margin-left:${ml}pt;text-indent:-18pt"><span style="font-family:Symbol"><span>${mark}<span style="font:7pt 'Times New Roman'">&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; </span></span></span><b>${text}</b></p>`;
    const num = (n, text) => `<p class="MsoListParagraph" style="margin-left:36pt;text-indent:-18pt"><span>${n}<span>&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp; </span></span>${text}</p>`;
    const html = '<p class="MsoNormal">Вступ</p>' + bullet(1, '·', 'Перший', 36) + bullet(2, 'o', 'Вкладений', 72) + bullet(1, '·', 'Другий', 36) +
        '<p class="MsoNormal">Між списками</p>' + num('1.', 'Раз') + num('2.', 'Два');
    const out = w.sanitizeHtml(html);
    assert.strictEqual(out.querySelectorAll('ul').length, 2, out.innerHTML);   // зовнішній + вкладений
    assert.strictEqual(out.querySelectorAll('ol').length, 1);
    assert.strictEqual(out.querySelectorAll('li').length, 5);
    assert.strictEqual(out.querySelector('ul > li > ul > li').textContent, 'Вкладений');
    assert.strictEqual(out.querySelector('ul').getAttribute('style'), 'list-style-type: disc');
    assert.strictEqual(out.querySelector('ul ul').getAttribute('style'), 'list-style-type: circle');
    assert.strictEqual(out.querySelector('ol').getAttribute('style'), 'list-style-type: decimal');
    assert.ok(!/·|Symbol|&nbsp;/.test(out.innerHTML.replace(/\u00a0/g, '&nbsp;')) && !out.textContent.includes('\u00a0\u00a0'), 'маркери-символи мають зникнути: ' + out.innerHTML);
    assert.ok(out.querySelector('li b'), 'жирний у пункті зберігається');
    assert.strictEqual(out.querySelector('p').textContent, 'Вступ');
});
test('Word: звичайний абзац із цифрою на початку не стає списком', () => {
    const out = w.sanitizeHtml('<p class="MsoNormal">1. Звичайний текст</p>');
    assert.strictEqual(out.querySelectorAll('ol, ul').length, 0);
});
test('панелі форматування (кнопки «Ж») у діалозі немає', () => {
    assert.strictEqual(w.document.getElementById('boldBtn'), null);
    assert.strictEqual(w.document.querySelectorAll('.editor-toolbar').length, 0);
});
test('CSS: блок із текстом не є областю прокрутки (інакше тачпад не гортає сторінку над текстом)', () => {
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const rules = [...css.matchAll(/(^|\})\s*([^{}]+)\{([^{}]*)\}/g)].filter(m => /^\s*#textcontent\s*$/.test(m[2]));
    assert.ok(rules.length > 0);
    for (const r of rules) assert.ok(!/overflow(?!-wrap)/.test(r[3]), 'У #textcontent не має бути overflow: ' + r[3]);
    assert.ok(!/#f0e6d2/i.test(css), 'бежеве поле (#f0e6d2) прибране повністю');
    assert.match(/(?:^|\n)body\s*\{([^}]*)\}/.exec(css)[1], /background-color:\s*#fff/i);
    assert.match(/(?:^|\n)\s*\.paper-page\s*\{([^}]*)\}/.exec(css)[1], /overflow-x:\s*clip/);
    assert.match(/(?:^|\n)\s*\.folder-container\s*\{([^}]*)\}/.exec(css)[1], /overflow-x:\s*clip/);
    assert.match(/(?:^|\n)\s*#textcontent\s*\{([^}]*)\}/.exec(css)[1], /overflow-wrap:\s*anywhere/);
    assert.match(/#textcontent\s+pre\s*\{([^}]*)\}/.exec(css)[1], /white-space:\s*pre-wrap/);
    assert.ok(w.sanitizeHtml('<p style="white-space: nowrap">a</p>').innerHTML.includes('white-space: pre-wrap'));
    assert.ok(w.sanitizeHtml('<span style="white-space: pre">a</span>').innerHTML.includes('white-space: pre-wrap'));
});
test('CSS: діалог вище за панель операційного меню й кнопку «+»', () => {
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const modalZ = +/\.modal\s*\{[^}]*z-index:\s*(\d+)/.exec(css)[1];
    const panelZ = +/\.op-menu-panel\s*\{[^}]*z-index:\s*(\d+)/.exec(css)[1];
    assert.ok(modalZ > panelZ, `modal ${modalZ} має бути більше за ${panelZ}`);
});
test('Word (.docx): форматування, списки, таблиця, посилання', async () => {
    const html = await w.BibleImport.docxToHtml(toArrayBuffer(fixture('sample.docx')));
    const d = w.sanitizeHtml(html); // те саме, що відбувається при збереженні
    const out = d.innerHTML;
    assert.ok(d.querySelector('h1') && d.querySelector('h2'), 'заголовки');
    assert.ok(/<span style="font-weight: 700">жирний<\/span>/.test(out) && /font-style: italic">курсив/.test(out), 'жирний і курсив');
    assert.ok(/text-decoration: underline">підкреслений/.test(out) && /line-through">закреслений/.test(out), 'підкреслення й закреслення');
    assert.ok(/color: #C00000/i.test(out) && /background-color: #ffff00/.test(out), 'колір і виділення');
    assert.ok(/font-family: 'Times New Roman',serif|font-family: 'Times New Roman', serif/.test(out) && out.includes('font-size: 14pt'), 'інший шрифт і розмір');
    assert.ok(d.querySelector('sup') && d.querySelector('sup').textContent === '2', 'верхній індекс');
    assert.ok(out.includes('text-align: center') && out.includes('text-align: justify') && out.includes('text-indent: 35.45pt'), 'вирівнювання та відступ');
    assert.ok(d.querySelectorAll('ul').length >= 2 && d.querySelectorAll('ol').length === 1 && d.querySelectorAll('li').length === 7, 'списки: ' + d.querySelectorAll('li').length);
    assert.ok(out.includes('list-style-type: disc') && out.includes('list-style-type: decimal'), 'тип маркерів');
    assert.ok(d.querySelector('table td[colspan="2"]') && d.querySelector('table td[rowspan="2"]'), 'об\'єднання клітинок');
    assert.ok(/background-color: #FFF2CC/i.test(out) && /border-top: 0.5pt solid #000000/.test(out), 'заливка та рамки клітинок');
    assert.ok(d.querySelector('a[href="https://example.com/"]'), 'гіперпосилання');
    assert.ok(d.textContent.includes('Мт 5:3-5'));
    // біблійні посилання знаходяться в імпортованому тексті
    w.linkifyReferences(w.scaleDocUnits(d));
    assert.ok(d.querySelectorAll('.bible-link').length >= 1, 'посилання на вірші підсвічуються');
});
test('Word (.docx): тип нумерації та контекстний інтервал як у Word', async () => {
    const html = await w.BibleImport.docxToHtml(toArrayBuffer(fixture('sample.docx')));
    const d = w.sanitizeHtml(html);
    const items = [...d.querySelectorAll('ul > li')].map(li => li.getAttribute('style'));
    assert.ok(/margin-bottom: 0pt/.test(items[0]), 'між однаковими пунктами немає інтервалу');
    assert.ok(/margin-bottom: 10pt/.test(items[1]), 'після останнього пункту інтервал є');
});
test('Word (.docx): помилки зрозумілі', async () => {
    await assert.rejects(() => w.BibleImport.docxToHtml(new Uint8Array([1, 2, 3, 4]).buffer), /не схоже на документ Word/);
});
test('TXT: UTF-8 та windows-1251, порожні рядки зберігаються', async () => {
    const utf = w.BibleImport.txtToHtml(w.BibleImport.decodeText(toArrayBuffer(fixture('sample.txt'))));
    assert.strictEqual((utf.match(/<p /g) || []).length, 4);
    assert.ok(utf.includes('<p style="margin: 0"><br></p>') && utf.includes('Мт 5:3'));
    assert.ok(w.BibleImport.decodeText(toArrayBuffer(fixture('cp1251.txt'))).startsWith('Привіт, світе!'));
});
test('Файли: .gdoc, .doc та невідомі формати пояснюються', async () => {
    const f = (name) => new w.File(['x'], name);
    await assert.rejects(() => w.BibleImport.fileToHtml(f('конспект.gdoc')), /ярлик Google Диска.*\.docx/s);
    await assert.rejects(() => w.BibleImport.fileToHtml(f('a.doc')), /\.doc.*\.docx/s);
    await assert.rejects(() => w.BibleImport.fileToHtml(f('a.xlsx')), /не підтримується/);
    const ok = await w.BibleImport.fileToHtml(new w.File([fixture('simple.docx')], 'Мій урок.docx'));
    assert.strictEqual(ok.title, 'Мій урок');
    assert.ok(ok.html.includes('Просто один абзац.'));
});
test('Діалог: кнопка «Завантажити» перша в рядку заголовка, з підказкою розширень при наведенні', () => {
    const btn = w.document.getElementById('importFileBtn');
    const header = w.document.querySelector('#addDialog .modal-header-container');
    assert.ok(btn && w.document.getElementById('fileInput').hidden);
    assert.strictEqual(btn.textContent, 'Завантажити');
    assert.ok(/Word/.test(btn.title) && /PDF/.test(btn.title) && /TXT/.test(btn.title), 'при наведенні показуються формати');
    assert.ok(/docx/.test(w.document.getElementById('fileInput').accept) && /pdf/.test(w.document.getElementById('fileInput').accept));
    assert.strictEqual(header.firstElementChild, btn, 'кнопка «Завантажити» перша в рядку');
    assert.strictEqual(btn.nextElementSibling, w.document.getElementById('pageTitle'), 'далі поле назви');
    assert.strictEqual(w.document.getElementById('pageTitle').placeholder, 'Назва вкладки', 'підказка поля назви містить лише «Назва вкладки»');
    assert.strictEqual(btn.nextElementSibling.nextElementSibling, w.document.querySelector('#addDialog .modal-buttons'), 'далі кнопки Зберегти та Скасувати');
    assert.strictEqual(w.document.getElementById('fileStatus').hidden, true, 'підказка під рядком прихована до завантаження');
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const headerCss = /\.modal-header-container\s*\{([^}]*)\}/.exec(css)[1];
    assert.strictEqual(/gap:\s*(\d+)px/.exec(headerCss)[1], '10', 'відстань у рядку заголовка 10px');
    const buttonsCss = /\.modal-buttons\s*\{([^}]*)\}/.exec(css)[1];
    assert.strictEqual(/gap:\s*(\d+)px/.exec(buttonsCss)[1], '10', 'відстань між кнопками 10px');
    const titleCss = /#pageTitle\s*\{([^}]*)\}/.exec(css)[1];
    const titleH = /height:\s*(\d+)px/.exec(titleCss)[1];
    for (const cls of ['file-import-btn', 'save-btn', 'cancel-btn']) {
        const rule = new RegExp(`(?:^|\\n)\\.${cls}\\s*\\{([^}]*)\\}`).exec(css)[1];
        assert.strictEqual(/border-radius:\s*(\d+)px/.exec(rule)[1], '8', `${cls} має радіус 8px`);
        assert.strictEqual(/height:\s*(\d+)px/.exec(rule)[1], titleH, `${cls} має таку ж висоту, як поле назви`);
        assert.ok(/padding:\s*7px\s+13px/.test(rule), `${cls} має відступи 7px 13px`);
        assert.ok(/font-family:\s*inherit/.test(rule), `${cls} наслідує шрифт як кнопка завантаження`);
        assert.ok(/font-size:\s*19px/.test(rule), `${cls} має однаковий розмір шрифту 19px`);
    }
    const importRule = /(?:^|\n)\.file-import-btn\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(/(?:^|[;\s])width:\s*\d+px/.test(importRule), 'кнопка завантаження має фіксовану ширину');
    assert.ok(/flex:\s*0\s+0\s+auto/.test(importRule), 'кнопка завантаження не розтягується у flex');
    const saveBtnRule = /(?:^|\n)\.save-btn\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(saveBtnRule, /background:\s*#F7E7CE/i);
    assert.match(saveBtnRule, /color:\s*#3b1c04/i);
    const saveBtnDisabledRule = /(?:^|\n)\.save-btn:disabled\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(saveBtnDisabledRule, /background:\s*#fff/i);
    assert.match(saveBtnDisabledRule, /color:\s*#000/i);
});
test('Смуга прогресу: видима вже на першому екрані до появи сторінок і з відкритою сторінкою', async () => {
    const a = await makeApp();
    assert.strictEqual(a.document.getElementById('timer-progress').hidden, false);
    assert.strictEqual(a.document.getElementById('pwa-timer').hidden, false);
    assert.strictEqual(a.document.getElementById('timer-limit-btn').hidden, false);
    const b = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>x</p>' }]) });
    assert.strictEqual(b.document.getElementById('timer-progress').hidden, false);
    assert.strictEqual(b.document.getElementById('pwa-timer').hidden, false);
});
test('Смуга прогресу ходить синхронно з таймером: старт, стоп, скидання', async () => {
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>x</p>' }]) });
    const fill = () => a.document.querySelector('#timer-progress .timer-progress-fill').style.width;
    const real = a.Date.now;
    let now = 1000000;
    a.Date.now = () => now;
    a.document.getElementById('timer-toggle').click();                       // старт
    assert.ok(a.document.getElementById('timer-toggle').classList.contains('stop'));
    now += 15 * 60000; a.updateTimerDisplay();                                // 15 хв із 30
    assert.strictEqual(fill(), '50%');
    assert.strictEqual(a.document.getElementById('timer-display').textContent, '15:00');
    a.document.getElementById('timer-toggle').click();                       // стоп
    const frozen = fill();
    now += 10 * 60000; a.updateTimerDisplay();
    assert.strictEqual(fill(), frozen, 'після зупинки смуга стоїть');
    a.document.getElementById('timer-toggle').click();                       // знову старт
    now += 20 * 60000; a.updateTimerDisplay();                                // 15+20 = 35 хв > 30
    assert.strictEqual(fill(), '100%');
    assert.ok(a.document.getElementById('timer-progress').classList.contains('overtime'));
    a.document.getElementById('resetTimerBtn').click();                      // скидання
    assert.strictEqual(fill(), '0%');
    assert.ok(!a.document.getElementById('timer-progress').classList.contains('overtime'));
    assert.strictEqual(a.document.getElementById('timer-toggle').className, 'timer-btn start');
    a.Date.now = real;
});
test('Час смуги: кнопка «сесія» керує таймером, панель налаштування у операційному меню, швидкі значення', async () => {
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>x</p>' }]) });
    const $ = (id) => a.document.getElementById(id);
    assert.strictEqual($('timer-limit-btn').textContent, 'сесія: 30 хв', 'за замовчуванням 30 хв');
    assert.ok(!a.document.body.classList.contains('op-menu-open'));
    $('op-menu-btn').click();
    assert.ok(a.document.body.classList.contains('op-menu-open'), 'операційне меню відкриває блок');
    assert.strictEqual($('timer-limit-input').value, '');
    assert.strictEqual($('timer-limit-input').placeholder, '25');
    assert.strictEqual($('timer-limit-save').disabled, true, 'кнопка так неактивна, поки не введено число');
    let now = 5000000; a.Date.now = () => now;
    $('timer-toggle').click();
    $('timer-limit-input').value = '10';
    $('timer-limit-input').dispatchEvent(new a.Event('input', { bubbles: true }));
    assert.strictEqual($('timer-limit-save').disabled, false, 'кнопка так активується після вводу числа');
    $('timer-limit-save').click();
    assert.strictEqual($('timer-limit-btn').textContent, 'сесія: 10 хв');
    assert.strictEqual(a.localStorage.getItem('bible_timer_minutes'), '10');
    assert.strictEqual($('timer-limit-input').value, '', 'після збереження поле знову порожнє');
    assert.strictEqual($('timer-limit-save').disabled, true, 'після збереження кнопка так знову неактивна');
    now += 5 * 60000; a.updateTimerDisplay();
    assert.strictEqual(a.document.querySelector('.timer-progress-fill').style.width, '50%', 'смуга одразу рахується від нового часу');
    $('timer-limit-input').value = '7,5';
    $('timer-limit-input').dispatchEvent(new a.Event('input', { bubbles: true }));
    assert.strictEqual($('timer-limit-save').disabled, false);
    $('timer-limit-save').click();
    assert.strictEqual($('timer-limit-btn').textContent, 'сесія: 7.5 хв');
    a.document.querySelector('.timer-limit-preset[data-minutes="40"]').click();
    assert.strictEqual($('timer-limit-btn').textContent, 'сесія: 40 хв');
    assert.strictEqual($('timer-limit-input').value, '');
    assert.strictEqual($('timer-limit-save').disabled, true);
    assert.strictEqual($('timer-progress').getAttribute('title'), null, 'смуга прогресу не має підказки при наведенні');
    assert.strictEqual(a.localStorage.getItem('bible_timer_minutes'), '40');
});
test('Час смуги: некоректні значення відхиляються', async () => {
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>x</p>' }]) });
    const $ = (id) => a.document.getElementById(id);
    $('op-menu-btn').click();
    for (const badNonNum of ['', 'abc', '-5']) {
        $('timer-limit-input').value = badNonNum;
        $('timer-limit-input').dispatchEvent(new a.Event('input', { bubbles: true }));
        assert.strictEqual($('timer-limit-save').disabled, true, `для «${badNonNum}» кнопка так залишається неактивною`);
        $('timer-limit-save').click();
        assert.strictEqual(a.localStorage.getItem('bible_timer_minutes'), null);
    }
    for (const badNum of ['0', '0.1', '1441', '99999']) {
        $('timer-limit-input').value = badNum;
        $('timer-limit-input').dispatchEvent(new a.Event('input', { bubbles: true }));
        $('timer-limit-save').click();
        assert.ok($('timer-limit-input').classList.contains('invalid'), `«${badNum}» не повинно прийматись`);
        assert.strictEqual(a.localStorage.getItem('bible_timer_minutes'), null);
    }
    for (const good of ['0.5', '1', '90', '1440']) {
        $('timer-limit-input').value = good;
        $('timer-limit-input').dispatchEvent(new a.Event('input', { bubbles: true }));
        assert.strictEqual($('timer-limit-save').disabled, false);
        $('timer-limit-save').click();
        assert.strictEqual(a.localStorage.getItem('bible_timer_minutes'), good);
    }
});
test('Кнопка «сесія» та операційне меню видимі вже на першому екрані й після видалення останньої сторінки', async () => {
    const a = await makeApp();
    assert.strictEqual(a.document.getElementById('timer-limit-btn').hidden, false);
    assert.strictEqual(a.document.getElementById('op-menu-btn').hidden, false);
    const b = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>x</p>' }]) });
    assert.strictEqual(b.document.getElementById('timer-limit-btn').hidden, false);
    b.document.getElementById('op-menu-btn').click();
    b.deletePage(0);
    b.document.getElementById('confirmOkBtn').click();
    assert.strictEqual(b.document.getElementById('timer-limit-btn').hidden, false);
    assert.strictEqual(b.document.getElementById('op-menu-btn').hidden, false);
});
test('Кнопка скидання коротко затемнюється й повертається', async () => {
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>x</p>' }]) });
    const btn = a.document.getElementById('resetTimerBtn');
    btn.click();
    assert.ok(btn.classList.contains('pressed'), 'одразу після натискання');
    await new Promise(r => setTimeout(r, 400));
    assert.ok(!btn.classList.contains('pressed'), 'потім повертається до свого кольору');
});
test('CSS: стани кнопок таймера та симетрична смуга прогресу', () => {
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    assert.ok(/#timer-toggle\.stop[^{]*\{[^}]*background-color/.test(css), 'кнопка STOP темна, поки йде відлік');
    assert.ok(/\.timer-btn\.pressed[^{]*\{[^}]*background-color/.test(css));
    const bar = /\.timer-progress\s*\{([^}]*)\}/.exec(css)[1];
    const left = /left:\s*(\d+)px/.exec(bar)[1], right = /right:\s*(\d+)px/.exec(bar)[1];
    assert.strictEqual(left, right, 'однакові відступи зліва й справа');
    assert.ok(/position:\s*fixed/.test(bar) && /top:\s*\d+px/.test(bar));
});
test('переноси рядків між блоками не дають порожніх рядків', () => {
    const el = w.sanitizeHtml('<p>a</p>\n<p>b</p>\n<ul>\n<li>c</li>\n</ul>\n');
    assert.strictEqual(el.innerHTML, '<p>a</p><p>b</p><ul><li>c</li></ul>');
});
test('назва з тегами не стає розміткою у вкладці', () => {
    w.pages = [];
    const page = { title: '<img src=x onerror=alert(1)>', content: '<p>a</p>' };
    w.eval('pages.push(' + JSON.stringify(page) + ')');
    w.renderTabs();
    assert.strictEqual(w.document.querySelectorAll('#side-tabs img').length, 0);
});

section('Вірші');
test('діапазон, список і розділ', () => {
    assert.strictEqual(w.getVerses('Від Матвія', '5', '3-5').verses.length, 3);
    same(w.getVerses('Від Матвія', '5', '3,5').verses.map(v => v.num), [3, 5]);
    const ch = w.getVerses('Від Матвія', '5', '');
    assert.strictEqual(ch.verses.length, 10);
    assert.strictEqual(ch.more, true);
});
test('усі книги зі словника існують у bibleTextUK.json', () => {
    const books = new Set(Object.keys(bible).map(k => k.replace(/ \d+:\d+$/, '')));
    const used = new Set(Object.values(w.__bookLookup));
    const missing = [...used].filter(b => !books.has(b));
    same(missing, []);
});

section('Таймер');
test('видимий уже на першому екрані до появи сторінок', async () => {
    const a = await makeApp();
    assert.strictEqual(a.document.getElementById('pwa-timer').hidden, false);
    assert.strictEqual(a.document.getElementById('timer-limit-btn').hidden, false);
});
test('працює після збереження сторінки (Enter) і залишається видимим після видалення останньої', async () => {
    const a = await makeApp();
    const doc = a.document;
    a.openAddDialog();
    doc.getElementById('pageTitle').value = 'Тест';
    doc.getElementById('inputArea').innerHTML = '<p>Мт 5:3</p>';
    const ev = new a.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true });
    doc.getElementById('inputArea').dispatchEvent(ev);
    assert.strictEqual(doc.getElementById('pwa-timer').hidden, false);
    assert.strictEqual(doc.querySelectorAll('.side-tab').length, 1);
    assert.ok(doc.querySelector('#textcontent .bible-link'));
    a.deletePage(0);
    doc.getElementById('confirmOkBtn').click();
    assert.strictEqual(doc.getElementById('pwa-timer').hidden, false);
    assert.strictEqual(doc.querySelectorAll('.side-tab').length, 0);
});
test('Enter з порожнім текстом нічого не зберігає', async () => {
    const a = await makeApp();
    a.openAddDialog();
    a.document.getElementById('inputArea').dispatchEvent(new a.KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }));
    assert.strictEqual(a.document.querySelectorAll('.side-tab').length, 0);
    assert.strictEqual(a.document.getElementById('pwa-timer').hidden, false);
});
test('збережені сторінки відкриваються при запуску й показують таймер', async () => {
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>Ів 3:16</p>' }]) });
    assert.strictEqual(a.document.getElementById('pwa-timer').hidden, false);
    assert.strictEqual(a.document.querySelectorAll('.bible-link').length, 1);
});
test('пошкоджений localStorage не ламає застосунок', async () => {
    const a = await makeApp({ bible_pages: '{зламано' });
    assert.strictEqual(a.document.querySelectorAll('.side-tab').length, 0);
    assert.strictEqual(a.localStorage.getItem('bible_pages_corrupt_backup'), '{зламано');
});
test('тап по посиланню показує підказку з текстом вірша (сенсорний режим)', async () => {
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>Ів 3:16</p>' }]) }, true);
    a.setBibleData(bible);
    a.document.querySelector('.bible-link').dispatchEvent(new a.MouseEvent('click', { bubbles: true }));
    const tip = a.document.getElementById('bible-tooltip');
    assert.ok(tip && tip.textContent.length > 20);
});

test('наведення миші показує й ховає підказку (режим з мишею)', async () => {
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>Ів 3:16</p>' }]) });
    a.setBibleData(bible);
    const link = a.document.querySelector('.bible-link');
    link.dispatchEvent(new a.MouseEvent('mouseover', { bubbles: true }));
    assert.ok(a.document.getElementById('bible-tooltip'));
    link.dispatchEvent(new a.MouseEvent('mouseout', { bubbles: true }));
    assert.strictEqual(a.document.getElementById('bible-tooltip'), null);
});
test('після багатьох перемикань вкладок слухачі не накопичуються', async () => {
    const pages = [1, 2, 3].map(i => ({ title: 'P' + i, content: '<p>Ів 3:16</p>' }));
    const a = await makeApp({ bible_pages: JSON.stringify(pages) });
    a.setBibleData(bible);
    for (let i = 0; i < 20; i++) a.loadPage(i % 3);
    let shown = 0;
    const origCreate = a.document.createElement.bind(a.document);
    a.document.createElement = (t) => { if (t === 'div') shown++; return origCreate(t); };
    a.document.querySelector('.bible-link').dispatchEvent(new a.MouseEvent('mouseover', { bubbles: true }));
    assert.strictEqual(shown, 1, 'підказка створена ' + shown + ' разів');
});

test('у розмітці немає кнопок експорту/імпорту', () => {
    assert.strictEqual(w.document.getElementById('export-btn'), null);
    assert.strictEqual(w.document.getElementById('import-btn'), null);
});

section('Багатомовне розпізнавання та бази Біблії (uk / en / ru / es / pl)');
test('усі книги відповідають ключам bibleTextUK.json, bibleTextEN.json, bibleTextRU.json, bibleTextES.json та bibleTextPL.json', () => {
    const bibleEN = JSON.parse(fs.readFileSync(path.join(root, 'bibleTextEN.json'), 'utf8'));
    const bibleRU = JSON.parse(fs.readFileSync(path.join(root, 'bibleTextRU.json'), 'utf8'));
    const bibleES = JSON.parse(fs.readFileSync(path.join(root, 'bibleTextES.json'), 'utf8'));
    const biblePL = JSON.parse(fs.readFileSync(path.join(root, 'bibleTextPL.json'), 'utf8'));
    const booksEN = new Set(Object.keys(bibleEN).map(k => k.replace(/ \d+:\d+$/, '')));
    const booksRU = new Set(Object.keys(bibleRU).map(k => k.replace(/ \d+:\d+$/, '')));
    const booksES = new Set(Object.keys(bibleES).map(k => k.replace(/ \d+:\d+$/, '')));
    const booksPL = new Set(Object.keys(biblePL).map(k => k.replace(/ \d+:\d+$/, '')));
    for (const b of w.__bibleBooks) {
        assert.ok(booksEN.has(b.en), 'відсутня EN книга: ' + b.en);
        assert.ok(booksRU.has(b.ru), 'відсутня RU книга: ' + b.ru);
        assert.ok(booksES.has(b.es), 'відсутня ES книга: ' + b.es);
        if (b.pl !== '3. Jana') assert.ok(booksPL.has(b.pl), 'відсутня PL книга: ' + b.pl);
    }
});
test('bibleTextEN.json не містить заголовків розділів чи символів ¶', () => {
    const bibleEN = JSON.parse(fs.readFileSync(path.join(root, 'bibleTextEN.json'), 'utf8'));
    assert.strictEqual(bibleEN['Genesis 1:1'], 'In the beginning God created the heavens and the earth.');
    assert.strictEqual(bibleEN['Matthew 1:1'], 'This is the record of the genealogy of Jesus Christ, the son of David, the son of Abraham.');
    assert.strictEqual(bibleEN['Psalms 1:1'].startsWith('How blessed is the one'), true);
    assert.strictEqual(bibleEN['Romans 1:1'].startsWith('From Paul, a slave of Christ Jesus'), true);
    assert.strictEqual(bibleEN['John 19:16'], 'Then Pilate handed him over to them to be crucified. So they took Jesus,');
    for (const [k, v] of Object.entries(bibleEN)) {
        assert.ok(v.length > 0, 'порожній вірш: ' + k);
        assert.ok(!v.includes('¶'), 'залишився ¶ у ' + k);
        assert.ok(!/[a-z][A-Z]/.test(v), 'залишився склеєний заголовок у ' + k + ': ' + v);
    }
});
test('bibleTextRU.json не містить склеєних слів і пропущених пробілів', () => {
    const bibleRU = JSON.parse(fs.readFileSync(path.join(root, 'bibleTextRU.json'), 'utf8'));
    assert.ok(bibleRU['Бытие 2:19'].includes('всех птиц небесных'));
    assert.ok(bibleRU['Бытие 10:32'].includes('распространились народы по земле'));
    assert.ok(bibleRU['Бытие 8:1'].includes('скотах, (и о всех птицах, и о всех гадах пресмыкающихся,) бывших с ним'));
    assert.ok(bibleRU['Иисус Навин 6:1'].includes('был заперт от страха'));
    assert.ok(bibleRU['Псалтирь 53:1'].includes('(52:2) Сказал безумец'));
    assert.ok(bibleRU['Псалтирь 115:12'].includes('благословляет дом Израилев'));
    assert.ok(bibleRU['Римлянам 8:26'].includes('ибо мы не знаем'));
    assert.ok(bibleRU['2 Коринфянам 11:23'].includes('говорю:) я больше'));
    for (const [k, v] of Object.entries(bibleRU)) {
        assert.ok(v.length > 0, 'порожній вірш: ' + k);
        assert.ok(!/[а-яё][А-ЯЁ]/.test(v), 'залишилося склеювання регістрів у ' + k);
        assert.ok(!/[,.;:!?][а-яёА-ЯЁ«„(]/.test(v), 'пропущений пробіл після пунктуації у ' + k);
        assert.ok(!/[а-яёА-ЯЁ0-9,;:.!?][«(„]/.test(v), 'пропущений пробіл перед дужкою/лапками у ' + k);
        assert.ok(!/[»)][а-яёА-ЯЁ0-9(]/.test(v), 'пропущений пробіл після дужки/лапок у ' + k);
        assert.ok(!/[^\s][\u2013\u2014]|[\u2013\u2014][^\s]/.test(v), 'пропущений пробіл біля тире у ' + k);
        assert.ok(!/(втеле|вудалении|чтооно|птицнебесных|распространилисьнароды|благословляетдом|запертот)/.test(v), 'залишилося склеєне слово у ' + k);
    }
});
test('розпізнавання та підказка залежать від обраної мови інтерфейсу (EN / RU / ES / PL / UK)', async () => {
    const bibleEN = JSON.parse(fs.readFileSync(path.join(root, 'bibleTextEN.json'), 'utf8'));
    const bibleRU = JSON.parse(fs.readFileSync(path.join(root, 'bibleTextRU.json'), 'utf8'));
    const bibleES = JSON.parse(fs.readFileSync(path.join(root, 'bibleTextES.json'), 'utf8'));
    const biblePL = JSON.parse(fs.readFileSync(path.join(root, 'bibleTextPL.json'), 'utf8'));
    const fetched = [];
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'T', content: '<p>John 3:16 and 1 Цар 1:1 and Ів 3:16</p>' }]) });
    a.fetch = async (url) => {
        fetched.push(url);
        const map = {
            'bibleTextUK.json': bible,
            'bibleTextEN.json': bibleEN,
            'bibleTextRU.json': bibleRU,
            'bibleTextES.json': bibleES,
            'bibleTextPL.json': biblePL
        };
        return { ok: true, status: 200, json: async () => map[url] };
    };
    a.setBibleData(bible, 'uk');

    // UK: 1 Цар -> 1 Царів, підказка українською
    const linksUk = [...a.document.querySelectorAll('.bible-link')];
    assert.strictEqual(linksUk[1].dataset.book, '1 Царів');
    linksUk[2].dispatchEvent(new a.MouseEvent('mouseover', { bubbles: true }));
    assert.ok(a.document.getElementById('bible-tooltip').textContent.includes('Так бо Бог полюбив світ'));

    // Перемикаємо на EN: завантажується bibleTextEN.json, підказка англійською, інтерфейс лишається українським
    a.document.getElementById('lang-current-btn').click();
    a.document.querySelector('.lang-btn[data-lang="en"]').click();
    await new Promise(r => setTimeout(r, 20));
    assert.ok(fetched.includes('bibleTextEN.json'));
    assert.deepStrictEqual([...a.document.querySelectorAll('#add-tab-btn .add-btn-line')].map(el => el.textContent), ['додати', 'текст'], 'мова інтерфейсу не змінюється на сторінці документа');
    const linksEn = [...a.document.querySelectorAll('.bible-link')];
    assert.strictEqual(linksEn[0].dataset.book, 'John');
    linksEn[0].dispatchEvent(new a.MouseEvent('mouseover', { bubbles: true }));
    assert.ok(a.document.getElementById('bible-tooltip').textContent.includes('For this is the way God loved the world'));

    // Перемикаємо на RU: 1 Цар -> 1 Царств, завантажується bibleTextRU.json, підказка російською
    a.document.getElementById('lang-current-btn').click();
    a.document.querySelector('.lang-btn[data-lang="ru"]').click();
    await new Promise(r => setTimeout(r, 20));
    assert.ok(fetched.includes('bibleTextRU.json'));
    const linksRu = [...a.document.querySelectorAll('.bible-link')];
    assert.strictEqual(linksRu[1].dataset.book, '1 Царств');
    linksRu[0].dispatchEvent(new a.MouseEvent('mouseover', { bubbles: true }));
    assert.ok(a.document.getElementById('bible-tooltip').textContent.includes('Ибо так возлюбил Бог мир'));

    // Перемикаємо на ES: завантажується bibleTextES.json, підказка іспанською
    a.document.getElementById('lang-current-btn').click();
    const esBtn = a.document.querySelector('.lang-btn[data-lang="es"]');
    assert.ok(esBtn, 'повинна бути кнопка для іспанської мови');
    esBtn.click();
    await new Promise(r => setTimeout(r, 20));
    assert.ok(fetched.includes('bibleTextES.json'));
    const linksEs = [...a.document.querySelectorAll('.bible-link')];
    assert.strictEqual(linksEs[0].dataset.book, 'Juan');
    linksEs[0].dispatchEvent(new a.MouseEvent('mouseover', { bubbles: true }));
    assert.ok(a.document.getElementById('bible-tooltip').textContent.includes('Porque de tal manera amó Dios al mundo'));

    // Перемикаємо на PL: завантажується bibleTextPL.json, підказка польською
    a.document.getElementById('lang-current-btn').click();
    const plBtn = a.document.querySelector('.lang-btn[data-lang="pl"]');
    assert.ok(plBtn, 'повинна бути кнопка для польської мови');
    plBtn.click();
    await new Promise(r => setTimeout(r, 20));
    assert.ok(fetched.includes('bibleTextPL.json'));
    const linksPl = [...a.document.querySelectorAll('.bible-link')];
    assert.strictEqual(linksPl[0].dataset.book, 'Jana');
    linksPl[0].dispatchEvent(new a.MouseEvent('mouseover', { bubbles: true }));
    assert.ok(a.document.getElementById('bible-tooltip').textContent.includes('Bowiem Bóg tak umiłował świat'));
});
test('англійські, російські, іспанські та польські скорочення без хибних спрацьовувань', () => {
    const enRefs = Array.from(w.findReferences('I am 5, he is 5, in 5 min; Gen 1:1; 1 Pet 4:11; Ps 23; Rev 21:4', 'en'))
        .map(r => `${r.book}|${r.chapter}|${r.verses}`);
    same(enRefs, ['Genesis|1|1', '1 Peter|4|11', 'Psalms|23|', 'Revelation|21|4']);

    const ruRefs = Array.from(w.findReferences('об 8 часов; Иис. Нав. 1:8; 1 Цар 1:1; 3 Цар 1:1; Ин 3:16; Откр 21:4', 'ru'))
        .map(r => `${r.book}|${r.chapter}|${r.verses}`);
    same(ruRefs, ['Иисус Навин|1|8', '1 Царств|1|1', '3 Царств|1|1', 'Иоанна|3|16', 'Откровение|21|4']);

    const esRefs = Array.from(w.findReferences('Él es 5 veces mayor; en mi 5 casa; ha 3 días; he 2 veces; Gén 1:1; 1 Ped 4:11; Sal 23; Eclesiastés 3:1; Cantares 2:1; Hageo 2:9; Apoc 21:4', 'es'))
        .map(r => `${r.book}|${r.chapter}|${r.verses}`);
    same(esRefs, ['Génesis|1|1', '1 Pedro|4|11', 'Salmos|23|', 'Ecclesiastés|3|1', 'Canción de canciones|2|1', 'Haggeo|2|9', 'Revelación|21|4']);

    const plRefs = Array.from(w.findReferences('na 3 dni, za 5 minut, hi 5; Rdz 1:1; 1. Piotra 4:11; Ps 23; J 3:16; 1 Kor 13:4; Ap 21:4', 'pl'))
        .map(r => `${r.book}|${r.chapter}|${r.verses}`);
    same(plRefs, ['1 Mojżeszowa – Rodzaju|1|1', '1. Piotra|4|11', 'Psalmów|23|', 'Jana|3|16', '1. Koryntów|13|4', 'Objawienie Jana|21|4']);
});

section('PWA та закріплений перемикач мови');
test('manifest.webmanifest валідний, зберігає повну адресу на підшляхах і всі іконки існують на диску', () => {
    const manifest = JSON.parse(fs.readFileSync(path.join(root, 'manifest.webmanifest'), 'utf8'));
    assert.strictEqual(manifest.display, 'standalone');
    assert.strictEqual(manifest.start_url, './');
    assert.strictEqual(manifest.scope, './');
    assert.strictEqual(new URL(manifest.start_url, 'https://nomo5544.github.io/BL-2/manifest.webmanifest').href, 'https://nomo5544.github.io/BL-2/');
    assert.strictEqual(new URL(manifest.scope, 'https://nomo5544.github.io/BL-2/manifest.webmanifest').href, 'https://nomo5544.github.io/BL-2/');
    assert.strictEqual(manifest.name, 'Bible Text Viewer');
    assert.strictEqual(manifest.short_name, 'Bible Text Viewer');
    assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 2);
    for (const icon of manifest.icons) {
        const rel = icon.src.replace(/^\.?\//, '');
        assert.ok(fs.existsSync(path.join(root, rel)), 'відсутній файл іконки: ' + icon.src);
    }
});
test('перемикач мов і кнопки меню не ховаються при прокрутці та мають узгоджені розміри', () => {
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    assert.ok(!/body\.scrolled-down/.test(css), 'функцію зникання кнопок при прокрутці прибрано');
    assert.ok(!/edge-reveal/.test(css), 'правила edge-reveal прибрано');
    assert.ok(!/empty-folder/.test(css), 'у CSS не має бути класу .empty-folder');
    assert.ok(!/fone\.jpg/.test(css), 'у CSS не має бути фонового зображення fone.jpg');
    const switcherMatch = css.match(/(?:^|\n)\.lang-switcher\s*\{[\s\S]*?\}/);
    assert.ok(switcherMatch);
    const compactW = +/width:\s*(\d+)px/.exec(switcherMatch[0])[1];
    assert.ok(compactW >= 40 && compactW <= 56, 'кнопка мови вузька під 3 літери');
    const limitH = /\.timer-limit-btn\s*\{[^}]*(?:^|[;\s])height:\s*(\d+)px/.exec(css)[1];
    assert.strictEqual(/height:\s*(\d+)px/.exec(switcherMatch[0])[1], limitH);
    const curBtnMatch = css.match(/(?:^|\n)\.lang-current-btn\s*\{[\s\S]*?\}/);
    assert.ok(curBtnMatch && /font-weight:\s*normal/.test(curBtnMatch[0]), 'на кнопці мови звичайний нежирний шрифт');
    assert.ok(/background:\s*#fff/i.test(curBtnMatch[0]), 'кнопка мови без кольорової заливки як кнопка ліміту');
    assert.ok(/font-size:\s*14px/.test(curBtnMatch[0]), 'шрифт на кнопці активної мови 14px');
    assert.strictEqual(/(?:^|[;\s])height:\s*(\d+)px/.exec(curBtnMatch[0])[1], limitH, 'висота кнопки мови відповідає висоті кнопки ліміту');
});
test('кнопка встановлення PWA реагує на beforeinstallprompt / appinstalled і ховається в standalone', async () => {
    const a = await makeApp();
    const btn = a.document.getElementById('install-app-btn');
    assert.ok(btn);
    assert.strictEqual(btn.hidden, true);

    const promptEvent = new a.Event('beforeinstallprompt', { cancelable: true });
    let prompted = false;
    promptEvent.prompt = async () => { prompted = true; };
    promptEvent.userChoice = Promise.resolve({ outcome: 'accepted' });
    a.window.dispatchEvent(promptEvent);
    assert.strictEqual(promptEvent.defaultPrevented, true);
    assert.strictEqual(btn.hidden, false);

    a.document.getElementById('menu-btn').click();
    a.document.querySelector('#menu-lang-list .menu-lang-btn[data-lang="en"]').click();
    assert.strictEqual(btn.textContent, 'Install app');

    btn.click();
    await new Promise(r => setTimeout(r, 10));
    assert.strictEqual(prompted, true);
    assert.strictEqual(btn.hidden, true);

    // Перевірка standalone режиму
    const standalone = await makeApp(null, true);
    standalone.matchMedia = (q) => ({ matches: /standalone/.test(q) });
    standalone.dispatchEvent(new standalone.Event('beforeinstallprompt', { cancelable: true }));
    assert.strictEqual(standalone.document.getElementById('install-app-btn').hidden, true);
});
test('горизонтальні вкладки з padding 4px, running-line при наведенні та однакова ширина з таймером і кнопками', async () => {
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const tabRule = /\.side-tab\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(/writing-mode:\s*horizontal-tb/.test(tabRule), 'вкладка має бути горизонтальною');
    assert.ok(/transform:\s*none/.test(tabRule), 'вкладка не повинна бути перевернутою');
    assert.ok(/padding:\s*4px\s+7px\s+4px\s+8px\b/.test(tabRule), 'вкладка повинна мати відступ справа 7px і зліва 8px на рівні з нижнім краєм');
    assert.ok(/width:\s*100%/.test(tabRule));

    for (const sel of [/(?:^|\n)\.tabs-container\s*\{([^}]*)\}/, /(?:^|\n)\.add-tab-btn\s*\{([^}]*)\}/, /(?:^|\n)\.timer-container\s*\{([^}]*)\}/, /(?:^|\n)\.side-tab\.active\s*\{([^}]*)\}/]) {
        const block = sel.exec(css);
        assert.ok(block && /width:\s*100%/.test(block[1]), 'блоки і кнопки операційного меню заповнюють ширину панелі: ' + sel);
    }
    const opPanelWidth = /(?:^|\n)\.op-menu-panel\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(/width:\s*var\(--op-panel-width\)/.test(opPanelWidth) && /--op-panel-width:\s*calc\(var\(--sidebar-width\)\s*\+\s*32px\)/.test(css));
    assert.ok(/padding:\s*10px/.test(opPanelWidth) && /border-radius:\s*10px/.test(opPanelWidth));
    assert.ok(/background:\s*#fff/i.test(opPanelWidth) && /border:\s*1px solid #8b4513/.test(opPanelWidth));
    assert.ok(/\.timer-limit-btn\s*\{[^}]*width:\s*var\(--sidebar-width\)/.test(css));
    assert.ok(/\.tab-title-viewport\s*\{[^}]*overflow:\s*hidden/.test(css));
    assert.ok(/@keyframes\s+tab-marquee/.test(css));
    assert.ok(/\.side-tab\.is-overflowing:hover\s+\.tab-title-track/.test(css));

    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'Дуже довга назва документа для тесту', content: '<p>a</p>' }]) });
    const tab = a.document.querySelector('#side-tabs .side-tab');
    assert.ok(tab && tab.querySelector('.tab-title-viewport'));
    assert.strictEqual(tab.querySelector('.tab-title-primary').textContent, 'Дуже довга назва документа для тесту');
    assert.strictEqual(tab.querySelector('.tab-title-dup').textContent, 'Дуже довга назва документа для тесту');
});
test('операційне меню, чекбокс «відображати таймер», кнопка «сесія» та відсутність зникання при гортанні', async () => {
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'Сторінка 1', content: '<p>Ів 3:16</p>' }]) });
    const $ = (id) => a.document.getElementById(id);

    // 1. Кнопки не ховаються при гортанні документа
    a.window.scrollY = 200;
    a.window.dispatchEvent(new a.Event('scroll'));
    assert.ok(!a.document.body.classList.contains('scrolled-down'), 'при гортанні кнопки не ховаються');
    assert.strictEqual($('menu-btn').hidden, false);
    assert.strictEqual($('timer-limit-btn').hidden, false);
    assert.strictEqual($('op-menu-btn').hidden, false);

    // 2. У верхньому лівому ряду: «сесія» + кнопка операційного меню зі значком повзунків (3 риски з регуляторами)
    const topBar = $('op-top-bar');
    assert.deepStrictEqual([...topBar.children].map(el => el.id), ['timer-limit-btn', 'op-menu-btn']);
    const lines = [...$('op-menu-btn').querySelectorAll('svg.op-menu-icon line')];
    const knobs = [...$('op-menu-btn').querySelectorAll('svg.op-menu-icon circle')];
    assert.strictEqual(lines.length, 3);
    assert.strictEqual(knobs.length, 3);
    assert.strictEqual(new Set(knobs.map(k => k.getAttribute('cx'))).size, 3, 'регулятори розташовані на різних позиціях');

    // 3. Панель операційного меню містить у порядку: вибір ліміту -> таймер -> додати текст -> вкладки
    const panel = $('op-menu-panel');
    assert.deepStrictEqual([...panel.children].map(el => el.id), ['timer-limit-pop', 'pwa-timer', 'add-tab-btn', 'side-tabs']);
    assert.ok(!a.document.body.classList.contains('op-menu-open'));
    $('op-menu-btn').click();
    assert.ok(a.document.body.classList.contains('op-menu-open'));
    assert.strictEqual($('op-menu-btn').getAttribute('aria-expanded'), 'true');
    // Тап всередині панелі або по «сесія» не закриває меню, а тап поза меню закриває
    $('timer-limit-pop').click();
    assert.ok(a.document.body.classList.contains('op-menu-open'), 'клік усередині панелі не закриває меню');
    $('textcontent').click();
    assert.ok(!a.document.body.classList.contains('op-menu-open'), 'тап за межами меню закриває операційне меню');
    $('op-menu-btn').click();
    a.document.dispatchEvent(new a.KeyboardEvent('keydown', { key: 'Escape', bubbles: true }));
    assert.ok(!a.document.body.classList.contains('op-menu-open'), 'Escape закриває операційне меню');

    // 4. Чекбокс «відображати» під таймером і залишає лічильник при закритому меню
    const pinLabel = a.document.getElementById('timer-pin-label');
    assert.strictEqual(pinLabel.textContent.trim(), 'відображати');
    assert.ok(!pinLabel.textContent.includes('таймер'), 'слово таймер прибрано з напису');
    const pinCb = $('timer-pin-checkbox');
    assert.strictEqual(pinCb.checked, false);
    assert.ok(!a.document.body.classList.contains('timer-pinned'));
    pinCb.checked = true;
    pinCb.dispatchEvent(new a.Event('change', { bubbles: true }));
    assert.ok(a.document.body.classList.contains('timer-pinned'));
    assert.strictEqual(a.localStorage.getItem('bible_timer_pinned'), '1');

    // Перевірка відновлення стану чекбокса після перезапуску
    const reloaded = await makeApp({ bible_timer_pinned: '1' });
    assert.strictEqual(reloaded.document.getElementById('timer-pin-checkbox').checked, true);
    assert.ok(reloaded.document.body.classList.contains('timer-pinned'));

    // 5. Клік по «сесія» запускає і ставить таймер на паузу, а подвійний клік скидає його
    let now = 3000000;
    a.Date.now = () => now;
    $('timer-limit-btn').click();
    assert.ok($('timer-toggle').classList.contains('stop'), 'перший клік по кнопці сесія запускає таймер');
    now += 5000;
    a.updateTimerDisplay();
    assert.strictEqual($('timer-display').textContent, '29:55');
    $('timer-limit-btn').click();
    assert.ok($('timer-toggle').classList.contains('start'), 'повторний клік по кнопці сесія ставить на паузу');
    assert.strictEqual($('timer-display').textContent, '29:55');
    $('timer-limit-btn').dispatchEvent(new a.MouseEvent('dblclick', { bubbles: true }));
    assert.ok($('timer-toggle').classList.contains('start'));
    assert.strictEqual($('timer-display').textContent, '30:00', 'подвійний клік по кнопці сесія скидає таймер');

    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const opBtnRule = /(?:^|\n)\.op-menu-btn\s*\{([^}]*)\}/.exec(css)[1];
    const menuBtnRule = /(?:^|\n)\.menu-btn\s*\{([^}]*)\}/.exec(css)[1];
    assert.strictEqual(/width:\s*(\d+)px/.exec(opBtnRule)[1], /width:\s*(\d+)px/.exec(menuBtnRule)[1]);
    assert.strictEqual(/height:\s*(\d+)px/.exec(opBtnRule)[1], /height:\s*(\d+)px/.exec(menuBtnRule)[1]);
    assert.match(css, /body:not\(\.op-menu-open\)\.timer-pinned\s+\.op-menu-panel\s*\{[^}]*background:\s*transparent[^}]*border:\s*none/);
    assert.match(css, /body:not\(\.op-menu-open\)\.timer-pinned\s+\.op-menu-panel\s*>\s*:not\(#pwa-timer\)\s*\{\s*display:\s*none;/);
    assert.match(css, /body:not\(\.op-menu-open\)\.timer-pinned\s+#pwa-timer\s*\{[^}]*background:\s*transparent[^}]*border:\s*none/);
    assert.match(css, /body:not\(\.op-menu-open\)\.timer-pinned\s+#pwa-timer\s+\.timer-controls,\s*body:not\(\.op-menu-open\)\.timer-pinned\s+#pwa-timer\s+\.timer-pin-row\s*\{\s*display:\s*none;/);
    const pinnedDisplayRule = /body:not\(\.op-menu-open\)\.timer-pinned\s+#pwa-timer\s+\.timer-display\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(pinnedDisplayRule, /text-shadow:[^;]*0\s+0\s+2px\s+#fff/i, 'густа біла рівномірна тінь навколо цифр таймера');
    assert.match(pinnedDisplayRule, /0\s+0\s+20px\s+#fff/i);
});
test('позиція прокрутки зберігається для кожної сторінки окремо при перемиканні та перезавантаженні', async () => {
    const a = await makeApp({
        bible_pages: JSON.stringify([
            { title: 'Сторінка 1', content: '<p>Перший текст (Ів 3:16)</p>' },
            { title: 'Сторінка 2', content: '<p>Другий текст (Пс 23:1)</p>' }
        ])
    });

    // Прокручуємо Сторінку 1 до 480px і переходимо на Сторінку 2
    a.window.scrollY = 480;
    a.window.dispatchEvent(new a.Event('scroll'));

    const tabs = () => a.document.querySelectorAll('#side-tabs .side-tab');
    tabs()[1].click();
    assert.strictEqual(a.window.scrollY, 0, 'нова сторінка починається зверху');

    // Прокручуємо Сторінку 2 до 150px
    a.window.scrollY = 150;
    a.window.dispatchEvent(new a.Event('scroll'));

    // Повертаємось на Сторінку 1 — має повернутися до 480px
    tabs()[0].click();
    assert.strictEqual(a.window.scrollY, 480, 'Сторінка 1 відновлює 480px');

    // Переходимо знову на Сторінку 2 — має повернутися до 150px
    tabs()[1].click();
    assert.strictEqual(a.window.scrollY, 150, 'Сторінка 2 відновлює 150px');

    // Додавання нової сторінки не псує прогрес попередньої, а сама нова відкривається з 0
    a.document.getElementById('add-tab-btn').click();
    a.document.getElementById('pageTitle').value = 'Сторінка 3';
    a.document.getElementById('inputArea').innerHTML = '<p>Третій текст</p>';
    a.document.getElementById('inputArea').dispatchEvent(new a.Event('input', { bubbles: true }));
    a.document.getElementById('saveBtn').click();
    assert.strictEqual(a.window.scrollY, 0, 'щойно додана сторінка відкривається з 0');
    tabs()[1].click();
    assert.strictEqual(a.window.scrollY, 150, 'Сторінка 2 зберегла 150px після додавання третьої');

    // Видалення Сторінки 1 не псує позиції Сторінки 2 (150px)
    tabs()[0].querySelector('.delete-tab').click();
    a.document.getElementById('confirmOkBtn').click();
    assert.strictEqual(a.window.scrollY, 150, 'після видалення першої вкладки Сторінка 2 лишається на 150px');

    // Перезавантаження застосунку з тим самим localStorage відновлює збережений прогрес останньої відкритої сторінки
    const reloaded = await makeApp({
        bible_pages: a.localStorage.getItem('bible_pages'),
        bible_page_scrolls: a.localStorage.getItem('bible_page_scrolls'),
        bible_last_page_index: a.localStorage.getItem('bible_last_page_index')
    });
    assert.strictEqual(reloaded.window.scrollY, 150, 'після перезавантаження відновлюється збережена позиція');
});
test('відкриває останній активний документ на збереженому місці та підтримує зміну порядку вкладок перетягуванням мишкою', async () => {
    const a = await makeApp({
        bible_pages: JSON.stringify([
            { title: 'Перший', content: '<p>Текст 1</p>' },
            { title: 'Другий', content: '<p>Текст 2</p>' },
            { title: 'Третій', content: '<p>Текст 3</p>' }
        ])
    });
    const getTabs = (win) => [...win.document.querySelectorAll('#side-tabs .side-tab')];
    const titles = (win) => getTabs(win).map(el => el.querySelector('.tab-title-primary').textContent);

    assert.strictEqual(getTabs(a)[0].draggable, true);
    assert.strictEqual(getTabs(a)[0].querySelector('.delete-tab').draggable, false);

    // Прокручуємо кожну вкладку окремо й залишаємося на «Третій» (індекс 2)
    a.window.scrollY = 120;
    a.window.dispatchEvent(new a.Event('scroll'));
    getTabs(a)[1].click();
    a.window.scrollY = 340;
    a.window.dispatchEvent(new a.Event('scroll'));
    getTabs(a)[2].click();
    a.window.scrollY = 560;
    a.window.dispatchEvent(new a.Event('scroll'));
    a.window.dispatchEvent(new a.Event('beforeunload'));
    assert.strictEqual(a.localStorage.getItem('bible_last_page_index'), '2');

    // Повторне відкриття має одразу відкрити «Третій» на позиції 560px
    const reopened = await makeApp({
        bible_pages: a.localStorage.getItem('bible_pages'),
        bible_page_scrolls: a.localStorage.getItem('bible_page_scrolls'),
        bible_last_page_index: a.localStorage.getItem('bible_last_page_index')
    });
    assert.ok(getTabs(reopened)[2].classList.contains('active'), 'відкривається остання активна вкладка');
    assert.ok(reopened.document.getElementById('textcontent').textContent.includes('Текст 3'));
    assert.strictEqual(reopened.window.scrollY, 560, 'відновлюється точне місце прокрутки останнього документа');

    // Перетягування «Третій» (2) на «Перший» (0) має змінити порядок, зберегти активність і позицію прокрутки
    const fireDrag = (win, el, type) => {
        const ev = new win.Event(type, { bubbles: true, cancelable: true });
        ev.dataTransfer = { effectAllowed: '', dropEffect: '', setData() {}, getData() { return ''; } };
        el.dispatchEvent(ev);
    };
    fireDrag(reopened, getTabs(reopened)[2], 'dragstart');
    assert.ok(getTabs(reopened)[2].classList.contains('is-dragging'));
    fireDrag(reopened, getTabs(reopened)[0], 'dragover');
    fireDrag(reopened, getTabs(reopened)[0], 'drop');
    fireDrag(reopened, getTabs(reopened)[0], 'dragend');

    assert.deepStrictEqual(titles(reopened), ['Третій', 'Перший', 'Другий']);
    assert.ok(getTabs(reopened)[0].classList.contains('active'), 'активною залишається перетягнута вкладка «Третій»');
    assert.strictEqual(reopened.localStorage.getItem('bible_last_page_index'), '0');
    assert.deepStrictEqual(JSON.parse(reopened.localStorage.getItem('bible_page_scrolls')), [560, 120, 340]);

    // Після перезапуску новий порядок, активна вкладка та її прокрутка зберігаються
    const afterReorder = await makeApp({
        bible_pages: reopened.localStorage.getItem('bible_pages'),
        bible_page_scrolls: reopened.localStorage.getItem('bible_page_scrolls'),
        bible_last_page_index: reopened.localStorage.getItem('bible_last_page_index')
    });
    assert.deepStrictEqual(titles(afterReorder), ['Третій', 'Перший', 'Другий']);
    assert.ok(getTabs(afterReorder)[0].classList.contains('active'));
    assert.strictEqual(afterReorder.window.scrollY, 560);

    // Клік на «Другий» і перевірка її прокрутки (340px)
    getTabs(afterReorder)[2].click();
    assert.strictEqual(afterReorder.window.scrollY, 340);

    // Перетягування неактивної вкладки «Перший» (1) нижче «Другий» (2) не скидає активну вкладку «Другий»
    fireDrag(afterReorder, getTabs(afterReorder)[1], 'dragstart');
    fireDrag(afterReorder, getTabs(afterReorder)[2], 'dragover');
    fireDrag(afterReorder, getTabs(afterReorder)[2], 'drop');
    fireDrag(afterReorder, getTabs(afterReorder)[2], 'dragend');
    assert.deepStrictEqual(titles(afterReorder), ['Третій', 'Другий', 'Перший']);
    assert.ok(getTabs(afterReorder)[1].classList.contains('active'), 'активною лишається «Другий» на новому індексі 1');
    assert.strictEqual(afterReorder.localStorage.getItem('bible_last_page_index'), '1');
    assert.deepStrictEqual(JSON.parse(afterReorder.localStorage.getItem('bible_page_scrolls')), [560, 340, 120]);
});
test('інверсія кольорів вкладок, зафарбування кнопки ліміту при старті та єдиний колір як у активної мови', async () => {
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const langActive = /\.lang-btn\.active\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(/background:\s*#F7E7CE/i.test(langActive));

    const sideTab = /(?:^|\n)\.side-tab\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(/background:\s*#fff/i.test(sideTab), 'неактивні вкладки мають бути білими');

    const sideTabActive = /(?:^|\n)\.side-tab\.active\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(/background:\s*#F7E7CE/i.test(sideTabActive), 'активна вкладка кольору активної мови');
    assert.ok(/color:\s*#3b1c04/i.test(sideTabActive));

    const stopRule = /#timer-toggle\.stop,\s*#timer-toggle:active\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(/background-color:\s*#F7E7CE/i.test(stopRule), 'кнопка старт/стоп кольору активної мови');
    assert.ok(/color:\s*#3b1c04/i.test(stopRule));

    const limitActive = /\.timer-limit-btn\.active,\s*\.timer-limit-btn:active\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(/background-color:\s*#F7E7CE/i.test(limitActive), 'активна кнопка ліміту кольору активної мови');
    assert.ok(/color:\s*#3b1c04/i.test(limitActive));

    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>x</p>' }]) });
    const limitBtn = a.document.getElementById('timer-limit-btn');
    const toggleBtn = a.document.getElementById('timer-toggle');
    let now = 1000000;
    a.Date.now = () => now;

    assert.ok(!limitBtn.classList.contains('active'), 'до старту кнопка ліміту не зафарбована');
    toggleBtn.click();
    assert.ok(limitBtn.classList.contains('active'), 'після старту кнопка ліміту зафарбована');
    assert.ok(toggleBtn.classList.contains('stop'));

    now += 5000;
    toggleBtn.click();
    assert.ok(limitBtn.classList.contains('active'), 'після паузи відлік уже почато, кнопка лишається зафарбованою');

    a.document.getElementById('resetTimerBtn').click();
    assert.ok(!limitBtn.classList.contains('active'), 'після скидання кнопка ліміту знову біла');
});
test('відступи .paper-page: у телефоні (15px портрет, 20px ландшафт), у планшеті лівий = правому, на десктопі лівий трохи більший', () => {
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');

    // Десктоп: звужено поле тексту на 10px з кожного боку (+10px до правого й лівого відступів)
    const desktopPaper = /(?:^|\n)\s*\.paper-page\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(/padding:\s*50px max\(42px, calc\(8vw \+ 10px\)\) 50px max\(calc\(var\(--sidebar-width\) \+ 18px\), calc\(8vw \+ 30px\)\);/.test(desktopPaper));
    const desktopText = /(?:^|\n)#textcontent\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(desktopText, /font-size:\s*calc\(25\.65px \* var\(--font-scale\)\)/);
    assert.match(desktopText, /--k-pt:\s*calc\(1\.749 \* var\(--font-scale\)\)/);
    assert.match(desktopText, /--k-px:\s*calc\(1\.603 \* var\(--font-scale\)\)/);

    // Планшет: лівий = правому
    const tabletBlock = /@media\s*\(max-width:\s*1024px\),\s*\(hover:\s*none\)\s*and\s*\(pointer:\s*coarse\)\s*\{([\s\S]*?)\n\}/.exec(css);
    assert.ok(tabletBlock, 'має бути правило для планшета');
    assert.ok(/padding:\s*50px max\(24px, 4vw\) 40px max\(24px, 4vw\);/.test(tabletBlock[1]), 'у планшеті лівий і правий відступи однакові');

    // Телефон вертикально: правий 10px, лівий 15px (+5px)
    const mobileBlock = /@media\s*\(max-width:\s*600px\)\s*\{([\s\S]*?)\n\}/.exec(css);
    assert.ok(mobileBlock);
    const paperRule = /(?:^|\n)\s*\.paper-page\s*\{([^}]*)\}/.exec(mobileBlock[1]);
    assert.ok(paperRule);
    const padMatch = /padding:\s*([^;]+);/.exec(paperRule[1]);
    assert.ok(padMatch);
    const parts = padMatch[1].trim().split(/\s+/);
    assert.strictEqual(parts[1], '10px');
    assert.strictEqual(parts[3], '15px', 'у вертикальному положенні лівий відступ має бути 15px');

    // Телефон горизонтально: правий 10px, лівий 20px (+10px)
    const landscapeBlock = /@media\s*\(max-height:\s*540px\)\s*and\s*\(orientation:\s*landscape\)\s*\{([\s\S]*?)\n\}/.exec(css);
    assert.ok(landscapeBlock, 'має бути правило для горизонтального положення телефону');
    assert.ok(/padding:\s*56px 10px 30px 20px;/.test(landscapeBlock[1]), 'у горизонтальному положенні телефону лівий відступ має бути 20px');
});
test('в блоці таймера: цифри вгорі, під ними кнопки, а під кнопками чекбокс «відображати»', () => {
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const timerChildren = Array.from(w.document.getElementById('pwa-timer').children).map(el => el.className);
    assert.deepStrictEqual(timerChildren, ['timer-display', 'timer-controls', 'timer-pin-row'], 'цифри вгорі над кнопками, під кнопками — чекбокс «відображати»');

    // Перевірка збільшеного розміру шрифту для «відображати» та прозорого чекбокса з чорною галочкою
    const pinTextRule = /(?:^|\n)\.timer-pin-text\s*\{([^}]*)\}/.exec(css)[1];
    const pinFontSize = parseFloat(/font-size:\s*([\d.]+)px/.exec(pinTextRule)[1]);
    assert.ok(pinFontSize >= 14, 'розмір шрифту «відображати» збільшено (>= 14px)');

    const cbRule = /(?:^|\n)\.timer-pin-checkbox\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(/background:\s*transparent/.test(cbRule), 'чекбокс прозорий');

    const cbCheckedRule = /(?:^|\n)\.timer-pin-checkbox:checked\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(/background-color:\s*transparent/.test(cbCheckedRule), 'при виборі чекбокс залишається прозорим');
    assert.ok(/stroke=['"]?%23000000['"]?|stroke:\s*#000/i.test(cbCheckedRule), 'галочка чорного кольору');
    assert.ok(/stroke-width=['"]?1\.5['"]?/.test(cbCheckedRule), 'галочка у чекбоксі не жирна');
    assert.ok(/background-size:\s*14px\s+14px/.test(cbCheckedRule), 'розмір галочки не зменшено (14px)');

    const limitH = +/\.timer-limit-btn\s*\{[^}]*(?:^|[;\s])height:\s*(\d+)px/.exec(css)[1];
    const controlsH = +/\.timer-controls\s*\{[^}]*(?:^|[;\s])height:\s*(\d+)px/.exec(css)[1];
    const btnH = +/\.timer-btn\s*\{[^}]*(?:^|[;\s])height:\s*(\d+)px/.exec(css)[1];
    const toggleH = +/#timer-toggle\s*\{[^}]*(?:^|[;\s])height:\s*(\d+)px/.exec(css)[1];
    const resetH = +/\.timer-btn\.reset\s*\{[^}]*(?:^|[;\s])height:\s*(\d+)px/.exec(css)[1];
    assert.strictEqual(limitH, 26);
    assert.strictEqual(controlsH, limitH);
    assert.strictEqual(btnH, limitH);
    assert.strictEqual(toggleH, limitH);
    assert.strictEqual(resetH, limitH);

    const limitRule = /(?:^|\n)\.timer-limit-btn\s*\{([^}]*)\}/.exec(css)[1];
    const addRule = /(?:^|\n)\.add-tab-btn\s*\{([^}]*)\}/.exec(css)[1];
    const tabsRule = /(?:^|\n)\.tabs-container\s*\{([^}]*)\}/.exec(css)[1];
    const opPanelRule = /(?:^|\n)\.op-menu-panel\s*\{([^}]*)\}/.exec(css)[1];
    const addH = +/\bheight:\s*(\d+)px/.exec(addRule)[1];
    const opGap = +/\bgap:\s*(\d+)px/.exec(opPanelRule)[1];
    const tabsGap = +/\bgap:\s*(\d+)px/.exec(tabsRule)[1];

    const addFont = +/\bfont-size:\s*(\d+)px/.exec(addRule)[1];
    const limitFont = +/\bfont-size:\s*(\d+)px/.exec(limitRule)[1];
    assert.strictEqual(addFont, limitFont, 'розмір шрифту кнопки «додати текст» відповідає кнопці сесія');
    assert.strictEqual(addH, 46, 'кнопка «додати текст» компактна по висоті зі збереженням відступів');
    assert.strictEqual(opGap, 6, 'відступи між блоками в операційному меню дорівнюють 6px');
    assert.strictEqual(tabsGap, 6, 'відстань між вкладками дорівнює 6px');
});
test('хрестик видалення всередині вкладки справа без фону кнопки та з підказкою «видалити документ»', () => {
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const delRule = /(?:^|\n)\.delete-tab\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(/\btop:\s*0/.test(delRule), 'хрестик прилягає до внутрішньої верхньої межі вкладки');
    assert.ok(/\bright:\s*0/.test(delRule), 'хрестик прилягає до внутрішньої правої межі вкладки');
    assert.ok(/(?:^|[;\s])height:\s*26px/.test(delRule), 'висота хрестика дорівнює внутрішній висоті вкладки');
    assert.ok(/\bbackground:\s*transparent\b/.test(delRule), 'без фону кнопки — залишається лише хрестик');
    assert.ok(/\bborder:\s*none/.test(delRule), 'хрестик не має рамки');
    assert.ok(/\bfont-weight:\s*bold\b/.test(delRule), 'хрестик жирний');
    assert.match(delRule, /text-shadow:[^;]*0\s+0\s+2px\s+#fff/i, 'густа біла тінь під хрестиком на неактивній вкладці');
    assert.ok(/\.side-tab\.active\s+\.delete-tab\s*\{[^}]*text-shadow:[^;]*0\s+0\s+2px\s+#F7E7CE/i.test(css), 'густа тінь під хрестиком відповідає фону активної вкладки');
    assert.ok(/\bopacity:\s*0/.test(delRule), 'прихований за замовчуванням');

    assert.ok(/\.side-tab:hover\s+\.delete-tab\s*\{[^}]*opacity:\s*1/.test(css), 'зʼявляється при наведенні на вкладку');
    assert.ok(/\.delete-tab:active\s*\{[^}]*color:\s*#a93226/i.test(css), 'при натисканні темнішає сам хрестик без фону');
});
test('видалення вкладки працює через вбудоване вікно без window.confirm (у Preview iframe)', async () => {
    const a = await makeApp({
        bible_pages: JSON.stringify([
            { title: 'Перша', content: '<p>Ів 3:16</p>' },
            { title: 'Друга', content: '<p>Пс 23:1</p>' }
        ])
    });
    // Імітуємо sandbox iframe у Preview, де window.confirm заблокований і завжди повертає false
    let nativeConfirmCalled = false;
    a.confirm = () => { nativeConfirmCalled = true; return false; };

    const doc = a.document;
    const dialog = doc.getElementById('confirmDialog');
    assert.strictEqual(dialog.style.display, 'none');

    const delEl = doc.querySelector('#side-tabs .side-tab .delete-tab');
    assert.strictEqual(delEl.title, 'видалити документ');
    delEl.click();
    assert.strictEqual(nativeConfirmCalled, false, 'не викликає заблокований window.confirm');
    assert.strictEqual(dialog.style.display, 'flex');
    assert.ok(doc.getElementById('confirm-message').textContent.includes('Перша'));

    // Скасування залишає обидві вкладки
    doc.getElementById('confirmCancelBtn').click();
    assert.strictEqual(dialog.style.display, 'none');
    assert.strictEqual(doc.querySelectorAll('#side-tabs .side-tab').length, 2);

    // Підтвердження видаляє вкладку
    doc.querySelector('#side-tabs .side-tab .delete-tab').click();
    doc.getElementById('confirmOkBtn').click();
    assert.strictEqual(dialog.style.display, 'none');
    assert.strictEqual(doc.querySelectorAll('#side-tabs .side-tab').length, 1);
    assert.strictEqual(doc.querySelector('#side-tabs .side-tab .tab-title-primary').textContent, 'Друга');
});
test('меню ліміту знаходиться в операційному меню під кнопкою сесія, а смуга прогресу без підказки і кліку', async () => {
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>x</p>' }]) });
    const $ = (id) => a.document.getElementById(id);
    assert.strictEqual($('timer-progress').getAttribute('title'), null, 'смуга прогресу не має підказки при наведенні');
    assert.strictEqual($('timer-limit-pop').parentElement.id, 'op-menu-panel');
    $('timer-progress').click();
    assert.ok(!a.document.body.classList.contains('op-menu-open'), 'клік по смузі не відкриває операційне меню');
    $('op-menu-btn').click();
    assert.ok(a.document.body.classList.contains('op-menu-open'), 'кнопка операційного меню відкриває панель з лімітом і таймером');
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const barCss = /\.timer-progress\s*\{([^}]*)\}/.exec(css)[1];
    assert.ok(!/cursor:\s*pointer/.test(barCss), 'у .timer-progress немає cursor: pointer');
    assert.ok(!/\.timer-display\s*\{[^}]*cursor:\s*pointer/.test(css), 'у .timer-display немає cursor: pointer');
});
test('мова інтерфейсу змінюється в діалоговому меню, а в документі перемикач вгорі змінює мову біблійних підказок', async () => {
    const a = await makeApp();
    const $ = (id) => a.document.getElementById(id);
    const visibleOptions = () => [...a.document.querySelectorAll('#lang-menu .lang-btn')].filter(b => !b.hidden);
    const addBtnLines = () => [...a.document.querySelectorAll('#add-tab-btn .add-btn-line')].map(el => el.textContent);

    assert.strictEqual($('lang-current-btn').textContent, 'УКР');
    assert.deepStrictEqual(addBtnLines(), ['додати', 'текст']);
    assert.strictEqual($('textcontent').innerHTML, '', 'початковий документ порожній без біблійного вірша');

    // У діалоговому меню через кнопку «Вибір мови» змінюємо мову інтерфейсу (наприклад, на польську)
    $('menu-btn').click();
    assert.strictEqual($('menuDialog').style.display, 'flex');
    assert.strictEqual($('menu-lang-list').hidden, true);
    $('menu-lang-toggle').click();
    assert.strictEqual($('menu-lang-list').hidden, false);
    a.document.querySelector('#menu-lang-list .menu-lang-btn[data-lang="pl"]').click();
    assert.strictEqual($('menu-lang-list').hidden, true);
    assert.strictEqual($('menu-dialog-title').textContent, 'Menu');
    assert.strictEqual($('menu-abbr-toggle').textContent, 'Skróty');
    assert.strictEqual($('menu-lang-toggle').textContent, 'Język interfejsu');
    assert.strictEqual($('about-btn').textContent, 'O programie');
    assert.deepStrictEqual(addBtnLines(), ['dodaj', 'tekst']);
    assert.strictEqual($('textcontent').innerHTML, '');

    // Англійська мова інтерфейсу в діалоговому меню
    $('menu-lang-toggle').click();
    a.document.querySelector('#menu-lang-list .menu-lang-btn[data-lang="en"]').click();
    assert.strictEqual($('menu-lang-toggle').textContent, 'Interface language');
    assert.deepStrictEqual(addBtnLines(), ['add', 'text']);
    assert.strictEqual($('textcontent').innerHTML, '');

    // Повертаємо український інтерфейс, закриваємо меню й додаємо сторінку документа
    $('menu-lang-toggle').click();
    a.document.querySelector('#menu-lang-list .menu-lang-btn[data-lang="uk"]').click();
    assert.strictEqual($('menu-close'), null, 'кнопка закрити прибрана з меню програми');
    $('menuDialog').click();
    assert.strictEqual($('menuDialog').style.display, 'none');
    assert.deepStrictEqual(addBtnLines(), ['додати', 'текст']);

    $('add-tab-btn').click();
    $('pageTitle').value = 'Урок';
    $('inputArea').innerHTML = '<p>Ів 3:16</p>';
    $('inputArea').dispatchEvent(new a.Event('input', { bubbles: true }));
    $('saveBtn').click();

    // Верхній перемикач мови змінює лише мову біблійних підказок без зміни мови інтерфейсу
    const bibleEN = JSON.parse(fs.readFileSync(path.join(root, 'bibleTextEN.json'), 'utf8'));
    a.setBibleData(bible, 'uk');
    a.setBibleData(bibleEN, 'en');
    assert.strictEqual($('lang-menu').hidden, true);
    $('lang-current-btn').click();
    assert.strictEqual($('lang-menu').hidden, false);
    assert.deepStrictEqual(visibleOptions().map(b => b.dataset.lang), ['en', 'ru', 'es', 'pl']);
    a.document.querySelector('#lang-menu .lang-btn[data-lang="en"]').click();
    assert.strictEqual($('lang-menu').hidden, true);
    assert.strictEqual($('lang-current-btn').textContent, 'ENG', 'верхня кнопка показує 3-літерне скорочення мови Біблії');
    assert.deepStrictEqual(addBtnLines(), ['додати', 'текст'], 'інтерфейс лишається українським');
    assert.strictEqual($('timer-limit-btn').textContent, 'сесія: 30 хв');

    // Після видалення вкладки інтерфейс лишається українським на білому аркуші
    a.document.querySelector('#side-tabs .delete-tab').click();
    $('confirmOkBtn').click();
    assert.ok(a.document.body.classList.contains('no-pages'));
    assert.deepStrictEqual(addBtnLines(), ['додати', 'текст']);
});
test('меню ліміту: кнопки хвилин розтягнуті по ширині з однаковим 6px кроком по горизонталі і вертикалі', async () => {
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>x</p>' }]) });
    const pop = a.document.getElementById('timer-limit-pop');
    const children = [...pop.children];
    const presetsIdx = children.findIndex(el => el.classList.contains('timer-limit-presets'));
    const rowIdx = children.findIndex(el => el.classList.contains('timer-limit-row'));
    assert.strictEqual(presetsIdx, 0, 'кнопки хвилин стоять першими зверху без порожнього label');
    assert.ok(rowIdx > presetsIdx, 'кнопки хвилин розміщені над полем вводу та кнопкою Так');
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const popRule = /(?:^|\n)\.timer-limit-pop\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(popRule, /width:\s*100%/);
    assert.match(popRule, /padding:\s*4px/);
    const presetsRule = /(?:^|\n)\.timer-limit-presets\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(presetsRule, /display:\s*grid/);
    assert.match(presetsRule, /grid-template-columns:\s*repeat\(4,\s*minmax\(0,\s*1fr\)\)/);
    assert.match(presetsRule, /gap:\s*6px/);
    assert.match(presetsRule, /margin-bottom:\s*6px/);
    const presetRule = /\.timer-limit-preset\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(presetRule, /width:\s*100%/);
    assert.match(presetRule, /height:\s*26px/);
    assert.match(presetRule, /line-height:\s*1/);
    assert.match(presetRule, /text-box-trim:\s*trim-both/);
    assert.match(presetRule, /border-radius:\s*4px/);
    const rowRule = /\.timer-limit-row\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(rowRule, /width:\s*100%/);
    const inputRule = /\.timer-limit-row input\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(inputRule, /height:\s*32px/);
    assert.match(inputRule, /border-radius:\s*4px/);
    assert.match(inputRule, /width:\s*48px/);
    const inputW = +/\bwidth:\s*(\d+)px/.exec(inputRule)[1];
    const saveRule = /\.timer-limit-save\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(saveRule, /height:\s*32px/);
    assert.match(saveRule, /flex:\s*1 1 0/);
    assert.match(saveRule, /border-radius:\s*4px/);
    assert.match(saveRule, /background:\s*#F7E7CE/i);
    assert.match(saveRule, /color:\s*#3b1c04/i);
    const saveDisabledRule = /\.timer-limit-save:disabled\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(saveDisabledRule, /background:\s*#fff/i);
    assert.match(saveDisabledRule, /color:\s*#000/i);
    assert.match(saveDisabledRule, /border-color:\s*#8b4513/i);
    const resetRule = /\.timer-btn\.reset\s*\{([^}]*)\}/.exec(css)[1];
    const resetW = +/\bwidth:\s*(\d+)px/.exec(resetRule)[1];
    assert.strictEqual(resetW, inputW, 'ширина кнопки скидання дорівнює ширині поля вводу часу');
    assert.ok(a.document.querySelector('#resetTimerBtn .timer-reset-icon'), 'кнопка скидання використовує SVG-іконку однакового масштабу на десктопі та мобільних пристроях');
    const controlsRule = /(?:^|\n)\.timer-controls\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(controlsRule, /gap:\s*6px/, 'відступ між кнопками таймера вирівняний із рядом поля вводу');
});
test('зворотній відлік таймера: стартує з обраного діапазону хвилин і рахує до 00:00 та перевищення', async () => {
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>x</p>' }]) });
    const $ = (id) => a.document.getElementById(id);
    assert.strictEqual($('timer-display').textContent, '30:00', 'початково показує 30:00 за замовчуванням');

    $('op-menu-btn').click();
    a.document.querySelector('.timer-limit-preset[data-minutes="40"]').click();
    assert.strictEqual($('timer-display').textContent, '40:00', 'зміна ліміту одразу оновлює початковий час');

    const realNow = a.Date.now;
    let now = 2000000;
    a.Date.now = () => now;
    $('timer-toggle').click();
    now += 1000; a.updateTimerDisplay();
    assert.strictEqual($('timer-display').textContent, '39:59', 'відлік іде у зворотному напрямку');

    now += (39 * 60 + 59) * 1000; a.updateTimerDisplay();
    assert.strictEqual($('timer-display').textContent, '00:00', 'по завершенні показує 00:00');
    assert.ok(!$('timer-display').classList.contains('overtime'));

    now += 65 * 1000; a.updateTimerDisplay();
    assert.strictEqual($('timer-display').textContent, '-01:05', 'після вичерпання показує перевищення з мінусом');
    assert.ok($('timer-display').classList.contains('overtime'));

    $('resetTimerBtn').click();
    assert.strictEqual($('timer-display').textContent, '40:00', 'скидання повертає обраний діапазон');
    assert.ok(!$('timer-display').classList.contains('overtime'));
    a.Date.now = realNow;
});
test('відсутня сторінка з фоном, кнопка «додати текст» у два рядки на 56px, меню в діалозі і встановлення на сторінці документа', async () => {
    const a = await makeApp();
    const $ = (id) => a.document.getElementById(id);

    // Сторінка з фоном повністю прибрана — одразу білий документ без .empty-folder
    assert.strictEqual(a.document.querySelector('.empty-top-bar'), null);
    assert.strictEqual(a.document.querySelector('.empty-folder'), null);
    assert.strictEqual($('empty-add-btn'), null);
    assert.ok(a.document.body.classList.contains('no-pages'));
    assert.strictEqual(a.document.querySelector('.paper-page #app-version'), null, 'номер версії прибрано з документа');

    // Кнопка встановлення PWA розташована на сторінці документа (.paper-page)
    assert.ok(a.document.querySelector('.paper-page .doc-install-bar #install-app-btn'), 'кнопка встановлення перенесена на сторінку з документом');

    // Кнопка «додати текст» видима одразу, має 2 рядки («додати» зверху, «текст» знизу)
    assert.strictEqual($('add-tab-btn').hidden, false);
    assert.strictEqual($('add-tab-btn').title, 'Додати текст або завантажити файл');
    const addLines = [...a.document.querySelectorAll('#add-tab-btn .add-btn-line')];
    assert.strictEqual(addLines.length, 2);
    assert.strictEqual(addLines[0].textContent, 'додати');
    assert.strictEqual(addLines[1].textContent, 'текст');
    assert.ok(addLines[0].classList.contains('add-btn-top'));
    assert.ok(addLines[1].classList.contains('add-btn-bottom'));

    // Кнопка Меню видима одразу та відкриває діалогове вікно меню
    assert.strictEqual($('menu-btn').hidden, false);
    assert.strictEqual($('menu-btn').textContent, '☰');
    assert.strictEqual($('menu-btn').title, 'Меню');
    assert.strictEqual($('menuDialog').style.display, 'none');

    assert.strictEqual($('menu-btn').getAttribute('aria-expanded'), 'false');
    $('menu-btn').click();
    assert.strictEqual($('menuDialog').style.display, 'flex');
    assert.strictEqual($('menu-btn').getAttribute('aria-expanded'), 'true', 'кнопка меню підсвічена як активна');
    assert.deepStrictEqual([...a.document.querySelectorAll('#menuDialog .menu-item-btn')].map(el => el.id), ['menu-abbr-toggle', 'menu-lang-toggle', 'menu-font-toggle', 'menu-install-btn', 'about-btn']);
    assert.deepStrictEqual([...a.document.querySelectorAll('#menu-lang-list .menu-lang-btn')].map(b => b.dataset.lang), ['uk', 'en', 'ru', 'es', 'pl']);
    assert.strictEqual($('menu-abbr-toggle').textContent, 'Скорочення');
    assert.strictEqual($('menu-lang-toggle').textContent, 'Мова інтерфейсу');
    assert.strictEqual($('menu-font-toggle').textContent, 'Розмір шрифту');
    assert.strictEqual($('menu-install-btn').textContent, 'Встановити програму');
    assert.strictEqual($('menu-install-btn').hidden, false);
    assert.strictEqual($('about-btn').textContent, 'Про програму');

    // Підменю «Скорочення» і «Вибір мови» спочатку згорнуті й відкривають відповідний список
    assert.strictEqual($('abbr-menu').hidden, true);
    assert.strictEqual($('menu-lang-list').hidden, true);
    assert.deepStrictEqual([...a.document.querySelectorAll('.abbr-lang-btn')].map(b => b.dataset.lang), ['uk', 'en', 'ru', 'es', 'pl']);
    $('menu-lang-toggle').click();
    assert.strictEqual($('menu-lang-list').hidden, false);
    $('menu-abbr-toggle').click();
    assert.strictEqual($('menu-lang-list').hidden, true);
    assert.strictEqual($('abbr-menu').hidden, false);
    assert.strictEqual($('menu-abbr-toggle').getAttribute('aria-expanded'), 'true');
    a.document.querySelector('.abbr-lang-btn[data-lang="uk"]').click();
    assert.strictEqual($('abbr-menu').hidden, true);
    assert.strictEqual($('menuDialog').style.display, 'none');
    assert.strictEqual($('abbrDialog').style.display, 'flex');
    assert.strictEqual($('abbr-dialog-title').textContent, 'Скорочення (Українська)');
    assert.strictEqual($('abbr-list').children.length, 66);
    assert.ok($('abbr-list').children[0].querySelector('.abbr-aliases').textContent.includes('буття'));
    assert.ok($('abbr-list').children[0].querySelector('.abbr-aliases').textContent.includes('бут'));
    $('abbr-close').click();
    assert.strictEqual($('abbrDialog').style.display, 'none');

    $('menu-btn').click();
    $('menu-abbr-toggle').click();
    a.document.querySelector('.abbr-lang-btn[data-lang="en"]').click();
    assert.strictEqual($('abbr-dialog-title').textContent, 'Скорочення (English)');
    assert.strictEqual($('abbr-list').children.length, 66);
    assert.ok($('abbr-list').children[0].querySelector('.abbr-aliases').textContent.includes('genesis'));
    assert.ok($('abbr-list').children[0].querySelector('.abbr-aliases').textContent.includes('gen'));
    $('abbr-close').click();
    assert.strictEqual($('abbrDialog').style.display, 'none');

    // Кнопка "Про програму" в діалозі меню відкриває діалог з описом, версією і кнопками
    assert.strictEqual($('aboutDialog').style.display, 'none');
    $('menu-btn').click();
    $('about-btn').click();
    assert.strictEqual($('menuDialog').style.display, 'none');
    assert.strictEqual($('aboutDialog').style.display, 'flex');
    assert.ok($('about-description').textContent.includes('Bible Text Viewer задуманий для використання під час проповіді чи лекції'));
    assert.ok(!$('about-description').textContent.includes('BibleLink'));
    assert.strictEqual(a.document.title, 'Bible Text Viewer');
    const subBtnCss = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const subBtnRule = /\.abbr-lang-btn,\s*\.menu-lang-btn\s*\{([^}]*)\}/.exec(subBtnCss)[1];
    assert.match(subBtnRule, /width:\s*calc\(100%\s*-\s*10px\)/);
    const subHoverRule = /\.abbr-lang-btn:hover,\s*\.menu-lang-btn:hover:not\(\.active\)\s*\{([^}]*)\}/.exec(subBtnCss)[1];
    assert.match(subHoverRule, /border-color:\s*rgba\(139,\s*69,\s*19/);
    assert.ok($('about-description').textContent.includes('як звичайною читалкою'));
    assert.ok(!$('about-description').textContent.includes('завантажувати файли'));
    assert.ok(!$('about-description').textContent.includes('Творча ідея: Олег Лозінський'));
    assert.ok($('about-description').closest('.welcome-block'));
    assert.strictEqual($('about-author').textContent, 'Творча ідея: Олег Лозінський');
    assert.strictEqual($('about-help-btn').textContent, 'Довідка');
    assert.ok($('about-lang-hint').textContent.includes('не збігається зі скороченнями'));
    assert.ok($('aboutDialog').querySelector('#app-version'));
    assert.strictEqual($('about-close'), null);
    assert.ok($('about-x-btn'));
    const versionRow = a.document.querySelector('#aboutDialog .about-version-row');
    assert.deepStrictEqual([...versionRow.children].map(el => el.className), ['about-version-info', 'about-version-actions']);
    assert.ok(versionRow.querySelector('.about-version-info #app-version'));
    const versionActions = versionRow.querySelector('.about-version-actions');
    assert.deepStrictEqual([...versionActions.children].map(el => el.id), ['about-update-btn', 'about-help-btn']);
    assert.strictEqual($('about-update-btn').textContent, 'Оновити');
    assert.ok($('about-update-btn').querySelector('svg.about-update-icon'));
    assert.strictEqual($('about-help-btn').textContent, 'Довідка');
    assert.ok($('about-help-btn').querySelector('svg.about-help-icon'));

    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const addCss = /(?:^|\n)\.add-tab-btn\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(addCss, /height:\s*46px/);
    assert.match(addCss, /font-size:\s*16px/);
    assert.match(addCss, /flex-direction:\s*row/);
    assert.match(addCss, /flex-wrap:\s*wrap/);
    const opBarCss = /(?:^|\n)\.op-top-bar\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(opBarCss, /top:\s*14px/);
    const menuOverlayCss = /(?:^|\n)#menuDialog\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(menuOverlayCss, /background-color:\s*transparent/);
    assert.match(menuOverlayCss, /justify-content:\s*flex-end/);
    assert.match(menuOverlayCss, /padding:\s*44px\s+5px\s+16px\s+12px/, 'меню програми вирівняне по правому краю кнопки вибору мов перекладу (5px)');
    const menuBtnActiveRule = /(?:^|\n)\.menu-btn:active,\s*\.menu-btn\[aria-expanded="true"\]\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(menuBtnActiveRule, /background-color:\s*#F7E7CE/i);
    assert.match(menuBtnActiveRule, /color:\s*#3b1c04/i);
    const menuModalCss = /(?:^|\n)#menuDialog\s+\.menu-modal\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(menuModalCss, /width:\s*180px/);
    assert.ok(!/body\.no-pages\s+\.add-tab-btn/.test(css), 'кнопка додати текст не повинна зміщуватися догори без вкладок');
    assert.match(/\.about-modal h3\s*\{[^}]*text-align:\s*center/.exec(css)[0], /center/);
    assert.match(/\.about-modal p\s*\{[^}]*white-space:\s*pre-line/.exec(css)[0], /pre-line/);
    const versionRowCss = /(?:^|\n)\.about-version-row\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(versionRowCss, /justify-content:\s*space-between/);
    const updateBtnCss = /(?:^|\n)\.about-update-btn\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(updateBtnCss, /background:\s*transparent/);
    assert.match(updateBtnCss, /font-weight:\s*400/);
    assert.ok(!/\.about-version-link\s*\{[^}]*underline/.test(css), 'номер версії без підкреслення');
    $('about-x-btn').click();
    assert.strictEqual($('aboutDialog').style.display, 'none');
    assert.strictEqual($('confirmDialog').style.display, 'none');

    // Додавання тексту відкриває документ і знімає клас no-pages
    assert.strictEqual($('lang-current-btn').title, 'Змінити мову посилань');
    $('add-tab-btn').click();
    assert.strictEqual($('addDialog').style.display, 'flex');
    assert.strictEqual($('saveBtn').disabled, true, 'кнопка Зберегти неактивна, поки поле тексту порожнє');
    $('pageTitle').value = 'Нотатка';
    $('inputArea').innerHTML = '<p>Текст</p>';
    $('inputArea').dispatchEvent(new a.Event('input', { bubbles: true }));
    assert.strictEqual($('saveBtn').disabled, false, 'кнопка Зберегти активується після введення тексту');
    $('saveBtn').click();
    assert.ok(!a.document.body.classList.contains('no-pages'));
    assert.strictEqual($('add-tab-btn').hidden, false);
    assert.strictEqual($('menu-btn').hidden, false);
    assert.strictEqual($('resetTimerBtn').title, 'Скинути таймер');
    assert.strictEqual($('timer-toggle').title, 'Почати зворотний відлік часу');
    assert.strictEqual($('lang-current-btn').textContent, 'УКР');

    // Натискання "Меню" на сторінці з вкладками відкриває діалогове меню без перемикання на фонову сторінку
    $('menu-btn').click();
    assert.strictEqual($('menuDialog').style.display, 'flex');
    assert.strictEqual($('side-tabs').hidden, false);
    $('menuDialog').click();
    assert.strictEqual($('menuDialog').style.display, 'none');

    // Після видалення всіх текстів відображається білий аркуш без фону
    a.document.querySelector('#side-tabs .delete-tab').click();
    $('confirmOkBtn').click();
    assert.ok(a.document.body.classList.contains('no-pages'));
    assert.strictEqual(a.document.querySelector('.empty-folder'), null);
});
test('сторінки зберігаються синхронно в localStorage (як у початковій версії) і не затираються при помилці квоти', async () => {
    // 1. Збереження відбувається одразу синхронно в localStorage без проміжного IndexedDB
    const a = await makeApp();
    a.document.getElementById('add-tab-btn').click();
    a.document.getElementById('pageTitle').value = 'Проповідь PDF';
    a.document.getElementById('inputArea').innerHTML = '<p>Ів 3:16 текст</p>';
    a.saveNewPage();
    const savedRaw = a.localStorage.getItem('bible_pages');
    assert.ok(savedRaw);
    assert.strictEqual(JSON.parse(savedRaw).length, 1);
    assert.strictEqual(a.localStorage.getItem('bible_pages_idb_only'), null);
    assert.strictEqual(a.localStorage.getItem('bible_pages_updated_at'), null);

    // 2. Повторний запуск відновлює збережені файли з localStorage
    const b = await makeApp({ bible_pages: savedRaw });
    assert.strictEqual(b.document.querySelectorAll('#side-tabs .side-tab').length, 1);
    assert.ok(b.document.getElementById('textcontent').textContent.includes('Ів 3:16 текст'));
    assert.ok(!b.document.body.classList.contains('no-pages'));

    // 3. Якщо localStorage переповнений при додаванні нової сторінки, попередні дані не стираються
    const origSet = b.Storage.prototype.setItem;
    b.Storage.prototype.setItem = function (k, v) {
        if (k === 'bible_pages') throw new Error('QuotaExceededError');
        return origSet.call(this, k, v);
    };
    b.document.getElementById('add-tab-btn').click();
    b.document.getElementById('pageTitle').value = 'Великий Word';
    b.document.getElementById('inputArea').innerHTML = '<p>Другий великий документ</p>';
    b.saveNewPage();
    assert.strictEqual(b.document.querySelectorAll('#side-tabs .side-tab').length, 1);
    assert.strictEqual(b.localStorage.getItem('bible_pages'), savedRaw, 'попередні збережені сторінки не зникають');
    assert.strictEqual(b.document.getElementById('confirmDialog').style.display, 'flex');
    b.document.getElementById('confirmOkBtn').click();

    // 4. Видалення сторінки синхронно оновлює localStorage
    b.Storage.prototype.setItem = origSet;
    b.document.querySelectorAll('#side-tabs .delete-tab')[0].click();
    b.document.getElementById('confirmOkBtn').click();
    assert.strictEqual(JSON.parse(b.localStorage.getItem('bible_pages')).length, 0);
    const c = await makeApp({ bible_pages: b.localStorage.getItem('bible_pages') });
    assert.strictEqual(c.document.querySelectorAll('#side-tabs .side-tab').length, 0);
});
test('надійне збереження файлів у IndexedDB + CacheStorage: відновлення після очищення localStorage та збереження великих файлів при переповненні', async () => {
    const idbData = new Map();
    const cacheData = new Map();
    let persistCalled = false;
    const attachDurableEnv = (win, opts = {}) => {
        win.Response = class {
            constructor(body, init = {}) {
                this._body = body;
                this.status = init.status || 200;
                this.ok = this.status >= 200 && this.status < 300;
            }
            async json() { return JSON.parse(this._body); }
        };
        win.caches = {
            open: async (name) => ({
                match: async (k) => cacheData.get(name + '|' + String(k)) || null,
                put: async (k, v) => { cacheData.set(name + '|' + String(k), v); }
            })
        };
        win.indexedDB = {
            open: (name) => {
                const req = {};
                setTimeout(() => {
                    const db = {
                        objectStoreNames: { contains: () => true },
                        createObjectStore: () => {},
                        close: () => {},
                        transaction: (store) => {
                            const tx = {
                                objectStore: () => ({
                                    get: (k) => {
                                        const r = {};
                                        setTimeout(() => {
                                            r.result = idbData.get(name + '|' + store + '|' + k);
                                            if (r.onsuccess) r.onsuccess();
                                        }, 0);
                                        return r;
                                    },
                                    put: (val, k) => {
                                        const r = {};
                                        idbData.set(name + '|' + store + '|' + k, JSON.parse(JSON.stringify(val)));
                                        setTimeout(() => {
                                            if (r.onsuccess) r.onsuccess();
                                            if (tx.oncomplete) tx.oncomplete();
                                        }, 0);
                                        return r;
                                    }
                                })
                            };
                            return tx;
                        }
                    };
                    req.result = db;
                    if (req.onupgradeneeded) req.onupgradeneeded();
                    if (req.onsuccess) req.onsuccess();
                }, 0);
                return req;
            }
        };
        Object.defineProperty(win.navigator, 'storage', {
            value: { persist: async () => { persistCalled = true; return true; } },
            configurable: true
        });
        if (opts.failLocalStorage) {
            const origSet = win.Storage.prototype.setItem;
            win.Storage.prototype.setItem = function (k, v) {
                if (k === 'bible_pages') throw new Error('QuotaExceededError');
                return origSet.call(this, k, v);
            };
        }
    };

    // 1. Звичайне збереження записується в localStorage, IndexedDB, CacheStorage і запитує persistent storage
    const a = await makeApp(null, false, (win) => attachDurableEnv(win));
    a.document.getElementById('add-tab-btn').click();
    a.document.getElementById('pageTitle').value = 'Документ 1';
    a.document.getElementById('inputArea').innerHTML = '<p>Ів 3:16 перший файл</p>';
    a.saveNewPage();
    await a.__pagesPersistPromise();
    assert.strictEqual(persistCalled, true, 'запитується navigator.storage.persist()');
    assert.ok(idbData.size > 0 && cacheData.size > 0, 'копія збережена в IndexedDB і CacheStorage');

    // 2. Якщо браузер очистив localStorage, при наступному запуску документи автоматично відновлюються з IndexedDB/CacheStorage
    const b = await makeApp({}, false, (win) => attachDurableEnv(win));
    await b.__pagesHydratePromise();
    assert.strictEqual(b.document.querySelectorAll('#side-tabs .side-tab').length, 1, 'файл відновлено після втрати localStorage');
    assert.ok(b.document.getElementById('textcontent').textContent.includes('перший файл'));
    assert.strictEqual(JSON.parse(b.localStorage.getItem('bible_pages')).length, 1, 'localStorage також відновлено');

    // 3. Великий файл, що перевищує ліміт localStorage (QuotaExceededError), зберігається в IndexedDB/CacheStorage без помилки і відкривається після перезапуску
    const c = await makeApp({
        bible_pages: b.localStorage.getItem('bible_pages'),
        bible_pages_rev: b.localStorage.getItem('bible_pages_rev')
    }, false, (win) => attachDurableEnv(win, { failLocalStorage: true }));
    c.document.getElementById('add-tab-btn').click();
    c.document.getElementById('pageTitle').value = 'Великий PDF';
    c.document.getElementById('inputArea').innerHTML = '<p>Мт 5:3 великий документ</p>';
    c.saveNewPage();
    await c.__pagesPersistPromise();
    assert.strictEqual(c.document.getElementById('confirmDialog').style.display, 'none', 'великий файл зберігається без помилки квоти');
    assert.strictEqual(c.document.querySelectorAll('#side-tabs .side-tab').length, 2);
    assert.strictEqual(c.localStorage.getItem('bible_pages_overflow'), '1');

    const d = await makeApp({
        bible_pages_overflow: c.localStorage.getItem('bible_pages_overflow'),
        bible_pages_rev: c.localStorage.getItem('bible_pages_rev')
    }, false, (win) => attachDurableEnv(win));
    await d.__pagesHydratePromise();
    assert.strictEqual(d.document.querySelectorAll('#side-tabs .side-tab').length, 2, 'обидва документи завантажуються після перезапуску в режимі overflow');
    assert.ok(d.document.querySelectorAll('#side-tabs .tab-title-primary')[1].textContent.includes('Великий PDF'));

    // 4. Навмисне видалення всіх документів фіксується в усіх сховищах і не повертає видалені файли при запуску
    d.document.querySelectorAll('#side-tabs .delete-tab')[1].click();
    d.document.getElementById('confirmOkBtn').click();
    await d.__pagesPersistPromise();
    d.document.querySelectorAll('#side-tabs .delete-tab')[0].click();
    d.document.getElementById('confirmOkBtn').click();
    await d.__pagesPersistPromise();
    const e = await makeApp({
        bible_pages: d.localStorage.getItem('bible_pages'),
        bible_pages_rev: d.localStorage.getItem('bible_pages_rev')
    }, false, (win) => attachDurableEnv(win));
    await e.__pagesHydratePromise();
    assert.strictEqual(e.document.querySelectorAll('#side-tabs .side-tab').length, 0, 'видалені документи не повертаються');
});
test('офлайн: sw.js кешує оболонку й дані у роздільних кешах, а resetAppCache не стирає кеш офлайн', async () => {
    const swCode = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
    assert.ok(/DATA_CACHE\s*=\s*'bible-data-v1'/.test(swCode), 'окремий постійний кеш для великих файлів');
    assert.ok(/cleanResponse/.test(swCode), 'прибирає redirected з кешованих відповідей');
    assert.ok(/importFile\.js/.test(swCode) && /pdf\.worker\.min\.js/.test(swCode), 'кешує завантаження файлів');
    assert.ok(/request\.mode\s*===\s*'navigate'/.test(swCode), 'офлайн-фолбек навігації');
    assert.ok(/request\.cache\s*===\s*'no-store'/.test(swCode) && /searchParams\.has\('_'\)/.test(swCode), 'sw.js пропускає cache-busting і no-store запити');
    assert.ok(/bypassCacheRead[\s\S]*catch\s*\(err\)\s*\{[\s\S]*matchExactFromCache/.test(swCode), 'навіть при no-store/reload офлайн спрацьовує фолбек кешу');
    assert.ok(!/event\.waitUntil[\s\S]*Promise\.allSettled\(DATA_ASSETS\.map/.test(swCode.split('activate')[0]), 'великі DATA_ASSETS не блокують інсталяцію оболонки');
    assert.ok(/SKIP_WAITING/.test(swCode), 'sw.js підтримує SKIP_WAITING для миттєвого оновлення');
    const serverCode = fs.readFileSync(path.join(root, 'server.js'), 'utf8');
    assert.ok(/html\|js\|css\|webmanifest/.test(serverCode), 'server.js вимикає тривале кешування файлів оболонки');

    const tpCode = fs.readFileSync(path.join(root, 'textPage.js'), 'utf8');
    const swVer = /CACHE_NAME\s*=\s*'bible-app-(\d+\.\d+\.\d+)'/.exec(swCode)[1];
    const tpVer = /APP_VERSION\s*=\s*'(\d+\.\d+\.\d+)'/.exec(tpCode)[1];
    assert.strictEqual(tpVer, swVer, 'APP_VERSION у textPage.js збігається з версією у sw.js');
    assert.strictEqual(tpVer, '1.12.289');

    // Симуляція реального sw.js офлайн (у т.ч. при cache: no-store / reload)
    const vm = require('vm');
    const swListeners = {};
    const store = new Map();
    const mkHeaders = (ct) => ({ get: (k) => k.toLowerCase() === 'content-type' ? ct : null });
    const makeRes = (body, ct = 'text/html; charset=utf-8', status = 200) => ({
        ok: status >= 200 && status < 300,
        status,
        statusText: 'OK',
        type: 'basic',
        redirected: false,
        headers: mkHeaders(ct),
        text: async () => body,
        clone() { return makeRes(body, ct, status); }
    });
    const normUrl = (u) => {
        const s = typeof u === 'string' ? u : u.url;
        return new URL(s, 'https://example.test/').pathname;
    };
    const mkCacheObj = (name) => {
        if (!store.has(name)) store.set(name, new Map());
        const m = store.get(name);
        return {
            match: async (req) => m.get(normUrl(req)) || null,
            put: async (req, res) => { m.set(normUrl(req), res); }
        };
    };
    let online = true;
    const swSandbox = {
        URL,
        Headers: class {},
        Response: class { constructor(b, o) { this.body = b; this.status = o.status; this.ok = o.status < 300; this.headers = mkHeaders((o.headers && o.headers['Content-Type']) || ''); } async text() { return this.body; } },
        Request: class { constructor(u, o = {}) { this.url = new URL(u, 'https://example.test/').href; this.cache = o.cache || 'default'; this.method = 'GET'; } },
        location: { origin: 'https://example.test' },
        caches: {
            open: async (n) => mkCacheObj(n),
            keys: async () => [...store.keys()],
            delete: async (n) => store.delete(n),
            match: async (req) => {
                for (const m of store.values()) {
                    const hit = m.get(normUrl(req));
                    if (hit) return hit;
                }
                return null;
            }
        },
        fetchCalls: [],
        fetch: async (req) => {
            swSandbox.fetchCalls.push(normUrl(req));
            if (!online) throw new Error('ERR_INTERNET_DISCONNECTED');
            const p = normUrl(req);
            const ct = p.endsWith('.js') ? 'text/javascript' : (p.endsWith('.json') ? 'application/json' : 'text/html');
            return makeRes('OK:' + p, ct, 200);
        },
        registrationUpdates: 0,
        registration: { update: async () => { swSandbox.registrationUpdates++; } },
        skipWaiting: async () => {},
        clients: { claim: async () => {} },
        addEventListener: (ev, fn) => { swListeners[ev] = fn; }
    };
    swSandbox.self = swSandbox;
    vm.runInNewContext(swCode, swSandbox);
    let waitP = Promise.resolve();
    swListeners.install({ waitUntil: (p) => { waitP = p; } });
    await waitP;
    swListeners.activate({ waitUntil: (p) => { waitP = p; } });
    await waitP;

    online = false;
    swSandbox.fetchCalls.length = 0;
    const dispatchSwFetch = async (url, opts = {}) => {
        let respP = null;
        swListeners.fetch({
            request: { url: new URL(url, 'https://example.test/').href, method: 'GET', cache: opts.cache || 'default', mode: opts.mode || 'cors', destination: opts.destination || '' },
            respondWith: (p) => { respP = p; }
        });
        return respP ? await respP : null;
    };
    const navOffline = await dispatchSwFetch('https://example.test/', { mode: 'navigate', destination: 'document', cache: 'no-store' });
    assert.strictEqual(navOffline.ok, true, 'навігація офлайн працює навіть при cache: no-store');
    assert.strictEqual(await navOffline.text(), 'OK:/');
    online = true;
    swSandbox.fetchCalls.length = 0;
    const navReloadOnline = await dispatchSwFetch('https://example.test/', { mode: 'navigate', destination: 'document', cache: 'reload' });
    assert.strictEqual(await navReloadOnline.text(), 'OK:/');
    assert.strictEqual(swSandbox.fetchCalls.length, 0, 'перезавантаження сторінки не змішує новий HTML із закешованим JS');
    assert.strictEqual(swSandbox.registrationUpdates, 1, 'перезавантаження сторінки ініціює перевірку оновлення sw.js');
    online = false;
    const jsOffline = await dispatchSwFetch('https://example.test/textPage.js', { cache: 'reload' });
    assert.strictEqual(jsOffline.ok, true, 'скрипти офлайн працюють навіть при cache: reload');
    const probeBypass = await dispatchSwFetch('https://example.test/sw.js?_=123', { cache: 'no-store' });
    assert.strictEqual(probeBypass, null, 'запити з ?_= все ще йдуть напряму в мережу для перевірки онлайну');

    const a = await makeApp();
    let versionFetchedOffline = false;
    Object.defineProperty(a.navigator, 'onLine', { value: false, configurable: true });
    a.fetch = async (url) => {
        if (String(url).includes('sw.js')) versionFetchedOffline = true;
        throw new Error('ERR_INTERNET_DISCONNECTED');
    };
    a.caches = { keys: async () => [], match: async () => null };
    await a.displayVersion();
    assert.strictEqual(versionFetchedOffline, false, 'displayVersion не робить мережевий запит sw.js коли офлайн');
    assert.strictEqual(a.document.getElementById('app-version').textContent, '1.12.289', 'версія відображається без літери v навіть без мережі й порожнього кешу');
    assert.match(a.document.getElementById('app-version').textContent, /^\d+\.\d+\.\d+$/);
    // Навіть якщо в кеші старий ключ із префіксом v, у вікні «Про програму» показується без v
    a.caches = {
        keys: async () => ['bible-app-v1.0226'],
        open: async () => ({ match: async () => null }),
        match: async () => null
    };
    await a.displayVersion();
    assert.strictEqual(a.document.getElementById('app-version').textContent, '1.0226');
    let cachesDeleted = false;
    a.caches = {
        keys: async () => ['bible-app-v1.0226'],
        delete: async () => { cachesDeleted = true; }
    };
    Object.defineProperty(a.navigator, 'onLine', { value: false, configurable: true });
    a.document.getElementById('about-btn').click();
    a.document.getElementById('about-update-btn').click();
    await new Promise(r => setTimeout(r, 15));
    assert.strictEqual(a.document.getElementById('aboutDialog').style.display, 'none');
    assert.strictEqual(cachesDeleted, false, 'оновлення офлайн не стирає робочий кеш');
    assert.strictEqual(a.document.getElementById('confirmDialog').style.display, 'flex', 'показує повідомлення про офлайн без дублювання діалогу підтвердження');
    assert.ok(a.document.getElementById('confirm-message').textContent.includes('офлайн'));
    a.document.getElementById('confirmOkBtn').click();

    // Онлайн: натискання Оновити версію одразу оновлює без другого діалогу підтвердження і прогріває свіжі файли
    Object.defineProperty(a.navigator, 'onLine', { value: true, configurable: true });
    const reloadedUrls = [];
    a.fetch = async (url, opts) => {
        if (opts && opts.cache === 'reload') reloadedUrls.push(url);
        return { ok: true };
    };
    const deletedKeys = [];
    a.caches = {
        keys: async () => ['bible-app-v1.0226', 'bible-data-v1'],
        delete: async (k) => { deletedKeys.push(k); }
    };
    a.document.getElementById('about-btn').click();
    a.document.getElementById('about-update-btn').click();
    await new Promise(r => setTimeout(r, 15));
    assert.strictEqual(a.document.getElementById('confirmDialog').style.display, 'none', 'не відкриває дублікат діалогу підтвердження');
    assert.deepStrictEqual(deletedKeys, ['bible-app-v1.0226']);
    assert.ok(
        ['index.html', 'bibleI18nData.js', 'bibleRefs.js', 'pageStorage.js', 'textPage.js'].every(u => reloadedUrls.includes(u)),
        'скидає HTTP-кеш оболонки при оновленні'
    );
});
test('офлайн: завантаження TXT, DOCX та PDF працює без інтернету з фолбеком кешу й воркера', async () => {
    const swCode = fs.readFileSync(path.join(root, 'sw.js'), 'utf8');
    assert.ok(!/allSettled\(VENDOR_ASSETS/.test(swCode), 'офлайн-бібліотеки для файлів не повинні ігноруватися через allSettled');
    assert.ok(/Promise\.all\(VENDOR_ASSETS\.map/.test(swCode), 'sw.js обов’язково кешує бібліотеки для завантаження файлів');
    assert.ok(/ignoreVary:\s*true/.test(swCode), 'sw.js ігнорує Vary при пошуку в кеші');
    assert.ok(/<script\s+src="importFile\.js"><\/script>/.test(html), 'importFile.js підключається одразу для офлайн-роботи');

    const a = await makeApp();
    Object.defineProperty(a.navigator, 'onLine', { value: false, configurable: true });

    // 1. TXT та DOCX імпортуються офлайн без мережевих запитів
    const txtFile = new a.File([Buffer.from('Офлайн проповідь Ів 3:16')], 'Сермон.txt', { type: 'text/plain' });
    const txtRes = await a.BibleImport.fileToHtml(txtFile);
    assert.ok(txtRes.html.includes('Офлайн проповідь Ів 3:16'));

    const docxRes = await a.BibleImport.fileToHtml(new a.File([fixture('simple.docx')], 'Офлайн.docx'));
    assert.ok(docxRes.html.includes('Просто один абзац.'));

    // 2. PDF: якщо Web Worker не запустився офлайн, pdfToHtml підвантажує pdf.worker.min.js з кешу й відкриває PDF
    const fakeCacheData = new Map([['./vendor/pdf.worker.min.js', '/* worker */']]);
    a.caches = {
        match: async (req) => {
            const key = String(req);
            if (fakeCacheData.has(key)) return { ok: true, text: async () => fakeCacheData.get(key) };
            if (fakeCacheData.has('./' + key)) return { ok: true, text: async () => fakeCacheData.get('./' + key) };
            return null;
        },
        open: async () => ({ put: async (k, v) => { fakeCacheData.set(k, v); } })
    };
    a.URL.createObjectURL = () => 'blob:mock-worker';
    a.URL.revokeObjectURL = () => {};

    let workerLoaded = false;
    let docAttempts = 0;
    const origAppend = a.document.head.appendChild.bind(a.document.head);
    a.document.head.appendChild = (el) => {
        if (el.tagName === 'SCRIPT' && el.src === 'blob:mock-worker') {
            workerLoaded = true;
            a.pdfjsWorker = { WorkerMessageHandler: {} };
            setTimeout(() => el.onload && el.onload(), 0);
            return el;
        }
        if (el.tagName === 'SCRIPT' && String(el.src).includes('pdf.worker.min.js')) {
            setTimeout(() => el.onerror && el.onerror(), 0);
            return el;
        }
        return origAppend(el);
    };

    const fakeShadowed = Promise.reject(new Error('network'));
    fakeShadowed.catch(() => {});
    a.pdfjsLib = {
        GlobalWorkerOptions: {},
        PDFWorker: { _setupFakeWorkerGlobal: fakeShadowed },
        getDocument: () => {
            docAttempts++;
            if (docAttempts === 1) {
                return { promise: Promise.reject(new Error('Worker load failed')) };
            }
            return {
                promise: Promise.resolve({
                    numPages: 1,
                    getPage: async () => ({
                        getViewport: () => ({ width: 595, height: 842 }),
                        getTextContent: async () => ({ items: [{ str: 'Офлайн PDF текст', transform: [12, 0, 0, 12, 72, 700], width: 90, fontName: 'F1' }] }),
                        getOperatorList: async () => {},
                        commonObjs: { get: () => ({ name: 'Regular' }) },
                        cleanup: () => {}
                    })
                })
            };
        }
    };

    const pdfRes = await a.BibleImport.pdfToHtml(new ArrayBuffer(8));
    assert.strictEqual(workerLoaded, true, 'воркер PDF підвантажився з локального кешу офлайн');
    assert.strictEqual(docAttempts, 2, 'повторна спроба відкрила PDF в основному потоці');
    assert.ok(pdfRes.includes('Офлайн PDF текст'));

    // 3. Якщо бібліотека не кешована і немає інтернету — зрозуміле офлайн-повідомлення замість "файл пошкоджений"
    delete a.pdfjsLib;
    delete a.pdfjsWorker;
    a.document.head.appendChild = (el) => {
        if (el.tagName === 'SCRIPT') setTimeout(() => el.onerror && el.onerror(), 0);
        return el;
    };
    await assert.rejects(
        () => a.BibleImport.pdfToHtml(new ArrayBuffer(8)),
        /Немає підключення до інтернету/
    );

    // 4. loadBibleForLang підтягує Біблію з CacheStorage офлайн, навіть якщо fetch недоступний
    a.caches = {
        match: async (req) => String(req).includes('bibleTextEN.json')
            ? { ok: true, json: async () => ({ 'John 3:16': 'Offline EN verse' }) }
            : null,
        open: async () => ({ put: async () => {} })
    };
    a.fetch = async () => { throw new Error('offline'); };
    const loadedEn = await a.loadBibleForLang('en');
    assert.strictEqual(loadedEn['John 3:16'], 'Offline EN verse');

    // 5. preloadOfflineFileSupport прогріває всі три vendor-скрипти у bible-data-v1 коли є інтернет
    Object.defineProperty(a.navigator, 'onLine', { value: true, configurable: true });
    const fetchedUrls = [];
    const stored = [];
    a.fetch = async (url) => {
        fetchedUrls.push(url);
        return { ok: true, clone: () => ({ url }) };
    };
    a.caches = {
        match: async () => null,
        open: async (name) => ({
            put: async (k) => { stored.push([name, k]); }
        })
    };
    await a.preloadOfflineFileSupport();
    assert.deepStrictEqual(fetchedUrls, ['./vendor/fflate.min.js', './vendor/pdf.min.js', './vendor/pdf.worker.min.js']);
    assert.strictEqual(stored.every(([c]) => c === 'bible-data-v1'), true);
});
test('вікно «Про програму» і «Довідка»: короткий опис, «Творча ідея», кнопка «Довідка» відкриває повний опис можливостей і налаштувань', async () => {
    // 1. Перше відкриття одразу відкриває робочу сторінку без окремого привітального вікна
    const a = await makeApp();
    const $ = (id) => a.document.getElementById(id);
    assert.strictEqual($('welcomeDialog'), null);
    assert.strictEqual($('aboutDialog').style.display, 'none');
    assert.strictEqual($('helpDialog').style.display, 'none');
    assert.strictEqual($('welcome-lang-list'), null);
    assert.strictEqual(a.document.querySelectorAll('.welcome-lang-btn').length, 0);
    assert.strictEqual($('welcome-add-btn'), null);

    // 2. Вікно «Про програму» містить короткий опис, «Творча ідея», версію та кнопки «Оновити» й «Довідка» поруч (нежирний шрифт)
    $('menu-btn').click();
    assert.strictEqual($('menu-install-btn').hidden, false);
    $('about-btn').click();
    assert.strictEqual($('menuDialog').style.display, 'none');
    assert.strictEqual($('aboutDialog').style.display, 'flex');
    assert.ok($('about-description').textContent.includes('під час проповіді чи лекції'));
    assert.ok($('about-description').textContent.includes('як звичайною читалкою'));
    assert.ok(!$('about-description').textContent.includes('.docx'));
    assert.ok($('about-description').closest('.welcome-block'));
    assert.strictEqual(a.document.querySelectorAll('#aboutDialog .welcome-block').length, 1);
    assert.strictEqual($('about-author').textContent, 'Творча ідея: Олег Лозінський');
    assert.ok(!$('about-author').closest('.welcome-block'));
    assert.strictEqual($('about-update-btn').textContent, 'Оновити');
    assert.strictEqual($('about-help-btn').textContent, 'Довідка');
    assert.ok($('about-help-btn').classList.contains('about-help-btn'));
    assert.ok($('about-help-btn').classList.contains('about-update-btn'));
    assert.strictEqual($('about-update-btn').nextElementSibling, $('about-help-btn'), 'кнопка «Довідка» розташована праворуч від «Оновити»');
    assert.ok(!$('about-help-btn').closest('.about-install-buttons'), 'кнопка «Довідка» не ховається після встановлення PWA');
    assert.ok($('about-x-btn'));
    assert.ok($('about-install-btn').classList.contains('welcome-action-btn'));
    assert.strictEqual($('about-install-btn').hidden, false);
    assert.strictEqual(a.document.querySelector('.about-install-buttons').hidden, false);
    assert.strictEqual($('about-close'), null);
    assert.deepStrictEqual(
        [...a.document.querySelectorAll('#aboutDialog .about-version-row > *')].map(el => el.className),
        ['about-version-info', 'about-version-actions']
    );
    assert.deepStrictEqual(
        [...a.document.querySelectorAll('#aboutDialog .about-version-actions > button')].map(el => el.id),
        ['about-update-btn', 'about-help-btn']
    );
    assert.ok($('about-update-btn').querySelector('svg.about-update-icon'));
    assert.ok($('about-help-btn').querySelector('svg.about-help-icon'));
    assert.strictEqual(a.document.querySelectorAll('#aboutDialog .welcome-lang-btn').length, 0);
    assert.strictEqual(a.document.querySelector('#aboutDialog #welcome-add-btn'), null);

    // 3. Збережене форматування: прозора кнопка встановлення, картки .welcome-block, затемнення .modal, закріплені шапка й підвал без розділювачів
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const modalCss = /(?:^|\n)\.modal\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(modalCss, /background-color:\s*rgba\(0,\s*0,\s*0,\s*0\.8\)/);
    const welcomeActionCss = /(?:^|\n)\.welcome-action-btn\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(welcomeActionCss, /background:\s*transparent/);
    const updateBtnCssCheck = /(?:^|\n)\.about-update-btn\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(updateBtnCssCheck, /font-weight:\s*400/);
    const aboutModalEl = a.document.querySelector('#aboutDialog .modal-content');
    assert.ok(aboutModalEl.classList.contains('about-modal') && aboutModalEl.classList.contains('welcome-modal'));
    const aboutBodyEl = aboutModalEl.querySelector(':scope > .about-body');
    assert.ok(aboutBodyEl);
    assert.strictEqual(aboutBodyEl.querySelectorAll(':scope > .welcome-block').length, 1);
    assert.strictEqual(aboutBodyEl.lastElementChild.id, 'about-author');
    const aboutAuthorCss = /(?:^|\n)\.about-author\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(aboutAuthorCss, /text-align:\s*left/);
    assert.deepStrictEqual(
        [...aboutModalEl.children].map(el => el.id || el.className.split(/\s+/).find(c => c.startsWith('about-'))),
        ['about-x-btn', 'about-title', 'about-body', 'about-version-row', 'about-install-buttons']
    );
    const aboutModalCss = /(?:^|\n)\.about-modal\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(aboutModalCss, /overflow:\s*hidden/);
    const aboutTitleCss = /(?:^|\n)\.about-modal h3\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(aboutTitleCss, /flex-shrink:\s*0/);
    assert.doesNotMatch(aboutTitleCss, /border|box-shadow|background/);
    const aboutBodyCss = /(?:^|\n)\.about-body\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(aboutBodyCss, /overflow-y:\s*auto/);
    assert.match(aboutBodyCss, /min-height:\s*0/);
    assert.doesNotMatch(aboutBodyCss, /border|box-shadow|background/);
    const aboutVersionCss = /(?:^|\n)\.about-version-row\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(aboutVersionCss, /flex-shrink:\s*0/);
    assert.doesNotMatch(aboutVersionCss, /border|box-shadow|background/);
    const aboutInstallBtnsCss = /(?:^|\n)\.about-install-buttons\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(aboutInstallBtnsCss, /flex-shrink:\s*0/);
    assert.doesNotMatch(aboutInstallBtnsCss, /border|box-shadow|background/);
    const helpButtonsCss = /(?:^|\n)\.help-buttons\s*\{([^}]*)\}/.exec(css)[1];
    assert.match(helpButtonsCss, /flex-shrink:\s*0/);
    assert.doesNotMatch(helpButtonsCss, /border|box-shadow|background/);

    // 4. Кнопка «Довідка» відкриває #helpDialog із 5 детальними картками, «Назад» повертає у «Про програму», ✕ і Escape закривають
    $('about-help-btn').click();
    assert.strictEqual($('aboutDialog').style.display, 'none');
    assert.strictEqual($('helpDialog').style.display, 'flex');
    const helpModalEl = a.document.querySelector('#helpDialog .modal-content');
    assert.ok(helpModalEl.classList.contains('about-modal') && helpModalEl.classList.contains('help-modal'));
    assert.strictEqual(a.document.querySelectorAll('#helpDialog .welcome-block').length, 5);
    assert.deepStrictEqual(
        [...a.document.querySelectorAll('#helpDialog .welcome-block-title')].map(el => el.id),
        ['help-features-title', 'about-lang-title', 'about-add-title', 'about-install-title', 'help-limits-title']
    );
    assert.ok($('about-lang-hint').classList.contains('welcome-note'));
    assert.ok($('about-lang-hint').textContent.includes('Розмір шрифту'));
    assert.ok($('about-lang-hint').textContent.includes('не збігається зі скороченнями'));
    assert.ok($('about-add-hint').textContent.includes('додати текст'));
    assert.ok($('about-add-hint').textContent.includes('сесія'));
    assert.ok($('about-install-hint').textContent.includes('Встановити додаток'));
    assert.ok($('help-limits-hint').textContent.includes('40 МБ'));
    $('help-back-btn').click();
    assert.strictEqual($('helpDialog').style.display, 'none');
    assert.strictEqual($('aboutDialog').style.display, 'flex');
    $('about-help-btn').click();
    assert.strictEqual($('helpDialog').style.display, 'flex');
    $('help-x-btn').click();
    assert.strictEqual($('helpDialog').style.display, 'none');
    $('about-btn').click();
    $('about-help-btn').click();
    a.document.dispatchEvent(new a.KeyboardEvent('keydown', { key: 'Escape' }));
    assert.strictEqual($('helpDialog').style.display, 'none');

    // 5. Кнопка «Встановити програму» в меню відкриває «Про програму»
    $('menu-btn').click();
    assert.strictEqual($('menuDialog').style.display, 'flex');
    $('menu-install-btn').click();
    assert.strictEqual($('menuDialog').style.display, 'none');
    assert.strictEqual($('aboutDialog').style.display, 'flex');
    $('about-x-btn').click();

    // 6. Зміна мови інтерфейсу через меню перекладає всі блоки у «Про програму» та «Довідці»
    $('menu-btn').click();
    $('menu-lang-toggle').click();
    a.document.querySelector('#menu-lang-list .menu-lang-btn[data-lang="en"]').click();
    assert.strictEqual($('about-title').textContent, 'About');
    assert.ok($('about-description').textContent.includes('designed for use during a sermon or lecture'));
    assert.ok($('about-description').textContent.includes('everyday reader'));
    assert.strictEqual($('about-author').textContent, 'Creative idea: Oleh Lozinskyi');
    assert.strictEqual($('about-update-btn').textContent, 'Update');
    assert.strictEqual($('about-help-btn').textContent, 'Help');
    assert.ok($('about-help-btn').querySelector('svg.about-help-icon'), 'іконка знака питання зберігається після зміни мови');
    assert.strictEqual($('help-title').textContent, 'Help');
    assert.strictEqual($('help-back-btn').textContent, 'Back');
    assert.strictEqual($('help-features-title').textContent, 'Features');
    assert.strictEqual($('about-lang-title').textContent, 'Language, font, and abbreviations');
    assert.ok($('about-lang-hint').textContent.includes('not match the abbreviations'));
    assert.strictEqual($('about-add-title').textContent, 'Texts, tabs, and timer');
    assert.strictEqual($('about-install-title').textContent, 'How to install the app');
    assert.strictEqual($('help-limits-title').textContent, 'Notes and limitations');
    assert.strictEqual($('about-install-btn').textContent, 'Install app');
    assert.strictEqual($('menu-install-btn').textContent, 'Install app');
    $('menuDialog').click();

    // 7. Після встановлення (подія appinstalled) кнопки встановлення зникають, а «Довідка» залишається
    a.window.dispatchEvent(new a.Event('appinstalled'));
    assert.strictEqual($('about-install-btn').hidden, true);
    assert.strictEqual(a.document.querySelector('.about-install-buttons').hidden, true);
    assert.strictEqual($('menu-install-btn').hidden, true);
    assert.strictEqual($('about-help-btn').hidden, false);
});
test('регулювання розміру шрифту у меню змінює масштаб #textcontent і зберігається між запусками', async () => {
    const a = await makeApp();
    const $ = (id) => a.document.getElementById(id);

    assert.strictEqual($('textcontent').style.getPropertyValue('--font-scale'), '1');
    assert.strictEqual(a.document.documentElement.style.getPropertyValue('--link-font-scale'), '1');
    assert.strictEqual($('font-main-label').textContent, 'Основний текст');
    assert.strictEqual($('font-link-label').textContent, 'Посилання');
    assert.strictEqual($('font-reset-btn').textContent, '100%');
    assert.strictEqual($('font-size-range').value, '100');
    assert.strictEqual($('link-font-reset-btn').textContent, '100%');
    assert.strictEqual($('link-font-size-range').value, '100');

    // Відкриваємо меню й підменю «Розмір шрифту»
    $('menu-btn').click();
    assert.strictEqual($('menu-font-panel').hidden, true);
    $('menu-font-toggle').click();
    assert.strictEqual($('menu-font-panel').hidden, false);
    assert.strictEqual($('menu-font-toggle').getAttribute('aria-expanded'), 'true');
    assert.deepStrictEqual(
        [...a.document.querySelectorAll('#menu-font-panel .menu-font-label')].map(el => el.id),
        ['font-main-label', 'font-link-label']
    );

    // Кнопка A+ основного тексту збільшує на 10%
    $('font-inc-btn').click();
    assert.strictEqual($('font-reset-btn').textContent, '110%');
    assert.strictEqual($('font-size-range').value, '110');
    assert.strictEqual($('textcontent').style.getPropertyValue('--font-scale'), '1.1');
    assert.strictEqual(a.localStorage.getItem('bible_font_scale'), '110');

    // Регулювання шрифту для посилань у такому ж стилі під основним
    $('link-font-inc-btn').click();
    assert.strictEqual($('link-font-reset-btn').textContent, '110%');
    assert.strictEqual($('link-font-size-range').value, '110');
    assert.strictEqual(a.document.documentElement.style.getPropertyValue('--link-font-scale'), '1.1');
    assert.strictEqual(a.localStorage.getItem('bible_link_font_scale'), '110');

    $('link-font-size-range').value = '145';
    $('link-font-size-range').dispatchEvent(new a.Event('input', { bubbles: true }));
    assert.strictEqual($('link-font-reset-btn').textContent, '145%');
    assert.strictEqual(a.document.documentElement.style.getPropertyValue('--link-font-scale'), '1.45');
    assert.strictEqual(a.localStorage.getItem('bible_link_font_scale'), '145');

    $('link-font-reset-btn').click();
    assert.strictEqual($('link-font-reset-btn').textContent, '100%');
    assert.strictEqual(a.document.documentElement.style.getPropertyValue('--link-font-scale'), '1');

    // Повзунок змінює розмір довільно з кроком 5%
    $('font-size-range').value = '135';
    $('font-size-range').dispatchEvent(new a.Event('input', { bubbles: true }));
    assert.strictEqual($('font-reset-btn').textContent, '135%');
    assert.strictEqual($('textcontent').style.getPropertyValue('--font-scale'), '1.35');
    assert.strictEqual(a.localStorage.getItem('bible_font_scale'), '135');

    // Клік на значення скидає до 100%
    $('font-reset-btn').click();
    assert.strictEqual($('font-reset-btn').textContent, '100%');
    assert.strictEqual($('textcontent').style.getPropertyValue('--font-scale'), '1');

    // Обмеження 60%..180% блокують відповідну кнопку
    $('font-size-range').value = '60';
    $('font-size-range').dispatchEvent(new a.Event('input', { bubbles: true }));
    assert.strictEqual($('font-dec-btn').disabled, true);
    assert.strictEqual($('font-inc-btn').disabled, false);

    $('link-font-size-range').value = '180';
    $('link-font-size-range').dispatchEvent(new a.Event('input', { bubbles: true }));
    assert.strictEqual($('link-font-inc-btn').disabled, true);
    assert.strictEqual($('link-font-dec-btn').disabled, false);

    // Переклад назви пункту меню і підписів
    $('menu-lang-toggle').click();
    assert.strictEqual($('menu-font-panel').hidden, true);
    a.document.querySelector('#menu-lang-list .menu-lang-btn[data-lang="en"]').click();
    assert.strictEqual($('menu-font-toggle').textContent, 'Font size');
    assert.strictEqual($('font-main-label').textContent, 'Main text');
    assert.strictEqual($('font-link-label').textContent, 'References');
    $('menuDialog').click();

    // Збережені розміри відновлюються при повторному відкритті
    const b = await makeApp({ bible_font_scale: '140', bible_link_font_scale: '125' });
    assert.strictEqual(b.document.getElementById('textcontent').style.getPropertyValue('--font-scale'), '1.4');
    assert.strictEqual(b.document.getElementById('font-reset-btn').textContent, '140%');
    assert.strictEqual(b.document.documentElement.style.getPropertyValue('--link-font-scale'), '1.25');
    assert.strictEqual(b.document.getElementById('link-font-reset-btn').textContent, '125%');

    // Колір повзунків розміру шрифту відповідає кольору смуги прогресу
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const progressColor = /\.timer-progress-fill\s*\{[^}]*\bbackground:\s*(#[0-9a-fA-F]+)/.exec(css)[1];
    const sliderColor = /\.menu-font-range\s*\{[^}]*\baccent-color:\s*(#[0-9a-fA-F]+)/.exec(css)[1];
    assert.strictEqual(sliderColor.toLowerCase(), progressColor.toLowerCase());
});

test('порожня назва при збереженні вкладки генерує «Вкладка N» і підказка має вигляд «Назва вкладки»', async () => {
    const a = await makeApp();
    const $ = (id) => a.document.getElementById(id);

    $('add-tab-btn').click();
    assert.strictEqual($('pageTitle').placeholder, 'Назва вкладки');
    $('pageTitle').value = '';
    $('inputArea').innerHTML = 'Текст без назви';
    $('inputArea').dispatchEvent(new a.Event('input', { bubbles: true }));
    $('saveBtn').click();

    const firstTitle = a.document.querySelector('#side-tabs .side-tab .tab-title-primary');
    assert.strictEqual(firstTitle.textContent, 'Вкладка 1');

    $('add-tab-btn').click();
    $('pageTitle').value = '   ';
    $('inputArea').innerHTML = 'Другий текст без назви';
    $('inputArea').dispatchEvent(new a.Event('input', { bubbles: true }));
    $('saveBtn').click();

    const titles = [...a.document.querySelectorAll('#side-tabs .side-tab .tab-title-primary')].map((el) => el.textContent);
    assert.deepStrictEqual(titles, ['Вкладка 1', 'Вкладка 2']);

    $('menu-btn').click();
    $('menu-lang-toggle').click();
    a.document.querySelector('#menu-lang-list .menu-lang-btn[data-lang="en"]').click();
    assert.strictEqual($('pageTitle').placeholder, 'Tab title');
    $('menuDialog').click();

    $('add-tab-btn').click();
    $('pageTitle').value = '';
    $('inputArea').innerHTML = 'Third tab text';
    $('inputArea').dispatchEvent(new a.Event('input', { bubbles: true }));
    $('saveBtn').click();
    const titlesAfterEn = [...a.document.querySelectorAll('#side-tabs .side-tab .tab-title-primary')].map((el) => el.textContent);
    assert.strictEqual(titlesAfterEn[2], 'Tab 3');
});

test('при першому запуску застосунок відкривається мовою пристрою, а для непідтримуваної мови бере українську', async () => {
    const setNavLangs = (lang, langs) => (win) => {
        Object.defineProperty(win.navigator, 'language', { value: lang, configurable: true });
        Object.defineProperty(win.navigator, 'languages', { value: langs, configurable: true });
    };

    // 1. Англійський пристрій
    const enWin = await makeApp(null, false, setNavLangs('en-US', ['en-US', 'en']));
    assert.strictEqual(enWin.BibleI18n.getLang(), 'en');
    assert.strictEqual(enWin.BibleI18n.getBibleLang(), 'en');
    assert.strictEqual(enWin.document.getElementById('saveBtn').textContent, 'Save');
    assert.strictEqual(enWin.document.getElementById('pageTitle').placeholder, 'Tab title');
    assert.strictEqual(enWin.localStorage.getItem('bible_ui_lang'), null, 'перший запуск не затирає автовизначення фіксованим записом');

    // 2. Пріоритетний список: перша непідтримувана (fr), друга підтримувана (pl-PL) -> польська
    const plWin = await makeApp(null, false, setNavLangs('fr-FR', ['fr-FR', 'pl-PL']));
    assert.strictEqual(plWin.BibleI18n.getLang(), 'pl');
    assert.strictEqual(plWin.document.getElementById('saveBtn').textContent, 'Zapisz');

    // 3. Іспанський та російський пристрої
    const esWin = await makeApp(null, false, setNavLangs('es-419', ['es-419']));
    assert.strictEqual(esWin.BibleI18n.getLang(), 'es');
    const ruWin = await makeApp(null, false, setNavLangs('ru-RU', ['ru-RU']));
    assert.strictEqual(ruWin.BibleI18n.getLang(), 'ru');

    // 4. Непідтримувана мова (de-DE) -> базова українська
    const deWin = await makeApp(null, false, setNavLangs('de-DE', ['de-DE', 'fr']));
    assert.strictEqual(deWin.BibleI18n.getLang(), 'uk');
    assert.strictEqual(deWin.BibleI18n.getBibleLang(), 'uk');
    assert.strictEqual(deWin.document.getElementById('saveBtn').textContent, 'Зберегти');

    // 5. Явно збережена користувачем мова має вищий пріоритет за мову пристрою
    const savedWin = await makeApp({ bible_ui_lang: 'uk' }, false, setNavLangs('en-US', ['en-US']));
    assert.strictEqual(savedWin.BibleI18n.getLang(), 'uk');
    assert.strictEqual(savedWin.document.getElementById('saveBtn').textContent, 'Зберегти');
});

test('централізована синхронізація UI оновлює таймер при поверненні сторінки та зміні мови без розсинхрону', async () => {
    const a = await makeApp({ bible_pages: JSON.stringify([{ title: 'A', content: '<p>x</p>' }]) });
    const $ = (id) => a.document.getElementById(id);
    let now = 2000000;
    a.Date.now = () => now;

    $('timer-toggle').click();
    assert.ok($('timer-toggle').classList.contains('stop'));
    assert.ok($('timer-limit-btn').classList.contains('active'));

    // Емулюємо перебування вкладки у фоні на 65 секунд і повернення через pageshow
    now += 65000;
    a.window.dispatchEvent(new a.Event('pageshow'));
    assert.strictEqual($('timer-display').textContent, '28:55');
    assert.ok($('timer-toggle').classList.contains('stop'));

    // Зміна мови інтерфейсу під час активного таймера синхронізує кнопку старт/стоп і ліміт
    a.BibleI18n.setLang('en');
    assert.strictEqual($('timer-toggle').textContent, 'Stop');
    assert.ok($('timer-limit-btn').textContent.includes('session:'));
    assert.ok($('timer-limit-btn').classList.contains('active'));
});

test('живе перетягування вкладок рухає вкладки під час утримання миші й показує вихід за межі поля', async () => {
    const a = await makeApp({
        bible_pages: JSON.stringify([
            { title: 'Перша', content: '<p>1</p>' },
            { title: 'Друга', content: '<p>2</p>' },
            { title: 'Третя', content: '<p>3</p>' }
        ])
    });
    const doc = a.document;
    const panel = doc.querySelector('.op-menu-panel');
    const tabsEl = doc.getElementById('side-tabs');
    const getTabs = () => [...tabsEl.querySelectorAll('.side-tab')];
    const titles = () => getTabs().map((el) => el.querySelector('.tab-title-primary').textContent);

    const mockRects = () => {
        panel.getBoundingClientRect = () => ({ left: 5, right: 185, top: 44, bottom: 300, width: 180, height: 256 });
        tabsEl.getBoundingClientRect = () => ({ left: 15, right: 175, top: 160, bottom: 256, width: 160, height: 96 });
        getTabs().forEach((el, idx) => {
            const top = 160 + idx * 34;
            el.getBoundingClientRect = () => ({ left: 15, right: 175, top, bottom: top + 28, width: 160, height: 28 });
        });
    };
    const firePointer = (target, type, opts = {}) => {
        const ev = new a.Event(type, { bubbles: true, cancelable: true });
        ev.pointerId = 1;
        ev.pointerType = 'mouse';
        ev.button = 0;
        ev.clientX = opts.clientX ?? 80;
        ev.clientY = opts.clientY ?? 242;
        target.dispatchEvent(ev);
    };

    mockRects();
    // 1. Тягнемо «Третю» (індекс 2) вгору на перше місце без відпускання миші
    firePointer(getTabs()[2], 'pointerdown', { clientX: 80, clientY: 242 });
    firePointer(a.window, 'pointermove', { clientX: 80, clientY: 170 });

    const ghost = doc.querySelector('.side-tab-drag-ghost');
    assert.ok(ghost, 'зʼявляється плаваюча копія вкладки під курсором');
    assert.ok(!ghost.classList.contains('outside-drop-zone'));
    assert.ok(tabsEl.classList.contains('is-sorting'));
    assert.strictEqual(getTabs()[0].style.transform, 'translate3d(0, 34px, 0)', 'сусідні вкладки зсуваються в реальному часі до відпускання миші');
    assert.strictEqual(getTabs()[1].style.transform, 'translate3d(0, 34px, 0)');
    assert.strictEqual(getTabs()[2].style.transform, 'translate3d(0, -68px, 0)', 'слот призначення переміщується на цільове місце');

    // 2. Виносимо курсор далеко за межі поля — вкладки повертаються, копія тьмяніє
    firePointer(a.window, 'pointermove', { clientX: 350, clientY: 170 });
    assert.ok(ghost.classList.contains('outside-drop-zone'));
    assert.ok(tabsEl.classList.contains('is-outside-drop-zone'));
    assert.strictEqual(getTabs()[0].style.transform, 'translate3d(0, 0, 0)');
    assert.strictEqual(getTabs()[1].style.transform, 'translate3d(0, 0, 0)');
    assert.strictEqual(getTabs()[2].style.transform, 'translate3d(0, 0, 0)');

    // Відпускання за межами поля повертає вкладку без зміни порядку
    firePointer(a.window, 'pointerup', { clientX: 350, clientY: 170 });
    assert.strictEqual(doc.querySelector('.side-tab-drag-ghost'), null);
    assert.ok(!tabsEl.classList.contains('is-sorting'));
    assert.deepStrictEqual(titles(), ['Перша', 'Друга', 'Третя']);

    // 3. Невеликий відступ праворуч у межах допуску зберігає перетягування та переставляє вкладки
    mockRects();
    firePointer(getTabs()[2], 'pointerdown', { clientX: 80, clientY: 242 });
    firePointer(a.window, 'pointermove', { clientX: 195, clientY: 205 });
    assert.ok(!doc.querySelector('.side-tab-drag-ghost').classList.contains('outside-drop-zone'));
    firePointer(a.window, 'pointerup', { clientX: 195, clientY: 205 });
    assert.deepStrictEqual(titles(), ['Перша', 'Третя', 'Друга']);
    assert.ok(getTabs()[0].classList.contains('active'), 'активна вкладка «Перша» не перемкнулась');

    // 4. Перетягування активної вкладки («Перша», індекс 0) залишає копію поверх панелі з видимим текстом
    mockRects();
    firePointer(getTabs()[0], 'pointerdown', { clientX: 80, clientY: 174 });
    firePointer(a.window, 'pointermove', { clientX: 80, clientY: 205 });
    const activeGhost = doc.querySelector('.side-tab-drag-ghost');
    assert.ok(activeGhost && activeGhost.classList.contains('active'));
    assert.strictEqual(activeGhost.querySelector('.tab-title-primary').textContent, 'Перша');
    assert.strictEqual(activeGhost.style.zIndex, '3500');
    const css = fs.readFileSync(path.join(root, 'style.css'), 'utf8');
    const ghostRule = /\.side-tab\.side-tab-drag-ghost,\s*\.side-tab\.active\.side-tab-drag-ghost\s*\{([^}]*)\}/.exec(css)[1];
    const panelRule = /(?:^|\n)\.op-menu-panel\s*\{([^}]*)\}/.exec(css)[1];
    const ghostZ = Number(/z-index:\s*(\d+)/.exec(ghostRule)[1]);
    const panelZ = Number(/z-index:\s*(\d+)/.exec(panelRule)[1]);
    assert.ok(ghostZ > panelZ, 'копія активної вкладки має перекривати панель за z-index');

    // 5. Escape під час перетягування скасовує його без перестановки
    const esc = new a.Event('keydown', { bubbles: true, cancelable: true });
    esc.key = 'Escape';
    doc.dispatchEvent(esc);
    assert.strictEqual(doc.querySelector('.side-tab-drag-ghost'), null);
    assert.deepStrictEqual(titles(), ['Перша', 'Третя', 'Друга']);

    // 6. Перетягування пальцем (pointerType: 'touch') одразу активує перенесення без очікування таймера
    assert.ok(/\.side-tab\[draggable="true"\]\s*\{[^}]*touch-action:\s*none/.test(css), 'для вкладок вимкнено перехоплення жесту прокрутки браузером');
    mockRects();
    const fireTouch = (target, type, opts = {}) => {
        const ev = new a.Event(type, { bubbles: true, cancelable: true });
        ev.pointerId = 7;
        ev.pointerType = 'touch';
        ev.button = 0;
        ev.clientX = opts.clientX ?? 80;
        ev.clientY = opts.clientY ?? 242;
        target.dispatchEvent(ev);
    };
    fireTouch(getTabs()[2], 'pointerdown', { clientX: 80, clientY: 242 });
    fireTouch(a.window, 'pointermove', { clientX: 80, clientY: 170 });
    assert.ok(doc.querySelector('.side-tab-drag-ghost'), 'пальцем вкладка одразу підхоплюється без паузи');
    fireTouch(a.window, 'pointerup', { clientX: 80, clientY: 170 });
    assert.deepStrictEqual(titles(), ['Друга', 'Перша', 'Третя']);
});

(async () => {
    w = await makeApp();
    w.setBibleData(bible);
    for (const item of queue) {
        if (item.title) { console.log(item.title); continue; }
        try { await item.fn(); passed++; console.log('  ok   ' + item.name); }
        catch (e) { failed++; console.log('  FAIL ' + item.name + '\n       ' + e.message.split('\n')[0] + '\n       ' + ((e.stack || '').split('\n').find(l => l.includes('app.test.js')) || '').trim()); }
    }
    console.log(`\nПройшло: ${passed}, не пройшло: ${failed}`);
    process.exit(failed ? 1 : 0);
})();
