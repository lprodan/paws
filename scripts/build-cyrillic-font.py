"""Builds src/fonts/paws-cyrillic-*.woff2: Ukrainian letters to match Fredoka, which has no Cyrillic.

Letters both alphabets share come from Fredoka itself, the rest is drawn to its measurements.
Needs: pip install fonttools brotli shapely, and static Fredoka files saved as dl/f400.ttf, dl/f500.ttf, dl/f600.ttf
Fredoka and this font are under the SIL Open Font License, see src/fonts/OFL.txt
"""
import math,sys
from fontTools.ttLib import TTFont
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon,LineString,box
from shapely.ops import unary_union
from shapely import affinity as A
from shapely.geometry.polygon import orient

def flat(f,ch):
    gs=f.getGlyphSet();n=f.getBestCmap()[ord(ch)];p=DecomposingRecordingPen(gs);gs[n].draw(p)
    cs=[];cur=[]
    for op,a in p.value:
        if op=='moveTo':cur=[a[0]]
        elif op=='lineTo':cur.append(a[0])
        elif op=='qCurveTo':
            pts=list(a)
            if pts[-1] is None:raise Exception
            p0=cur[-1];off=pts[:-1];end=pts[-1]
            for i,c in enumerate(off):
                e=end if i==len(off)-1 else ((c[0]+off[i+1][0])/2,(c[1]+off[i+1][1])/2)
                for k in range(1,9):
                    t=k/8;cur.append(((1-t)**2*p0[0]+2*t*(1-t)*c[0]+t*t*e[0],(1-t)**2*p0[1]+2*t*(1-t)*c[1]+t*t*e[1]))
                p0=e
        elif op in('closePath','endPath'):cs.append(cur)
    area=lambda c:sum(c[i-1][0]*c[i][1]-c[i][0]*c[i-1][1] for i in range(len(c)))
    big=unary_union([Polygon(c).buffer(0) for c in cs if area(c)<0])
    hol=[Polygon(c).buffer(0) for c in cs if area(c)>0]
    return big.difference(unary_union(hol)) if hol else big

def make(w):
    F=TTFont(f'dl/f{w}.ttf');G={}
    adv=lambda ch:F['hmtx'][F.getBestCmap()[ord(ch)]][0]
    def meas(ch,y=None,x=None):
        s=flat(F,ch);l=LineString([(-500,y),(1500,y)]) if y is not None else LineString([(x,-500),(x,1500)])
        i=s.intersection(l);i=[i] if i.geom_type=='LineString' else list(i.geoms);b=i[0].bounds
        return b[2]-b[0] if y is not None else b[3]-b[1]
    TV=meas('H',y=150);TH=meas('H',x=sum(flat(F,'H').bounds[::2])/2);tv=meas('n',y=100);th=meas('z',x=sum(flat(F,'z').bounds[::2])/2)
    b0=flat(F,'H').bounds[1];capT=flat(F,'H').bounds[3];xT=flat(F,'z').bounds[3];desc=flat(F,'p').bounds[1]
    sbn=flat(F,'n').bounds[0];sbH=flat(F,'H').bounds[0]
    th=min(th,tv*.9)
    print(w,'cap',TV,TH,'low',tv,th,b0,xT,capT,desc)
    def copy(cy,la,flip=False,extra=None):
        s=flat(F,la);W=adv(la)
        if flip:s=A.scale(s,-1,1,origin=(W/2,0))
        if extra is not None:s=unary_union([s,extra])
        G[cy]=(s,W)
    for cy,la in zip('аеорсхуіїАВЕІКМНОРСТХЇЗ','aeopcxyiïABEIKMHOPCTXÏ3'):copy(cy,la)
    for c in 'їЇ': # the two dots are wider than the letter: keep them off the neighbours
        g,_=G[c];x0,_,x1,_=g.bounds;G[c]=(A.translate(g,18-x0,0),round(x1-x0+36))
    copy('И','N',True);copy('Я','R',True)
    for low in(True,False):
        v,h=(tv,th) if low else(TV,TH);B=b0;T=xT if low else capT;Hh=T-B;sb=sbn if low else sbH
        k=1 if low else 1
        d=(v+h)/2*.98
        V=lambda x,y0=None,y1=None:box(x,B if y0 is None else y0,x+v,T if y1 is None else y1)
        HB=lambda x0,x1,y:box(x0,y,x1,y+h)
        L=lambda *p,t=None:LineString(p).buffer((t or d)/2,cap_style='flat',join_style='mitre')
        def ell(x0,y0,x1,y1,n=96):return Polygon([((x0+x1)/2+(x1-x0)/2*math.cos(2*math.pi*i/n),(y0+y1)/2+(y1-y0)/2*math.sin(2*math.pi*i/n)) for i in range(n)])
        def ring(x0,y0,x1,y1):return ell(x0,y0,x1,y1).difference(ell(x0+v,y0+h*1.04,x1-v,y1-h*1.04))
        def bowl(x0,x1,y0,y1):
            def half(a,b,c,e):
                r=min((e-c)/2*1.05,(b-a)*.72);return unary_union([box(a,c,b-r,e),ell(b-2*r,c,b,e).intersection(box(b-r,c,b,e))])
            return half(x0,x1,y0,y1).difference(half(x0+v*.5,x1-v,y0+h,y1-h))
        R=.36*v
        def put(ch,s,wd,l=1,r=1,rnd=True):
            s=unary_union(s) if isinstance(s,list) else s
            if rnd:
                clip=s.buffer(-R,quad_segs=12).buffer(R,quad_segs=12)
                s=clip.buffer(2).buffer(-2).intersection(s.buffer(1))
            x=s.bounds;s=A.translate(s,sb*l-x[0],0);G[ch if low else ch.upper()]=(s,round(x[2]-x[0]+sb*l+sb*r))
        n=430 if low else 545   # width of a two-stem letter
        n+=(v-93)*.55 if low else (v-110)*.55
        mid=(B+T)/2-h/2
        if low:
            put('н',[V(0),V(n-v),HB(0,n,mid)],n)
            put('т',[HB(0,n*.96,T-h),V(n*.48-v/2)],n,.45,.45)
            m=n*1.24;put('м',[V(0),V(m-v),L((v*.55,T-d*.35),(m/2,B+Hh*.27),(m-v*.55,T-d*.35)).intersection(box(0,B,m,T))],m)
            put('и',[V(0),V(n-v),L((v*.5,B+d*.42),(n-v*.5,T-d*.42)).intersection(box(0,B,n,T))],n)
            put('к',[V(0),L((v*.6,B+Hh*.44),(n*.87,T-v*.2)).intersection(box(0,B-9,n*1.2,T+6)),L((n*.36,B+Hh*.56),(n*.9,B+v*.18)).intersection(box(0,B-6,n*1.2,T))],n,1,.45)
            bw=n*.95;put('в',[V(0),bowl(0,bw*.93,mid,T),bowl(0,bw,B,mid+h)],bw,1,.75)
            m=n*.98;put('я',[V(m-v),A.scale(bowl(0,m,B+Hh*.36,T),-1,1,origin=(m/2,0)),L((m*.62,B+Hh*.46),(v*.45,B+v*.15)).intersection(box(-60,B-6,m,T))],m,.5,1)
        # й/Й breve
        base,wd=G['и' if low else 'И'];cx=(base.bounds[0]+base.bounds[2])/2;by=T+(95 if low else 85)
        br=[(cx+105*math.cos(a),by+70+75*math.sin(a)) for a in [math.pi+i*math.pi/24 for i in range(25)]]
        bv=LineString(br).buffer(h*.40,cap_style='flat');r2=h*.26;bv=bv.buffer(-r2).buffer(r2)
        G['й' if low else 'Й']=(unary_union([base,bv]),wd)
        g=n*.80
        put('г',[V(0),HB(0,g,T-h)],g,1,.3)
        put('ґ',[V(0),HB(0,g,T-h),box(g-v*.9,T-h,g,T+Hh*(.24 if low else .17))],g,1,.35)
        put('п',[V(0),V(n-v),HB(0,n,T-h)],n)
        # л: a bent left leg
        m=n*1.03;q=m*.24;leg=[]
        for i in range(25):
            t=i/24;P=[(q+v*.35,T-h*.5),(q+v*.30,B+Hh*.32),(q-v*.05,B+h*.5),(0,B+h*.5)]
            leg.append(tuple(sum(c*p[j] for c,p in zip([(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3],P)) for j in(0,1)))
        put('л',[LineString(leg).buffer(d/2,cap_style='flat',join_style='round'),V(m-v),HB(q+v*.35-d/2,m,T-h)],m,.35,1)
        m=n*1.16;ft=Hh*(.24 if low else .18);tl=m*.27;i0=m*.12;i1=m*.90
        put('д',[HB(0,m,B),box(0,B-ft,v*.92,B+h),box(m-v*.92,B-ft,m,B+h),V(i1-v),HB(tl,i1,T-h),L((tl+d*.45,T-h*.2),(i0+d*.5,B+h*.3)).intersection(box(0,B,m,T))],m,.35,.35)
        m=n*(1.5 if low else 1.45);c=m/2
        arm=lambda s:[L((c,B+Hh*.40),(c+s*(m/2-v*.45),T-v*.2)).intersection(box(-50,B,m+50,T+6)),L((c+s*v*.55,B+Hh*.54),(c+s*(m/2-v*.42),B+v*.18)).intersection(box(-50,B-6,m+50,T))]
        put('ж',[V(c-v/2)]+arm(1)+arm(-1),m,.4,.4)
        # з: two arcs
        if low:
            m=n*.90;yt=T+4;yb=B-4;md=(yt+yb)/2+6
            def arc(cx,cy,rx,ry,a,b):return [(cx+rx*math.cos(math.radians(a+(b-a)*i/40)),cy+ry*math.sin(math.radians(a+(b-a)*i/40))) for i in range(41)]
            r1=(yt-md)/2;c1=arc(m*.42,yt-r1-h*.25,m*.40-v*.12,r1-h*.25,158,-90);c1y=c1[-1][1]
            r3=(md-yb)/2;c2=arc(m*.42,yb+r3+h*.25,m*.46-v*.12,r3-h*.25+(0),90,-160)
            s=[LineString(c1).buffer(h/2*1.02,cap_style='flat',join_style='round'),LineString(c2).buffer(h/2*1.02,cap_style='flat',join_style='round'),box(m*.26,md-h*.5,m*.46,md+h*.5)]
            put('з',s,m,.6,.75)
        # є: c with a bar
        cs=flat(F,'c' if low else 'C');cb=cs.bounds;cm=(cb[1]+cb[3])/2
        bar=box(cb[0]+v*.5,cm-h/2,cb[0]+(cb[2]-cb[0])*.70,cm+h/2);bar=bar.buffer(-R*.9).buffer(R*.9)
        G['є' if low else 'Є']=(unary_union([cs,bar]),adv('c' if low else 'C'))
        tail=Hh*(.25 if low else .17);tw=v*.62
        put('ц',[V(0),V(n-v),HB(0,n+tw,B),box(n+tw-v*.92,B-tail,n+tw,B+h)],n,1,.3)
        m=n*(1.48 if low else 1.42)
        put('ш',[V(0),V((m-v)/2),V(m-v),HB(0,m,B)],m)
        put('щ',[V(0),V((m-v)/2),V(m-v),HB(0,m+tw,B),box(m+tw-v*.92,B-tail,m+tw,B+h)],m,1,.3)
        # ч: a cup on the left
        m=n*.95;y=B+Hh*.36;r=Hh*.30
        cup=[(v/2,T),(v/2,y+h/2+r)]+[(v/2+r-r*math.cos(t*math.pi/32),y+h/2+r-r*math.sin(t*math.pi/32)) for t in range(1,17)]+[(m-v/2,y+h/2)]
        put('ч',[LineString(cup).buffer(d/2,cap_style='flat',join_style='round'),V(m-v)],m,.95,1)
        m=n*.93;put('ь',[V(0),bowl(0,m,B,B+Hh*.62)],m,1,.7)
        o0=n*.50;ow=(Hh+22)*(1.0 if low else .97);put('ю',[V(0),HB(0,o0+v*.5,mid),ring(o0,B-7,o0+ow,T+7)],o0+ow,1,.6)
        if low:
            fw=n*1.52;put('ф',[ring(0,B-7,fw,T+7),V(fw/2-v/2,desc,capT)],fw,.55,.55)
            os=flat(F,'o');ob=os.bounds;x=ob[0]+v*.5;pts=[]
            for i in range(33):
                t=i/32;P=[(x,(ob[1]+ob[3])/2),(x-4,T+95),(x+90,T+118),(ob[2]-60,capT-h*.35)]
                pts.append(tuple(sum(c*p[j] for c,p in zip([(1-t)**3,3*t*(1-t)**2,3*t*t*(1-t),t**3],P)) for j in(0,1)))
            tl=LineString(pts).buffer(d*.5,cap_style='flat',join_style='round');rr=R*.95;tl=tl.buffer(-rr).buffer(rr)
            G['б']=(unary_union([os,tl]),adv('o'))
        else:
            fw=n*1.36;put('ф',[ring(0,B+Hh*.14,fw,T-Hh*.12),V(fw/2-v/2,B-8,T+8)],fw,.5,.5)
            m=n*.93;put('б',[V(0),HB(0,m*.92,T-h),bowl(0,m,B,B+Hh*.60)],m,1,.7)
            m=n*1.08;put('у',[L((m-v*.42,T),(m*.27,B)),L((v*.42,T),(m*.60,B+Hh*.36)).difference(box(-100,B-400,m,B+Hh*.30))],m,.3,.3)
    # build
    names={c:'uni%04X'%ord(c) for c in G}
    fb=FontBuilder(1000,isTTF=True);fb.setupGlyphOrder(['.notdef','space']+[names[c] for c in G]);fb.setupCharacterMap({32:'space',**{ord(c):n for c,n in names.items()}})
    gl={'.notdef':TTGlyphPen(None).glyph(),'space':TTGlyphPen(None).glyph()};mt={'.notdef':(500,0),'space':(adv(' '),0)}
    for c,(s,W) in G.items():
        s=s.simplify(.45);p=TTGlyphPen(None)
        for P in ([s] if s.geom_type=='Polygon' else s.geoms):
            if P.area<40:continue
            P=orient(P,-1)
            for ring_ in [P.exterior,*P.interiors]:
                if abs(Polygon(ring_).area)<30:continue
                q=[(round(x),round(y)) for x,y in list(ring_.coords)[:-1]];q=[a for i,a in enumerate(q) if a!=q[i-1]]
                p.moveTo(q[0]);[p.lineTo(a) for a in q[1:]];p.closePath()
        gg=p.glyph();gl[names[c]]=gg;mt[names[c]]=(round(W),round(s.bounds[0]))
    fb.setupGlyf(gl);fb.setupHorizontalMetrics(mt);h=F['hhea'];fb.setupHorizontalHeader(ascent=h.ascent,descent=h.descent,lineGap=h.lineGap)
    st={400:'Regular',500:'Medium',600:'SemiBold'}[w]
    fb.setupNameTable({'familyName':'Paws Cyrillic','styleName':st,'copyright':'Based on Fredoka, Copyright 2016 The Fredoka Project Authors (https://github.com/hafontia/Fredoka-One)','licenseDescription':'This Font Software is licensed under the SIL Open Font License, Version 1.1.','licenseInfoURL':'https://openfontlicense.org'})
    o=F['OS/2'];fb.setupOS2(usWeightClass=w,sTypoAscender=o.sTypoAscender,sTypoDescender=o.sTypoDescender,sTypoLineGap=o.sTypoLineGap,usWinAscent=o.usWinAscent,usWinDescent=o.usWinDescent,sxHeight=round(xT),sCapHeight=round(capT));fb.setupPost()
    fb.font.flavor='woff2';fb.save(f'paws-cyrillic-{w}.woff2')
for w in(400,500,600):make(w)
