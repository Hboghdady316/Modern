const form = document.getElementById('upload-form');
const button = document.getElementById('submit');
const input = document.getElementById('archive');
const status = document.getElementById('status');
const progress = document.getElementById('progress');
let active = false;
window.addEventListener('beforeunload', event => { if (active) { event.preventDefault(); event.returnValue = ''; } });
async function post(path, body, json = false) {
  const response = await fetch(path, { method: 'POST', headers: { 'X-Novencci-Upload': '1', 'Content-Type': json ? 'application/json' : 'application/octet-stream' }, body: json ? JSON.stringify(body) : body });
  const result = await response.json();
  if (!response.ok && response.status !== 409) throw new Error(result.error || 'تعذّر رفع الملف.');
  return { result, ok: response.ok };
}
form.addEventListener('submit', async event => {
  event.preventDefault();
  const file = input.files[0];
  if (!file) return;
  active = true; button.disabled = true; input.disabled = true;
  status.classList.remove('complete'); progress.value = 0;
  try {
    status.textContent = 'بيبدأ رفع الملف…';
    const { result: session } = await post('/upload/start', { name: file.name, size: file.size }, true);
    let offset = 0;
    while (offset < file.size) {
      const chunk = file.slice(offset, Math.min(file.size, offset + session.chunkSize));
      let result;
      for (let attempt = 0; attempt < 3; attempt++) {
        try { ({ result } = await post(`/upload/chunk?id=${session.upload}&offset=${offset}`, chunk)); break; }
        catch (error) { if (attempt === 2) throw error; await new Promise(resolve => setTimeout(resolve, 1000)); }
      }
      if (!Number.isInteger(result.received) || result.received <= offset) throw new Error(result.error || 'توقف الرفع؛ جرّب ترفع الملف تاني.');
      offset = result.received;
      const percent = Math.floor(100 * offset / file.size);
      progress.value = percent;
      status.textContent = `تم رفع ${percent}٪ — ${(offset / 1048576).toFixed(1)} من ${(file.size / 1048576).toFixed(1)} ميجابايت`;
    }
    status.textContent = 'الملف اترفع. بيجري التحقق من الأرشيف…';
    const { result, ok } = await post(`/upload/finish?id=${session.upload}`, new Uint8Array());
    if (!ok || !result.complete) throw new Error(result.error || 'تعذّر تأكيد اكتمال الملف.');
    progress.value = 100; status.classList.add('complete');
    status.textContent = `تم استلام الملف بنجاح — ${result.imageCount} صورة داخل الأرشيف.\nارجع للمحادثة واكتب «تم الرفع» عشان أكمل تجهيز ونشر نوفينشي.`;
  } catch (error) { status.textContent = `الرفع لم يكتمل: ${error.message}`; }
  finally { active = false; button.disabled = false; input.disabled = false; }
});
