import io,os,re,sys,json
ROOT='/home/user/traka/public/propuestas'
V='/tmp/claude-0/s/838939408310/scratchpad/v2'
RUBRO={
 'criba':'obra','dobra':'obra','grupo-teccsa':'obra','vivelo':'obra',
 'autoelevadores-mar-del-plata':'taller','motorvial':'taller',
 'munich-aberturas':'catalogo','politec':'catalogo','toldos-benz':'catalogo',
 'lonera-hispano':'catalogo','pilas-hermanos':'catalogo','ermar':'catalogo',
 'biodental-la-plata':'consultorio','odontologia-luro':'consultorio',
 'cto-tandil':'consultorio','kinesiologia-fs':'consultorio',
 'brocal-seguridad':'vigilancia','cp-seguridad':'vigilancia','electro-alarmas':'vigilancia',
 'aracor':'protocolo','baylac':'protocolo','efmarco':'protocolo',
 'ia-ingenieria-acustica':'protocolo','sys-connecting':'protocolo',
 'byr-estudio-contable':'estudio','jl-consultoria':'estudio','sad-dermatologia':'estudio',
 'jardin-freud':'calido','panacity':'calido',
}
core=io.open(V+'/core.css',encoding='utf-8').read()
resp=io.open(V+'/resp.css',encoding='utf-8').read()
motion=io.open(V+'/motion.js',encoding='utf-8').read()
raw=io.open(V+'/skins.css',encoding='utf-8').read()
# partir las pieles
parts=re.split(r'/\* --- ([A-ZÁÉÍÓÚ]+):.*?--- \*/',raw)
head=parts[0]
SKIN={}
for i in range(1,len(parts),2):
    SKIN[parts[i].lower()]=parts[i+1]
# la cola compartida (heros claros + media queries) queda pegada a la ultima piel
last=list(SKIN)[-1]
m=re.search(r'\n/\* heros claros',SKIN[last])
TAIL=SKIN[last][m.start():]
SKIN[last]=SKIN[last][:m.start()]
DEF=''':root{--r:14px;--rb:999px;--pad:clamp(58px,7.4vw,112px);--max:1200px;
--h1:clamp(2.5rem,6.6vw,5.2rem);--h2:clamp(1.9rem,3.9vw,3rem);
--sh:0 1px 2px rgb(16 20 26/.045);--sh2:0 18px 44px -18px rgb(16 20 26/.26);
--night:#12161C;--band:color-mix(in srgb,var(--brand) 4%,var(--bg));
--scrim:linear-gradient(180deg,rgb(14 17 22/.6) 0%,rgb(14 17 22/.14) 34%,rgb(14 17 22/.6) 72%,rgb(14 17 22/.93) 100%);
--eo:cubic-bezier(.23,1,.32,1)}
'''
def build(slug):
    p=os.path.join(ROOT,slug,'index.html')
    s=io.open(p,encoding='utf-8').read()
    rub=RUBRO[slug]
    blocks=[m for m in re.finditer(r'<style[^>]*>(.*?)</style>',s,re.S)]
    assert len(blocks)==2,(slug,len(blocks))
    old=blocks[0].group(1)
    com=re.match(r'\s*(/\*.*?\*/)',old,re.S)
    com=com.group(1) if com else ''
    root=re.search(r'(:root\{.*?\})',old,re.S)
    assert root,slug
    css='\n'.join([com,root.group(1),DEF,core,SKIN[rub],TAIL,resp])
    s=s[:blocks[0].start(1)]+css+s[blocks[0].end(1):]
    # rubro en el body
    s=re.sub(r'<body class="([^"]*)"',lambda m:'<body data-rubro="%s" class="%s"'%(rub,m.group(1)),s,count=1)
    assert 'data-rubro' in s,slug
    # script de movimiento
    i=s.find('// Movimiento (solo puntero fino')
    j=s.find('})();',i)
    assert i>0 and j>i,slug
    s=s[:i]+motion+'\n'+s[j:]
    io.open(p,'w',encoding='utf-8').write(s)
    return len(s)

if __name__=='__main__':
    tg=sys.argv[1:] or sorted(RUBRO)
    for sl in tg:
        print(sl, RUBRO[sl], build(sl))
