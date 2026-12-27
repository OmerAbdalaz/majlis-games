import os
import re
import shutil
import subprocess
import xml.etree.ElementTree as ET
from pathlib import Path


ROOT = Path(__file__).resolve().parents[1]
ANDROID = ROOT / "android"
APP = ANDROID / "app"
ANDROID_NS = "http://schemas.android.com/apk/res/android"
ET.register_namespace("android", ANDROID_NS)


def replace_once(path: Path, pattern: str, replacement: str) -> None:
    text = path.read_text()
    updated, count = re.subn(pattern, replacement, text, count=1, flags=re.MULTILINE)
    if count != 1:
        raise RuntimeError(f"Expected one match for {pattern!r} in {path}")
    path.write_text(updated)


def configure_gradle() -> None:
    settings = ANDROID / "settings.gradle"
    if not settings.exists():
        settings = ANDROID / "settings.gradle.kts"
    settings_text = settings.read_text()
    repositories = [
        "maven { url = uri(\"https://maven.wortise.com/artifactory/public\") }",
        "maven { url = uri(\"https://artifact.bytedance.com/repository/pangle\") }",
        "maven { url = uri(\"https://artifactory.bidmachine.io/bidmachine\") }",
    ]
    if "mavenCentral()" in settings_text:
        for repository in repositories:
            if repository not in settings_text:
                settings_text = settings_text.replace(
                    "mavenCentral()",
                    "mavenCentral()\n            " + repository,
                    1,
                )
        settings.write_text(settings_text)
    else:
        root_gradle = ANDROID / "build.gradle"
        root_text = root_gradle.read_text()
        for repository in repositories:
            root_text = re.sub(
                r"(?m)^\s*" + re.escape(repository) + r"\s*\n",
                "",
                root_text,
            )
        match = re.search(r"(?s)allprojects\s*\{\s*repositories\s*\{", root_text)
        if not match:
            raise RuntimeError(f"Could not find allprojects repositories in {root_gradle}")
        insert_at = match.end()
        root_text = (
            root_text[:insert_at]
            + "\n        "
            + "\n        ".join(repositories)
            + root_text[insert_at:]
        )
        root_text = re.sub(
            r"(?m)^\s*classpath ['\"]org\.jetbrains\.kotlin:kotlin-gradle-plugin:[^'\"]+['\"]\s*\n",
            "",
            root_text,
        )
        root_text = re.sub(
            r"(?m)(classpath ['\"]com\.android\.tools\.build:gradle:[^'\"]+['\"])",
            r"\1\n        classpath 'org.jetbrains.kotlin:kotlin-gradle-plugin:2.2.20'",
            root_text,
            count=1,
        )
        root_gradle.write_text(root_text)

    app_gradle = APP / "build.gradle"
    if not app_gradle.exists():
        app_gradle = APP / "build.gradle.kts"
    app_text = app_gradle.read_text()
    kotlin_plugin = "apply plugin: 'org.jetbrains.kotlin.android'"
    if app_gradle.suffix == ".gradle.kts":
        kotlin_plugin = 'apply(plugin = "org.jetbrains.kotlin.android")'
    app_text = re.sub(
        r"(?m)^\s*apply plugin: ['\"]org\.jetbrains\.kotlin\.android['\"]\s*\n?",
        "",
        app_text,
    )
    first_plugin = re.search(r"(?m)^apply plugin: ['\"]com\.android\.application['\"]\s*$", app_text)
    if not first_plugin:
        raise RuntimeError(f"Could not find Android application plugin in {app_gradle}")
    app_text = app_text[: first_plugin.end()] + "\n" + kotlin_plugin + app_text[first_plugin.end() :]

    app_text = re.sub(
        r"(?m)^\s*implementation\s*\(?['\"]com\.wortise:android-sdk:[^'\"]+['\"]\)?\s*\n?",
        "",
        app_text,
    )

    if app_gradle.suffix == ".gradle":
        signing_config = """signingConfigs {
        release {
            storeFile file(System.getenv("ANDROID_KEYSTORE_PATH"))
            storePassword System.getenv("ANDROID_KEYSTORE_PASSWORD")
            keyAlias System.getenv("ANDROID_KEY_ALIAS")
            keyPassword System.getenv("ANDROID_KEY_PASSWORD")
            enableV1Signing true
            enableV2Signing true
        }
    }

"""
        release_signing = "signingConfig signingConfigs.release"
    else:
        signing_config = """signingConfigs {
        create("release") {
            storeFile = file(System.getenv("ANDROID_KEYSTORE_PATH") ?: error("ANDROID_KEYSTORE_PATH is required"))
            storePassword = System.getenv("ANDROID_KEYSTORE_PASSWORD") ?: error("ANDROID_KEYSTORE_PASSWORD is required")
            keyAlias = System.getenv("ANDROID_KEY_ALIAS") ?: error("ANDROID_KEY_ALIAS is required")
            keyPassword = System.getenv("ANDROID_KEY_PASSWORD") ?: error("ANDROID_KEY_PASSWORD is required")
            enableV1Signing = true
            enableV2Signing = true
        }
    }

"""
        release_signing = 'signingConfig = signingConfigs.getByName("release")'

    app_text, count = re.subn(
        r"(?m)^([ \t]*)buildTypes[ \t]*\{",
        lambda match: match.group(1) + signing_config + match.group(1) + "buildTypes {",
        app_text,
        count=1,
    )
    if count != 1:
        raise RuntimeError(f"Could not find buildTypes block in {app_gradle}")

    app_text, count = re.subn(
        r"(?s)(buildTypes[ \t]*\{.*?)(^[ \t]*(?:getByName\(\"release\"\)|release)[ \t]*\{)",
        lambda match: (
            match.group(1)
            + match.group(2)
            + "\n"
            + re.match(r"\s*", match.group(2)).group(0)
            + "    "
            + release_signing
        ),
        app_text,
        count=1,
        flags=re.MULTILINE,
    )
    if count != 1:
        raise RuntimeError(f"Could not find release build type in {app_gradle}")

    dependency = (
        "implementation 'com.wortise:android-sdk:1.8.0'"
        if app_gradle.suffix == ".gradle"
        else 'implementation("com.wortise:android-sdk:1.8.0")'
    )
    match = re.search(r"(?m)^dependencies\s*\{", app_text)
    if not match:
        raise RuntimeError(f"Could not find dependencies block in {app_gradle}")
    app_text = app_text[: match.end()] + f"\n    {dependency}" + app_text[match.end() :]
    app_gradle.write_text(app_text)

    variables = ANDROID / "variables.gradle"
    if variables.exists():
        replace_once(variables, r"\bminSdkVersion\s*=\s*\d+", "minSdkVersion = 24")
        replace_once(variables, r"\bcompileSdkVersion\s*=\s*\d+", "compileSdkVersion = 36")


def configure_manifest() -> None:
    manifest_path = APP / "src/main/AndroidManifest.xml"
    tree = ET.parse(manifest_path)
    application = tree.getroot().find("application")
    if application is None:
        raise RuntimeError(f"Missing application element in {manifest_path}")
    application.set(f"{{{ANDROID_NS}}}name", ".MajlisApplication")
    application.set(f"{{{ANDROID_NS}}}label", "@string/app_name")

    google_app_id = "ca-app-pub-3940256099942544~3347511713"
    metadata = application.findall("meta-data")
    app_id_entry = next(
        (item for item in metadata if item.get(f"{{{ANDROID_NS}}}name") == "com.google.android.gms.ads.APPLICATION_ID"),
        None,
    )
    if app_id_entry is None:
        app_id_entry = ET.SubElement(application, "meta-data")
    app_id_entry.set(f"{{{ANDROID_NS}}}name", "com.google.android.gms.ads.APPLICATION_ID")
    app_id_entry.set(f"{{{ANDROID_NS}}}value", google_app_id)
    tree.write(manifest_path, encoding="utf-8", xml_declaration=True)

    strings_path = APP / "src/main/res/values/strings.xml"
    strings_tree = ET.parse(strings_path)
    resources = strings_tree.getroot()
    app_name = resources.find("string[@name='app_name']")
    if app_name is None:
        app_name = ET.SubElement(resources, "string", {"name": "app_name"})
    app_name.text = "مجلس الألعاب: ألعاب سودانية وعالمية"
    for name, environment_key in (
        ("wortise_banner_unit_id", "WORTISE_BANNER_UNIT_ID"),
        ("wortise_interstitial_unit_id", "WORTISE_INTERSTITIAL_UNIT_ID"),
    ):
        entry = resources.find(f"string[@name='{name}']")
        if entry is None:
            entry = ET.SubElement(resources, "string", {"name": name, "translatable": "false"})
        entry.text = os.environ.get(environment_key, "").strip()
    strings_tree.write(strings_path, encoding="utf-8", xml_declaration=True)


def configure_icons() -> None:
    source = ROOT / "public/app-icon.png"
    sizes = {
        "mipmap-mdpi": 48,
        "mipmap-hdpi": 72,
        "mipmap-xhdpi": 96,
        "mipmap-xxhdpi": 144,
        "mipmap-xxxhdpi": 192,
    }
    for folder, size in sizes.items():
        destination = APP / f"src/main/res/{folder}"
        destination.mkdir(parents=True, exist_ok=True)
        for name in ("ic_launcher", "ic_launcher_round", "ic_launcher_foreground"):
            subprocess.run(
                ["convert", str(source), "-resize", f"{size}x{size}", str(destination / f"{name}.png")],
                check=True,
            )

    adaptive = APP / "src/main/res/mipmap-anydpi-v26"
    adaptive.mkdir(parents=True, exist_ok=True)
    (adaptive / "ic_launcher.xml").write_text(
        """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
""",
    )
    (adaptive / "ic_launcher_round.xml").write_text(
        """<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@color/ic_launcher_background" />
    <foreground android:drawable="@mipmap/ic_launcher_foreground" />
</adaptive-icon>
""",
    )
    colors = APP / "src/main/res/values/ic_launcher_background.xml"
    colors.write_text(
        """<?xml version="1.0" encoding="utf-8"?>
<resources>
    <color name="ic_launcher_background">#0B2C20</color>
</resources>
""",
    )


def install_native_bridge() -> None:
    source = ROOT / ".github/android-template/src/main/java/com/omer/seejagames"
    destination = APP / "src/main/java/com/omer/seejagames"
    destination.mkdir(parents=True, exist_ok=True)

    for existing in APP.glob("src/main/java/**/MainActivity.*"):
        existing.unlink()
    for file in source.iterdir():
        shutil.copy2(file, destination / file.name)


configure_gradle()
configure_manifest()
configure_icons()
install_native_bridge()
