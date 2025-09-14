import qrcode

def generate_qr_to_file(data: str, file_path: str) -> None:
    img = qrcode.make(data)
    img.save(file_path)
