from typing import Any, Dict
import hashlib
import json
import os

from django.http import JsonResponse, HttpRequest
from django.views.decorators.csrf import csrf_exempt

from src.services.s3_service import upload_local_file_optional
from src.services.chain_adapter import anchor_hash_optional, fetch_latest_optional
from src.utils.qr import generate_qr_to_file
from src.utils.pdf_meta import embed_metadata


def _json_error(message: str, status: int = 400) -> JsonResponse:
    return JsonResponse({"error": message}, status=status)


@csrf_exempt
def issue_document(request: HttpRequest) -> JsonResponse:
    if request.method != "POST":
        return _json_error("POST required", 405)

    try:
        uploaded = request.FILES.get("file")
        doc_id = request.POST.get("docId")
        if not uploaded or not doc_id:
            return _json_error("file and docId required")

        import uuid
        tmp_path = f".tmp_{uuid.uuid4().hex}"
        with open(tmp_path, "wb") as f:
            for chunk in uploaded.chunks():
                f.write(chunk)

        # Compute sha256 for any input (PDF or image)
        sha256_hex = hashlib.sha256(open(tmp_path, "rb").read()).hexdigest()

        # Anchor on chain (optional)
        chain_res = anchor_hash_optional(doc_id, sha256_hex, reason="issuance")
        tx_hash = (chain_res or {}).get("txHash")

        # Generate QR content
        qr_payload = {"docId": doc_id, "sha256": sha256_hex, "txHash": tx_hash}
        qr_path = f".tmp_qr_{uuid.uuid4().hex}.png"
        generate_qr_to_file(json.dumps(qr_payload), qr_path)

        # If input is a PDF, embed metadata and output as new PDF
        out_meta_pdf = None
        if uploaded.name.lower().endswith(".pdf"):
            out_meta_pdf = f".tmp_pdf_{uuid.uuid4().hex}.pdf"
            embed_metadata(
                tmp_path,
                out_meta_pdf,
                {
                    "DocumentId": doc_id,
                    "Sha256": sha256_hex,
                    "TxHash": tx_hash or "",
                },
            )

        # Optional uploads to S3
        s3_urls: Dict[str, Any] = {}
        s3_urls["source"] = upload_local_file_optional(tmp_path, f"documents/{doc_id}/{uuid.uuid4().hex}")
        s3_urls["qr"] = upload_local_file_optional(qr_path, f"qr/{doc_id}/{uuid.uuid4().hex}.png")
        if out_meta_pdf:
            s3_urls["pdfWithMeta"] = upload_local_file_optional(
                out_meta_pdf, f"documents/{doc_id}/{uuid.uuid4().hex}.pdf"
            )

        out: Dict[str, Any] = {
            "docId": doc_id,
            "sha256": sha256_hex,
            "qrPayload": qr_payload,
            "qrPath": qr_path,
            "tx": chain_res,
            "s3": s3_urls,
            "pdfWithMeta": out_meta_pdf,
        }
        return JsonResponse(out)
    except Exception as e:
        return _json_error(str(e), 500)


def verify_document(request: HttpRequest) -> JsonResponse:
    if request.method != "GET":
        return _json_error("GET required", 405)

    doc_id = request.GET.get("docId")
    sha256_hex = request.GET.get("sha256")
    if not doc_id:
        return _json_error("docId required")

    chain_latest = fetch_latest_optional(doc_id)

    ok = False
    if chain_latest and sha256_hex:
        ok = chain_latest.get("onChainHash") == sha256_hex.lower()

    return JsonResponse({
        "docId": doc_id,
        "providedSha256": sha256_hex,
        "onChain": chain_latest,
        "hashMatches": ok,
    })
