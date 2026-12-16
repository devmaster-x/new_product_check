@echo off
echo ============================================
echo Product Opportunity Radar - Starting All
echo ============================================
echo.

REM Check if backend is setup
if not exist "backend\venv\" (
    echo ERROR: Backend not setup!
    echo Please run: cd backend && setup.bat
    pause
    exit /b 1
)

REM Check if frontend is setup  
if not exist "frontend\node_modules\" (
    echo ERROR: Frontend not setup!
    echo Please run: cd frontend && npm install
    pause
    exit /b 1
)

echo Starting Backend Server...
start "Product Radar - Backend" cmd /k "cd backend && venv\Scripts\activate && uvicorn app.main:app --reload"

echo Waiting for backend to start...
timeout /t 5 /nobreak > nul

echo.
echo Starting Frontend Server...
start "Product Radar - Frontend" cmd /k "cd frontend && npm run dev"

echo.
echo ============================================
echo Product Opportunity Radar Started!
echo ============================================
echo.
echo Backend:  http://localhost:8000
echo Frontend: http://localhost:3000
echo API Docs: http://localhost:8000/docs
echo.
echo Note: Keep these windows open!
echo Close them when you're done.
echo.
echo Opening frontend in browser in 10 seconds...
timeout /t 10 /nobreak > nul
start http://localhost:3000
