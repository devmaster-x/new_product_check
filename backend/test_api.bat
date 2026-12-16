@echo off
echo ============================================
echo Testing Product Opportunity Radar API
echo ============================================
echo.

set BASE_URL=http://localhost:8000

echo [1] Testing API root...
curl -s %BASE_URL%/
echo.
echo.

echo [2] Collecting products from Hacker News...
curl -s -X POST "%BASE_URL%/collect/hackernews?limit=5"
echo.
echo.

echo [3] Collecting products from Indie Hackers...
curl -s -X POST "%BASE_URL%/collect/indiehackers?limit=5"
echo.
echo.

echo [4] Collecting products from GitHub Trending...
curl -s -X POST "%BASE_URL%/collect/github?limit=5"
echo.
echo.

echo [5] Listing products...
curl -s "%BASE_URL%/products?limit=10"
echo.
echo.

echo [6] Getting dashboard...
curl -s "%BASE_URL%/dashboard"
echo.
echo.

echo ============================================
echo Test Complete!
echo ============================================
echo.
echo If Product Hunt collection fails, make sure:
echo - Your PRODUCT_HUNT_API_TOKEN is set in .env
echo.
echo To test Product Hunt (requires API token):
echo curl -X POST "%BASE_URL%/collect/producthunt?first=5"
echo.
pause
