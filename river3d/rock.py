# Makes rock.webp, the normal map of weathered limestone: broken plates of 3 sizes with worn edges. It repeats without a seam.
# Red and green are the slope, blue is the height. `python river3d/rock.py` (needs numpy and pillow)
import pathlib
import numpy as np
from PIL import Image
N=512; rng=np.random.default_rng(7); yy,xx=np.mgrid[0:N,0:N]/N
def vnoise(f,s):
    g=np.random.default_rng(s).random((f,f)); x=xx*f; y=yy*f; i=x.astype(int); j=y.astype(int); a=x-i; b=y-j; a=a*a*a*(a*(a*6-15)+10); b=b*b*b*(b*(b*6-15)+10); G=lambda p,q:g[q%f,p%f]
    return (G(i,j)*(1-a)+G(i+1,j)*a)*(1-b)+(G(i,j+1)*(1-a)+G(i+1,j+1)*a)*b
def fbm(f,s,n=5): return sum(vnoise(f*2**k,s+k)*.5**k for k in range(n))/sum(.5**k for k in range(n))
def cells(f,s,wx,wy):
    r=np.random.default_rng(s); P=r.random((f,f,2)); T=r.random((f,f,3)); X=(xx+wx)*f; Y=(yy+wy)*f; i0=np.floor(X).astype(int); j0=np.floor(Y).astype(int); d1=np.full((N,N),9.); d2=d1.copy(); pl=np.zeros((N,N))
    for dj in range(-2,3):
        for di in range(-2,3):
            i=i0+di; j=j0+dj; p=P[j%f,i%f]; t=T[j%f,i%f]; dx=X-(i+p[...,0]); dy=Y-(j+p[...,1]); d=np.hypot(dx,dy); q=t[...,2]+(t[...,0]-.5)*dx*1.5+(t[...,1]-.5)*dy*1.5; m=d<d1; d2=np.where(m,d1,np.minimum(d2,d)); pl=np.where(m,q,pl); d1=np.where(m,d,d1)
    return pl,np.clip(d2-d1,0,1)
wx=(fbm(4,50)-.5)*.16; wy=(fbm(4,60)-.5)*.16
p1,c1=cells(5,1,wx,wy); p2,c2=cells(13,2,wx*1.2,wy*1.2); p3,c3=cells(31,3,wx,wy)
sm=lambda a,b,v:(lambda t:t*t*(3-2*t))(np.clip((v-a)/(b-a),0,1))
rid=1-np.abs(fbm(5,70,5)*2-1)*2.2; h=.8*p1*sm(0,.2,c1)+.34*p2*sm(-.12,.3,c2)+.05*p3+.75*fbm(5,10,7)+.3*rid+.05*fbm(64,30,2)
h=(h-h.min())/(h.max()-h.min()); K=9.0
gx=(np.roll(h,-1,1)-np.roll(h,1,1))*N/2/N*K; gy=(np.roll(h,1,0)-np.roll(h,-1,0))*N/2/N*K
gx*=2.2; gy*=2.2; l=np.sqrt(gx*gx+gy*gy+1); nx=-gx/l; ny=-gy/l
im=np.stack([nx*.5+.5,ny*.5+.5,h],-1)
Image.fromarray((im*255+.5).astype('uint8')).save(pathlib.Path(__file__).with_name('rock.webp'),quality=82,method=6)
