const source = await fetch('tokens.json').then(r => r.json());
const assets = await fetch('assets.json').then(r => r.json());
const exportedIcons = await fetch('exported-icons.json').then(r => r.json());
const byId = new Map(source.variables.map(v => [v.id, v]));
const byName = new Map(source.variables.map(v => [v.name, v]));
const colorCollection = source.collections.find(c => c.name.includes('Browser Variable'));
const modes = Object.fromEntries(colorCollection.modes.map(m => [m.name.includes('Dark') ? 'dark' : 'light', m.modeId]));
const root = document.documentElement;
const content = document.querySelector('#content');
const categories = [['overview','规范概览'],['buttons','按钮'],['forms','表单控件'],['menus','菜单与列表'],['settings','设置列表'],['feedback','反馈'],['dialogs','弹窗与浮层'],['composer','搜索与提问'],['browser','浏览器框架'],['icons','切图资源'],['colors','颜色变量']];
const cssTokens = {
  workspace:'背景/深层背景', surface:'背景/菜单、弹窗与工具栏', card:'背景/卡片与次要按钮',
  shallow:'背景/浅层背景', text:'文字·图标/主要', secondary:'文字·图标/次要', muted:'文字·图标/辅助',
  weak:'文字·图标/输入提示与弱图标', brand:'主题色/主题蓝', 'brand-hover':'主题色/主要按钮悬停',
  'brand-pressed':'主题色/主要按钮按下', 'brand-tint':'主题色/蓝色描边与文字按钮悬停',
  border:'边框/默认边框', line:'边框/分割线', 'input-border':'边框/输入框',
  hover:'交互/默认悬停', pressed:'交互/按下和选中', inverse:'背景/反色提示',
  'on-inverse':'文字·图标/反色提示', 'on-brand':'文字·图标/彩色实底按钮前景',
  tabbar:'背景/浏览器框架/页签栏', 'active-surface':'背景/浏览器框架/活动表面'
};
function value(variable, theme, seen = new Set()) {
  if (!variable || seen.has(variable.id)) return null;
  seen.add(variable.id);
  const val = variable.values[modes[theme]] ?? Object.values(variable.values)[0];
  return val?.type === 'VARIABLE_ALIAS' ? value(byId.get(val.id), theme, seen) : val;
}
function color(val) {
  return val && typeof val === 'object' ? 'rgb(' + [val.r,val.g,val.b].map(n => Math.round(n*255)).join(' ') + ' / ' + (val.a ?? 1) + ')' : String(val);
}
let theme = localStorage.getItem('pc-spec-theme') || 'light';
function applyTheme() {
  root.dataset.theme = theme;
  for (const [key,name] of Object.entries(cssTokens)) {
    const v = value(byName.get(name), theme);
    if (v) root.style.setProperty('--'+key, color(v));
  }
  document.querySelector('#theme-toggle').textContent = theme === 'light' ? '切换深色' : '切换浅色';
  document.querySelector('#theme-toggle').setAttribute('aria-pressed', String(theme === 'dark'));
  localStorage.setItem('pc-spec-theme', theme);
}
function asset(node, name) { return assets.find(a => a.node === node && a.name === name)?.file; }
const icons = {
  close:'icon-2282-3035.svg', down:'icon-2311-3372.svg', search:'icon-2272-2936.svg',
  add:'icon-2282-2894.svg', edit:'icon-2272-2853.svg', next:'icon-2210-2432.svg',
  send:'icon-2282-3051.svg', folder:'icon-2026-3770.svg', star:'icon-2026-3766.svg',
  back:'icon-2282-2799.svg', forward:'icon-2282-2814.svg', refresh:'icon-2282-2829.svg', home:'icon-2282-2864.svg',
  minimize:'icon-2282-2949.svg', maximize:'icon-2282-2957.svg', windowClose:'icon-2282-2973.svg', more:'icon-2282-2919.svg'
};
function icon(name) { return '<span aria-hidden="true" class="icon" style="--icon:url(assets/'+icons[name]+')"></span>'; }
function image(file, alt='') { return '<img class="asset" src="assets/'+file+'" alt="'+alt+'">'; }
function button(label, appearance='primary', size='', extra='') { return '<button class="ds-button '+appearance+' '+size+'" '+extra+'>'+label+'</button>'; }
function group(title, node, body, canvas=false) {
  return '<section class="group"><div class="group-heading"><h2>'+title+'</h2><a target="_blank" rel="noreferrer" href="https://www.figma.com/design/UZ7lBn8owqLzarfDYM1j5Z?node-id='+node.replace(':','-')+'">Figma 来源</a></div><div class="stage'+(canvas?' canvas':'')+'">'+body+'</div></section>';
}
function switchButton(on=true, disabled=false) {
  return '<button type="button" role="switch" aria-checked="'+on+'" aria-label="设置开关" class="switch" '+(disabled?'disabled':'')+'><img src="assets/'+asset('1915:5716',on?'imgOn':'imgOff')+'" alt=""></button>';
}
function searchBox(placeholder='搜索书签') {
  return '<label class="searchbox">'+icon('search')+'<input type="search" aria-label="'+placeholder+'" placeholder="'+placeholder+'"><button class="icon-button clear-search" aria-label="清空搜索">'+icon('close')+'</button></label>';
}
function selectBox(gray=false, folder=false) {
  return '<div class="select-wrap '+(gray?'gray':'')+'"><select class="field" aria-label="'+(folder?'选择文件夹':'选择搜索引擎')+'">'+(folder?'<option>书签栏</option><option>其他书签</option>':'<option>必应</option><option>Google</option><option>百度</option>')+'</select>'+icon('down')+'</div>';
}
function check(label, checked=false, disabled=false) {
  return '<label class="check"><input type="checkbox" '+(checked?'checked ':'')+(disabled?'disabled ':'')+'>'+label+'</label>';
}
function menuItem(label, leading='folder', tail=false, compact=false) {
  return '<button class="menu-item '+(compact?'compact':'')+'">'+icon(leading)+'<span>'+label+'</span>'+(tail?'<span class="tail">'+icon('next')+'</span>':'')+'</button>';
}
function panel() {
  return '<div class="panel"><div class="dialog-heading"><h2>面板标题</h2><button class="icon-button" aria-label="关闭面板">'+icon('close')+'</button></div><p>说明当前操作的影响，帮助用户作出决定。</p><div class="actions">'+button('完成')+button('取消','secondary')+'</div></div>';
}
const pages = {
  overview() {
    return '<p class="intro">从 Figma 现有规范实现的 HTML 组件。查看尺寸与状态，切换浅色和深色，并直接操作菜单、表单和弹窗。每组组件附原始节点，图标使用本地保存的 Figma 切图。</p>'+
    group('浏览器框架','2011:4191',browserMarkup())+
    group('常用组件','1868:3049','<div class="row">'+button('主要按钮')+button('次要按钮','secondary')+switchButton()+check('选项',true)+'</div>')+
    group('维护方式','1:2','<div class="stack"><p>Figma 管理组件、样式与变量；HTML 管理可操作的实现。规范更新时同步导出资源与变量，检查各状态。</p><p>当前资源清单保存每个切图的来源节点，颜色从本次读取的 Figma 变量生成。普通网页示例模拟浏览器行为。</p></div>');
  },
  buttons() {
    const states=['默认','悬停','按下','禁用'];
    let grid='<div class="states"><span></span>'+states.map(t=>'<span class="state-title">'+t+'</span>').join('');
    for(const [size,name] of [['large','大 · 44'],['','中 · 36'],['small','小 · 28']]) {
      for(const appearance of ['primary','secondary','outline','text-button']) {
        grid+='<span class="state-title">'+name+'<br>'+({primary:'面形',secondary:'线形',outline:'蓝色描边','text-button':'蓝色文字'}[appearance])+'</span>';
        grid+=states.map((_,i)=>button('按钮文案',appearance,size,(i===3?'disabled':'data-state="'+['default','hover','pressed'][i]+'"'))).join('');
      }
    }
    grid+='</div>';
    return group('纯文本按钮','1868:3049',grid)+group('图标与文本','1868:3049','<div class="row">'+button(icon('edit'),'primary','icon-only','aria-label="新建对话"')+button(icon('edit')+'按钮文案')+button(icon('edit'),'secondary','icon-only','aria-label="编辑"')+button(icon('edit')+'按钮文案','secondary')+'</div>');
  },
  forms() {
    return group('输入框 · 36 px','2125:4500','<div class="demo-grid"><label class="form-label"><span>默认</span><input class="field" placeholder="请输入窗口名称"></label><label class="form-label"><span>已输入</span><input class="field" value="我的浏览器窗口"></label><label class="form-label"><span>禁用</span><input class="field" placeholder="请输入窗口名称" disabled></label></div>')+
    group('通用搜索框 · 36 px','2401:2690',searchBox())+
    group('下拉选择器','1970:3332','<div class="row">'+selectBox()+selectBox(true)+'</div>')+
    group('复选框与开关','1952:3297','<div class="stack"><div class="row">'+check('未选中')+check('已选中',true)+check('禁用',true,true)+check('半选')+'</div><div class="row">'+switchButton(false)+switchButton(true)+switchButton(true,true)+'</div></div>')+
    group('分段切换','1952:3395','<div class="segmented"><button aria-pressed="true">搜索</button><button aria-pressed="false">问 AI</button></div>');
  },
  menus() {
    return group('默认菜单 · 36 px / 14 px','1888:4270','<div class="menu">'+menuItem('添加标签页','add',true)+menuItem('上传文件或图片','edit')+'<hr class="separator"><div class="group-label">收藏夹</div>'+menuItem('设计资源','folder',true)+menuItem('常用链接','star')+'</div>',true)+
    group('紧凑菜单 · 32 px / 12 px','1888:4270','<div class="menu">'+menuItem('设计','folder',true,true)+menuItem('Figma Design UI Kit','edit',false,true)+menuItem('Google','search',false,true)+menuItem('ChatGPT','edit',false,true)+'</div>',true)+
    group('单选列表','2473:2725','<div class="stack" style="max-width:400px">'+[['合并两份书签（推荐）','合并标题和网址相同的书签。'],['使用这台电脑的书签','使用本机保存的书签。'],['使用当前账号的书签','使用账号中保存的书签。']].map(([h,d],i)=>'<label class="choice"><input class="radio" type="radio" name="bookmark-choice" '+(!i?'checked':'')+'><span><strong>'+h+'</strong><small>'+d+'</small></span></label>').join('')+'</div>');
  },
  settings() {
    return group('设置项','1915:4805','<div class="settings-row"><div>浏览器弹窗<p>接收浏览器提供的提示信息</p></div>'+switchButton()+'</div><div class="settings-row"><div>默认搜索引擎</div>'+selectBox(true)+'</div><div class="settings-row"><div>默认浏览器<p>将浏览器设为默认应用</p></div>'+button('设置为默认浏览器')+'</div><div class="settings-row"><div>自定义主页</div><input class="field" aria-label="主页网址" placeholder="请输入网址" style="max-width:328px"></div>');
  },
  feedback() {
    return group('Toast','1985:26024','<div class="row">'+['默认','信息','成功','警告','危险'].map((label,i)=>'<button class="toast" data-toast="'+label+'">'+image(asset('1985:26024',['imgIconToast','imgIconToast1','imgIconToast','imgIconToast2','imgIconToast3'][i]))+'已经是最新版本</button>').join('')+'</div>');
  },
  dialogs() {
    return group('确认弹窗','2078:4290','<div class="row">'+[320,360,400].map(w=>button('打开 '+w+' px 弹窗','secondary','','data-dialog-width="'+w+'"')).join('')+'</div>')+
    group('跟随面板','2291:2836',panel(),true)+
    group('表单内容组合','2226:2906','<div class="panel"><div class="dialog-heading"><h2>编辑收藏夹</h2><button class="icon-button" aria-label="关闭">'+icon('close')+'</button></div><label class="form-label"><span>名称</span><input class="field" value="浏览器 PC 规范"></label><label class="form-label"><span>文件夹</span>'+selectBox(false,true)+'</label><div class="actions">'+button('完成')+button('取消','secondary')+'</div></div>',true);
  },
  composer() {
    return group('浏览器输入区','2142:5829','<div class="composer"><textarea aria-label="输入问题" placeholder="直接提问，也可以上传图片或文件"></textarea><div id="attachments" class="row"></div><div class="composer-foot"><button class="icon-button" id="attach" aria-label="添加附件">'+icon('add')+'</button><button class="send" id="send" disabled aria-label="发送">'+icon('send')+'</button></div><input type="file" id="file-input" hidden multiple></div>');
  },
  browser() { return group('Windows 框架','2011:4191',browserMarkup())+group('地址栏','2012:3463','<div class="address" style="max-width:800px">'+icon('search')+'<input aria-label="地址栏" placeholder="在此进行搜索，或者输入网址">'+icon('star')+'</div>'); },
  icons() {
    const files=[...new Set([...assets,...exportedIcons].map(a=>a.file))];
    return '<p class="intro">以下文件均从本次 Figma 设计上下文导出。文件名与来源节点的映射保存在 assets.json。</p>'+group('本地切图资源','1:3','<div class="asset-grid">'+files.map(file=>'<div class="asset-cell"><img loading="lazy" src="assets/'+file+'" alt="'+file+'"><span>'+file+'</span></div>').join('')+'</div>');
  },
  colors() {
    const colors=source.variables.filter(v=>v.type==='COLOR');
    return '<p class="intro">颜色来自当前 Figma 变量快照。切换主题查看解析后的颜色。</p>'+group('颜色变量','1:2',colors.map(v=>{const c=value(v,theme);return '<div class="token-row"><span>'+v.name+'</span><span class="swatch" style="background:'+color(c)+'"></span><code>'+color(c)+'</code></div>';}).join(''));
  }
};
function browserMarkup() {
  return '<div class="browser"><div class="tabs"><button class="tab selected">'+image('icon-2311-3085.svg')+'新标签页<span class="icon-button">'+icon('close')+'</span></button><button class="tab">'+image(asset('2011:4191','imgIcon'))+'BBC.CN<span class="icon-button">'+icon('close')+'</span></button><button class="icon-button" aria-label="新建标签页">'+icon('add')+'</button><div class="window-controls">'+['minimize','maximize','windowClose'].map((n,i)=>'<button class="icon-button" aria-label="'+['最小化','最大化','关闭窗口'][i]+'">'+icon(n)+'</button>').join('')+'</div></div><div class="toolbar">'+['back','forward','refresh','home'].map((n,i)=>'<button class="icon-button" aria-label="'+['后退','前进','刷新','主页'][i]+'">'+icon(n)+'</button>').join('')+'<label class="address">'+icon('search')+'<input aria-label="搜索或输入网址" placeholder="在此进行搜索，或者输入网址">'+icon('star')+'</label>'+button('问 AI','secondary','small')+'<button class="icon-button" aria-label="更多">'+icon('more')+'</button></div><div class="bookmarks"><span>'+image(icons.star)+'书签</span><span>'+image(asset('2011:4191','imgGroup1597879516'))+'手机书签</span><span>'+image(icons.folder)+'未命名文件夹</span><span>'+image(asset('2011:4191','imgFigma11'))+'Figma Design UI Kit</span></div><div class="browser-content">浏览器内容区域</div></div>';
}
let toastTimer;
function toast(text='操作完成') {
  const host=document.querySelector('#live-toast');
  host.innerHTML='<div class="toast">'+image(asset('1985:26024','imgIconToast'))+'<span></span></div>';
  host.querySelector('span').textContent=text;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>host.replaceChildren(),2400);
}
function render() {
  const route=location.hash.slice(1)||'overview';
  const valid=pages[route]?route:'overview';
  document.querySelector('#page-title').textContent=categories.find(c=>c[0]===valid)[1];
  document.querySelector('#navigation').innerHTML=categories.map(([key,title])=>'<a href="#'+key+'" '+(key===valid?'aria-current="page"':'')+'>'+title+'</a>').join('');
  content.innerHTML=pages[valid]();
  content.querySelectorAll('.check').forEach(label=>{if(label.textContent==='半选')label.querySelector('input').indeterminate=true;});
  content.querySelectorAll('.switch').forEach(button=>button.onclick=()=>{const on=button.getAttribute('aria-checked')!=='true';button.setAttribute('aria-checked',String(on));button.querySelector('img').src='assets/'+asset('1915:5716',on?'imgOn':'imgOff');});
  content.querySelectorAll('.segmented button').forEach(button=>button.onclick=()=>button.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button))));
  content.querySelectorAll('.clear-search').forEach(button=>button.onclick=()=>{const input=button.parentElement.querySelector('input');input.value='';input.focus();});
  content.querySelectorAll('[data-dialog-width]').forEach(button=>button.onclick=()=>{const modal=document.querySelector('#modal');modal.style.width=button.dataset.dialogWidth+'px';modal.showModal();});
  content.querySelectorAll('[data-toast]').forEach(button=>button.onclick=()=>toast('已经是最新版本'));
  content.querySelectorAll('.tab').forEach(tab=>tab.onclick=()=>tab.parentElement.querySelectorAll('.tab').forEach(t=>t.classList.toggle('selected',t===tab)));
  const textarea=content.querySelector('.composer textarea');
  if(textarea){
    textarea.oninput=()=>{content.querySelector('#send').disabled=!textarea.value.trim();};
    content.querySelector('#send').onclick=()=>{toast('已发送示例问题');textarea.value='';textarea.oninput();};
    content.querySelector('#attach').onclick=()=>content.querySelector('#file-input').click();
    content.querySelector('#file-input').onchange=e=>{const list=content.querySelector('#attachments');list.replaceChildren();for(const file of [...e.target.files].slice(0,8)){const item=document.createElement('span');item.className='attachment';item.textContent=file.name;list.append(item);}};
  }
}
root.style.setProperty('--check-asset','url(assets/'+asset('1952:3297','img')+')');
root.style.setProperty('--half-asset','url(assets/'+asset('1952:3297','img1')+')');
document.querySelector('[data-close]').innerHTML=icon('close');
document.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>document.querySelector('#modal').close());
document.querySelector('#confirm').onclick=()=>{document.querySelector('#modal').close();toast();};
document.querySelector('#theme-toggle').onclick=()=>{theme=theme==='light'?'dark':'light';applyTheme();if(location.hash==='#colors')render();};
window.addEventListener('hashchange',render);
applyTheme();render();
