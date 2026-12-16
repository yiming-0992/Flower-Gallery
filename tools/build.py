"""Pack the nine pairs of MP4s without changing their encoded data."""
import argparse
import hashlib
import base64
import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
SRC = ROOT / 'src'
CLIPS = ROOT / 'media'
SOUND = '<button class="round sound" aria-label="静音" aria-pressed="true"><svg class="on"><use href="#audio"/></svg><svg class="off"><use href="#muted"/></svg></button>'
def text(name):
    return (SRC / name).read_text(encoding='utf-8')

def probe(file):
    fields = 'stream=codec_name,width,height,duration,r_frame_rate,channels'
    result = subprocess.check_output(['ffprobe','-v','error','-show_entries',fields,'-of','json',file])
    v,a = json.loads(result)['streams']
    if (v['width'],v['height'],v['r_frame_rate'],v['codec_name'],a['codec_name'],a['channels']) != (1080,1920,'60/1','h264','aac',2):
        raise ValueError(f'Expected portrait 1080p60 H.264 + stereo AAC in {file}')
    duration = float(v['duration'])
    if abs(duration - float(a['duration'])) > .08 or duration >= 60:
        raise ValueError(f'Check duration in {file}')
    return round(duration,1)

# Media parts are inert base64 strings. No MP4 is re-encoded here.
LIMIT=12*1024*1024
PREFIX=b'document.currentScript.clip="'
END=b'";'
RAW=ROOT/'work'/'clips'

def file(i,k):
    return RAW/f'{i}-{k}.mp4'

def paths(i,k):
    return sorted(CLIPS.glob(f'{i}-{k}-??.js'))

def read_media(i,k):
    parts=[]
    for p in paths(i,k):
        data=p.read_bytes().strip()
        if not data.startswith(PREFIX) or not data.endswith(END):
            raise ValueError(f'Invalid media part {p}')
        parts.append(base64.b64decode(data[len(PREFIX):-len(END)],validate=True))
    return b''.join(parts)

def split_media(i,k,clip):
    CLIPS.mkdir(parents=True,exist_ok=True)
    old=set(paths(i,k))
    for j,start in enumerate(range(0,len(clip),LIMIT)):
        target=CLIPS/f'{i}-{k}-{j:02}.js'
        target.write_bytes(PREFIX+base64.b64encode(clip[start:start+LIMIT])+END+b'\n')
        old.discard(target)
    for stale in old:
        stale.unlink()

def build(single=False,refresh=False,extract=False):
    catalog=json.loads(text('flowers.json'))
    if len(catalog)!=9:
        raise ValueError('Expected nine flowers')
    if extract:
        RAW.mkdir(parents=True,exist_ok=True)
        if any(file(i,k).exists() for i in range(9) for k in range(2)):
            raise FileExistsError('Back up existing work/clips MP4s before extracting again')
    items=[]
    if refresh:
        for i,row in enumerate(catalog):
            row['dur']=[probe(file(i,k)) for k in range(2)]
        for i,row in enumerate(catalog):
            row['hash']=[]
            for k in range(2):
                clip=file(i,k).read_bytes()
                row['hash'].append(hashlib.sha256(clip).hexdigest())
                split_media(i,k,clip)
    for i,row in enumerate(catalog):
        if not re.fullmatch('[a-fA-F0-9]{6}',row['color']) or any(c in row['name']+row['title'] for c in '<>&'):
            raise ValueError(f'Invalid title or color for {i}')
        for k in range(2):
            video=read_media(i,k)
            if hashlib.sha256(video).hexdigest()!=row['hash'][k]:
                raise ValueError(f'Check media/{i}-{k}-*.js against src/flowers.json')
            if extract:
                file(i,k).write_bytes(video)
        item={key:row[key] for key in ('name','title','color','dur')}
        if not single:
            item['parts']=[[f'media/{p.name}' for p in paths(i,k)] for k in range(2)]
        item['icon']='data:image/webp;base64,'+base64.b64encode((SRC/f'icons/{i}.webp').read_bytes()).decode()
        items.append(item)
    if extract:
        print('Extracted 18 MP4s to work/clips')
        return
    if refresh:
        (SRC/'flowers.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf8')
    app=text('gallery.js')
    if single:
        app=app.replace('// @embedded-reader\n',text('embedded.js'))
        app=app.replace('  // @embedded-wait\n',text('ready.js'))
    else:
        reader=text('embedded.js').split('function file(')[0]+text('media.js')
        app=app.replace('// @embedded-reader',reader)
        app=app.replace('function configure(i,k){','async function configure(i,k){')
        app=app.replace('const blob=file(i,k)','const blob=await file(i,k)')
        app=app.replace('  configure(i,0)','  await configure(i,0)').replace('  configure(i,k);','  await configure(i,k);')
        app=app.replace('  // @embedded-wait\n','')
        if app.count('await configure(')!=2:
            raise ValueError('Check asynchronous video setup in gallery.js')
    html=text('gallery.html').replace('%%META%%',json.dumps(items,ensure_ascii=False))
    html=html.replace('%%SOUND%%',SOUND).replace('%%SCENE%%',text('scene.js')).replace('%%APP%%',app)
    head,tail=html.split('%%FILES%%')
    output=ROOT/('dist/index.html' if single else 'index.html')
    output.parent.mkdir(exist_ok=True)
    temp=output.with_suffix('.tmp')
    with temp.open('wb') as out:
        out.write(head.encode())
        if single:
            for i in range(9):
                for k in range(2):
                    uid=f'media-{i}-{k}'
                    out.write(f'<script type="application/octet-stream" id="{uid}">'.encode())
                    out.write(base64.b64encode(read_media(i,k)))
                    out.write(f'</script><script>document.getElementById("{uid}").dataset.ready="1"</script>\n'.encode())
        out.write(tail.encode())
    temp.replace(output)
    print(output.name,output.stat().st_size,'bytes, 18 videos verified')

if __name__=='__main__':
    parser=argparse.ArgumentParser()
    group=parser.add_mutually_exclusive_group()
    group.add_argument('--single',action='store_true',help='Embed all 18 MP4s in dist/index.html')
    group.add_argument('--extract',action='store_true',help='Extract the 18 MP4s to work/clips')
    group.add_argument('--refresh',action='store_true',help='Replace media from work/clips and regenerate index.html')
    args=parser.parse_args()
    build(args.single,args.refresh,args.extract)
