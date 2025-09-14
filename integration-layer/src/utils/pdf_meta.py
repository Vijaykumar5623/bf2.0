from typing import Dict
from PyPDF2 import PdfReader, PdfWriter


def embed_metadata(input_pdf: str, output_pdf: str, meta: Dict[str, str]) -> None:
    reader = PdfReader(input_pdf)
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    current = reader.metadata or {}
    new_meta = {**{k: str(v) for k, v in current.items()}, **{f"/{k}": v for k, v in meta.items()}}
    writer.add_metadata(new_meta)
    with open(output_pdf, "wb") as f:
        writer.write(f)
