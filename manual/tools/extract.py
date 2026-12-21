import os,sys,glob,yaml,re,json
TEXTKEYS={'title','sub','learn','lead','h3','h2','p','note','body','items','tagline','owner','footer','caption','hint','tap','press','hold','turn','slide','say','look','tip','oops','kicker','vibe','level_up','head','meta','after','intro','label','line','text','rows','plan','songline','name','book_title','part_word','parts','learn_title','mission','recipe_kicker','grid_label','soft','tempo','kit_word','howto','notation','callouts'}
def istext(s):
    t=re.sub(r'\[[a-z]+:[^\]]*\]','',s); t=re.sub(r'\*\*|[_`]','',t)
    return re.search(r'[A-Za-z]{3}',t) is not None
def walk(x,path,out,tk=None):
    if isinstance(x,dict):
        for k,v in x.items(): walk(v,path+[k],out,k if k in TEXTKEYS else (None if not isinstance(v,(dict,list)) else tk))
    elif isinstance(x,list):
        for i,v in enumerate(x): walk(v,path+[i],out,tk)
    elif isinstance(x,str):
        if tk and istext(x): out.append((path,x))
def files(lang='en'): return sorted(glob.glob(f'content/{lang}/*.yaml'))
def collect():
    uniq={}
    for f in files():
        d=yaml.safe_load(open(f)); out=[]; walk(d,[],out)
        for p,s in out: uniq.setdefault(s,None)
    return list(uniq)
if __name__=='__main__':
    u=collect(); print(len(u),sum(map(len,u)))
    json.dump(u,open('/tmp/uniq.json','w'),ensure_ascii=False,indent=0)
