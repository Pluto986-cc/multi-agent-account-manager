import { cpSync, existsSync, readFileSync, writeFileSync } from "node:fs";

const source = new URL("../src-tauri/icons/android/", import.meta.url);
const destination = new URL("../src-tauri/gen/android/app/src/main/res/", import.meta.url);
const configPath = new URL("../src-tauri/tauri.conf.json", import.meta.url);
const { productName } = JSON.parse(readFileSync(configPath, "utf8"));
const appLabel = productName.replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;");

cpSync(source, destination, { recursive: true });

const stringsPath = new URL("values/strings.xml", destination);
const strings = readFileSync(stringsPath, "utf8");
const updatedStrings = strings.replace(
  /(<string name="(?:app_name|main_activity_title)">)[^<]*(<\/string>)/g,
  (_match, openingTag, closingTag) => `${openingTag}"${appLabel}"${closingTag}`,
);

if (updatedStrings !== strings) {
  writeFileSync(stringsPath, updatedStrings);
}
const buildGradlePath = new URL("../src-tauri/gen/android/app/build.gradle.kts", import.meta.url);
if (existsSync(buildGradlePath)) {
  const buildGradle = readFileSync(buildGradlePath, "utf8");
  if (!buildGradle.includes("useLegacyPackaging")) {
    const updatedBuildGradle = buildGradle.replace(
      "android {",
      "android {\n    packaging {\n        jniLibs {\n            useLegacyPackaging = true\n        }\n    }\n",
    );
    if (updatedBuildGradle !== buildGradle) {
      writeFileSync(buildGradlePath, updatedBuildGradle);
    }
  }
}

const manifestPath = new URL("../src-tauri/gen/android/app/src/main/AndroidManifest.xml", import.meta.url);
if (existsSync(manifestPath)) {
  const manifest = readFileSync(manifestPath, "utf8");
  if (!/<application\b[^>]*android:extractNativeLibs/.test(manifest)) {
    const updatedManifest = manifest.replace(
      "<application",
      '<application android:extractNativeLibs="true"',
    );
    if (updatedManifest !== manifest) {
      writeFileSync(manifestPath, updatedManifest);
    }
  }
}
