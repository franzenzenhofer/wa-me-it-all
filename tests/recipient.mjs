// Run in a disposable browser page with a controlled parse endpoint.
export async function checkRecipient(window = globalThis) {
  function equal(actual, expected) {
    if (actual !== expected) throw new Error(`Expected ${expected}, received ${actual}`);
  }
  const byId = id => window.document.getElementById(id);
  const input = (id, value) => {
    const field = byId(id);
    field.value = value;
    field.dispatchEvent(new window.InputEvent('input', { inputType: 'insertFromPaste' }));
  };
  const wait = () => new Promise(resolve => window.setTimeout(resolve, 10));
  const recipient = digits => ({
    digits, e164: '+' + digits, waLink: 'https://wa.me/' + digits, reason: digits
  });
  const first = recipient('436601234567');
  const second = recipient('447911123456');
  const pending = [];
  window.fetch = (_, options) => new Promise(resolve => {
    equal(JSON.parse(options.body).message, undefined);
    pending.push(() => resolve({
      json: () => ({ status: 'LIKELY', best: first, alternates: [second] })
    }));
  });

  input('message-input', 'Hi & bye');
  input('phone-input', first.e164);
  await wait();
  input('phone-input', second.e164);
  await wait();
  pending.pop()();
  await wait();
  const choose = () => byId('alternates-list').querySelector('button').click();
  choose();
  const link = byId('result-link');
  equal(link.href, second.waLink + '?text=Hi%20%26%20bye');
  equal(byId('link-phone').href, 'tel:' + second.e164);
  input('message-input', 'Hello');
  equal(link.href, second.waLink + '?text=Hello');
  choose();
  equal(link.href, first.waLink + '?text=Hello');
  input('phone-input', '');
  pending.shift()();
  await wait();
  equal(link.hasAttribute('href'), false);
  equal(byId('open-btn').disabled, true);
  equal(pending.length, 0);
}
