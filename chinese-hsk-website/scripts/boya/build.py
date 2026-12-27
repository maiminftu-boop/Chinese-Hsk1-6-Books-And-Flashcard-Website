"""Builds the Boya lessons shown on the site.

  python3 build.py starter-2          check every lesson
  python3 build.py starter-2 -p       also print the pinyin
  python3 build.py starter-2 -w       write source-data/boya/<book>.json

<book>-words.txt holds the word list of each lesson, <book>-unit-*.txt the
original texts, grammar notes and questions. Needs: pip install pypinyin jieba
"""
import re,json,sys,glob,os
from collections import Counter
from pypinyin import pinyin
os.chdir(os.path.dirname(os.path.abspath(__file__)))
R='../../'
# In the order of the series: words of earlier books count as known.
BOOKS={'starter-2':dict(id='boya-starter-2',name='博雅汉语 初级起步篇 II'),
       'faster-1':dict(id='boya-faster-1',name='博雅汉语 准中级加速篇 I'),
       'faster-2':dict(id='boya-faster-2',name='博雅汉语 准中级加速篇 II'),
       'sprint-1':dict(id='boya-sprint-1',name='博雅汉语 中级冲刺篇 I'),
       'sprint-2':dict(id='boya-sprint-2',name='博雅汉语 中级冲刺篇 II'),
       'flying-1':dict(id='boya-flying-1',name='博雅汉语 高级飞翔篇 I'),
       'flying-2':dict(id='boya-flying-2',name='博雅汉语 高级飞翔篇 II')}
book=sys.argv[1]
hs={l:json.load(open(R+f'source-data/hsk/hsk-{l}.json')) for l in (1,2,3,4)}
def read_words(name):
    out={};n=0
    for ln in open(f'{name}-words.txt'):
        ln=ln.strip()
        if ln.startswith('#'): n=int(ln[1:]); out[n]=[]
        elif ln: p=ln.split('|'); assert len(p)==4,ln; out[n].append(p)
    return out
WORDS=read_words(book)
EARLIER=[w for b in list(BOOKS)[:list(BOOKS).index(book)] for ws in read_words(b).values() for w in ws]
W={n:[w[0] for w in v] for n,v in WORDS.items()}
NAME={'林然':'Lín Rán','许安':'Xǔ Ān','许宁':'Xǔ Níng','马克':'Mǎkè','安娜':'Ānnà','何静':'Hé Jìng','高明':'Gāo Míng','方华':'Fāng Huá','乐乐':'Lèle','天天':'Tiāntiān','小天':'Xiǎo Tiān','服务员':'Fúwùyuán','司机':'Sījī','陈老师':'Chén lǎoshī','同学':'Tóngxué','老张':'Lǎo Zhāng','赵阳':'Zhào Yáng','李梅':'Lǐ Méi','饲养员':'Sìyǎngyuán','妈妈':'Māma','许爸爸':'Xǔ bàba','许妈妈':'Xǔ māma','大家':'Dàjiā','小王':'Xiǎo Wáng','短文':'Duǎnwén','警察':'Jǐngchá','工作人员':'Gōngzuò rényuán','工人':'Gōngrén','画家':'Huàjiā','老师':'Lǎoshī','房东':'Fángdōng','路人':'Lùrén','李阿姨':'Lǐ āyí','经理':'Jīnglǐ','护士':'Hùshi','售货员':'Shòuhuòyuán','广播员':'Guǎngbōyuán','记者':'Jìzhě','孔子':'Kǒngzǐ'}
PY={}
for l in (1,2,3,4):
    for w in hs[l]:
        if len(w['hanzi'])>1 and re.fullmatch('[\u4e00-\u9fff]+',w['hanzi']): PY.setdefault(w['hanzi'],w['pinyin'])
for v in [EARLIER,*WORDS.values()]:
    for h,p,_,_ in v:
        if len(h)>1: PY[h]=p
OV=dict(x.split('=') for x in open('ov.txt').read().split('\n') if '=' in x)
def tone(s):
    for i,g in enumerate(['āēīōūǖ','áéíóúǘ','ǎěǐǒǔǚ','àèìòùǜ'],1):
        if any(c in g for c in s.lower()): return i
    return 0
CN='零一二三四五六七八九十百千万两半几'
PROPER={'林然','许安','许宁','马克','安娜','何静','高明','方华','乐乐','小天','老张','小王','陈老师','李阿姨','赵阳','李梅'}
SINGLE={}
for x in open('single.txt').read().split(): k,v=x.split('='); SINGLE[k]=v
D={k:v.split(';')[0].split('/')[0].strip() for k,v in PY.items()}
D={k:v.replace(' ','') for k,v in D.items()}
D.update({h:p for v in WORDS.values() for h,p,_,_ in v if ' ' in p} if book.startswith(('sprint','flying')) else {}); D.update(OV); D.update({k:NAME[k] for k in PROPER})
MX=max(map(len,D))
NOUN=set(open('noun.txt').read().split())
def seg(t):
    o=[];i=0
    while i<len(t):
        for n in range(min(MX,len(t)-i),1,-1):
            if t[i:i+n] in D: break
        else: n=1
        o.append(t[i:i+n]); i+=n
    return o
def first(tok):
    return pinyin(tok)[0][0] if tok not in D else re.match(r"[^\s]+",D[tok])[0]
def py(s):
    toks=[]
    for part in re.split(r'([\u4e00-\u9fff]+(?:\{[^}]*\})?)',s):
        m=re.fullmatch(r'([\u4e00-\u9fff]+)\{([^}]*)\}',part)
        if m: toks+=[(x,None) for x in seg(m[1][:-1])]+[(m[1][-1],m[2])]
        elif re.fullmatch('[\u4e00-\u9fff]+',part): toks+=[(x,None) for x in seg(part)]
        elif part: toks.append((part,part))
    out=[];C=lambda i:0<=i<len(toks) and re.match('[\u4e00-\u9fff]',toks[i][0])
    for i,(t,p) in enumerate(toks):
        glue=False
        if p is None:
            if t in D: p=D[t]
            elif t=='不':
                if C(i+1) and i and toks[i-1][0][0]==toks[i+1][0][0]: p='bu'
                else: p='bú' if C(i+1) and tone(first(toks[i+1][0]) if toks[i+1][1] is None else toks[i+1][1])==4 else 'bù'
            elif t=='一':
                nx=toks[i+1][0] if C(i+1) else ''
                if i and nx and toks[i-1][0]==nx and not(i>1 and toks[i-2][0]=='一'): p='yi'
                elif not nx or nx[0] in CN or (i and toks[i-1][0][-1] in CN+'第') or nx[0] in '月号': p='yī'
                elif nx=='个' : p='yí'
                elif nx=='点': p='yī'
                else: p='yí' if tone(toks[i+1][1] or (SINGLE.get(nx) or first(nx)))==4 else 'yì'
            elif t=='上' and i and toks[i-1][0] in NOUN: p='shang'
            elif t in SINGLE: p=SINGLE[t]
            else: p=pinyin(t)[0][0]
            if t in '着过' and p in('zhe','guo') and i: glue=True
            if t=='了' and C(i+1) and toks[i+1][0] not in ('吗','吧','呢','啊'): glue=True
        out.append((p,glue))
    r=''
    for p,g in out: r+=('' if g else ' ')+p
    r=re.sub(r'\s*([，。？！：、；”）])\s*',r'\1 ',r); r=re.sub(r'\s*([“（])\s*',r' \1',r)
    r=re.sub(r'\s*……\s*','… ',r)
    r=r.translate(str.maketrans('，。？！：、；（）',',.?!:,;()'))
    r=re.sub(r'\s+([,.?!:;”)])',r'\1',r); r=re.sub(r'\s+',' ',r).strip()
    r=re.sub(r'《\s*(.)',lambda m:'《'+m[1].upper(),r); r=re.sub(r'\s+》','》',r); r=re.sub(r'\b([AB]: )(.)',lambda m:m[1]+m[2].upper(),r)
    r=re.sub(r'\bdì (yī|èr|sān|sì|wǔ|liù|qī|bā|jiǔ|shí)\b',r'dì-\1',r)
    r=re.sub(r'(^|[.?!…] |: “|^“|[.?!…]”? “)([a-zāáǎàēéěèīíǐìōóǒòǹ])',lambda m:m[1]+m[2].upper(),r)
    r=re.sub(r'\s*‘\s*',' ‘',r); r=re.sub(r'\s*’(\s+|(?=[,.!?”]))',r'’\1',r)
    r=re.sub(r'([.?!]’ )([a-zāáǎàēéěèīíǐìōóǒò])',lambda m:m[1]+m[2].upper(),r); r=re.sub(r'(\w) ’',r'\1’',r); r=r.replace('“ ‘','“‘')
    r=re.sub(r'(?<=\w)… (Zài|Wǒ|Zhè) ',lambda m:'… '+m[1].lower()+' ',r)
    # A new sentence after a quotation starts with a capital, a tag such as “… he said” does not.
    r=re.sub(r'([.?!…]” )(\w)(?!\w* ?(?:\w+ )?(?:shuō wán|wèn))',lambda m:m[1]+m[2].upper(),r)
    r=re.sub(r'(: ‘)(\w)',lambda m:m[1]+m[2].upper(),r).replace('“shíyī”','“Shí-Yī”')
    r=r.replace(' · ','·')
    return r
clean=lambda s:re.sub(r'\{[^}]*\}','',s)
def parse(f):
    L=None
    for ln in open(f):
        ln=ln.rstrip('\n')
        if not ln: continue
        k,b=(ln[0],ln[2:].split('|')) if ln[0] in '#@!-?' else ('',ln.split('|'))
        if k=='#': L=dict(n=int(b[0]),zh=b[1],en=b[2],page=int(b[3]),sc=[],g=[],q=[]); yield L
        elif k=='@': L['sc'].append(dict(zh=b[0],en=b[1],lines=[]))
        elif k=='!': assert len(b)==4,ln; L['g'].append(dict(point=b[0],bookPage=int(b[1]),pattern=b[2],explanation=b[3],examples=[]))
        elif k=='-': assert len(b)==2,ln; L['g'][-1]['examples'].append(dict(hanzi=clean(b[0]),pinyin=py(b[0]),en=b[1]))
        elif k=='?':
            assert len(b)==6,(len(b),ln); L['q'].append(b)
        else: assert len(b)==3 and b[0] in NAME,ln; L['sc'][-1]['lines'].append(b)

def sentences(text,ends):
    """Cuts a paragraph into sentences. A quotation that holds several
    sentences is closed and opened again, so no piece has a loose quote."""
    out=[];cur='';inq=False;nested=False;i=0
    while i<len(text):
        c=text[i];cur+=c;i+=1
        if c=='“': inq=True
        elif c=='”':
            inq=False
        elif c=='‘': nested=True
        elif c=='’' and not (i<len(text) and text[i].isascii() and text[i].isalpha() and i>1 and text[i-2].isalpha()): nested=False
        if nested: continue
        rest=text[i:]
        if c in ends and rest and rest[0] not in ends+'”’…':
            if c=='.' and rest[0].isdigit(): continue
            out.append(cur+('”\u2060' if inq else '')); cur='\u2060“' if inq else ''
            i+=len(rest)-len(rest.lstrip())
        elif c=='”' and len(cur)>1 and cur[-2] in ends and rest:
            out.append(cur); cur=''
            i+=len(rest)-len(rest.lstrip())
    if cur.strip(): out.append(cur)
    return [x.strip() for x in out]
# Paragraphs where a Chinese and an English sentence do not match one to one:
# how many pieces of each language belong together.
GROUPS={}
for ln in open('sentence-groups.txt'):
    if ln.strip() and ln[0]!='#':
        k,a,b=ln.strip().split('|'); GROUPS[k]=[[int(x) for x in g.split()] for g in (a,b)]
def join(parts,sep):
    return re.sub('”\u2060 ?\u2060“',sep,sep.join(parts))
def group(parts,sizes,sep):
    assert sum(sizes)==len(parts),(parts,sizes)
    out=[]
    for n in sizes: out.append(join(parts[:n],sep)); parts=parts[n:]
    return out
def split_line(line):
    who,zh,en=line; bad=None
    a=sentences(zh,'。？！');b=sentences(en,'.?!')
    if len(a)==1: return [line],None
    key=next((k for k in GROUPS if zh.startswith(k)),None)
    if key: a=group(a,GROUPS[key][0],''); b=group(b,GROUPS[key][1],' ')
    if len(a)!=len(b): return [line],(a,b)
    # Very short pieces such as “咦！” stay with the sentence next to them.
    i=0
    while i<len(a) and len(a)>1:
        if len(re.findall('[\u4e00-\u9fff]',clean(a[i])))<4:
            k=i if i+1<len(a) else i-1
            a[k:k+2]=[join(a[k:k+2],'')]; b[k:k+2]=[join(b[k:k+2],' ')]; i=k
        else: i+=1
    return [[who,z.replace('\u2060',''),e.replace('\u2060','')] for z,e in zip(a,b)],None
def plain(g): return {x for x in re.findall('[a-z]+',g.lower()) if x not in ('to','a','the','of','be','for','and','word','measure','someone','something','s')}
if __name__=='__main__':
    show='-p' in sys.argv; write='-w' in sys.argv
    ok=set(open('ok.txt').read().split()) if os.path.exists('ok.txt') else set()
    lv={x['hanzi'] for l in ((1,2,3,4) if EARLIER else (1,2,3)) for x in hs[l]}|{w[0] for w in EARLIER}|set(NAME)|ok
    # Words that HSK teaches with the same reading and meaning keep their HSK
    # identity, so a word learned in one book also counts in the other.
    count=Counter();words=[];lessons=[];seen=[]
    norm=lambda t:re.sub(r"[\s’'·-]",'',t.lower())
    def identify(h,p,en):
        twin=next((x for l in hs for x in hs[l] if x['hanzi']==h and norm(p) in [norm(y) for y in re.split('[/;,]',x['pinyin'])] and plain(en)&plain(x['meaning']['en'])),None)
        return dict(id=twin['id'],level=twin.get('hskLevel') or twin['level']) if twin else None
    # Earlier Boya books: the same word in the same meaning is the same card.
    for h,p,pos,en in EARLIER:
        count[h]+=1; seen.append((h,norm(p),plain(en),dict(id=h if count[h]==1 else f'{h}-{count[h]}',level='boya')))
    for n,ws in WORDS.items():
        for h,p,pos,en in ws:
            old=next((x[3] for x in seen if x[0]==h and x[1]==norm(p) and x[2]&plain(en)),None)
            if not old: count[h]+=1
            w=identify(h,p,en) or old or dict(id=h if count[h]==1 else f'{h}-{count[h]}',level='boya')
            words.append(dict(**w,lesson=n,hanzi=h,pinyin=p,partOfSpeech=pos,meaning=dict(en=en)))
    print('words',len(words),'shared with HSK',sum(w['level']!='boya' for w in words))
    if show: print('  own:',' '.join(w['hanzi'] for w in words if w['level']=='boya'))
    for f in sorted(glob.glob(f'{book}-unit-*.txt'),key=lambda f:int(re.findall(r'\d+',f)[-1])):
        for L in list(parse(f)):
            n=L['n']
            for sc in L['sc']:
                new=[]
                for line in sc['lines']:
                    if line[0]!='短文': new.append(line); continue
                    parts,bad=split_line(line); new+=parts
                    if bad: print('  split by hand',n,bad)
                sc['lines']=new
            T='\n'.join(clean(x[1]) for s in L['sc'] for x in s['lines'])
            miss=[w for w in W[n] if w not in T]
            known=lv|{w for l in W if l<=n for w in W[l]}
            Tq='\n'.join([b[1]+' '+' '.join(b[2:5]) for b in L['q']]+[e['hanzi'] for g in L['g'] for e in g['examples']])
            def left(t):
                t=re.sub('[^\u4e00-\u9fff]',' ',clean(t))
                for h in sorted(known,key=len,reverse=True): t=t.replace(h,' ')
                return sorted(set(t.split()))
            print(f'L{n}: scenes {[len(s["lines"]) for s in L["sc"]]} gram {len(L["g"])} q {len(L["q"])} MISSING {miss} OUT {left(T)} OUTQ {left(Tq)}')
            qs=[]
            for i,b in enumerate(L['q']):
                sec=b[0].strip(); o=[clean(x) for x in b[2:5]]; assert sum(x.endswith('*') for x in o)==1,b
                ans=[x for x in o if x.endswith('*')][0][:-1]; o=[x.rstrip('*') for x in o]; assert len(set(o))==3,b
                rest=[x for x in o if x!=ans]; pos=(i*2+n+i//3)%3; rest.insert(pos,ans)
                qs.append(dict(section={'t':'text','w':'words','g':'grammar'}[sec[0]],sceneId=sec[1] if sec[0]=='t' else None,question=clean(b[1]),options=rest,explanation=b[5],id=f'{BOOKS[book]["id"]}-{n}-{i+1}',answerIndex=pos))
            dlg=[]
            for i,s in enumerate(L['sc'],1):
                for j,x in enumerate(s['lines'],1):
                    p=py(x[1]); h=clean(x[1]); dlg.append(dict(id=f'{n}-{i}-{j}',sceneId=str(i),role=f'{x[0]} ({NAME[x[0]]})',hanzi=h,pinyin=p,translation=dict(en=x[2]),audio=None))
                    assert not re.search('[\u4e00-\u9fff{}|]',p),p
                    if show: print('  ',p)
            if show:
                for g in L['g']:
                    for e in g['examples']: print('  *',e['pinyin'])
            lessons.append(dict(id=f'{BOOKS[book]["id"]}-lesson-{n}',unitId=n,status='ready',title=dict(zh=L['zh'],en=L['en']),textbook=dict(name=BOOKS[book]['name'],lesson=n,page=L['page']),scenes=[dict(id=str(i),title=dict(zh=s['zh'],en=s['en'])) for i,s in enumerate(L['sc'],1)],dialogue=dlg,grammarNotes=L['g'],comprehensionQuestions=qs))
    if write:
        done={l['unitId'] for l in lessons}
        os.makedirs(R+'source-data/boya',exist_ok=True)
        json.dump(dict(authoringNote='Original texts and exercises. Lesson titles, order, word lists and grammar points follow Boya Chinese, second edition (Peking University Press).',words=[w for w in words if w['lesson'] in done],lessons=lessons),open(R+f'source-data/boya/{BOOKS[book]["id"]}.json','w'),ensure_ascii=False,indent=1)
        print('wrote',len(lessons),'lessons')
