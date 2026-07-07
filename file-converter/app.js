/* ===========================================================
 * 모두의 변환기 - 모든 변환은 브라우저 안에서만 처리됩니다.
 * =========================================================== */
'use strict';

/* ---------- 공통 유틸 ---------- */

const _scriptCache = {};
function loadScript(src) {
  if (!_scriptCache[src]) {
    _scriptCache[src] = new Promise((resolve, reject) => {
      const s = document.createElement('script');
      s.src = src;
      s.onload = resolve;
      s.onerror = () => reject(new Error('라이브러리를 불러오지 못했습니다: ' + src));
      document.head.appendChild(s);
    });
  }
  return _scriptCache[src];
}

function formatSize(bytes) {
  if (bytes < 1024) return bytes + ' B';
  if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + ' KB';
  return (bytes / 1024 / 1024).toFixed(1) + ' MB';
}

function baseName(name) {
  return name.replace(/\.[^.]+$/, '');
}

function setStatus(key, msg, cls) {
  const el = document.getElementById('status-' + key);
  el.textContent = msg || '';
  el.className = 'status' + (cls ? ' ' + cls : '');
}

function clearResults(key) {
  const box = document.getElementById('results-' + key);
  if (box) box.innerHTML = '';
}

function addResult(key, blob, name, { thumb = false } = {}) {
  const box = document.getElementById('results-' + key);
  const url = URL.createObjectURL(blob);
  const item = document.createElement('div');
  item.className = 'result-item';
  if (thumb && blob.type.startsWith('image/')) {
    const img = document.createElement('img');
    img.className = 'thumb';
    img.src = url;
    item.appendChild(img);
  }
  const fname = document.createElement('span');
  fname.className = 'fname';
  fname.textContent = name;
  const fsize = document.createElement('span');
  fsize.className = 'fsize';
  fsize.textContent = formatSize(blob.size);
  const a = document.createElement('a');
  a.className = 'dl';
  a.href = url;
  a.download = name;
  a.textContent = '⬇ 다운로드';
  item.append(fname, fsize, a);
  box.appendChild(item);
  return { blob, name };
}

function addZipAllButton(key, items, zipName) {
  const box = document.getElementById('results-' + key);
  const btn = document.createElement('button');
  btn.className = 'zip-all';
  btn.textContent = '📦 전체 ZIP으로 다운로드';
  btn.addEventListener('click', async () => {
    btn.disabled = true;
    btn.textContent = 'ZIP 만드는 중…';
    const zip = new JSZip();
    items.forEach(it => zip.file(it.name, it.blob));
    const blob = await zip.generateAsync({ type: 'blob' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = zipName;
    a.click();
    btn.disabled = false;
    btn.textContent = '📦 전체 ZIP으로 다운로드';
  });
  box.appendChild(btn);
}

/* ---------- 파일 선택(드롭존 + 목록) ---------- */

function createPicker(key, { multiple = false, reorder = false } = {}) {
  const input = document.getElementById('input-' + key);
  const zone = document.querySelector(`.dropzone[data-for="input-${key}"]`);
  const list = document.getElementById('list-' + key);
  let files = [];

  function render() {
    list.innerHTML = '';
    files.forEach((f, i) => {
      const li = document.createElement('li');
      const fname = document.createElement('span');
      fname.className = 'fname';
      fname.textContent = f.name;
      const fsize = document.createElement('span');
      fsize.className = 'fsize';
      fsize.textContent = formatSize(f.size);
      li.append(fname, fsize);
      if (reorder) {
        const up = document.createElement('button');
        up.textContent = '▲';
        up.title = '위로';
        up.addEventListener('click', () => {
          if (i > 0) { [files[i - 1], files[i]] = [files[i], files[i - 1]]; render(); }
        });
        const down = document.createElement('button');
        down.textContent = '▼';
        down.title = '아래로';
        down.addEventListener('click', () => {
          if (i < files.length - 1) { [files[i + 1], files[i]] = [files[i], files[i + 1]]; render(); }
        });
        li.append(up, down);
      }
      const rm = document.createElement('button');
      rm.className = 'rm';
      rm.textContent = '✕';
      rm.title = '제거';
      rm.addEventListener('click', () => { files.splice(i, 1); render(); });
      li.appendChild(rm);
      list.appendChild(li);
    });
  }

  function addFiles(fileList) {
    const arr = Array.from(fileList);
    if (!arr.length) return;
    files = multiple ? files.concat(arr) : arr.slice(0, 1);
    render();
  }

  zone.addEventListener('click', () => input.click());
  zone.addEventListener('dragover', e => { e.preventDefault(); zone.classList.add('dragover'); });
  zone.addEventListener('dragleave', () => zone.classList.remove('dragover'));
  zone.addEventListener('drop', e => {
    e.preventDefault();
    zone.classList.remove('dragover');
    addFiles(e.dataTransfer.files);
  });
  input.addEventListener('change', () => { addFiles(input.files); input.value = ''; });

  return {
    get files() { return files; },
    addFiles,
    clear() { files = []; render(); },
  };
}

/* ---------- 화면 전환 ---------- */

const home = document.getElementById('home');
const panels = document.querySelectorAll('.panel');

function showHome() {
  home.hidden = false;
  panels.forEach(p => p.hidden = true);
  window.scrollTo(0, 0);
}

function applyPreset(panelId, preset) {
  if (!preset) return;
  if (panelId === 'panel-image') {
    const sel = document.getElementById('imageFormat');
    if (preset === 'ico') sel.value = 'ico';
    if (preset === 'heic') sel.value = 'image/jpeg';
    sel.dispatchEvent(new Event('change'));
  }
  if (panelId === 'panel-media') {
    const sel = document.getElementById('mediaFormat');
    sel.value = preset;
    sel.dispatchEvent(new Event('change'));
  }
}

function openPanel(panelId, preset) {
  home.hidden = true;
  panels.forEach(p => p.hidden = (p.id !== panelId));
  applyPreset(panelId, preset);
  window.scrollTo(0, 0);
}

document.querySelectorAll('.tool-card').forEach(card => {
  card.addEventListener('click', () => openPanel(card.dataset.panel, card.dataset.preset));
});
document.querySelectorAll('.back-btn').forEach(btn => btn.addEventListener('click', showHome));
document.getElementById('logoHome').addEventListener('click', e => { e.preventDefault(); showHome(); });

/* ---------- 이미지 디코딩 (HEIC 포함) ---------- */

const HEIC2ANY_URL = 'https://cdn.jsdelivr.net/npm/heic2any@0.0.4/dist/heic2any.min.js';

function loadViaImgTag(blob) {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(blob);
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => { URL.revokeObjectURL(url); reject(new Error('이미지를 해석할 수 없습니다.')); };
    img.src = url;
  });
}

async function decodeImage(file) {
  const isHeic = /\.hei[cf]$/i.test(file.name) || /hei[cf]/i.test(file.type);
  let blob = file;
  if (isHeic) {
    await loadScript(HEIC2ANY_URL);
    const converted = await heic2any({ blob: file, toType: 'image/png' });
    blob = Array.isArray(converted) ? converted[0] : converted;
  }
  try {
    return await createImageBitmap(blob);
  } catch (e) {
    return await loadViaImgTag(blob); // ICO 등 일부 형식 폴백
  }
}

function drawToCanvas(source, w, h, { whiteBg = false } = {}) {
  const sw = source.width || source.naturalWidth;
  const sh = source.height || source.naturalHeight;
  const canvas = document.createElement('canvas');
  canvas.width = w || sw;
  canvas.height = h || sh;
  const ctx = canvas.getContext('2d');
  if (whiteBg) {
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  ctx.drawImage(source, 0, 0, canvas.width, canvas.height);
  return canvas;
}

function canvasToBlob(canvas, type, quality) {
  return new Promise((resolve, reject) => {
    canvas.toBlob(b => b ? resolve(b) : reject(new Error('변환에 실패했습니다: ' + type)), type, quality);
  });
}

/* ICO 인코딩: 여러 크기의 PNG를 ICO 컨테이너에 담는다 */
async function encodeIco(source, sizes) {
  const pngs = [];
  for (const size of sizes) {
    const canvas = drawToCanvas(source, size, size);
    const blob = await canvasToBlob(canvas, 'image/png');
    pngs.push({ size, data: new Uint8Array(await blob.arrayBuffer()) });
  }
  const headerSize = 6 + 16 * pngs.length;
  const total = headerSize + pngs.reduce((s, p) => s + p.data.length, 0);
  const buf = new ArrayBuffer(total);
  const dv = new DataView(buf);
  const u8 = new Uint8Array(buf);
  dv.setUint16(0, 0, true);            // 예약
  dv.setUint16(2, 1, true);            // 타입: 아이콘
  dv.setUint16(4, pngs.length, true);  // 이미지 수
  let offset = headerSize;
  pngs.forEach((p, i) => {
    const e = 6 + i * 16;
    u8[e] = p.size >= 256 ? 0 : p.size;     // 너비 (0 = 256)
    u8[e + 1] = p.size >= 256 ? 0 : p.size; // 높이
    u8[e + 2] = 0;                          // 팔레트 수
    u8[e + 3] = 0;                          // 예약
    dv.setUint16(e + 4, 1, true);           // 컬러 플레인
    dv.setUint16(e + 6, 32, true);          // 비트 수
    dv.setUint32(e + 8, p.data.length, true);
    dv.setUint32(e + 12, offset, true);
    u8.set(p.data, offset);
    offset += p.data.length;
  });
  return new Blob([buf], { type: 'image/x-icon' });
}

/* ---------- 패널 1: 이미지 형식 변환 ---------- */

const imagePicker = createPicker('image', { multiple: true });
const EXT_OF = { 'image/png': 'png', 'image/jpeg': 'jpg', 'image/webp': 'webp' };

document.getElementById('imageFormat').addEventListener('change', e => {
  const isIco = e.target.value === 'ico';
  document.getElementById('icoSizesWrap').hidden = !isIco;
  document.getElementById('imageQualityWrap').hidden = isIco || e.target.value === 'image/png';
});
document.getElementById('imageQuality').addEventListener('input', e => {
  document.getElementById('imageQualityVal').textContent = e.target.value;
});

document.getElementById('btn-image').addEventListener('click', async function () {
  const files = imagePicker.files;
  if (!files.length) return setStatus('image', '먼저 이미지 파일을 선택해 주세요.', 'error');
  const format = document.getElementById('imageFormat').value;
  const quality = Number(document.getElementById('imageQuality').value) / 100;
  const icoSizes = Array.from(document.querySelectorAll('#icoSizesWrap input:checked')).map(c => Number(c.value));
  if (format === 'ico' && !icoSizes.length) return setStatus('image', 'ICO에 포함할 크기를 하나 이상 선택해 주세요.', 'error');

  this.disabled = true;
  clearResults('image');
  const items = [];
  let failed = 0;
  for (let i = 0; i < files.length; i++) {
    setStatus('image', `변환 중… (${i + 1}/${files.length})`);
    try {
      const src = await decodeImage(files[i]);
      let blob, name;
      if (format === 'ico') {
        blob = await encodeIco(src, icoSizes);
        name = baseName(files[i].name) + '.ico';
      } else {
        const canvas = drawToCanvas(src, null, null, { whiteBg: format === 'image/jpeg' });
        blob = await canvasToBlob(canvas, format, quality);
        name = baseName(files[i].name) + '.' + EXT_OF[format];
      }
      items.push(addResult('image', blob, name, { thumb: true }));
    } catch (err) {
      failed++;
      console.error(err);
      setStatus('image', `"${files[i].name}" 변환 실패: ${err.message}`, 'error');
    }
  }
  if (items.length > 1) addZipAllButton('image', items, '변환된_이미지.zip');
  if (!failed) setStatus('image', `완료! ${items.length}개 파일이 변환되었습니다.`, 'ok');
  this.disabled = false;
});

/* ---------- 패널 2: 이미지 → PDF ---------- */

const img2pdfPicker = createPicker('img2pdf', { multiple: true, reorder: true });

document.getElementById('btn-img2pdf').addEventListener('click', async function () {
  const files = img2pdfPicker.files;
  if (!files.length) return setStatus('img2pdf', '먼저 이미지 파일을 선택해 주세요.', 'error');
  const mode = document.getElementById('pdfPageSize').value;
  this.disabled = true;
  clearResults('img2pdf');
  try {
    const { jsPDF } = window.jspdf;
    let doc = null;
    for (let i = 0; i < files.length; i++) {
      setStatus('img2pdf', `페이지 추가 중… (${i + 1}/${files.length})`);
      const src = await decodeImage(files[i]);
      const canvas = drawToCanvas(src, null, null, { whiteBg: true });
      let pw, ph;
      if (mode === 'fit') {
        pw = canvas.width * 0.75;  // px → pt
        ph = canvas.height * 0.75;
      } else {
        [pw, ph] = mode === 'a4l' ? [841.89, 595.28] : [595.28, 841.89];
      }
      const orientation = pw > ph ? 'landscape' : 'portrait';
      if (!doc) doc = new jsPDF({ unit: 'pt', format: [pw, ph], orientation });
      else doc.addPage([pw, ph], orientation);

      if (mode === 'fit') {
        doc.addImage(canvas, 'JPEG', 0, 0, pw, ph);
      } else {
        const margin = 24;
        const maxW = pw - margin * 2, maxH = ph - margin * 2;
        const ratio = Math.min(maxW / canvas.width, maxH / canvas.height);
        const w = canvas.width * ratio, h = canvas.height * ratio;
        doc.addImage(canvas, 'JPEG', (pw - w) / 2, (ph - h) / 2, w, h);
      }
    }
    const blob = doc.output('blob');
    const name = (files.length === 1 ? baseName(files[0].name) : '이미지_모음') + '.pdf';
    addResult('img2pdf', blob, name);
    setStatus('img2pdf', `완료! ${files.length}장의 이미지로 PDF를 만들었습니다.`, 'ok');
  } catch (err) {
    console.error(err);
    setStatus('img2pdf', 'PDF 생성 실패: ' + err.message, 'error');
  }
  this.disabled = false;
});

/* ---------- 패널 3: PDF → 이미지 ---------- */

const pdf2imgPicker = createPicker('pdf2img');

document.getElementById('btn-pdf2img').addEventListener('click', async function () {
  const files = pdf2imgPicker.files;
  if (!files.length) return setStatus('pdf2img', '먼저 PDF 파일을 선택해 주세요.', 'error');
  const format = document.getElementById('pdf2imgFormat').value;
  const scale = Number(document.getElementById('pdf2imgScale').value);
  const ext = format === 'image/png' ? 'png' : 'jpg';
  this.disabled = true;
  clearResults('pdf2img');
  try {
    pdfjsLib.GlobalWorkerOptions.workerSrc =
      'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';
    const data = await files[0].arrayBuffer();
    const pdf = await pdfjsLib.getDocument({ data }).promise;
    const items = [];
    for (let n = 1; n <= pdf.numPages; n++) {
      setStatus('pdf2img', `페이지 변환 중… (${n}/${pdf.numPages})`);
      const page = await pdf.getPage(n);
      const viewport = page.getViewport({ scale });
      const canvas = document.createElement('canvas');
      canvas.width = viewport.width;
      canvas.height = viewport.height;
      const ctx = canvas.getContext('2d');
      if (format === 'image/jpeg') {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      await page.render({ canvasContext: ctx, viewport }).promise;
      const blob = await canvasToBlob(canvas, format, 0.92);
      const name = `${baseName(files[0].name)}_${n}쪽.${ext}`;
      items.push(addResult('pdf2img', blob, name, { thumb: true }));
    }
    if (items.length > 1) addZipAllButton('pdf2img', items, baseName(files[0].name) + '_이미지.zip');
    setStatus('pdf2img', `완료! ${items.length}쪽이 변환되었습니다.`, 'ok');
  } catch (err) {
    console.error(err);
    setStatus('pdf2img', '변환 실패: ' + err.message, 'error');
  }
  this.disabled = false;
});

/* ---------- 패널 4: PDF 합치기 ---------- */

const pdfmergePicker = createPicker('pdfmerge', { multiple: true, reorder: true });

document.getElementById('btn-pdfmerge').addEventListener('click', async function () {
  const files = pdfmergePicker.files;
  if (files.length < 2) return setStatus('pdfmerge', 'PDF 파일을 2개 이상 선택해 주세요.', 'error');
  this.disabled = true;
  clearResults('pdfmerge');
  try {
    const merged = await PDFLib.PDFDocument.create();
    for (let i = 0; i < files.length; i++) {
      setStatus('pdfmerge', `병합 중… (${i + 1}/${files.length})`);
      const src = await PDFLib.PDFDocument.load(await files[i].arrayBuffer(), { ignoreEncryption: true });
      const pages = await merged.copyPages(src, src.getPageIndices());
      pages.forEach(p => merged.addPage(p));
    }
    const bytes = await merged.save();
    addResult('pdfmerge', new Blob([bytes], { type: 'application/pdf' }), '합쳐진_문서.pdf');
    setStatus('pdfmerge', `완료! PDF ${files.length}개를 하나로 합쳤습니다.`, 'ok');
  } catch (err) {
    console.error(err);
    setStatus('pdfmerge', '병합 실패: ' + err.message, 'error');
  }
  this.disabled = false;
});

/* ---------- 패널 5: PDF 분할 ---------- */

const pdfsplitPicker = createPicker('pdfsplit');

document.getElementById('splitMode').addEventListener('change', e => {
  document.getElementById('splitRangeWrap').hidden = e.target.value !== 'range';
});

function parseRanges(text, max) {
  const indices = [];
  for (const part of text.split(',')) {
    const p = part.trim();
    if (!p) continue;
    const m = p.match(/^(\d+)\s*-\s*(\d+)$/);
    if (m) {
      const a = Number(m[1]), b = Number(m[2]);
      if (a < 1 || b > max || a > b) throw new Error(`"${p}" 범위가 잘못되었습니다 (1~${max}쪽).`);
      for (let i = a; i <= b; i++) indices.push(i - 1);
    } else if (/^\d+$/.test(p)) {
      const n = Number(p);
      if (n < 1 || n > max) throw new Error(`${n}쪽은 없습니다 (1~${max}쪽).`);
      indices.push(n - 1);
    } else {
      throw new Error(`"${p}" 형식을 이해할 수 없습니다. 예: 1-3,5`);
    }
  }
  if (!indices.length) throw new Error('추출할 페이지를 입력해 주세요. 예: 1-3,5');
  return indices;
}

document.getElementById('btn-pdfsplit').addEventListener('click', async function () {
  const files = pdfsplitPicker.files;
  if (!files.length) return setStatus('pdfsplit', '먼저 PDF 파일을 선택해 주세요.', 'error');
  const mode = document.getElementById('splitMode').value;
  this.disabled = true;
  clearResults('pdfsplit');
  try {
    const srcDoc = await PDFLib.PDFDocument.load(await files[0].arrayBuffer(), { ignoreEncryption: true });
    const total = srcDoc.getPageCount();
    const base = baseName(files[0].name);

    if (mode === 'range') {
      const indices = parseRanges(document.getElementById('splitRange').value, total);
      const out = await PDFLib.PDFDocument.create();
      const pages = await out.copyPages(srcDoc, indices);
      pages.forEach(p => out.addPage(p));
      const bytes = await out.save();
      addResult('pdfsplit', new Blob([bytes], { type: 'application/pdf' }), `${base}_추출.pdf`);
      setStatus('pdfsplit', `완료! ${indices.length}쪽을 추출했습니다.`, 'ok');
    } else {
      const items = [];
      for (let i = 0; i < total; i++) {
        setStatus('pdfsplit', `분할 중… (${i + 1}/${total})`);
        const out = await PDFLib.PDFDocument.create();
        const [page] = await out.copyPages(srcDoc, [i]);
        out.addPage(page);
        const bytes = await out.save();
        items.push(addResult('pdfsplit', new Blob([bytes], { type: 'application/pdf' }), `${base}_${i + 1}쪽.pdf`));
      }
      if (items.length > 1) addZipAllButton('pdfsplit', items, base + '_분할.zip');
      setStatus('pdfsplit', `완료! ${total}쪽을 낱장 PDF로 분할했습니다.`, 'ok');
    }
  } catch (err) {
    console.error(err);
    setStatus('pdfsplit', '실패: ' + err.message, 'error');
  }
  this.disabled = false;
});

/* ---------- 패널 6: HWP / DOCX → PDF ---------- */

const docPicker = createPicker('doc');
const HWP_ESM_URL = 'https://esm.sh/hwp.js@0.0.3';
const DOCX_PREVIEW_URL = 'https://cdn.jsdelivr.net/npm/docx-preview@0.3.2/dist/docx-preview.min.js';

document.getElementById('btn-doc').addEventListener('click', async function () {
  const files = docPicker.files;
  if (!files.length) return setStatus('doc', '먼저 .hwp 또는 .docx 파일을 선택해 주세요.', 'error');
  const file = files[0];
  const ext = file.name.split('.').pop().toLowerCase();
  const container = document.getElementById('docRender');
  const printBtn = document.getElementById('btn-doc-print');
  container.innerHTML = '';
  printBtn.hidden = true;
  this.disabled = true;
  try {
    const buf = await file.arrayBuffer();
    const bytes = new Uint8Array(buf);

    if (ext === 'hwp') {
      // HWPX(zip 기반) 파일 감지
      if (bytes[0] === 0x50 && bytes[1] === 0x4B) {
        throw new Error('이 파일은 HWPX 형식입니다. 한글에서 "다른 이름으로 저장 → 한글 문서(*.hwp)"로 저장한 뒤 다시 시도해 주세요.');
      }
      setStatus('doc', 'HWP 뷰어를 불러오는 중…');
      const mod = await import(HWP_ESM_URL);
      const Viewer = mod.Viewer || (mod.default && mod.default.Viewer) || mod.default;
      setStatus('doc', '문서를 그리는 중…');
      new Viewer(container, bytes);
    } else if (ext === 'docx') {
      setStatus('doc', 'DOCX 뷰어를 불러오는 중…');
      await loadScript(DOCX_PREVIEW_URL);
      setStatus('doc', '문서를 그리는 중…');
      await docx.renderAsync(buf, container, null, { inWrapper: true, ignoreWidth: false });
    } else {
      throw new Error('.hwp 또는 .docx 파일만 지원합니다.');
    }

    printBtn.hidden = false;
    setStatus('doc', '미리보기 완료! 아래 내용을 확인하고 "PDF로 저장" 버튼을 눌러 주세요.', 'ok');
  } catch (err) {
    console.error(err);
    setStatus('doc', '문서를 열 수 없습니다: ' + (err.message || err), 'error');
  }
  this.disabled = false;
});

document.getElementById('btn-doc-print').addEventListener('click', () => {
  document.body.classList.add('print-doc');
  window.print();
});
window.addEventListener('afterprint', () => document.body.classList.remove('print-doc'));

/* ---------- 패널 7: 동영상 · 오디오 (FFmpeg.wasm) ---------- */

const mediaPicker = createPicker('media');
let _ffmpeg = null;

document.getElementById('mediaFormat').addEventListener('change', e => {
  document.getElementById('gifOptions').hidden = e.target.value !== 'gif';
});

function setMediaProgress(ratio) {
  const bar = document.getElementById('mediaProgress');
  if (ratio == null) { bar.hidden = true; return; }
  bar.hidden = false;
  bar.firstElementChild.style.width = Math.min(100, Math.max(0, ratio * 100)).toFixed(1) + '%';
}

async function getFFmpeg() {
  if (_ffmpeg) return _ffmpeg;
  await loadScript('vendor/ffmpeg/ffmpeg.js');
  await loadScript('vendor/ffmpeg/util.js');
  const { FFmpeg } = FFmpegWASM;
  const { toBlobURL } = FFmpegUtil;
  const ffmpeg = new FFmpeg();
  ffmpeg.on('progress', ({ progress }) => setMediaProgress(progress));
  setStatus('media', '변환 엔진을 내려받는 중… (최초 1회, 약 31MB)');
  const base = 'https://unpkg.com/@ffmpeg/core@0.12.6/dist/umd';
  await ffmpeg.load({
    coreURL: await toBlobURL(`${base}/ffmpeg-core.js`, 'text/javascript'),
    wasmURL: await toBlobURL(`${base}/ffmpeg-core.wasm`, 'application/wasm'),
  });
  _ffmpeg = ffmpeg;
  return ffmpeg;
}

const MEDIA_MIME = {
  mp3: 'audio/mpeg', wav: 'audio/wav', m4a: 'audio/mp4',
  mp4: 'video/mp4', gif: 'image/gif',
};

function mediaArgs(fmt, inName, outName) {
  switch (fmt) {
    case 'mp3': return ['-i', inName, '-vn', '-b:a', '192k', outName];
    case 'wav': return ['-i', inName, '-vn', outName];
    case 'm4a': return ['-i', inName, '-vn', '-c:a', 'aac', '-b:a', '192k', outName];
    case 'mp4': return ['-i', inName, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '23',
                        '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-movflags', 'faststart', outName];
    case 'gif': {
      const fps = document.getElementById('gifFps').value;
      const width = document.getElementById('gifWidth').value;
      const dur = document.getElementById('gifDuration').value;
      const args = ['-i', inName];
      if (dur) args.push('-t', String(dur));
      args.push('-vf', `fps=${fps},scale=${width}:-2:flags=lanczos`, outName);
      return args;
    }
  }
}

document.getElementById('btn-media').addEventListener('click', async function () {
  const files = mediaPicker.files;
  if (!files.length) return setStatus('media', '먼저 동영상/오디오 파일을 선택해 주세요.', 'error');
  const file = files[0];
  const fmt = document.getElementById('mediaFormat').value;
  this.disabled = true;
  clearResults('media');
  setMediaProgress(null);
  try {
    const ffmpeg = await getFFmpeg();
    const extMatch = file.name.match(/\.([^.]+)$/);
    const inName = 'input.' + (extMatch ? extMatch[1].toLowerCase() : 'dat');
    const outName = 'output.' + fmt;
    setStatus('media', '파일을 읽는 중…');
    await ffmpeg.writeFile(inName, await FFmpegUtil.fetchFile(file));
    setStatus('media', '변환 중… 파일이 크면 시간이 걸릴 수 있어요.');
    setMediaProgress(0);
    const code = await ffmpeg.exec(mediaArgs(fmt, inName, outName));
    if (code !== 0) throw new Error('FFmpeg 변환에 실패했습니다. (다른 형식이나 더 작은 파일로 시도해 보세요)');
    const data = await ffmpeg.readFile(outName);
    const blob = new Blob([data.buffer], { type: MEDIA_MIME[fmt] });
    addResult('media', blob, baseName(file.name) + '.' + fmt);
    setStatus('media', '완료!', 'ok');
    try { await ffmpeg.deleteFile(inName); await ffmpeg.deleteFile(outName); } catch (e) { /* 무시 */ }
  } catch (err) {
    console.error(err);
    setStatus('media', '변환 실패: ' + (err.message || err), 'error');
  }
  setMediaProgress(null);
  this.disabled = false;
});
