import { test } from 'node:test';
import assert from 'node:assert/strict';
import { fileURLToPath } from 'node:url';
import { build } from 'vite';
import { Window } from 'happy-dom';

// Happy DOM runs one script. Inline the lazy home route for these offline UI tests.
const result = await build({
  root: fileURLToPath(new URL('..', import.meta.url)),
  logLevel: 'silent',
  build: { write: false, rolldownOptions: { output: { codeSplitting: false } } },
});
const bundle = result.output.find((item) => item.type === 'chunk' && item.isEntry);
assert.ok(bundle);
const stylesheet = result.output
  .filter((item) => item.type === 'asset' && item.fileName.endsWith('.css'))
  .map((item) => String(item.source)).join('\n');

const settle = () => new Promise((resolve) => setTimeout(resolve, 50));

async function assessment(width, lang = 'ar', route = '/') {
  const window = new Window({
    url: 'https://registration.example' + route, width, height: 844,
    settings: {
      enableJavaScriptEvaluation: true,
      disableCSSFileLoading: true,
      disableJavaScriptFileLoading: true,
      suppressInsecureJavaScriptEnvironmentWarning: true,
    },
  });
  const errors = [];
  const requests = [];
  window.fetch = async (url, options) => {
    assert.match(String(url), /\/functions\/v1\/submit-registration$/);
    requests.push(JSON.parse(options.body));
    return new window.Response(JSON.stringify({
      success: true, registrationId: '11111111-1111-4111-8111-111111111111',
      notificationStatus: 'pending',
    }), { status: 200, headers: { 'Content-Type': 'application/json' } });
  };
  window.addEventListener('error', (event) => {
    errors.push(event.error ?? event.message);
    event.preventDefault();
  });
  window.localStorage.setItem('lang', lang);
  const style = window.document.createElement('style');
  style.textContent = stylesheet;
  window.document.head.append(style);
  window.document.body.innerHTML = '<div id="root"></div>';
  // Window.eval is a script context; supply the module URL used by React Router.
  window.eval(bundle.code.replaceAll('import.meta', '({ url: location.href })'));
  await settle();
  const button = (text) => [...window.document.querySelectorAll('button')]
    .find((item) => item.textContent.trim() === text);
  return { window, errors, button, requests };
}

for (const [width, lang] of [[390, 'ar'], [360, 'ar'], [390, 'en'], [1280, 'ar']]) {
  test(`assessment starts and navigates at ${width}px in ${lang}`, async () => {
    const { window, errors, button } = await assessment(width, lang);
    try {
      assert.equal(window.document.querySelector('a[href="/home"]'), null);
      if (lang === 'ar') {
        const heading = window.document.querySelector('.coach-copy h1');
        assert.equal(heading.firstChild.textContent, 'أهلًا بكِ');
        assert.equal(heading.querySelector('br + span').textContent, 'أنا د. كوتش حنان خالد');
      }
      button(lang === 'ar' ? 'ابدئي تقييمكِ الشخصي' : 'Start my assessment').click();
      await settle();
      assert.match(window.document.querySelector('h3').textContent,
        lang === 'ar' ? /كم عمرك/ : /How old are you/);
      assert.equal(window.document.querySelectorAll('[role="listbox"]').length, 1);
      const ageContainer = window.document.querySelector('.wheel-picker').parentElement;
      assert.equal(window.getComputedStyle(ageContainer).width, '100%', 'Age picker should not shrink to the number width');
      const trap = window.document.querySelector('[name="website"]');
      assert.ok(trap);
      // A bot-only field must not create an off-screen scroll area on RTL phones.
      assert.equal(window.getComputedStyle(trap.parentElement).display, 'none');

      button(lang === 'ar' ? 'تأكيد العمر والمتابعة' : 'Confirm age and continue').click();
      await settle();
      assert.equal(window.document.querySelectorAll('[role="listbox"]').length, 2);
      button(lang === 'ar' ? 'السابق' : 'Back').click();
      await settle();
      assert.equal(window.document.querySelectorAll('[role="listbox"]').length, 1);
      button(lang === 'ar' ? 'السابق' : 'Back').click();
      await settle();
      assert.ok(button(lang === 'ar' ? 'ابدئي تقييمكِ الشخصي' : 'Start my assessment'));
      assert.deepEqual(errors, []);
    } finally {
      await window.happyDOM.close();
    }
  });
}

async function fillInput(window, element, value) {
  const prototype = element.tagName === 'TEXTAREA'
    ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype;
  Object.getOwnPropertyDescriptor(prototype, 'value').set.call(element, value);
  element.dispatchEvent(new window.Event('input', { bubbles: true }));
  await settle();
}

async function click(button, label) {
  assert.ok(button(label), 'Missing button ' + label);
  button(label).click();
  await settle();
}

async function reachPlanSelection(context, { named = false, fullCountdown = false } = {}) {
  const { window, button, requests } = context;
  const doc = window.document;
  const press = label => click(button, label);
  await press('ابدئي تقييمكِ الشخصي');
  if (named) await fillInput(window, doc.querySelector('[autocomplete="given-name"]'), 'سارة');
  await press('تأكيد العمر والمتابعة');
  await press('تأكيد القياسات');
  await press('متابعة');
  assert.ok(doc.querySelector('[role=alert]'));
  await press('زيادة الوزن الصحية والأنثوية');
  await press('بناء الكتلة العضلية');
  await press('المنزل');
  await press('دمبلز');
  await press('متابعة');
  await press('مبتدئة');
  await press('3');
  await press('متابعة');
  await press('دراسة وتنقّل');
  await press('ضيق الوقت');
  assert.equal(doc.querySelector('textarea'), null);
  const healthChoice = (index, value) => [...doc.querySelectorAll('fieldset')[index].querySelectorAll('button')]
    .find(item => item.textContent === value);
  healthChoice(0, 'نعم').click();
  await settle();
  await fillInput(window, doc.querySelector('textarea'), 'ملاحظة شخصية');
  if (!named) {
    healthChoice(0, 'لا').click();
    await settle();
    assert.equal(doc.querySelector('textarea'), null);
  }
  healthChoice(1, 'لا').click();
  await settle();
  await press('متابعة');
  await fillInput(window, doc.querySelector('[autocomplete="country-name"]'), 'السعودية');
  await fillInput(window, doc.querySelector('[type="tel"]'), '٠٥١٢٣٤٥٦٧٨');
  if (named) {
    await press('إنستغرام');
    await press('عرض تقييمي الأولي');
    assert.ok(doc.querySelector('[role=alert]'));
    await fillInput(window, doc.querySelector('input[placeholder="username"]'), '@registration_test');
  }
  const originalTimeout = window.setTimeout;
  let finishAnalysis;
  if (!fullCountdown) {
    window.setTimeout = (fn, delay, ...args) => {
      if (delay === 10000) {
        finishAnalysis = fn;
        return 0;
      }
      return originalTimeout.call(window, fn, delay, ...args);
    };
  }
  await press('عرض تقييمي الأولي');
  assert.equal(doc.querySelector('[role=timer] b').textContent, '10');
  window.setTimeout = originalTimeout;
  if (fullCountdown) {
    await new Promise(resolve => setTimeout(resolve, 9450));
    assert.equal(doc.querySelector('[role=timer] b').textContent, '1');
    await new Promise(resolve => setTimeout(resolve, 850));
  } else {
    finishAnalysis();
    await settle();
  }
  assert.equal(requests.length, 0);
  assert.match(doc.body.textContent, /تقييم أولي/);
  assert.equal(doc.body.textContent.includes('يا سارة'), named);
  assert.equal(doc.body.textContent.includes('سأراعي تفاصيلكِ الصحية'), named);
  assert.ok(doc.body.textContent.includes('بناء الكتلة العضلية'));
  assert.match(doc.body.textContent, /تقدّمكِ في تمارين المقاومة/);
  assert.equal(doc.querySelectorAll('.review-answers button').length, 10);
}

test('ten-second assessment, personal review, direct edits, final prices and private follow-up', async () => {
  const context = await assessment(390);
  const { window, button, requests, errors } = context;
  const doc = window.document;
  const press = label => click(button, label);
  function checkCards(copy) {
    const expected = [[100, 25], [150, 40]];
    const cards = [...doc.querySelectorAll('.tier-card')];
    assert.equal(cards.length, expected.length);
    cards.forEach((card, index) => {
      const [sar, usd] = expected[index];
      assert.ok(card.querySelector('.tier-cost strong').textContent.includes(String(sar)));
      assert.equal(card.querySelector('.tier-cost bdi').textContent, '$' + usd);
      assert.match(card.querySelector('.tier-monthly').textContent, /\b50\b/);
      assert.ok(card.textContent.includes(copy), card.textContent);
    });
  }

  async function editLocation() {
    doc.querySelector('[aria-label="تعديل المكان والتجهيزات"]').click();
    await settle();
  }

  try {
    await reachPlanSelection(context, { named: true, fullCountdown: true });
    checkCards('من البيت');
    await editLocation();
    await press('النادي');
    await press('لا');
    await press('اختيار الأوزان');
    await press('احفظي التعديل');
    checkCards('وضعية الجسم');
    assert.match(doc.body.textContent, /قبل أول استخدام/);
    await editLocation();
    await press('المنزل');
    await press('وزن الجسم');
    await press('احفظي التعديل');
    checkCards('من البيت');
    await editLocation();
    await press('المنزل والنادي');
    assert.equal(button('لا').getAttribute('aria-pressed'), 'false');
    await press('نعم');
    await press('تكنيك التمرين');
    await press('احفظي التعديل');
    await press('يومان');
    await press('احفظي التعديل');
    checkCards('البدائل المنزلية');
    const toggleLanguage = () => doc.querySelector('button[aria-label="Toggle Language"]').click();
    toggleLanguage();
    await settle();
    checkCards('at-home alternatives');
    await press('Choose 3 months');
    assert.match(doc.querySelector('.receipt').textContent, /150 SAR or \$40/);
    assert.equal(requests.length, 0);
    assert.equal(doc.querySelector('a[href="/home"]'), null);
    await press('Confirm and send request');
    assert.equal(requests.length, 1);
    assert.equal(doc.querySelector('a[href="/home"]').textContent, 'Meet your coach and explore plans');
    assert.equal(requests[0].trainingLocation, 'both');
    assert.equal(requests[0].selectedPlan.priceSAR, 150);
    assert.match(doc.querySelector('.receipt').textContent, /150 SAR or \$40/);
    assert.equal(requests[0].firstName, 'سارة');
    assert.equal(requests[0].preferredContact, 'instagram');
    assert.equal(requests[0].assessment.gymDays, 2);
    assert.equal(requests[0].assessment.machineExperience, 'yes');
    assert.deepEqual(requests[0].assessment.gymSupport, ['form']);
    const draft = new URL(doc.querySelector('a[href*="wa.me"]').href).searchParams.get('text');
    assert.match(draft, /Premium/);
    assert.doesNotMatch(draft, /سارة|ملاحظة شخصية|registration_test|512345678/);
    toggleLanguage();
    await settle();
    assert.ok(doc.body.textContent.includes('وصلني طلبكِ يا سارة'));
    assert.equal(doc.querySelector('a[href="/home"]').textContent, 'تعرّفي على المدربة وتفاصيل الاشتراك');
    assert.deepEqual(errors, []);
  } finally {
    await window.happyDOM.close();
  }
});

for (const missing of ['none', 'randomUUID', 'timeout', 'hasOwn']) {
  test(`mobile home registration without name or Instagram (missing API: ${missing})`, async () => {
    const context = await assessment(360, 'ar', '/subscribe/plus');
    const { window, errors, button, requests } = context;
    try {
      await reachPlanSelection(context);
      const twoMonths = window.document.querySelector('.tier-card');
      assert.match(twoMonths.textContent, /تقدّم تلمسينه/);
      assert.doesNotMatch(twoMonths.textContent, /بداية الالتزام|بداية مع حنان/);
      await click(button, 'اختاري باقة الشهرين');
      assert.match(window.document.querySelector('.receipt').textContent, /تقدّم تلمسينه/);
      assert.equal(requests.length, 0);
      if (missing === 'randomUUID') window.crypto.randomUUID = undefined;
      if (missing === 'timeout') window.AbortSignal.timeout = undefined;
      if (missing === 'hasOwn') window.eval('Object.hasOwn = undefined');
      await click(button, 'تأكيد وإرسال طلب الاشتراك');
      assert.equal(requests.length, 1, window.document.body.textContent.slice(0,700));
      const [request] = requests;
      assert.match(request.submissionId, /^[0-9a-f-]{36}$/i);
      assert.equal(request.firstName, '');
      assert.equal(request.instagram, '');
      assert.equal(request.healthIssues, 'لا يوجد');
      assert.equal(request.preferredContact, 'whatsapp');
      assert.deepEqual([request.age, request.height, request.weight], [24,165,62]);
      assert.ok(window.document.body.textContent.includes('11111111-1111-4111-8111-111111111111'));
      assert.deepEqual(errors, []);
    } finally {
      await window.happyDOM.close();
    }
  });
}

test('a rejected registration explains the field and keeps the same attempt until saved', async () => {
  const context = await assessment(390);
  const { window, button, requests } = context;
  try {
    await reachPlanSelection(context);
    await click(button, 'اختاري باقة الشهرين');
    const send = window.fetch;
    let firstId;
    window.fetch = async (_, options) => {
      firstId = JSON.parse(options.body).submissionId;
      return new window.Response(JSON.stringify({ success: false, code: 'VALIDATION_ERROR', fields: ['phone'] }), { status: 400 });
    };
    await click(button, 'تأكيد وإرسال طلب الاشتراك');
    assert.match(window.document.querySelector('[role="alert"]').textContent, /رقم واتساب ورمز الدولة/);
    assert.equal(window.document.querySelector('a[href="/home"]'), null);
    window.fetch = send;
    await click(button, 'تأكيد وإرسال طلب الاشتراك');
    assert.equal(requests[0].submissionId, firstId);
    assert.ok(window.document.querySelector('a[href="/home"]'));
  } finally {
    await window.happyDOM.close();
  }
});

test('privacy provides direct email and WhatsApp contacts without including private data', async () => {
  const { window } = await assessment(360, 'ar', '/privacy');
  try {
    const email = window.document.querySelector('a[href^="mailto:"]');
    const whatsapp = window.document.querySelector('a[href^="https://wa.me/"]');
    assert.equal(email.href, 'mailto:' + email.textContent);
    assert.equal(whatsapp.href, 'https://wa.me/967784967209');
    assert.equal(whatsapp.textContent.replace(/\D/g, ''), '967784967209');
    assert.equal(whatsapp.parentElement.parentElement, email.parentElement.parentElement);
  } finally {
    await window.happyDOM.close();
  }
});

test('entry assets resolve on deep links and refresh', () => {
  const html = result.output.find(file => file.fileName === 'index.html').source;
  const files = [...html.matchAll(/(?:src|href)="([^"]+\.(?:js|css))"/g)].map(match => match[1]);
  assert.ok(files.length >= 2);
  for (const path of ['/subscribe/plus', '/subscribe/premium', '/home/']) {
    for (const asset of files) {
      const url = new URL(asset, 'https://registration.example' + path);
      assert.ok(result.output.some(file => file.fileName === url.pathname.slice(1)), url.pathname);
    }
  }
});

test('the home page keeps prices fixed and passes path, plan and location to assessment', async () => {
  const {window, button, errors} = await assessment(1280, 'ar', '/home');
  const doc = window.document;
  try {
    for (let i = 0; i < 20 && !doc.querySelector('#pricing'); i++) await settle();
    assert.deepEqual(errors, []);
    assert.ok(doc.querySelector('#pricing'), doc.body.textContent.slice(0,300));
    assert.ok(doc.body.textContent.includes('مثال توضيحي للمحادثة'));
    assert.equal(doc.body.textContent.includes('نشطات الآن'), false);
    const pathButtons = doc.querySelectorAll('#paths button');
    pathButtons[2].click();
    await settle();
    assert.match(doc.querySelector('#pricing').textContent, /التنحيف والنحت/);
    for (const location of ['المنزل', 'المنزل والنادي', 'النادي']) {
      await click(button, location);
      const costs = Array.from(doc.querySelectorAll('#pricing .tier-cost'), node => [
        node.querySelector('strong').textContent, node.querySelector('bdi').textContent,
      ]);
      assert.deepEqual(costs, [['100 ريال سعودي', '$25'], ['150 ريال سعودي', '$40']]);
    }
    await click(button, 'اختاري باقة الثلاثة أشهر');
    assert.equal(window.location.pathname, '/subscribe/premium');
    const search = new URLSearchParams(window.location.search);
    assert.equal(search.get('path'), 'fat-loss');
    assert.equal(search.get('location'), 'gym');
    await click(button, 'ابدئي تقييمكِ الشخصي');
    await click(button, 'تأكيد العمر والمتابعة');
    await click(button, 'تأكيد القياسات');
    assert.equal(button('التنحيف والنحت').getAttribute('aria-pressed'), 'true');
    await click(button, 'تحسين المقاسات');
    assert.equal(button('النادي').getAttribute('aria-pressed'), 'true');
    assert.deepEqual(errors, []);
  } finally {
    await window.happyDOM.close();
  }
});
