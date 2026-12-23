import sys,subprocess,copy
import xml.etree.ElementTree as E
from PIL import Image
A='/home/user/historias-para-no-dormir/pipeline/assets/117/'
E.register_namespace('','http://www.w3.org/2000/svg')
def mk(out,src,rm=(),mv={},vb=None,bright=1,only=None):
    r=E.parse(A+src+'.svg').getroot()
    for p in list(r.iter()):
        for c in list(p):
            if c.get('id') in rm:p.remove(c)
    if only:
        for c in list(r):
            if not c.tag.endswith('defs') and c.get('id') not in only:r.remove(c)
    for e in r.iter():
        if e.get('id') in mv:e.set('transform',mv[e.get('id')]+' '+(e.get('transform')or''))
    if vb:r.set('viewBox',vb)
    r.set('width','720');r.set('height','1280')
    open(out+'.html','w').write('<body style="margin:0;background:%s"><div style="filter:brightness(%s)">'%('transparent' if only else '#000',bright)+E.tostring(r,encoding='unicode')+'</div>')
    subprocess.run(['google-chrome','--headless','--no-sandbox','--hide-scrollbars','--default-background-color=00000000','--window-size=720,1280','--screenshot='+out+'.png',out+'.html'],capture_output=True,timeout=60)
W2=('widower','widower-chair');D=('daughter','daughter-shadow')
mk('A_full','MA',bright=1.5)
mk('A_viudo','MA',rm=D,bright=1.5)
mk('A_hija','MA',rm=('widower',),bright=1.5)
mk('A_vacia','MA',rm=('widower',)+D,bright=1.5)
mk('B_mesa','MB',rm=('char-widower','char-daughter'),bright=1.8)
mk('B_platos','MB',rm=('char-widower','char-daughter'),vb='30 560 340 604',bright=1.8)
mk('B_hijaCU','MB',rm=('char-widower',),vb='390 230 281 500',bright=1.8)
mk('B_alza','MB',mv={'plate-widower':'translate(20,-90)','widower-hand':'translate(-40,-10)'},vb='60 480 380 676',bright=1.8)
mk('C_solo','MC',rm=('character_daughter',))
mk('C_hija','MC',rm=('widower_main',),vb='380 280 250 444',bright=1.6)
mk('L_hija','MA',only=('daughter',))
