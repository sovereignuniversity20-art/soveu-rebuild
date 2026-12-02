"""Strip four SMART Nervous-system slides down to their artwork, recolor skin, keep only those slides."""
import re, sys
from lxml import etree
ns={'a':'http://schemas.openxmlformats.org/drawingml/2006/main','p':'http://schemas.openxmlformats.org/presentationml/2006/main','r':'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}
import os
D=os.environ.get('DECK','/tmp/m2art/deck')+'/ppt'
KEEP={6:['Group 676'],27:['Group 3'],28:['Group 3'],29:['Group 3','Group 365']}
# Override per run: KEEP_JSON='{"3": ["Group 125"]}' (slide number -> art group names to keep)
if os.environ.get('KEEP_JSON'):
    import json
    KEEP={int(k):v for k,v in json.loads(os.environ['KEEP_JSON']).items()}
# args: "N:OLD=NEW,..." recolors the whole slide; "N/G:OLD=NEW,..." only the kept group with index G
RECOLOR={}
for a in sys.argv[1:]:
    k,v=a.split(':'); n,_,g=k.partition('/')
    RECOLOR.setdefault(int(n),[]).append((int(g) if g else None, dict(p.split('=') for p in v.split(','))))
for n,groups in KEEP.items():
    p=f'{D}/slides/slide{n}.xml'; t=etree.parse(p); root=t.getroot()
    root.set('showMasterSp','0')
    cSld=root.find('p:cSld',ns)
    for bg in cSld.findall('p:bg',ns): cSld.remove(bg)
    cSld.insert(0,etree.fromstring('<p:bg xmlns:p="%s" xmlns:a="%s"><p:bgPr><a:solidFill><a:srgbClr val="FFFFFF"/></a:solidFill><a:effectLst/></p:bgPr></p:bg>'%(ns['p'],ns['a'])))
    tree=root.find('.//p:cSld/p:spTree',ns)
    for ch in list(tree):
        tag=etree.QName(ch).localname
        if tag in ('nvGrpSpPr','grpSpPr'): continue
        name=ch.find('.//p:cNvPr',ns).get('name')
        if name not in groups: tree.remove(ch)
    kept=[ch for ch in tree if ch.find('.//p:cNvPr',ns) is not None and ch.find('.//p:cNvPr',ns).get('name') in groups]
    for g,mp in RECOLOR.get(n,[]):
        targets=[kept[g]] if g is not None else kept
        for el in targets:
            for c in el.iter('{%s}srgbClr'%ns['a']):
                v=c.get('val').upper()
                if v in mp: c.set('val',mp[v])
    open(p,'wb').write(etree.tostring(t,xml_declaration=True,encoding='UTF-8',standalone=True))
# keep only the four slides in the show
pres=f'{D}/presentation.xml'; rels=open(f'{D}/_rels/presentation.xml.rels').read()
rid={int(m.group(2)):m.group(1) for m in re.finditer(r'Id="(rId\d+)"[^>]*Target="slides/slide(\d+)\.xml"',rels)} or {int(m.group(1)):m.group(2) for m in re.finditer(r'Target="slides/slide(\d+)\.xml"[^>]*Id="(rId\d+)"',rels)}
keep={rid[n] for n in KEEP}
s=open(pres).read()
s=re.sub(r'<p:sldId [^>]*r:id="(rId\d+)"/>',lambda m:m.group(0) if m.group(1) in keep else '',s)
open(pres,'w').write(s); print('kept', sorted(keep), s.count('<p:sldId '))
