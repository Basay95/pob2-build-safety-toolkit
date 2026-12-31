"""Encode/decode real PoB2 transport; compare structural XML excluding stale cached stats."""
import base64,zlib,xml.etree.ElementTree as ET
from pathlib import Path

def encode(xml: str) -> str:
    return base64.urlsafe_b64encode(zlib.compress(xml.encode(),9)).decode().rstrip('=')

def decode(code: str) -> str:
    s=code.strip()
    return zlib.decompress(base64.urlsafe_b64decode(s+'='*(-len(s)%4))).decode()

def parse(xml):
    p=ET.fromstring(xml)
    if p.tag!='PathOfBuilding2': raise ValueError(f'not a PoB2 build: {p.tag}')
    return p

def structure(xml):
    p=parse(xml)
    b=p.find('Build');t=p.find('Tree');s=t.find(f"Spec[@id='{t.get('activeSpec','1')}']")
    if s is None: s=t.findall('Spec')[int(t.get('activeSpec','1'))-1]
    skills=p.find('Skills');items=p.find('Items');config=p.find('Config')
    gs=skills.find(f"SkillSet[@id='{skills.get('activeSkillSet','1')}']")
    its=items.find(f"ItemSet[@id='{items.get('activeItemSet','1')}']")
    cs=config.find(f"ConfigSet[@id='{config.get('activeConfigSet','1')}']")
    item_by_id={v.get('id'):v.text.strip() for v in items.findall('Item')}
    return {'level':int(b.get('level','1')),'class':b.get('className'),'ascendancy':b.get('ascendClassName'),'mainSkillGroup':int(b.get('mainSocketGroup','1')),'treeVersion':s.get('treeVersion'),'allocatedNodes':sorted(int(n) for n in s.get('nodes','').split(',') if n), 'skills':[[{'id':g.get('gemId'),'skillId':g.get('skillId'),'level':g.get('level'),'quality':g.get('quality'),'enabled':g.get('enabled','true')} for g in group.findall('Gem')] for group in gs.findall('Skill')], 'slots':{x.get('name'):item_by_id.get(x.get('itemId')) for x in its.findall('Slot') if x.get('itemId') not in ('0',None)}, 'config':{x.get('name'):next((x.get(k) for k in ('boolean','number','string') if x.get(k) is not None), None) for x in cs.findall('Input')}}

if __name__=='__main__':
    for path in Path('fixtures').glob('*.xml'):
        xml=path.read_text();code=encode(xml);assert decode(code)==xml;assert parse(xml).find('./Tree/Spec').get('treeVersion')=='1_0'
        path.with_suffix('.pob').write_text(code+'\n')
    print('PoB2 zlib/base64 roundtrip: PASS')
