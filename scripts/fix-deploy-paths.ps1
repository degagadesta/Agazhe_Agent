$ErrorActionPreference = 'Stop'

$root = 'c:\Users\hp\OneDrive\Desktop\4th Material\Agazhe_Agent\Agazhe_Agent'
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)

function Read-Text([string]$path) {
    [System.IO.File]::ReadAllText($path, [System.Text.Encoding]::UTF8)
}

function Write-Text([string]$path, [string]$content) {
    [System.IO.File]::WriteAllText($path, $content, $utf8NoBom)
}

# --- 1. Rewrite product image paths to the bundled public/images files ---
# Each product object contains "id: N," before its "image:" field, so a lazy
# regex per object can map every image to /images/product-N.webp.
$imagePattern = '(?s)(id:\s*(\d+),.*?image:\s*)"[^"]*"'
$imageEvaluator = {
    param($m)
    $m.Groups[1].Value + '"/images/product-' + $m.Groups[2].Value + '.webp"'
}

foreach ($rel in @('frontend\src\data\mockData.js', 'backend\src\data\products.js')) {
    $path = Join-Path $root $rel
    $text = Read-Text $path
    $matchesFound = [regex]::Matches($text, $imagePattern).Count
    $newText = [regex]::Replace($text, $imagePattern, $imageEvaluator)
    Write-Text $path $newText
    Write-Output "$rel : rewrote $matchesFound image paths"
}

# --- 2. Fix helpers in mockData.js that reference an undefined `products` binding ---
$mockPath = Join-Path $root 'frontend\src\data\mockData.js'
$text = Read-Text $mockPath
$text = $text.Replace('return products.find(', 'return mockProducts.find(')
$text = $text.Replace('return products.filter(', 'return mockProducts.filter(')
Write-Text $mockPath $text

# --- 3. Replace hardcoded localhost API URLs in voice components ---
$BT = [string][char]96  # backtick
$importLine = "import { API_BASE } from '../services/api';"

foreach ($rel in @('frontend\src\components\VoicePanelSimple.jsx', 'frontend\src\components\GeminiVoiceAssistant.jsx')) {
    $path = Join-Path $root $rel
    $text = Read-Text $path

    # Plain single-quoted literals -> template literals using API_BASE
    $text = $text.Replace("'http://localhost:5000/api/products'", $BT + '${API_BASE}/products' + $BT)
    $text = $text.Replace("'http://localhost:5000/api/gemini/key'", $BT + '${API_BASE}/gemini/key' + $BT)
    $text = $text.Replace("'http://localhost:5000/api/translate'", $BT + '${API_BASE}/translate' + $BT)

    # Remaining occurrences live inside template literals; interpolate directly
    $text = $text.Replace('http://localhost:5000/api', '${API_BASE}')

    # Import the shared base URL constant
    if ($text -notmatch [regex]::Escape("import { API_BASE } from '../services/api';")) {
        $text = $text.Replace("from 'lucide-react';", ("from 'lucide-react';" + "`n" + $importLine))
    }

    Write-Text $path $text
    Write-Output "$rel : localhost URLs replaced with API_BASE"
}

Write-Output 'Done.'
