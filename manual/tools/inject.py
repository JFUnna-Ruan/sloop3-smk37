import sys,os,re,json,glob,yaml,shutil
sys.path.insert(0,os.path.dirname(os.path.abspath(__file__)))
from extract import walk,files
TOK=re.compile(r'\[[a-z]+:[^\]]*\]|<br>|\{[a-z]+\}')
def load_tr(lang,src='/tmp/tr',keep=None):
    m={}
    for f in sorted(glob.glob(f'{src}/*_{lang}.txt')):
        for ln in open(f,encoding='utf-8').read().split('\n'):
            if not ln.strip(): continue
            i,t=ln.split('|',1); m[keep[int(i)]]=t.replace('\\n','\n')
    return m
def check(en,tr):
    a=sorted(TOK.findall(en)); b=sorted(TOK.findall(tr))
    return a==b and en.count('**')==tr.count('**')
def setp(d,path,val):
    for p in path[:-1]: d=d[p]
    d[path[-1]]=val
def main(lang):
    keep=json.load(open('/tmp/keep.json'))
    m=load_tr(lang,keep=keep)
    out=f'content/{lang}'; shutil.rmtree(out,ignore_errors=True); os.makedirs(out)
    miss=bad=0
    for f in files('en'):
        d=yaml.safe_load(open(f)); lst=[]; walk(d,[],lst)
        for p,s in lst:
            if s not in m:
                if s in keep: miss+=1
                continue
            t=m[s]; n=len(s)-len(s.rstrip('\n'))
            t=t.rstrip('\n')+'\n'*n
            if not check(s,t): bad+=1; print('BAD',lang,repr(s[:60]),'->',repr(t[:80]))
            setp(d,p,t)
        yaml.safe_dump(d,open(os.path.join(out,os.path.basename(f)),'w',encoding='utf-8'),allow_unicode=True,width=10**6,sort_keys=False)
    print(lang,'missing',miss,'bad',bad)
if __name__=='__main__': main(sys.argv[1])
