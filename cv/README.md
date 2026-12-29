# CV

Editable source for the CV served at `/kazeem-abubakri-cv.pdf`.

- `cv.html` — the CV. Brand fonts are pulled from `../app/fonts`.
- Regenerate the PDF after editing:

```
pip install weasyprint
python3 -c "from weasyprint import HTML; HTML('cv.html', base_url='.').write_pdf('kazeem-abubakri-cv.pdf')"
cp kazeem-abubakri-cv.pdf ../public/kazeem-abubakri-cv.pdf
```
