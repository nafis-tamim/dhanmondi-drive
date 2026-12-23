import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';

const read=p=>readFileSync(p,'utf8');
async function bundle(name){
 const result=await build({entryPoints:['src/'+name+'.js'],bundle:true,minify:true,write:false,target:'es2020'});
 return result.outputFiles[0].text.replace(/<\/script/gi,'<\\/script')
}
const js=await bundle('main');
const id=createHash('sha256').update(js).digest('hex').slice(0,12);
const launcher=(await bundle('launcher')).replaceAll('__VERSION__',id);
const html=read('src/index.html')
 .replace('/*GAME_STYLE*/',()=>['game','home','pads'].map(f=>read('src/'+f+'.css')).join('\n'))
 .replace('<!--HOME-->',()=>read('src/home.html'))
 .replace('<!--PADS-->',()=>read('src/pads.html'));
writeFileSync('docs/index.html',html.replace('/*GAME_CODE*/',()=>launcher));
writeFileSync('docs/play.js',js);

const inline=(file,type)=>'data:'+type+';base64,'+readFileSync('docs/'+file).toString('base64');
const art={},songs={};
for(const name of ['walls','leaves','asphalt','store']){
 const file='a/'+name+'.webp';art[file]=inline(file,'image/webp')
}
for(const name of ['Chaina_Meye','Ekaki_Mon'])songs[name]=inline('music/'+name+'.mp3','audio/mpeg');
let offline=html.replaceAll(/url\((a\/\w+\.(woff2|webp))\)/g,(_,file,ext)=>'url('+inline(file,ext==='woff2'?'font/woff2':'image/webp')+')');
offline=offline.replace('<script>/*GAME_CODE*/</script>',()=>'<script type="text/plain" id="embeddedGame">'+js+'</script>\n<script>window.ART='+JSON.stringify(art)+';window.songs='+JSON.stringify(songs)+';'+launcher+'</script>');
offline=offline.replace('<a id="download" href="Dhanmondi-Drive.html" download>', '<a hidden id="download">');
offline+='\n<!-- '+read('docs/a/licenses.txt').replaceAll('--','–')+' -->';
writeFileSync('docs/Dhanmondi-Drive.html',offline);
