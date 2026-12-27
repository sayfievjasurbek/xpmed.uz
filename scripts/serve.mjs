import {renderLocalEditorialPreview} from '../src/local-editorial-preview.mjs';
// Local preview with the same exact-path 301 rules emitted for static hosting.
import http from 'node:http';
import path from 'node:path';
import {createReadStream} from 'node:fs';
import {readFile,stat} from 'node:fs/promises';
const root=path.resolve('dist');
const port=Number(process.env.PORT||4173);
const mime={'.html':'text/html; charset=utf-8','.css':'text/css','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg','.webp':'image/webp','.mp4':'video/mp4','.pdf':'application/pdf','.woff2':'font/woff2'};
http.createServer(async(req,res)=>{
 try{
  if(!['GET','HEAD'].includes(req.method)){res.writeHead(405,{Allow:'GET, HEAD'}).end();return;}
  const url=new URL(req.url,'http://localhost');
  const pathname=decodeURIComponent(url.pathname);
  const rules=new Map((await readFile(path.join(root,'_redirects'),'utf8')).split('\n').filter(Boolean).map(line=>line.split(/\s+/)));
  const target=rules.get(pathname+url.search)||rules.get(pathname)||rules.get(pathname.endsWith('/')?pathname:pathname+'/');
  if(target){res.writeHead(301,{Location:target}).end();return;}
  if(['/events','/en/events'].includes(pathname)){res.writeHead(301,{Location:pathname+'/'+url.search}).end();return;}
  if(['/','/en/','/events/','/en/events/'].includes(pathname)){
   const html=await renderLocalEditorialPreview(pathname);
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'});res.end(req.method==='HEAD'?undefined:html);return;
  }
  if(/^\/editorial\/innovations\/[a-zA-Z0-9_-]+\.(?:svg|png|jpg|jpeg|webp)$/.test(pathname)){
   const source=path.resolve('content/innovations/images',path.basename(pathname));
   const data=await readFile(source);
   res.writeHead(200,{'Content-Type':mime[path.extname(source)],'Content-Length':data.length,'Cache-Control':'no-store','X-Robots-Tag':'noindex, nofollow'});res.end(req.method==='HEAD'?undefined:data);return;
  }
  let file=path.resolve(root,'.'+pathname);
  if(file!==root&&!file.startsWith(root+path.sep)){res.writeHead(403).end();return;}
  let info=await stat(file);
  if(info.isDirectory()){
   if(!pathname.endsWith('/')){res.writeHead(301,{Location:pathname+'/'+url.search}).end();return;}
   file=path.join(file,'index.html');info=await stat(file);
  }
  const headers={'Content-Type':mime[path.extname(file)]||'application/octet-stream','Content-Length':info.size,'Accept-Ranges':'bytes'};
  let start=0,end=info.size-1,status=200;
  if(req.headers.range){
   const match=/^bytes=(\d*)-(\d*)$/.exec(req.headers.range);
   if(match){start=match[1]?Number(match[1]):Math.max(0,info.size-Number(match[2]));end=match[1]&&match[2]?Math.min(Number(match[2]),info.size-1):info.size-1;}
   if(!match||start>end||start>=info.size){res.writeHead(416,{'Content-Range':`bytes */${info.size}`}).end();return;}
   status=206;headers['Content-Range']=`bytes ${start}-${end}/${info.size}`;headers['Content-Length']=end-start+1;
  }
  res.writeHead(status,headers);
  if(req.method==='HEAD')res.end();else createReadStream(file,{start,end}).pipe(res);
 }catch{res.writeHead(404).end('Not found');}
}).listen(port,'127.0.0.1',()=>console.log(`XPMED preview: http://localhost:${port}`));
