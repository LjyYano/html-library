"""Shared navigation rules and the GitHub Pages publishing boundary."""
import json
import mimetypes
import subprocess
from pathlib import Path

GATE = Path(__file__).parent / 'gate'
TOC = r"""
<style id="reader-toc">
[data-reader-level]{display:block!important;text-align:left!important;padding-inline-start:calc(10px + var(--reader-indent))!important;box-sizing:border-box;white-space:normal;overflow-wrap:anywhere}
</style>
<script>
(()=>{
 const containers='.toc,.mobile-toc,#toc,.toc-list,.table-of-contents,nav[aria-label*="目录"],[data-reader-toc]';
 function apply(){
   document.querySelectorAll(containers).forEach(nav=>{
     nav.querySelectorAll('button,a,[data-go]').forEach(item=>{
       const m=item.textContent.trim().match(/^(\d+(?:[.．]\d+)+)(?!\d)/);
       if(!m) return;
       const depth=m[1].split(/[.．]/).length;
       item.dataset.readerLevel=depth;
       item.style.setProperty('--reader-indent',24*(depth-1)+'px');
     });
   });
 }
 apply();
 document.addEventListener('DOMContentLoaded',apply);
 new MutationObserver(records=>{
   if(records.some(r=>Array.from(r.addedNodes).some(n=>n.nodeType===1 &&
      (n.closest(containers)||n.querySelector(containers))))) apply();
 }).observe(document.body,{childList:true,subtree:true});
})();
</script>
"""

def finish(dist, publish):
    expiry = ''
    if publish:
        js = '\n'.join((GATE/name).read_text('utf-8') for name in ('session.js','expiry.js'))
        expiry = '<script id="reader-expiry">(()=>{\n'+js+'\n})();</script>'
    for page in dist.rglob('*.html'):
        text = page.read_text('utf-8')
        pos = text.lower().rfind('</body>')
        if pos < 0:
            pos = len(text)
        extra = expiry + (TOC if page != dist/'index.html' else '')
        page.write_text(text[:pos]+extra+text[pos:], encoding='utf-8')
    if not publish:
        return
    types = {'.js':'text/javascript','.md':'text/markdown','.tsv':'text/tab-separated-values'}
    files = {}
    for p in dist.rglob('*'):
        if not p.is_file() or p in (dist/'CNAME', dist/'.nojekyll'):
            continue
        mime = types.get(p.suffix) or mimetypes.guess_type(p.name)[0] or 'application/octet-stream'
        files[p.relative_to(dist).as_posix()] = mime + ('; charset=utf-8' if mime.startswith('text/') else '')
    subprocess.run(['node',str(GATE/'seal.cjs')], input=json.dumps(files), text=True, check=True)
