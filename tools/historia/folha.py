# junta as fotos de uma pasta numa folha só: python folha.py <pasta> <saida.png> [colunas]
import sys,glob,os
from PIL import Image,ImageDraw
d,o=sys.argv[1:3]; c=int(sys.argv[3]) if len(sys.argv)>3 else 3; F=sorted(glob.glob(d+'/*.png')); w,h=640,360
S=Image.new('RGB',(w*c,h*((len(F)+c-1)//c)))
for i,f in enumerate(F):
    S.paste(Image.open(f).convert('RGB').resize((w,h)),(i%c*w,i//c*h)); ImageDraw.Draw(S).text((i%c*w+6,i//c*h+4),os.path.basename(f),fill='yellow')
S.save(o)
