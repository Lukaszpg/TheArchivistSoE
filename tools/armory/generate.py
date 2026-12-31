"""Generate static lookups. Run with SoE, Portal, classic string data and a Units palette."""
import csv, json, re, struct, sys, subprocess, tempfile
from pathlib import Path

mod, portal, classic, palette = map(Path, sys.argv[1:])
out = Path(__file__).resolve().parents[2] / 'public/armory'
source = mod / 'standard-mode/data'
def rows(name):
    with (source / f'global/excel/{name}.txt').open(encoding='latin1') as f:
        return list(csv.DictReader(f, delimiter='\t', quoting=csv.QUOTE_NONE))
def num(s):
    return int(s) if s and s.lstrip('-').isdigit() else 0
def key(s):
    return re.sub('[^a-z0-9]', '', (s or '').lower())

strings = {}
for path in [classic / f'code/d2_113_data/TBL/ENG/{n}.tbl' for n in ('string','expansionstring')] + [source/'local/LNG/ENG/patchstring.tbl']:
    buf = path.read_bytes()
    entries, size = struct.unpack_from('<HI',buf,2)
    for i in range(size):
        active, idx, _, k, v, length = struct.unpack_from('<BHIIIH',buf,21+2*entries+17*i)
        if active:
            name = buf[k:v-1].decode('latin1')
            text = buf[v:v+length-1].decode('latin1')
            strings[name] = re.sub('(?:Ã¿|ÿ)c.','',text).strip().split('\n')[-1].strip()
def label(s):
    return strings.get(s) or s
def pathmap(p):
    return {key(f.stem):f for f in sorted(p.rglob('*.png')) if 'debug' not in f.name}
art = pathmap(portal/'images/items')
dc = {key(f.stem):f for f in (mod/'assets/data/global/items').glob('*') if f.suffix.lower()=='.dc6'}
pal = palette.read_bytes()
temp = tempfile.TemporaryDirectory()
tmp = Path(temp.name)
# Decode the indexed DC6 frames into raw RGBA before atlas packing.
def frame(file,n=0):
    data = file.read_bytes()
    if n>=struct.unpack_from('<I',data,20)[0]:return None
    start, = struct.unpack_from('<I',data,24+4*n)
    flip,w,h,_,_,_,_,length=struct.unpack_from('<8I',data,start)
    image = bytearray(w*h*4)
    i = start+32
    x=y=0
    while i<start+32+length and y<h:
        run=data[i]
        i+=1
        if run==128:
            y+=1
            x=0
        elif run>128:x+=run-128
        else:
            for c in data[i:i+run]:
                pos=((y if flip else h-1-y)*w+x)*4
                image[pos:pos+4]=pal[3*c:3*c+3][::-1]+b'\xff'
                x+=1
            i+=run
    f=tmp/f'{file.stem}-{n}.pam'
    f.write_bytes(f'P7\nWIDTH {w}\nHEIGHT {h}\nDEPTH 4\nMAXVAL 255\nTUPLTYPE RGB_ALPHA\nENDHDR\n'.encode()+image)
    return f

atlas={}
def sprite(f):
    if not f:return -1
    return atlas.setdefault(f,len(atlas))
def pick(*names):
    return next((art[key(s)] for s in names if key(s) in art),None)
def custom(s):
    return frame(dc[key(s)]) if key(s) in dc else None

stats = rows('ItemStatCost')
ids = {r['Stat']:num(r['ID']) for r in stats}
data={'stats':{num(r['ID']):[r['Stat'], num(r['Save Bits']), num(r['Save Param Bits']),num(r['Save Add']),num(r['CSvBits']),num(r['descfunc']),strings.get(r['descstrpos'],''),ids.get(r['op stat1']) if r['op base']=='level' else None,num(r['op param'])] for r in stats if r['ID']}}
types = {r['Code']:r for r in rows('ItemTypes')}
bases={}
variants = dict(jew='Jewel_blue Jewel_peach Jewel_purple Jewel_red Jewel_green Jewel_white',cm1='charm1_coin charm1_disc charm1_paw',cm2='charm2_horn charm2_lantern charm2_page',cm3='charm3_eye charm3_lace charm3_monster',rin='Ring_1 Ring_2 Ring_3 Ring_4 Ring_5',amu='Amulet_1 Amulet_2 Amulet_3')
defaults={'bowq':'Arrows','xboq':'Bolts','ring':'Ring_1','amul':'Amulet_1','helm':'Helm','circ':'Circlet','tors':'Plate Mail','glov':'Gauntlets','boot':'Boots','belt':'Belt','shie':'Kite Shield','bow':'Long Bow','swor':'Long Sword','staf':'Short Staff','wand':'Wand','axe':'Axe','scep':'Scepter','pole':'Halberd','knif':'Dagger','spea':'Spear','jave':'Javelin','orb':'Eagle Orb','h2h':'Katar','h2h2':'Katar','claw':'Katar'}
for kind,table in enumerate(['Misc','Armor','Weapons']):
    items={r['code']:r for r in rows(table) if r['code']}
    for code,r in items.items():
        t=r['type']
        base=items.get(r.get('normcode'),r)
        name=strings.get(r['namestr']) or r.get('*name') or r['name']
        if code in ('cm1','cm2','cm3'):name={'cm1':'Small Charm','cm2':'Large Charm','cm3':'Grand Charm'}[code]
        f=custom(r['invfile']) or pick(name,r['name'],strings.get(base['namestr']),base['name'],defaults.get(t))
        pics=[sprite(pick(n)) for n in variants[code].split()] if code in variants else [sprite(f)]
        bases[code]=[name,num(r['invwidth']) or 1,num(r['invheight']) or 1,kind,num(r['stackable']),num(types.get(t,{}).get('Charm')),pics,num(r['gemapplytype']),num(r['levelreq']),num(r.get('2handmindam')) or num(r.get('mindam')),num(r.get('2handmaxdam')) or num(r.get('maxdam'))]
data['base']=bases
for field,table in [('unique','UniqueItems'),('sets','SetItems')]:
    entries=[]
    for r in rows(table):
        if r['index']=='Expansion':continue
        if r.get('secret')=='1' or (field=='unique' and r['index']=='Cains'):
            entries.append(None)
            continue
        name=label(r['index'])
        c=r.get('code') or r.get('item')
        icon=custom(r['invfile']) or pick(name,r['index'],{'Annihilus':'charm1u','Hellfire Torch':'charm2u',"Gheed's Fortune":'charm3u'}.get(name))
        entries.append([name,c,sprite(icon),num(r['lvl req'])])
    data[field]=entries
data['words']={''.join(r[f'Rune{i}'] for i in range(1,7)):r['Rune Name'] for r in rows('Runes') if r['complete']=='1'}
for k in ['MagicPrefix','MagicSuffix','RarePrefix','RareSuffix']:
    data[k]=[label(r.get('Name') or r.get('name') or '') for r in rows(k) if (r.get('Name') or r.get('name'))!='Expansion']
props={r['code']:r for r in rows('Properties')}
data['gems']={}
for r in rows('Gems'):
    if not r['code']:continue
    mods=[]
    for loc in ['weapon','helm','shield']:
        group=[]
        for i in range(1,4):
            stem=loc+'Mod'+str(i)
            p=props.get(r[stem+'Code'])
            if not p:continue
            for j in '1234567':
                id=ids.get(p['stat'+j],{'5':21,'6':22,'7':17}.get(p['func'+j]))
                if id is not None and p['func'+j]:
                    amount=num(r[stem+{'16':'Max','17':'Param'}.get(p['func'+j],'Min')])
                    group.append([id,0,amount])
        mods.append(group)
    data['gems'][r['code']]=mods
data['classes']=[[r['class'],num(r['LifePerVitality']),num(r['ManaPerMagic']),num(r['ToHitFactor']),num(r['StaminaPerVitality'])] for r in rows('CharStats') if r['class']!='Expansion']
desc={r['skilldesc'].lower():r for r in rows('Skilldesc')}
skills=rows('Skills')
skillIDs={r['skill'].lower():num(r['Id']) for r in skills}
data['names']={num(r['Id']):r['skill'] for r in skills if r['Id']}
data['trees']=[]
for ci,code in enumerate(['ama','sor','nec','pal','bar','dru','ass']):
    cls=data['classes'][ci][0]
    icons=pathmap(portal/'images/skills'/cls.lower())
    sheet=mod/f'assets/data/global/ui/SPELLS/{cls[:2]}Skillicon.DC6'
    tree=[]
    for r in skills:
        if r['charclass']!=code:continue
        d=desc[r['skilldesc'].lower()]
        page,row,col=[num(d[x]) for x in ('SkillPage','SkillRow','SkillColumn')]
        id=num(r['Id'])
        name=strings.get(d['str name']) if row else ''
        name='Poison Creeper' if id==222 else name or r['skill']
        data['names'][id]=name
        img=frame(sheet,num(d['IconCel'])) if sheet.exists() and row else None
        img=img or icons.get({84:'bonespear',93:'bonespirit'}.get(id)) or icons.get(key(name)) or icons.get(key(r['skill']))
        if row and not img:print('Missing icon',cls,id,name)
        tree.append([id,page,row,col,sprite(img),num(r['reqlevel']),[skillIDs[k] for j in '123' if (k:=r['reqskill'+j].lower()) in skillIDs and k]])
    data['trees'].append(tree)
    print(cls,[(s[1],data['names'][s[0]]) for s in tree if s[2]==1])
data['atlasRows']=(len(atlas)+31)//32
(out/'data.js').write_text('export default '+json.dumps(data,ensure_ascii=True,separators=(',',':'))+';\n')
subprocess.run(['montage',*map(str,atlas),'-background','none','-tile','32x','-geometry','64x112>+0+0','-gravity','center','-quality','94',str(out/'sprites.webp')],check=True)
print(len(atlas),'sprites')
