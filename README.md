Minimal Shop — Local Demo

How to run:

1. Open PowerShell in this folder: `c:\Users\VICTUS\Desktop\ecom-site`
2. Run a simple server:

```powershell
py -3 -m http.server 8000
# or
python -m http.server 8000
```

3. Open http://127.0.0.1:8000 in your browser.

Files:
- `index.html` — home / shop
- `cart.html` — cart view
- `checkout.html` — checkout form
- `styles.css` — site styles
- `script.js` — products and cart logic (localStorage)

Notes:
- Payment is simulated; this demo does not process real payments.
- Replace product images or tweak prices by editing `script.js`.
