import os
from typing import Optional

import boto3
from botocore.client import Config

try:
    from dotenv import load_dotenv  # type: ignore
    load_dotenv()
except Exception:
    pass


def get_s3_client():
    session = boto3.session.Session(
        aws_access_key_id=os.getenv("R2_ACCESS_KEY_ID") or None,
        aws_secret_access_key=os.getenv("R2_SECRET_ACCESS_KEY") or None,
        region_name=os.getenv("R2_REGION", "auto"),
    )
    return session.client(
        "s3", 
        endpoint_url=os.getenv("R2_ENDPOINT"),
        config=Config(signature_version="s3v4")
    )


def upload_file(bucket: str, key: str, file_path: str, *, content_type: Optional[str] = None) -> str:
    s3 = get_s3_client()
    extra_args = {"ContentType": content_type} if content_type else None
    s3.upload_file(file_path, bucket, key, ExtraArgs=extra_args)
    return f"r2://{bucket}/{key}"


def download_file(bucket: str, key: str, file_path: str) -> None:
    s3 = get_s3_client()
    s3.download_file(bucket, key, file_path)


def generate_presigned_url(bucket: str, key: str, expires_in_seconds: int = 3600) -> str:
    s3 = get_s3_client()
    return s3.generate_presigned_url(
        "get_object",
        Params={"Bucket": bucket, "Key": key},
        ExpiresIn=expires_in_seconds,
    )