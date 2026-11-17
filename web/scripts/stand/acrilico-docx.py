"""Word del acrílico: una hoja carta horizontal con la cara de arriba girada 180° y la de abajo normal.
Uso: python3 acrilico-docx.py salida.docx arriba.png abajo.png ancho_cm alto_cm"""
import sys
from docx import Document
from docx.shared import Cm, Pt
from docx.enum.section import WD_ORIENT
out, arriba, abajo, w, h = sys.argv[1], sys.argv[2], sys.argv[3], float(sys.argv[4]), float(sys.argv[5])
d = Document()
s = d.sections[0]
s.orientation = WD_ORIENT.LANDSCAPE
s.page_width, s.page_height = Cm(27.94), Cm(21.59)
m = (21.59 - 2 * h) / 2
s.top_margin, s.bottom_margin = Cm(m), Cm(0.1)
s.left_margin = s.right_margin = Cm(0.02)
s.header_distance = s.footer_distance = Cm(0)
st = d.styles['Normal']; st.paragraph_format.space_before = st.paragraph_format.space_after = Pt(0); st.paragraph_format.line_spacing = 1
for img in (arriba, abajo):
    p = d.add_paragraph()
    p.paragraph_format.space_before = p.paragraph_format.space_after = Pt(0)
    p.add_run().add_picture(img, width=Cm(w), height=Cm(h))
d.core_properties.title = 'Acrílico Next Legal (doblar por la mitad)'
d.save(out)
