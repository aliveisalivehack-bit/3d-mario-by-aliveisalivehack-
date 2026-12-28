🍄 3D Mario

A 3D Mario browser game packaged as an Android app using Capacitor.

🎮 About the Game

Enjoy a 3D Mario gaming experience on your device! This project takes the browser-based game and packages it into an Android APK.

📱 Android APK

You can download the latest available APK from the Releases section of this repository.

1. Open the Releases page.
2. Download the APK.
3. Install it on your Android device.

🛠️ Built With

- HTML, CSS and JavaScript
- Capacitor
- Android SDK
- GitHub Actions

⚙️ Build Instructions

To build the Android APK:

1. Clone or download this repository.

2. Install Node.js and Java 21.

3. Install project dependencies:
   
   npm install

4. Build the web game:
   
   npm run build

5. Add and sync the Android platform:
   
   npx cap add android
npx cap sync android

6. Build the APK:
   
   cd android
./gradlew assembleDebug

The debug APK will be generated at:

"android/app/build/outputs/apk/debug/app-debug.apk"

🤝 Contributions

Suggestions, improvements and bug reports are welcome!

📄 License

No license has been specified yet.

---

Made with ❤️ by aliveisalivehack-bit
