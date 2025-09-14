import os
from typing import Optional

try:
    import boto3  # type: ignore
    from botocore.client import Config  # type: ignore
except Exception:  # pragma: no cover
    boto3 = None  # type: ignore
    Config = None  # type: ignore


R2_BUCKET = os.getenv("R2_BUCKET")
R2_ACCOUNT_ID = os.getenv("R2_ACCOUNT_ID")
R2_ACCESS_KEY_ID = os.getenv("R2_ACCESS_KEY_ID")
R2_SECRET_ACCESS_KEY = os.getenv("R2_SECRET_ACCESS_KEY")
R2_ENDPOINT = os.getenv("R2_ENDPOINT")
R2_REGION = os.getenv("R2_REGION", "auto")


def _client():
    if boto3 is None or R2_BUCKET is None or R2_ACCESS_KEY_ID is None or R2_SECRET_ACCESS_KEY is None or R2_ENDPOINT is None:
        return None
    session = boto3.session.Session(
        aws_access_key_id=R2_ACCESS_KEY_ID,
        aws_secret_access_key=R2_SECRET_ACCESS_KEY,
        region_name=R2_REGION,
    )
    return session.client(
        "s3",
        endpoint_url=R2_ENDPOINT,
        config=Config(signature_version="s3v4")
    )


def upload_local_file_optional(local_path: str, key: str) -> Optional[str]:
    s3 = _client()
    if s3 is None or R2_BUCKET is None:
        return None
    content_type = "application/octet-stream"
    try:
        s3.upload_file(local_path, R2_BUCKET, key, ExtraArgs={"ContentType": content_type})
        return f"r2://{R2_BUCKET}/{key}"
    except Exception:
        return None


def upload_file(bucket: str, key: str, file_path: str, *, content_type: Optional[str] = None) -> Optional[str]:
    s3 = _client()
    if s3 is None or R2_BUCKET is None:
        return None
    try:
        extra_args = {"ContentType": content_type} if content_type else None
        s3.upload_file(file_path, R2_BUCKET, key, ExtraArgs=extra_args)
        return f"r2://{R2_BUCKET}/{key}"
    except Exception:
        return None


def download_file(bucket: str, key: str, file_path: str) -> None:
    s3 = _client()
    if s3 is None or R2_BUCKET is None:
        return
    try:
        s3.download_file(R2_BUCKET, key, file_path)
    except Exception:
        pass


def generate_presigned_url(bucket: str, key: str, expires_in_seconds: int = 3600) -> Optional[str]:
    s3 = _client()
    if s3 is None or R2_BUCKET is None:
        return None
    try:
        return s3.generate_presigned_url(
            "get_object",
            Params={"Bucket": R2_BUCKET, "Key": key},
            ExpiresIn=expires_in_seconds,
        )
    except Exception:
        return None