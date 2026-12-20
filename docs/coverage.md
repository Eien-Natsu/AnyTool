# CloudConvert coverage audit

CloudConvert's [format catalog](https://cloudconvert.com/) lists more than 200 formats in multiple categories. Its [operations API](https://cloudconvert.com/docs/api-reference/operations) is the authoritative list of available input/output pairs and options; it requires authentication, so this project does not yet have a complete machine-readable inventory. Category pages and per-format converter pages list pairs publicly; for example, the [MP4 converter](https://cloudconvert.com/mp4-converter) lists audio extraction, video transcoding, image, metadata and transcription outputs.

The current application does **not** implement the full catalog. It routes a subset to browser engines; a listed pair can still fail if the input uses a codec unavailable in the bundled FFmpeg or the file lacks the required stream. The format-pair list is in `apps/convert/src/main.js`.

Known gaps include Office and ebook conversion, CAD, fonts, raw images, many archives, video outputs beyond WebM, audio outputs including AAC/AIFF/WMA, transcription and metadata, converter-specific options, and non-conversion tools such as PDF merge, compression and OCR. The upstream format list is not equivalent to a Cartesian product: adding every combination without verifying the applicable encoder, decoder and operation would misrepresent support.

The FFmpeg engine's media targets are MP3, WAV, M4A, FLAC, OGG and WebM. Video inputs can have no audio; extracting audio from those will fail. All engines run locally and are limited by browser memory and available codecs.
