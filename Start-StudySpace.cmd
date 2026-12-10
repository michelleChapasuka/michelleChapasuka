@echo off
setlocal DisableDelayedExpansion
cd /d "%~dp0"
if not exist "package.json" (
  echo Put this launcher in your StudySpace folder, beside package.json.
  pause
  exit /b 1
)
where node >nul 2>nul
if errorlevel 1 (
  echo Install Node.js 22 or newer from https://nodejs.org/ and open this launcher again.
  pause
  exit /b 1
)
where git >nul 2>nul
if not errorlevel 1 goto ready
if exist "%ProgramFiles%\Git\cmd\git.exe" set "PATH=%ProgramFiles%\Git\cmd;%PATH%"
if exist "%LocalAppData%\Programs\Git\cmd\git.exe" set "PATH=%LocalAppData%\Programs\Git\cmd;%PATH%"
where git >nul 2>nul
if errorlevel 1 (
  echo Install Git for Windows from https://git-scm.com/downloads/win using the default options.
  echo When installation finishes, open this launcher again.
  pause
  exit /b 1
)
:ready
if exist "scripts\desktop.mjs" goto local
echo Connecting your existing folder to StudySpace on GitHub...
set "STUDYSPACE_BOOTSTRAP=%TEMP%\studyspace-desktop-%RANDOM%-%RANDOM%.mjs"
powershell -NoProfile -Command "$ErrorActionPreference = 'Stop'; Invoke-WebRequest -UseBasicParsing -Uri 'https://raw.githubusercontent.com/michelleChapasuka/StudySpace-Project/main/scripts/desktop.mjs' -OutFile $env:STUDYSPACE_BOOTSTRAP"
if errorlevel 1 goto download_failed
node "%STUDYSPACE_BOOTSTRAP%"
set "STUDYSPACE_EXIT=%ERRORLEVEL%"
del "%STUDYSPACE_BOOTSTRAP%" >nul 2>nul
goto done
:local
node "scripts\desktop.mjs"
set "STUDYSPACE_EXIT=%ERRORLEVEL%"
goto done
:download_failed
echo Could not download the connection script from GitHub. Check your connection and open this launcher again.
del "%STUDYSPACE_BOOTSTRAP%" >nul 2>nul
set "STUDYSPACE_EXIT=1"
:done
if not "%STUDYSPACE_EXIT%"=="0" pause
exit /b %STUDYSPACE_EXIT%
