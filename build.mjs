import {build} from 'esbuild';
import {createHash} from 'node:crypto';
import {readFileSync,writeFileSync} from 'node:fs';
const read=p=>readFileSync(p,'utf8');
const game=(await build({entryPoints:['src/main.js'],bundle:true,minify:true,write:false,target:'es2020'})).outputFiles[0].text;
const html=read('src/index.html').replace('/*GAME_STYLE*/',()=>read('src/game.css'));
const js=game.replace(/<\/script/gi,'<\\/script');
const id=createHash('sha256').update(js).digest('hex').slice(0,12);
writeFileSync('docs/index.html',html.replace('<script>/*GAME_CODE*/</script>',`<script src="play.js?v=${id}"></script>`));
writeFileSync('docs/play.js',js);
const files=['walls','leaves','asphalt','store'],urls={};
for(let file of files)urls['a/'+file+'.webp']='data:image/webp;base64,'+readFileSync('docs/a/'+file+'.webp').toString('base64');
for(let i=0;i<6;i++){const p="a/voice"+i+".mp3";urls[p]="data:audio/mpeg;base64,"+readFileSync("docs/"+p).toString("base64")}
let offline=html.replaceAll(/url\((a\/\w+\.woff2)\)/g,(_,file)=>'url(data:font/woff2;base64,'+readFileSync('docs/'+file).toString('base64')+')');
offline=offline.replace('/*GAME_CODE*/',()=>'window.ART='+JSON.stringify(urls)+';'+js);
offline=offline.replace('<a id="download" href="Dhanmondi-Drive.html" download>', '<a hidden id="download">');
offline+='\n<!-- '+read('docs/a/licenses.txt').replaceAll('--','–')+' -->';
writeFileSync('docs/Dhanmondi-Drive.html',offline);
