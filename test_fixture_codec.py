import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parent))
import fixture_codec as codec

# Fresh artificial structure with fake IDs, not an actual character or game data dump.
XML = '''<PathOfBuilding2><Build level="1" className="Test" ascendClassName="None" mainSocketGroup="1"/><Tree activeSpec="1"><Spec id="1" nodes="2,1" treeVersion="1_0"/></Tree><Skills activeSkillSet="1"><SkillSet id="1"><Skill><Gem gemId="fixture" skillId="fixture" level="1" quality="0"/></Skill></SkillSet></Skills><Items activeItemSet="1"><Item id="1">Synthetic object</Item><ItemSet id="1"><Slot name="Weapon 1" itemId="1"/></ItemSet></Items><Config activeConfigSet="1"><ConfigSet id="1"><Input name="test" boolean="true"/></ConfigSet></Config></PathOfBuilding2>'''
class TestCodec(unittest.TestCase):
    def test_roundtrip(self):
        code=codec.encode(XML)
        self.assertNotIn('=',code)
        self.assertEqual(codec.decode(code), XML)
    def test_wrong_document(self):
        with self.assertRaises(ValueError):
            codec.parse('<Other/>')
    def test_structure(self):
        d=codec.structure(XML)
        self.assertEqual(d['allocatedNodes'],[1,2])
        self.assertEqual(d['slots']['Weapon 1'],'Synthetic object')
        self.assertEqual(d['skills'][0][0]['id'],'fixture')
        self.assertEqual(d['config'],{'test':'true'})
if __name__=='__main__': unittest.main()
