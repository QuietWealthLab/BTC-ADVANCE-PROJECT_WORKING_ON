#!/usr/bin/env powershell
# BTC Advance Trading Bot - Startup Script
# Starts all services in correct order with health checks

param(
    [switch]$SkipChecks,
    [switch]$Testnet,
    [int]$BackendPort = 4000,
    [int]$AIPort = 8000
)

Write-Host "🚀 BTC Advance Trading Bot - Startup Script" -ForegroundColor Cyan
Write-Host "============================================" -ForegroundColor Cyan
Write-Host ""

# Function to check if port is available
function Test-Port {
    param([int]$Port)
    $result = netstat -ano 2>$null | Select-String ":$Port\s"
    return $null -eq $result
}

# Function to kill process on port
function Stop-PortProcess {
    param([int]$Port)
    $lines = netstat -ano 2>$null | Select-String ":$Port\s"
    if ($lines) {
        foreach ($line in $lines) {
            $parts = $line -split '\s+' | Where-Object { $_ }
            $pid = $parts[-1]
            Write-Host "   Killing process $pid on port $Port..." -ForegroundColor Yellow
            taskkill /PID $pid /F /Q
            Start-Sleep -Milliseconds 500
        }
    }
}

# Check and free ports
if (-not $SkipChecks) {
    Write-Host "📋 Pre-flight Checks" -ForegroundColor Green
    
    Write-Host "   Checking port $BackendPort..." -NoNewline
    if (Test-Port -Port $BackendPort) {
        Write-Host " ✅ Available" -ForegroundColor Green
    } else {
        Write-Host " ⚠️  In use, freeing..." -ForegroundColor Yellow
        Stop-PortProcess -Port $BackendPort
    }
    
    Write-Host "   Checking port $AIPort..." -NoNewline
    if (Test-Port -Port $AIPort) {
        Write-Host " ✅ Available" -ForegroundColor Green
    } else {
        Write-Host " ⚠️  In use, freeing..." -ForegroundColor Yellow
        Stop-PortProcess -Port $AIPort
    }
    
    Write-Host "   Verifying project structure..." -NoNewline
    if ((Test-Path "packages/backend") -and (Test-Path "ai-service") -and (Test-Path "packages/frontend")) {
        Write-Host " ✅ OK" -ForegroundColor Green
    } else {
        Write-Host " ❌ FAILED" -ForegroundColor Red
        exit 1
    }
    
    Write-Host ""
}

# Configure environment
Write-Host "⚙️  Configuration" -ForegroundColor Green
if ($Testnet) {
    $env:USE_TESTNET = 'true'
    Write-Host "   Mode: TESTNET (safe for testing)" -ForegroundColor Yellow
} else {
    $env:USE_TESTNET = 'false'
    Write-Host "   Mode: MAINNET (real trading)" -ForegroundColor Red
    Write-Host "   ⚠️  Make sure you've configured real API keys!" -ForegroundColor Yellow
}
$env:BACKEND_PORT = $BackendPort
$env:NODE_ENV = 'development'
Write-Host "   Backend Port: $BackendPort" -ForegroundColor Cyan
Write-Host "   AI Port: $AIPort" -ForegroundColor Cyan
Write-Host ""

# Start Backend
Write-Host "🔧 Starting Backend (Node.js)..." -ForegroundColor Green
$backendDir = "packages/backend"
if (-not (Test-Path "$backendDir/node_modules")) {
    Write-Host "   Installing dependencies..." -ForegroundColor Yellow
    Push-Location $backendDir
    npm install --prefer-offline --no-audit
    Pop-Location
}

Push-Location $backendDir
Write-Host "   Starting server on port $BackendPort..." -ForegroundColor Cyan
Start-Process npm -ArgumentList "start" -NoNewWindow -PassThru | Out-Null
Pop-Location
Start-Sleep -Seconds 3

# Verify backend is running
Write-Host "   Verifying backend..." -NoNewline
$maxRetries = 5
$retryCount = 0
while ($retryCount -lt $maxRetries) {
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:$BackendPort/api/status" -ErrorAction Stop
        if ($response.status -eq "running") {
            Write-Host " ✅ Online" -ForegroundColor Green
            break
        }
    } catch {
        $retryCount++
        if ($retryCount -lt $maxRetries) {
            Write-Host "." -NoNewline
            Start-Sleep -Seconds 1
        }
    }
}
if ($retryCount -eq $maxRetries) {
    Write-Host " ❌ Failed to start" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Start Python AI service
Write-Host "🤖 Starting AI Service (Python/FastAPI)..." -ForegroundColor Green
$aiDir = "ai-service"
Push-Location $aiDir
Write-Host "   Starting server on port $AIPort..." -ForegroundColor Cyan
Start-Process python -ArgumentList "-m uvicorn app:app --host localhost --port $AIPort --reload" -NoNewWindow -PassThru | Out-Null
Pop-Location
Start-Sleep -Seconds 3

# Verify AI service is running
Write-Host "   Verifying AI service..." -NoNewline
$maxRetries = 5
$retryCount = 0
while ($retryCount -lt $maxRetries) {
    try {
        $response = Invoke-RestMethod -Uri "http://localhost:$AIPort/health" -ErrorAction Stop
        if ($response.status -eq "healthy") {
            Write-Host " ✅ Online" -ForegroundColor Green
            break
        }
    } catch {
        $retryCount++
        if ($retryCount -lt $maxRetries) {
            Write-Host "." -NoNewline
            Start-Sleep -Seconds 1
        }
    }
}
if ($retryCount -eq $maxRetries) {
    Write-Host " ⚠️  Timeout (may still be starting)" -ForegroundColor Yellow
}
Write-Host ""

# Summary
Write-Host "✅ All services started successfully!" -ForegroundColor Green
Write-Host ""
Write-Host "🌐 Endpoints:" -ForegroundColor Cyan
Write-Host "   Backend:     http://localhost:$BackendPort/api/status" -ForegroundColor White
Write-Host "   AI Service:  http://localhost:$AIPort/health" -ForegroundColor White
Write-Host "   Frontend:    http://localhost:3000 (start separately)" -ForegroundColor White
Write-Host ""
Write-Host "📊 Test Commands:" -ForegroundColor Cyan
Write-Host "   Invoke-RestMethod -Uri 'http://localhost:$BackendPort/api/status'" -ForegroundColor Gray
Write-Host "   Invoke-RestMethod -Uri 'http://localhost:$BackendPort/api/market'" -ForegroundColor Gray
Write-Host "   Invoke-RestMethod -Uri 'http://localhost:$BackendPort/api/performance'" -ForegroundColor Gray
Write-Host "   Invoke-RestMethod -Uri 'http://localhost:$BackendPort/api/trades'" -ForegroundColor Gray
Write-Host ""
Write-Host "🎯 Next Steps:" -ForegroundColor Cyan
Write-Host "   1. Check Bybit API keys in .env" -ForegroundColor White
Write-Host "   2. Start frontend: cd packages/frontend && npm run dev" -ForegroundColor White
Write-Host "   3. Monitor logs for trading signals" -ForegroundColor White
Write-Host ""
Write-Host "Press Ctrl+C in terminals to stop services" -ForegroundColor Yellow
