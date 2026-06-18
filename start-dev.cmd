@echo off
setlocal

set "PROJECT_DIR=%~dp0"
cd /d "%PROJECT_DIR%"

where npm >nul 2>nul
if not errorlevel 1 (
  if not exist "node_modules" (
    echo Installing dependencies with npm...
    npm install
    if errorlevel 1 (
      echo Dependency install failed.
      pause
      exit /b 1
    )
  )
  echo.
  echo Starting Stellar Memories...
  echo Open this URL in your browser:
  echo http://127.0.0.1:5173/
  echo.
  npm run dev -- --port 5173
  endlocal
  exit /b %errorlevel%
)

where pnpm >nul 2>nul
if not errorlevel 1 (
  if not exist "node_modules" (
    echo Installing dependencies with pnpm...
    pnpm install
    if errorlevel 1 (
      echo Dependency install failed.
      pause
      exit /b 1
    )
  )
  echo.
  echo Starting Stellar Memories...
  echo Open this URL in your browser:
  echo http://127.0.0.1:5173/
  echo.
  pnpm dev -- --port 5173
  endlocal
  exit /b %errorlevel%
)

set "NODE_DIR=C:\Users\21335\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\bin"
set "NODE_EXE=%NODE_DIR%\node.exe"
set "PNPM_CLI=C:\Users\21335\.cache\codex-runtimes\codex-primary-runtime\dependencies\node\node_modules\pnpm\bin\pnpm.cjs"

if not exist "%NODE_EXE%" (
  echo Cannot find bundled Node.js:
  echo %NODE_EXE%
  echo Please install Node.js from https://nodejs.org/ and then run npm install / npm run dev.
  pause
  exit /b 1
)

if not exist "%PNPM_CLI%" (
  echo Cannot find bundled pnpm:
  echo %PNPM_CLI%
  pause
  exit /b 1
)

set "PATH=%NODE_DIR%;%PATH%"

if not exist "node_modules" (
  echo Installing dependencies with bundled pnpm...
  "%NODE_EXE%" "%PNPM_CLI%" install
  if errorlevel 1 (
    echo Dependency install failed.
    pause
    exit /b 1
  )
)

echo.
echo Starting Stellar Memories...
echo Open this URL in your browser:
echo http://127.0.0.1:5173/
echo.
"%NODE_EXE%" "%PNPM_CLI%" dev -- --port 5173

endlocal
