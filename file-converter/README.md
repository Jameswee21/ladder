# 🔄 모두의 변환기

브라우저 안에서만 동작하는 무료 파일 변환 사이트입니다. **파일이 서버로 업로드되지 않아** 개인정보 걱정이 없습니다.

## 기능

| 분류 | 기능 |
|---|---|
| 이미지 | JPG · PNG · WebP · BMP · GIF · ICO · HEIC 상호 변환 (ICO 다중 크기, 품질 조절, 일괄 변환 + ZIP) |
| 이미지 → PDF | 여러 장을 순서 지정해 한 PDF로 (A4/원본 크기) |
| PDF → 이미지 | 각 페이지를 JPG/PNG로 (해상도 선택, ZIP) |
| PDF 도구 | 합치기(순서 변경), 분할·페이지 추출 |
| 문서 | HWP(5.0) · DOCX 미리보기 → 인쇄로 PDF 저장 |
| 미디어(베타) | 동영상 → MP3/GIF/MP4, 오디오 → MP3/WAV/AAC (FFmpeg.wasm) |

## 실행

정적 사이트지만 미디어 변환(웹 워커) 때문에 **http로 서빙**해야 합니다. `file://`로 열면 이미지/PDF 기능만 동작합니다.

```bash
npx http-server file-converter -p 8317
# → http://localhost:8317
```

## 배포

GitHub Pages, Netlify, Vercel 등 아무 정적 호스팅에 `file-converter` 폴더를 올리면 끝입니다.

## 사용 라이브러리 (CDN)

- [pdf.js](https://mozilla.github.io/pdf.js/) — PDF 렌더링
- [jsPDF](https://github.com/parallax/jsPDF) — PDF 생성
- [pdf-lib](https://pdf-lib.js.org/) — PDF 병합/분할
- [JSZip](https://stuk.github.io/jszip/) — ZIP 생성
- [heic2any](https://github.com/alexcorvi/heic2any) — HEIC 디코딩
- [hwp.js](https://github.com/hahnlee/hwp.js) — HWP 렌더링 (esm.sh 경유)
- [docx-preview](https://github.com/VolodymyrBaydalka/docxjs) — DOCX 렌더링
- [FFmpeg.wasm](https://ffmpegwasm.netlify.app/) — 미디어 변환 (`vendor/ffmpeg`에 로더 포함, 엔진 ~31MB는 최초 사용 시 CDN에서 다운로드)
