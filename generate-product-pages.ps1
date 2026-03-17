<#
Generates one HTML page per product in the current folder.
Run: .\generate-product-pages.ps1
#>

$products = @(
  @{ id='ts1'; name='Classic Tee — White'; price=24.00; img='https://picsum.photos/id/1011/800/800' }
  @{ id='ts2'; name='Classic Tee — Black'; price=24.00; img='https://picsum.photos/id/1012/800/800' }
  @{ id='hd1'; name='Cozy Hoodie — Gray'; price=48.00; img='https://picsum.photos/id/1013/800/800' }
  @{ id='hd2'; name='Cozy Hoodie — Navy'; price=48.00; img='https://picsum.photos/id/1015/800/800' }
  @{ id='ts3'; name='Pocket Tee — Olive'; price=26.00; img='https://picsum.photos/id/1016/800/800' }
  @{ id='ts4'; name='Oversized Tee — Sand'; price=28.00; img='https://picsum.photos/id/1018/800/800' }
)

function Format-Price([double]$v){
  return ('$' + '{0:N2}' -f $v)
}

foreach ($p in $products) {
  $out = @"
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width,initial-scale=1" />
  <title>$($p.name) — Minimal Shop</title>
  <link rel="stylesheet" href="styles.css">
  <script defer src="script.js"></script>
</head>
<body>
  <header class="nav-fixed">
    <div class="nav-inner">
      <a class="logo" href="index.html">Minimal Shop</a>
      <nav class="nav-links">
        <a href="index.html">Home</a>
        <a href="index.html#shop">Shop</a>
        <a href="cart.html">Cart <span id="cart-count" class="cart-count">0</span></a>
      </nav>
    </div>
  </header>

  <main class="section">
    <div class="container">
      <div class="product-detail">
        <div class="product-detail-img"><img src="$($p.img)" alt="$($p.name)"></div>
        <div class="product-detail-meta">
          <h1>$($p.name)</h1>
          <div class="price">$(Format-Price $p.price)</div>
          <p class="product-description">A high-quality, minimalist product you’ll love.</p>
          <button class="btn" onclick="addToCart('$($p.id)')">Add to cart</button>
        </div>
      </div>
    </div>
  </main>

  <footer class="footer">
    <div class="container">© <span id="year"></span> Minimal Shop</div>
  </footer>
</body>
</html>
"@

  $fileName = "product-$($p.id).html"
  $out | Set-Content -Path $fileName -Encoding UTF8
  Write-Host "Wrote $fileName"
}
