@echo off
echo Setting up Android SDK environment variables...

REM Set ANDROID_HOME to D drive
setx ANDROID_HOME "D:\SDK"

REM Set JAVA_HOME to Android Studio's bundled JDK
setx JAVA_HOME "D:\Android\jbr"

REM Add platform-tools, tools, and Java to PATH
setx PATH "%PATH%;D:\SDK\platform-tools;D:\SDK\tools;D:\SDK\tools\bin;D:\Android\jbr\bin"

echo.
echo Environment variables set!
echo ANDROID_HOME = D:\SDK
echo JAVA_HOME = D:\Android\jbr
echo.
echo IMPORTANT: Close this terminal and open a NEW one for changes to take effect!
echo Then run: adb devices
echo.
pause
