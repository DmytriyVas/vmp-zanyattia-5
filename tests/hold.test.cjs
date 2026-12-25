// Довге натискання по фото не повинно відкривати меню браузера: фото не ловить дотик, а меню скасовано.
const test=require('node:test'),assert=require('node:assert/strict'),fs=require('fs'),path=require('path');
const read=f=>fs.readFileSync(path.join(__dirname,'../p441',f),'utf8');
test('фото на сцені не перехоплює утримання',()=>{
 assert.match(read('theme.css'),/#game image,#game img\{pointer-events:none/);
 assert.match(read('game.js'),/addEventListener\('contextmenu'[\s\S]*?preventDefault/);
 assert.match(read('game.js'),/addEventListener\('touchstart'[\s\S]*?#mnSvg,#obSvg[\s\S]*?passive:false/);
});
