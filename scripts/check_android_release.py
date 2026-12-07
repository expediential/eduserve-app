"""Check that a release APK contains this project's registered campus sign-in configuration."""
import argparse
import hashlib
import json
from pathlib import Path
import shutil
import subprocess
import zipfile

PROJECT = Path(__file__).resolve().parents[1]
REGISTERED_SHA1 = "91750E1F028F6491F492260659EC16FE8BA52ECF"


def check_apk(path: Path, apksigner: str | None) -> None:
    profile = json.loads((PROJECT / "eas.json").read_text(encoding="utf-8"))["build"]["preview"]
    client_id = profile["env"]["EXPO_PUBLIC_GOOGLE_WEB_CLIENT_ID"]
    with zipfile.ZipFile(path) as apk:
        corrupt = apk.testzip()
        if corrupt:
            raise ValueError(f"Corrupt APK entry: {corrupt}")
        for entry in ("AndroidManifest.xml", "classes.dex", "lib/arm64-v8a/libreactnative.so"):
            if apk.getinfo(entry).file_size == 0:
                raise ValueError(f"Empty APK entry: {entry}")
        if client_id.encode("ascii") not in apk.read("assets/index.android.bundle"):
            raise ValueError("The release bundle is missing the registered Web client ID.")
    if apksigner:
        tool = Path(apksigner).resolve(strict=True)
        command = ["java", "-jar", str(tool)] if tool.suffix == ".jar" else [str(tool)]
        result = subprocess.run([*command, "verify", "--print-certs", str(path.resolve())], check=True,
                                capture_output=True, text=True)
        digests = [line.split(":", 1)[1].strip().replace(":", "").upper()
                   for line in result.stdout.splitlines() if line.startswith("Signer #1 certificate SHA-1 digest:")]
        if digests != [REGISTERED_SHA1]:
            raise ValueError("The signing certificate differs from the Android OAuth registration.")
        print("APK signature and registered Android certificate verified.")
    else:
        print("Signature verification skipped. Supply --apksigner from Android SDK Build Tools to enable it.")
    with path.open("rb") as stream:
        sha = hashlib.sha256()
        for chunk in iter(lambda: stream.read(1024 * 1024), b""):
            sha.update(chunk)
    print(f"APK contents and Google client ID verified. SHA-256 {sha.hexdigest()}")


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("apk", type=Path)
    parser.add_argument("--apksigner", default=shutil.which("apksigner"))
    args = parser.parse_args()
    check_apk(args.apk, args.apksigner)
