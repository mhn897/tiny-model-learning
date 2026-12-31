import json
import unittest
from contextlib import closing
from http.client import HTTPConnection
from io import BytesIO
from pathlib import Path
from subprocess import TimeoutExpired
from tempfile import TemporaryDirectory
from threading import Thread
from unittest.mock import patch
from xml.sax.saxutils import escape
from zipfile import ZIP_DEFLATED, ZipFile

from pypdf import PdfWriter
from pypdf.generic import DecodedStreamObject, DictionaryObject, NameObject

import documents
import serve


def pdf(text="Fictional badge: Coral", *, count=2, encrypted=False):
    writer = PdfWriter()
    for _ in range(count):
        page = writer.add_blank_page(width=300, height=200)
    if text:
        stream = DecodedStreamObject()
        stream.set_data(b"BT /F1 12 Tf 25 120 Td <" + text.encode("ascii").hex().encode() + b"> Tj ET")
        font = DictionaryObject({NameObject("/Type"): NameObject("/Font"),
                                 NameObject("/Subtype"): NameObject("/Type1"),
                                 NameObject("/BaseFont"): NameObject("/Helvetica")})
        page[NameObject("/Contents")] = writer._add_object(stream)
        page[NameObject("/Resources")] = DictionaryObject({
            NameObject("/Font"): DictionaryObject({NameObject("/F1"): font})})
    if encrypted:
        writer.encrypt("example")
    result = BytesIO()
    writer.write(result)
    return result.getvalue()


def docx(text="Fictional team: Otter", *, declaration=""):
    result = BytesIO()
    with ZipFile(result, "w", ZIP_DEFLATED) as archive:
        archive.writestr("word/document.xml", f"""{declaration}
          <w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>
            <w:p><w:r><w:t>{escape(text)}</w:t></w:r></w:p>
            <w:tbl><w:tr><w:tc><w:p><w:r><w:t>Badge</w:t><w:tab/><w:t>Gold</w:t></w:r></w:p>
            </w:tc></w:tr></w:tbl>
          </w:body></w:document>""")
        archive.writestr("word/footer1.xml", "private")
    return result.getvalue()


class DocumentTests(unittest.TestCase):
    def setUp(self):
        directory = TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        self.folder = Path(directory.name)
        self.server = serve.LabServer(0, self.folder)
        self.addCleanup(self.server.server_close)
        Thread(target=self.server.serve_forever, args=(0.05,), daemon=True).start()
        self.addCleanup(self.server.shutdown)

    def post(self, kind, data, status=200, origin=True, **headers):
        options = {"Content-Type": "application/octet-stream"}
        if origin:
            options["Origin"] = f"http://127.0.0.1:{self.server.server_port}" if origin is True else origin
        with closing(HTTPConnection(*self.server.server_address, timeout=10)) as client:
            client.request("POST", "/api/document/" + kind, data, options | headers)
            response = client.getresponse()
            self.assertEqual(response.status, status)
            self.assertEqual(response.getheader("Cache-Control"), "no-store")
            result = json.loads(response.read())
        self.assertEqual(set(result), {"pages"} if status == 200 else {"error"})
        self.assertNotIn("private", str(result))
        return result.get("pages") if status == 200 else result["error"]

    def test_pages_and_body_without_a_model_or_saved_files(self):
        self.assertEqual(self.post("pdf", pdf()), ["", "Fictional badge: Coral"])
        self.assertEqual(self.post("docx", docx("Café & tea")), ["Café & tea\nBadge\tGold"])
        self.assertFalse(self.server.sessions)
        self.assertEqual(list(self.folder.iterdir()), [])

    def test_rejects_unreadable_protected_and_oversized_documents(self):
        self.assertIn("OCR", self.post("pdf", pdf(""), 422))
        self.assertIn("50 pages", self.post("pdf", pdf(count=51), 422))
        self.post("pdf", pdf(encrypted=True), 422)
        self.post("pdf", b"%PDF-1.7 private", 422)
        self.post("docx", b"PK\x03\x04private", 422)
        self.post("docx", docx(declaration='<!DOCTYPE w:document [<!ENTITY sample "private">]>'), 422)
        self.post("docx", docx("x" * documents.MAX_BYTES), 422)
        self.assertIn("100,000", self.post("docx", docx("x" * documents.MAX_CHARS), 422))

    def test_transport_limits_and_reader_recovery(self):
        with patch("documents.subprocess.run", side_effect=TimeoutExpired("reader", 8)) as reader:
            self.post("pdf", b"private", 403, origin=False)
            self.post("pdf", b"private", 403, origin="http://invalid.example")
            self.post("pdf", b"private", 415, **{"Content-Type": "application/json"})
            self.post("pdf", b"", 400)
            self.post("pdf", b"x", 413, **{"Content-Length": str(documents.MAX_BYTES + 1)})
            self.post("pdf", b"x", 400, **{"Transfer-Encoding": "chunked"})
            with self.server.reader:
                self.post("docx", b"x", 429)
            reader.assert_not_called()
            self.post("pdf", b"private", 503)
            self.assertFalse(self.server.reader.locked())
        self.assertIn("Otter", self.post("docx", docx())[0])
