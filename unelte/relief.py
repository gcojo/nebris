"""Peisaj printat 3D: relief din straturi, un munte încă în lucru. Desen calculat, nu fotografie."""
import numpy as np, sys
from numba import njit, prange
from PIL import Image, ImageDraw, ImageFilter
N=3000; X0,X1=-5.,5.; Z0,Z1=0.,14.
def zgomot(n,f,s):
    r=np.random.default_rng(s); g=r.random((f[1]+2,f[0]+2)); 
    y=np.linspace(0,f[1],n,endpoint=False); x=np.linspace(0,f[0],n,endpoint=False)
    yi=y.astype(int); xi=x.astype(int); ty=(y-yi); tx=(x-xi); ty=(ty**3*(ty*(ty*6-15)+10))[:,None]; tx=(tx**3*(tx*(tx*6-15)+10))[None]
    a=g[yi][:,xi];b=g[yi][:,xi+1];c=g[yi+1][:,xi];d=g[yi+1][:,xi+1]
    return (a*(1-tx)+b*tx)*(1-ty)+(c*(1-tx)+d*tx)*ty
def relief(seed=7):
    x=np.linspace(X0,X1,N)[None,:]; z=np.linspace(Z0,Z1,N)[:,None]
    rid=np.zeros((N,N)); amp=1.; f=1.1; tot=0; pr=np.ones((N,N))
    for o in range(7):
        v=zgomot(N,(int(10*f)+1,int(14*f)+1),seed+o); v=1-np.abs(2*v-1); v=v**2*pr; rid+=v*amp; pr=np.clip(v*1.6,0,1); tot+=amp; amp*=.43; f*=2.03
    rid/=tot
    val=np.clip((np.abs(x+.25*np.sin(z*.55))-.55)/2.3,0,1)**1.15           # valea din mijloc
    far=np.clip((z-7)/5,0,1)
    fund=np.clip((z-5.2)/3.2,0,1)
    h=.04+rid*(.13+val*(.28+.95*fund)+.55*far)+val*(.06+.34*fund)
    # varfuri asezate cu mana
    for px,pz,ph,pw in P:
        r=np.sqrt((x-px)**2+(z-pz)**2)/pw; m=np.clip(1-r,0,1); h=h*(1-.6*np.clip(1-r,0,1)**.7)+ph*m**1.25*(.80+.55*rid)
    return h
@njit(parallel=True,fastmath=True)
def raze(hm,W,H,cam,pit,foc,cut,cx,cz,cr):
    out=np.zeros((H,W,4),np.float32); n=hm.shape[0]
    cp,sp=np.cos(pit),np.sin(pit)
    for i in prange(H):
        for j in range(W):
            dx=(j-W/2)/foc; dy=-(i-H/2)/foc; 
            ry=dy*cp-sp; rz=cp+dy*sp; l=(dx*dx+ry*ry+rz*rz)**.5
            rx=dx/l; ry/=l; rz/=l; t=.35; pt=t; out[i,j,3]=-1
            while t<16:
                x=cam[0]+rx*t;y=cam[1]+ry*t;z=cam[2]+rz*t
                u=(x-X0)/(X1-X0)*(n-1);v=(z-Z0)/(Z1-Z0)*(n-1)
                if v>=n-2 or (y>3.2 and ry>0): break
                if u<0 or u>=n-2 or v<0: t+=.03; continue
                a=int(u);b=int(v);fu=u-a;fv=v-b
                h=(hm[b,a]*(1-fu)+hm[b,a+1]*fu)*(1-fv)+(hm[b+1,a]*(1-fu)+hm[b+1,a+1]*fu)*fv
                if (x-cx)**2+(z-cz)**2<cr*cr and h>cut: h=cut
                if y<h:
                    lo,hi=pt,t
                    for _ in range(14):
                        m=(lo+hi)/2; x=cam[0]+rx*m;y=cam[1]+ry*m;z=cam[2]+rz*m
                        u=(x-X0)/(X1-X0)*(n-1);v=(z-Z0)/(Z1-Z0)*(n-1);a=int(u);b=int(v);fu=u-a;fv=v-b
                        if u<0 or v<0: break
                        h=(hm[b,a]*(1-fu)+hm[b,a+1]*fu)*(1-fv)+(hm[b+1,a]*(1-fu)+hm[b+1,a+1]*fu)*fv
                        if (x-cx)**2+(z-cz)**2<cr*cr and h>cut: h=cut
                        if y<h: hi=m
                        else: lo=m
                    out[i,j,0]=x;out[i,j,1]=y;out[i,j,2]=z;out[i,j,3]=hi; break
                pt=t; t+=max(.0025,min(.05,(y-h)*.22))
    return out
@njit(parallel=True,fastmath=True)
def umbra(hm,pos,L,cut,cx,cz,cr):
    H,W=pos.shape[:2]; n=hm.shape[0]; s=np.ones((H,W),np.float32)
    for i in prange(H):
        for j in range(W):
            if pos[i,j,3]<0: continue
            x,y,z=pos[i,j,0],pos[i,j,1]+.006,pos[i,j,2]; t=.02; k=1.
            while t<5:
                px=x+L[0]*t;py=y+L[1]*t;pz=z+L[2]*t
                u=(px-X0)/(X1-X0)*(n-1);v=(pz-Z0)/(Z1-Z0)*(n-1)
                if u<0 or v<0 or u>=n-1 or v>=n-1 or py>3: break
                h=hm[int(v),int(u)]
                if (px-cx)**2+(pz-cz)**2<cr*cr and h>cut: h=cut
                k=min(k,(py-h)/t*9+.5)
                if k<=0: k=0.;break
                t+=max(.01,(py-h)*.35)
            s[i,j]=max(0,min(1,k))
    return s
def cauta(a,p):
    n=a.shape[0];u=np.clip((p[...,0]-X0)/(X1-X0)*(n-1),0,n-1).astype(int);v=np.clip((p[...,2]-Z0)/(Z1-Z0)*(n-1),0,n-1).astype(int);return a[v,u]
def deseneaza(W,H,nume,cam,pit,fov,cut,C,ss=2,strat=.026,q=80,gata=False,kd=.16,date=None):
    global P
    hm=relief(SEED).astype(np.float32); w,h=W*ss,H*ss; foc=(w if W>H else h*.62)/2/np.tan(np.radians(fov/2))
    cam=np.array(cam,float);pos=raze(hm,w,h,cam,np.radians(pit),foc,cut,*C[:3])
    hit=pos[...,3]>0; d=pos[...,3]
    cell=(X1-X0)/(N-1); cz=(Z1-Z0)/(N-1)
    gz,gx=np.gradient(hm); gx/=cell; gz/=cz
    nx,nz=-cauta(gx,pos),-cauta(gz,pos); ny=np.ones_like(nx)
    plat=hit&((pos[...,0]-C[0])**2+(pos[...,2]-C[1])**2<C[2]**2)&(pos[...,1]>cut-.0022)&(cauta(hm,pos)>cut+.001)
    nx[plat]=0;nz[plat]=0
    l=np.sqrt(nx**2+ny**2+nz**2);nx/=l;ny/=l;nz/=l
    # cordoanele de filament
    faza=pos[...,1]/strat; px=np.abs(d)/foc; panta=np.sqrt(1-ny**2)+1e-3
    est=np.clip(1-(px/strat/np.maximum(panta,.25))*1.5,0,1)            # se sting cand devin mai fine decat pixelul
    b=np.cos(2*np.pi*faza); cordon=(.5+.5*np.sin(2*np.pi*faza)); sant=np.clip((b-.72)/.28,0,1)
    L=np.array([-.74,.40,-.30]);L/=np.linalg.norm(L)
    um=umbra(hm,pos,L,cut,*C[:3])
    um=np.asarray(Image.fromarray((um*255).astype('uint8')).filter(ImageFilter.GaussianBlur(ss*1.2)))/255
    dif=np.clip(nx*L[0]+ny*L[1]+nz*L[2],0,1)*um
    amb=.10+.13*ny+.06*np.clip(nx,0,1)
    lum=dif*.80+amb*.62
    lum*=1+est*(.34*(cordon-.5)*panta*1.6-.50*sant*np.clip(panta*1.5,0,1))
    # platoul: perete plin pe margine si umplutura in interior
    if plat.any():
        m=Image.fromarray((plat*255).astype('uint8')); 
        hz=cauta(hm,pos)-cut; g=np.hypot(cauta(gx,pos),cauta(gz,pos))+.15; dist=hz/g
        a=.11; u=pos[...,0]; v=pos[...,2]
        r=np.minimum(np.minimum(np.abs(((u*.866+v*.5)/a)%1-.5),np.abs(((u*.866-v*.5)/a)%1-.5)),np.abs((v/a)%1-.5))
        umpl=r<.085; per=dist<.022
        t=np.where(per|umpl,.66,.05); t=np.where(per&(((dist/.0075)%1)<.2),.55,t); lum=np.where(plat,t,lum)
    # ---- culoare: doar verdele, fildesul si auriul Nebris
    cul=lambda h:np.array([int(h[k:k+2],16) for k in(1,3,5)])/255.
    tr=[(0,'#07100C'),(.14,'#13231D'),(.36,'#3B5247'),(.62,'#8E9C90'),(.85,'#E9E3D5'),(1.15,'#FBF6EA')]
    img=np.stack([np.interp(lum,[a for a,_ in tr],[cul(c)[k] for _,c in tr]) for k in range(3)],-1)
    yy=np.linspace(0,1,h)[:,None]*np.ones((1,w)); xx=np.linspace(0,1,w)[None]*np.ones((h,1))
    oriz=.5-np.tan(np.radians(pit))*foc/h
    sk=np.clip(yy/max(oriz,.05),0,1)**1.7
    cer=cul('#0B1511')*(1-sk[...,None])+cul('#3F574B')*sk[...,None]
    cer=cer+np.exp(-(((xx-.70)/.30)**2+((yy-oriz)/.20)**2))[...,None]*cul('#FFC57A')*.10
    ceata=1-np.exp(-np.maximum(d-2.2,0)*.155)
    jos=np.exp(-np.maximum(pos[...,1]-.10,0)*5.5)*np.clip((d-2.4)/3,0,1)*.62
    f=np.clip(ceata+jos*(1-ceata),0,1)[...,None]
    fc=cul('#3F574B')
    img=np.where(hit[...,None],img*(1-f)+fc*f,cer)
    img=img*(1-.50*np.clip((yy-.62)/.38,0,1)*np.clip(1.25-xx*1.1,0,1))[...,None]*(1-.42*np.clip((.34-xx)/.34,0,1))[...,None]
    # duza, in punctul in care se depune stratul
    D=np.array([C[3],cut,C[4]]); r=D-cam; cp,sp=np.cos(np.radians(pit)),np.sin(np.radians(pit))
    zc=r[2]*cp-r[1]*sp; yc=r[1]*cp+r[2]*sp; U=(w/2+r[0]/zc*foc,h/2-yc/zc*foc); S=foc/zc
    dist=np.sqrt(((pos-np.append(D,0).astype(np.float32))[...,:3]**2).sum(-1))
    if gata: dist=dist+99
    cald=np.where(hit,.016/(dist**2+.010),0)*np.clip(.35+lum*1.2,0,1.3)
    hz=cauta(hm,pos)-cut; gg=np.hypot(cauta(gx,pos),cauta(gz,pos))+.15
    cerc=(pos[...,0]-C[0])**2+(pos[...,2]-C[1])**2<(C[2]*1.02)**2
    banda=(0. if gata else 1.)*np.where(hit&cerc&(np.abs(pos[...,1]-cut)<strat*.62)&(np.abs(hz)/gg<.05),1.,0)     # ultimul strat, inca aprins
    au=cul('#FFC57A')
    
    img=1-(1-np.clip(img,0,1))*(1-np.clip(cald,0,.9)[...,None]*au*.70)
    gl=np.asarray(Image.fromarray((banda*255).astype('uint8')).resize((w//4,h//4)).filter(ImageFilter.GaussianBlur(ss*3.2)).resize((w,h)))/255.
    img=1-(1-np.clip(img,0,1))*(1-gl[...,None]*cul('#F0A04A')*.55)
    img=img*(1-banda[...,None]*.95)+au*banda[...,None]*.95
    im=Image.fromarray((np.clip(img,0,1)*255).astype('uint8')).convert('RGBA')
    im=im if gata else duza(im,U,S,kd)
    im=im.convert('RGB').resize((W,H),Image.LANCZOS)
    a=np.asarray(im).astype(float); a+=np.random.default_rng(1).normal(0,1.3,a.shape[:2])[...,None]
    im=Image.fromarray(np.clip(a,0,255).astype('uint8'))
    # Pentru unelte/animatie.py: imaginea si ce trebuie ca sa proiectam puncte, fara sa salvam nimic
    if date is not None: date.update(img=im,pos=pos,hit=hit,hm=hm,foc=foc,cam=cam,pit=pit,w=w,h=h,ss=ss,cut=cut,C=C,kd=kd,U=U,S=S); return im
    im.save(f'public/poze/{nume}.webp',quality=q,method=6)
    import os; print(nume,im.size,os.path.getsize(f'public/poze/{nume}.webp')//1024,'KB','duza la',round(U[0]/w,2),round(U[1]/h,2))

def corp_duza(g,x,y,k):
    """Duza, blocul de incalzire si radiatorul, desenate pe g (ImageDraw). Varful e in (x,y)."""
    def cil(x0,x1,y0,y1,c,conic=None):          # cilindru cu lumina din stanga-jos (calda) si muchie rece
        a,b=int(x0),int(x1)
        for i in range(a,b):
            t=(i-x0)/(x1-x0); l=.34+.66*np.exp(-((t-.30)/.17)**2)+.22*np.exp(-((t-.93)/.05)**2)
            yb=y1
            if conic: # varf
                q=abs(t-.5)*2; yb=y1-(y1-y0)*max(0,(q-conic)/(1-conic))
            g.line([(i,y0),(i,yb)],fill=tuple(int(min(255,v*l)) for v in c)+(255,))
    al=(214,150,78); ot=(118,136,126); ne=(40,62,52)
    cil(x-k*.62,x+k*.62,y-k*.95,y-k*.03,al,.20)     # con
    cil(x-k*.80,x+k*.80,y-k*1.45,y-k*.95,al)        # hexagon
    cil(x-k*.34,x+k*.34,y-k*1.80,y-k*1.45,ot)
    g.rounded_rectangle([x-k*1.75,y-k*3.15,x+k*1.45,y-k*1.78],k*.10,fill=(31,49,41,255))
    g.rounded_rectangle([x-k*1.75,y-k*3.15,x+k*1.45,y-k*3.02],k*.06,fill=(96,116,105,255))
    g.rectangle([x-k*1.75,y-k*1.88,x+k*1.45,y-k*1.78],fill=(150,112,66,255))
    for q0 in range(24): g.line([(x-k*1.75,y-k*(3.0-.045*q0)),(x+k*1.45,y-k*(3.0-.045*q0))],fill=(30+int(q0*.9),47+int(q0*.9),39+int(q0*.8),255),width=max(2,int(k*.05)))
    for a in(-1.2,.9): g.ellipse([x+k*(a-.13),y-k*2.55,x+k*(a+.13),y-k*2.29],fill=(12,22,17,255))
    cil(x-k*.30,x+k*.30,y-k*3.75,y-k*3.15,ot)
    n=0; yy=y-k*3.75
    g.rectangle([x-k*1.25,0,x+k*1.25,yy],fill=(17,29,23,255))
    while yy>-k: 
        cil(x-k*1.25,x+k*1.25,yy-k*.20,yy,(52,72,62)); yy-=k*.42; n+=1

def duza(im,U,S,kd):
    w,h=im.size; S=float(S); U=(float(U[0]),float(U[1])); st=Image.new('RGBA',im.size,(0,0,0,0)); g=ImageDraw.Draw(st); x,y=U; k=S*kd
    corp_duza(g,x,y,k)
    a=np.asarray(st).astype(float); Y=np.linspace(0,1,h)[:,None]; top=np.clip((Y-0.02)/(max(.06,(y-k*4)/h)),0,1)   # se pierde in intuneric spre sus
    a[...,:3]=a[...,:3]*(.12+.88*top[...,None])+np.array([10,19,15])*(.88-.88*top[...,None]); st=Image.fromarray(a.astype('uint8'),'RGBA')
    im=Image.alpha_composite(im,st)
    gl=Image.new('RGB',(w//4,h//4)); q=ImageDraw.Draw(gl)
    for r,c in((k*.9,26),(k*.45,70),(k*.16,255)): q.ellipse([(x-r)/4,(y-r)/4,(x+r)/4,(y+r)/4],fill=(c,int(c*.77),int(c*.48)))
    gl=gl.filter(ImageFilter.GaussianBlur(k*.10)).resize(im.size)
    b=np.asarray(im.convert('RGB')).astype(float)/255; e=np.asarray(gl).astype(float)/255
    return Image.fromarray(((1-(1-b)*(1-e*.9))*255).astype('uint8'))
SEED=int(sys.argv[2]) if len(sys.argv)>2 else 7
P=[(1.72,3.75,1.35,1.70),(-2.45,4.0,1.42,2.1),(-3.9,7.6,1.75,2.6),(3.9,7.9,1.75,2.5),(.95,11.4,1.75,2.7),(-1.5,12.6,1.45,2.2)]
if __name__=='__main__':
    sc=sys.argv[1]
    if sc=='mare': deseneaza(2560,1440,'relief',(0,1.02,0),5,62,.60,(1.72,3.75,1.5,1.45,3.42),q=78,kd=.135)
    if sc=='tel': deseneaza(1080,1920,'relief-telefon',(.55,1.16,-.5),-10,50,.60,(1.72,3.75,1.5,1.55,3.45),q=76,kd=.125)
    if sc=='contact': deseneaza(2400,1500,'relief-contact',(-.35,1.0,-.2),3,64,9.,(1.72,3.75,1.5,1.45,3.42),q=74,gata=True)
    if sc=='proba': deseneaza(960,540,f'proba{SEED}',(0,1.02,0),5,62,.60,(1.72,3.75,1.5,1.45,3.42),ss=1,kd=.135)
