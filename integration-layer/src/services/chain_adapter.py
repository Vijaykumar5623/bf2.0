import os
from typing import Any, Dict, Optional

import json
import urllib.request

CHAIN_ADAPTER_URL = os.getenv("CHAIN_ADAPTER_URL", "http://localhost:8088")


def _post_json(path: str, payload: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    try:
        data = json.dumps(payload).encode("utf-8")
        req = urllib.request.Request(
            f"{CHAIN_ADAPTER_URL}{path}",
            data=data,
            headers={"Content-Type": "application/json"},
            method="POST",
        )
        with urllib.request.urlopen(req, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except Exception:
        return None


def _get(path: str, params: Dict[str, Any]) -> Optional[Dict[str, Any]]:
    try:
        from urllib.parse import urlencode

        qs = urlencode(params)
        url = f"{CHAIN_ADAPTER_URL}{path}?{qs}"
        with urllib.request.urlopen(url, timeout=20) as resp:
            return json.loads(resp.read().decode("utf-8"))
    except Exception:
        return None


def anchor_hash_optional(doc_id: str, sha256_hex: str, reason: str = "") -> Optional[Dict[str, Any]]:
    return _post_json("/anchor", {"docId": doc_id, "sha256Hex": sha256_hex, "reason": reason})


def fetch_latest_optional(doc_id: str) -> Optional[Dict[str, Any]]:
    return _get("/verify", {"docId": doc_id})
