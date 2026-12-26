import {createCanvas,loadImage,GlobalFonts} from '@napi-rs/canvas'
import {writeFileSync} from 'node:fs'
GlobalFonts.registerFromPath('node_modules/@fontsource-variable/geist/files/geist-latin-wght-normal.woff2','Geist')
const mark=await loadImage('../marks/transparent.png')
const sheet=createCanvas(900,600),preview=sheet.getContext('2d')
for(const [i,theme] of ['light','dark'].entries()){
 const bg=i?'#0d1117':'#ffffff',ink=i?'#ffffff':'#101418'
 for(const [j,name] of ['mark','quicksilver','qwen4'].entries()){
 const canvas=createCanvas(1280,1280),ctx=canvas.getContext('2d')
 ctx.drawImage(mark,0,j?-116:0)
 if(j){
 ctx.fillStyle=ink
 ctx.textAlign='center'
 ctx.font='600 '+(j===1?164:101)+'px Geist'
 ctx.fillText(j===1?'Quicksilver':'Qwen + Quicksilver',640,1090)
 writeFileSync('../marks/'+name+'-on-'+theme+'.png',canvas.toBuffer('image/png'))
 }
 ctx.globalCompositeOperation='destination-over'
 ctx.fillStyle=bg
 ctx.fillRect(0,0,1280,1280)
 if(j!==2)writeFileSync('../marks/'+name+'-'+theme+'.png',canvas.toBuffer('image/png'))
 preview.drawImage(canvas,j*300,i*300,300,300)
 }}
writeFileSync('../marks/preview.png',sheet.toBuffer('image/png'))
const fusion=await loadImage('../marks/fusion-graph.png')
for(const theme of ['light','dark']){
 const canvas=createCanvas(1280,1280),ctx=canvas.getContext('2d')
 ctx.drawImage(fusion,128,-12,1024,1024)
 ctx.fillStyle=theme==='dark'?'#fff':'#101418'
 ctx.font='600 152px Geist'
 ctx.textAlign='center'
 ctx.fillText('Fusion Graph',640,1110)
 writeFileSync('../marks/fusion-graph-on-'+theme+'.png',canvas.toBuffer('image/png'))
}
