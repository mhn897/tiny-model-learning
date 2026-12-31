import json
import subprocess
import sys
from io import BytesIO
from xml.etree import ElementTree
from zipfile import ZIP_DEFLATED, ZIP_STORED, ZipFile


MAX_BYTES = 4 * 1024 * 1024
MAX_CHARS = 100_000
MAX_PAGES = 50


class DocumentError(ValueError):
    pass


def pdf_pages(data):
    from pypdf import PdfReader, apply_configuration

    if not data.startswith(b"%PDF-"):
        raise DocumentError("Choose a PDF with selectable text.")
    with apply_configuration(
        jbig2dec_binary=None, disable_legacy_handling=True, page_tree_maximum_entries=256,
        stream_parsing_work_maximum_count=200_000, stream_decoding_work_maximum_length=8 * MAX_BYTES,
        zlib_maximum_output_length=2 * MAX_BYTES, array_based_stream_maximum_output_length=2 * MAX_BYTES,
        lzw_maximum_output_length=2 * MAX_BYTES, run_length_maximum_output_length=2 * MAX_BYTES,
        xform_maximum_invocations_per_extraction=250,
    ):
        pdf = PdfReader(BytesIO(data), strict=True, xref_stream_maximum_entries=50_000)
        if pdf.is_encrypted:
            raise DocumentError("Choose a PDF without password protection.")
        if len(pdf.pages) > MAX_PAGES:
            raise DocumentError("Choose a PDF with up to 50 pages.")
        for page in pdf.pages:
            yield page.extract_text()


def word_text(data):
    name = "word/document.xml"
    if not data.startswith(b"PK\x03\x04"):
        raise DocumentError("Choose a DOCX file made by a word processor.")
    with ZipFile(BytesIO(data)) as doc:
        if len(doc.infolist()) > 2048 or doc.namelist().count(name) != 1:
            raise DocumentError("Choose a simpler DOCX with one document body.")
        info = doc.getinfo(name)
        if info.file_size > MAX_BYTES or info.compress_type not in (ZIP_DEFLATED, ZIP_STORED) or info.flag_bits & 1:
            raise DocumentError("Choose a smaller, unencrypted DOCX.")
        with doc.open(info) as stream:
            xml = stream.read(MAX_BYTES + 1).decode("utf-8-sig")
    if "<!DOCTYPE" in xml or "\x00" in xml:
        raise DocumentError("This DOCX uses unsupported XML. Export its text instead.")
    root = ElementTree.fromstring(xml)
    prefixes = ("{http://schemas.openxmlformats.org/wordprocessingml/2006/main}",
                "{http://purl.oclc.org/ooxml/wordprocessingml/main}")
    ns = next((prefix for prefix in prefixes if root.tag == prefix + "document"), None)
    if not ns or (body := root.find(ns + "body")) is None:
        raise DocumentError("This DOCX has no readable body.")
    parts = []
    breaks = {ns + "p": "\n", ns + "br": "\n", ns + "cr": "\n", ns + "tab": "\t"}
    for item in body.iter():
        if item.tag == ns + "t":
            parts.append(item.text or "")
        elif item.tag in breaks:
            parts.append(breaks[item.tag])
    return "".join(parts).strip()


def read_pages(kind, data):
    pages = []
    total = 0
    source = pdf_pages(data) if kind == "pdf" else (word_text(data),)
    for text in source:
        total += len(text)
        if total > MAX_CHARS:
            raise DocumentError("Choose a document with up to 100,000 characters of text.")
        pages.append(text)
    if not any(page.strip() for page in pages):
        raise DocumentError("No selectable text found. For scans, run OCR before importing.")
    return pages


def extract(kind, data):
    try:
        child = subprocess.run([sys.executable, "-I", "-B", __file__, kind], input=data,
                               stdout=subprocess.PIPE, stderr=subprocess.DEVNULL, timeout=8, env={"PATH": ""})
    except (OSError, subprocess.TimeoutExpired):
        return 503, {"error": "The local reader could not finish. Try a shorter file or export plain text."}
    if child.returncode:
        return 422, {"error": "Unable to read this document. Choose a smaller, unencrypted PDF or DOCX."}
    return json.loads(child.stdout)


if __name__ == "__main__":
    import resource

    resource.setrlimit(resource.RLIMIT_CPU, (5, 5))
    resource.setrlimit(resource.RLIMIT_FSIZE, (0, 0))
    if sys.platform == "linux":
        resource.setrlimit(resource.RLIMIT_AS, (512 * 1024**2,) * 2)
    try:
        pages = read_pages(sys.argv[1], sys.stdin.buffer.read(MAX_BYTES))
        print(json.dumps([200, {"pages": pages}]))
    except DocumentError as exc:
        print(json.dumps([422, {"error": str(exc)}]))
    except ImportError:
        print(json.dumps([503, {"error": "Install the workshop requirements to read PDFs."}]))
