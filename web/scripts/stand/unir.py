"""Une todos los videos en video-monitor-completo.mp4 con fundido entre clips y el logo de la marca
entre cada zona explicativa. Uso (desde web/): python3 scripts/stand/unir.py"""
import os, subprocess, sys
D = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../../marca/stand')
D = os.path.normpath(D)
F = 0.8          # segundos de fundido (por negro: evita que se encimen dos logos en posiciones distintas)
STING = (3, 3)   # logo estable de video-logo-bucle-tinta.mp4: desde el segundo 3, durante 3 s
def dur(f):
    return float(subprocess.check_output(['ffprobe','-v','error','-show_entries','format=duration','-of','default=nw=1:nk=1',os.path.join(D,f)]).decode())
S = ('video-logo-bucle-tinta.mp4', STING[0], STING[1])
def v(n): return (n, 0, None)
clips = [v('video-logo-bucle-presentacion.mp4'), v('video-stand-01-muy-pronto.mp4')]
for n in ['02-registro','03-busque-su-abogado','04-agende-su-consulta','05-siga-su-caso','06-despacho-del-abogado']:
    clips += [S, v(f'video-stand-{n}.mp4')]
clips += [S, v('video-qr-lento.mp4'), S, v('video-cta-qr.mp4'), S,
          v('video-logo-bucle-claro.mp4'), v('video-logo-bucle-presentacion-claro.mp4'), v('video-logo-bucle-tinta.mp4')]
args, fil, ds = [], [], []
for i,(f,ss,t) in enumerate(clips):
    if ss or t: args += ['-ss', str(ss), '-t', str(t), '-i', os.path.join(D,f)]
    else: args += ['-i', os.path.join(D,f)]
    ds.append(t if t else dur(f))
    fil.append(f'[{i}:v]fps=30,format=yuv420p,setsar=1,setpts=PTS-STARTPTS[v{i}]')
prev, acc = 'v0', ds[0]
for k in range(1, len(clips)):
    off = acc - F
    out = f'x{k}'
    fil.append(f'[{prev}][v{k}]xfade=transition=fadeblack:duration={F}:offset={off:.3f}[{out}]')
    prev, acc = out, acc + ds[k] - F
salida = os.path.join(D, 'video-monitor-completo.mp4')
tmp = salida + '.tmp.mp4'
cmd = ['ffmpeg','-y','-v','error','-stats'] + args + ['-filter_complex', ';'.join(fil), '-map', f'[{prev}]', '-c:v','libx264','-crf','18','-preset','medium','-pix_fmt','yuv420p','-movflags','+faststart', tmp]
subprocess.check_call(cmd)
os.replace(tmp, salida)
print(f'listo: {acc:.1f} s')
