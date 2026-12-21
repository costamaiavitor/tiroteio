# linhas: id|Quem|texto (fala) ; id|=|texto (interface) ; id|~|texto (nota) ; id|"|texto (escrito)
import json,sys
src,dst,cab=sys.argv[1:4]
L=['// '+cab,'export default {']
for ln in open(src,encoding='utf8'):
    ln=ln.rstrip('\n')
    if not ln.strip() or ln.startswith('#'): continue
    i,q,t=ln.split('|',2); t=t.replace('\\n','\n'); k={'=':'interface','~':'nota','"':'escrito'}.get(q)
    f=lambda s:"'"+s.replace('\\','\\\\').replace("'","\\'").replace('\n','\\n')+"'"
    L.append('  '+f(i)+': ['+(', '.join([f(k),f(t)]) if k else ', '.join([f('fala'),f(q),f(t)]))+'],')
L.append('};'); open(dst,'w',encoding='utf8',newline='\n').write('\n'.join(L)+'\n')
