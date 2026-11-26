const source = await fetch('tokens.json').then(r => r.json());
const assets = await fetch('assets.json').then(r => r.json());
const exportedIcons = (await Promise.all(['exported-icons.json','review-icons.json','feedback-icons.json'].map(file=>fetch(file).then(r=>r.json())))).flat();
const byId = new Map(source.variables.map(v => [v.id, v]));
const byName = new Map(source.variables.map(v => [v.name, v]));
const colorCollection = source.collections.find(c => c.name.includes('Browser Variable'));
const modes = Object.fromEntries(colorCollection.modes.map(m => [m.name.includes('Dark') ? 'dark' : 'light', m.modeId]));
const root = document.documentElement;
const content = document.querySelector('#content');
const navGroups = [['概览',['overview','规范概览']],['组件',['buttons','按钮'],['forms','表单控件'],['menus','菜单与列表'],['settings','设置列表'],['feedback','反馈'],['dialogs','弹窗与浮层'],['composer','搜索与提问']],['应用',['browser','浏览器框架']],['资源',['icons','切图资源'],['colors','颜色变量']]];
const categories = navGroups.flatMap(g => g.slice(1));
const cssTokens = {
  'alpha-weak':'背景/半透明填充/弱透明底','alpha-reverse-strong':'背景/半透明填充/反向强','weak-hover':'交互/弱悬停','strong-selected':'交互/强选中','shadow-menu':'阴影/菜单/颜色','shadow-panel':'阴影/弹窗/颜色','shadow-toast':'阴影/悬停提示/颜色','surface-bg':'背景/表面背景', 'brand-tint-pressed':'主题色/蓝色描边与文字按钮按下', workspace:'背景/深层背景', surface:'背景/菜单、弹窗与工具栏', card:'背景/卡片与次要按钮',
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
const rawIcon=(file,style='')=>'<span aria-hidden="true" class="icon" style="--icon:url(assets/'+file+');'+style+'"></span>';
function icon(name) { return '<span aria-hidden="true" class="icon" style="--icon:url(assets/'+icons[name]+')"></span>'; }
function image(file, alt='') { return '<img class="asset" src="assets/'+file+'" alt="'+alt+'">'; }
function button(label, appearance='primary', size='', extra='') { return '<button class="ds-button '+appearance+' '+size+'" '+extra+'>'+label+'</button>'; }
function group(title, node, body, canvas=false) {
  const id='g-'+[...title].map(c=>c.charCodeAt(0)).join('');
  return '<section class="card" id="'+id+'"><div class="preview'+(canvas?' canvas':'')+'">'+body+'</div><div class="card-foot"><h2>'+title+'</h2><a target="_blank" rel="noreferrer" href="https://www.figma.com/design/UZ7lBn8owqLzarfDYM1j5Z?node-id='+node.replace(':','-')+'">Figma ↗</a></div></section>';
}
function switchButton(on=true, disabled=false) {
  return '<button type="button" role="switch" aria-checked="'+on+'" aria-label="设置开关" class="switch" '+(disabled?'disabled':'')+'><img src="assets/icon-1915-'+(on?'5684':'5700')+'.svg" alt=""></button>';
}
function searchBox(placeholder='搜索书签') {
  return '<label class="searchbox">'+icon('search')+'<input type="search" aria-label="'+placeholder+'" placeholder="'+placeholder+'"><button class="icon-button clear-search" aria-label="清空搜索">'+icon('close')+'</button></label>';
}
let selectCounter=0;
function selectBox(gray=false, folder=false) {
  const label=folder?'选择文件夹':'选择搜索引擎';const options=folder?['书签栏','其他书签']:['必应','Google','百度'];const id='select-'+(++selectCounter);
  return '<div class="select-wrap '+(gray?'gray':'')+'"><button class="field select-trigger" aria-label="'+label+'" aria-haspopup="listbox" aria-expanded="false" aria-controls="'+id+'"><span>'+options[0]+'</span>'+icon('down')+'</button><div class="select-options menu" id="'+id+'" role="listbox" aria-label="'+label+'" hidden>'+options.map((option,i)=>'<button class="menu-item" role="option" aria-selected="'+(!i)+'" tabindex="-1">'+option+'</button>').join('')+'</div></div>';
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
    group('分段切换','1952:3395','<div class="segmented"><button aria-pressed="true">搜索</button><button aria-pressed="false">问AI</button></div>');
  },
  menus() {
    return group('默认菜单 · 36 px / 14 px','1888:4270','<div class="menu">'+menuItem('添加标签页','add',true)+menuItem('上传文件或图片','edit')+'<hr class="separator"><div class="group-label">收藏夹</div>'+menuItem('设计资源','folder',true)+menuItem('常用链接','star')+'</div>',true)+
    group('紧凑菜单 · 32 px / 12 px','1888:4270','<div class="menu">'+menuItem('设计','folder',true,true)+menuItem('Figma Design UI Kit','edit',false,true)+menuItem('Google','search',false,true)+menuItem('ChatGPT','edit',false,true)+'</div>',true)+
    group('单选列表','2473:2725','<div class="stack" style="max-width:400px">'+[['合并两份书签（推荐）','合并标题和网址相同的书签。'],['使用这台电脑的书签','使用本机保存的书签。'],['使用当前账号的书签','使用账号中保存的书签。']].map(([h,d],i)=>'<label class="choice"><input class="radio" type="radio" name="bookmark-choice" '+(!i?'checked':'')+'><span><strong>'+h+'</strong><small>'+d+'</small></span><button class="ds-button small text-button choice-action" type="button" tabindex="-1">预览</button></label>').join('')+'</div>');
  },
  settings() {
    return group('设置项','1915:4805','<div class="settings-row"><div>浏览器弹窗<p>接收浏览器提供的提示信息</p></div>'+switchButton()+'</div><div class="settings-row"><div>默认搜索引擎</div>'+selectBox(true)+'</div><div class="settings-row"><div>默认浏览器<p>将浏览器设为默认应用</p></div>'+button('设置为默认浏览器')+'</div><div class="settings-row"><div>自定义主页</div><input class="field" aria-label="主页网址" placeholder="请输入网址" style="max-width:328px"></div>');
  },
  feedback() {
    return group('Toast','1985:26024','<div class="row">'+['默认','信息','成功','警告','危险'].map((label,i)=>'<button class="toast" data-toast="'+label+'">'+image(toastIcon(label))+'已经是最新版本</button>').join('')+'</div>');
  },
  dialogs() {
    return group('确认弹窗','2078:4290','<div class="row">'+[320,360,400].map(w=>button('打开 '+w+' px 弹窗','secondary','','data-dialog-width="'+w+'"')).join('')+'</div>')+
    group('跟随面板','2291:2836',panel(),true)+
    group('表单内容组合','2226:2906','<div class="panel"><div class="dialog-heading"><h2>编辑收藏夹</h2><button class="icon-button" aria-label="关闭">'+icon('close')+'</button></div><label class="form-label"><span>名称</span><input class="field" value="浏览器 PC 规范"></label><label class="form-label"><span>文件夹</span>'+selectBox(false,true)+'</label><div class="actions">'+button('完成')+button('取消','secondary')+'</div></div>',true);
  },
  composer() {
    return group('浏览器输入区','2142:5829','<div class="composer"><textarea aria-label="输入问题" placeholder="直接提问，也可以上传图片或文件"></textarea><div id="attachments" class="row"></div><div class="composer-foot"><button class="icon-button" id="attach" aria-label="添加附件">'+icon('add')+'</button><button class="send" id="send" disabled aria-label="发送">'+icon('send')+'</button></div><input type="file" id="file-input" hidden multiple></div>');
  },
  browser() { return group('Windows 框架','2011:4191',browserMarkup())+group('地址栏','2012:3463',addressMarkup()); },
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
  const control=(name,label)=>'<button class="icon-button" aria-label="'+label+'">'+icon(name)+'</button>';
  const tab=(label,file,selected=false)=>'<button class="tab '+(selected?'selected':'')+'"><span class="tab-inner">'+image(file)+'<span class="tab-name">'+label+'</span>'+rawIcon('icon-2012-3376.svg')+'</span></button>';
  return '<div class="browser"><div class="tabs"><button class="pinned-tab" aria-label="问 AI 常驻页签" aria-pressed="false"><span class="pinned-inner">'+image('icon-2045-3929.svg')+'</span></button>'+tab('新标签页','icon-2311-3085.svg',true)+tab('BBC.CN',asset('2011:4191','imgIcon'))+control('add','新建标签页')+'<div class="window-controls">'+[['3996','页签列表'],['4004','隐私模式'],['4012','皮肤']].map(([id,label])=>'<button class="shell-button" aria-label="'+label+'">'+rawIcon('icon-2011-'+id+'.svg','width:34px;height:34px')+'</button>').join('')+rawIcon('icon-2011-4014.svg','width:16px;height:34px')+['minimize','maximize','windowClose'].map((n,i)=>control(n,['最小化','最大化','关闭窗口'][i])).join('')+'</div></div><div class="toolbar"><div class="toolbar-nav">'+['back','forward','refresh','home'].map((n,i)=>control(n,['后退','前进','刷新','主页'][i])).join('')+'</div>'+addressMarkup()+'<div class="toolbar-tools"><button class="ask-ai">'+image('icon-2045-3929.svg')+'<span>问AI</span></button>'+[['2283-3132','插件'],['2283-3138','下载']].map(([id,label])=>'<button class="icon-button" aria-label="'+label+'">'+rawIcon('icon-'+id+'.svg')+'</button>').join('')+'<button class="restore-tabs" aria-label="恢复页签">'+rawIcon('icon-2282-2993.svg')+rawIcon('icon-2282-2999.svg')+'</button>'+control('more','更多')+'<button class="icon-button avatar-button" aria-label="个人中心">'+rawIcon('icon-2283-3158.svg','width:20px;height:20px')+'</button></div></div><div class="bookmarks">'+[['icon-2026-3766.svg','书签'],['icon-2026-3759.svg','手机书签'],['icon-2026-3770.svg','未命名文件夹']].map(([file,label])=>'<button class="bookmark">'+image(file)+'<span>'+label+'</span></button>').join('')+'</div></div>';
}
function addressMarkup(){return '<label class="address"><span class="address-search">'+icon('search')+'</span><input aria-label="地址栏" placeholder="在此进行搜索，或者输入网址"><button class="address-bookmark" aria-label="收藏此页">'+rawIcon('icon-2012-3461.svg','width:22px;height:22px')+'</button></label>';}
function toastIcon(state){return 'icon-1985-'+({'默认':'26027','信息':'26032','成功':'26027','警告':'26042','危险':'26047'}[state]||'26027')+'.svg';}
let toastTimer;
function toast(text='操作完成',state='默认') {
  const host=document.querySelector('#live-toast');
  host.innerHTML='<div class="toast">'+image(toastIcon(state))+'<span></span></div>';
  host.querySelector('span').textContent=text;
  clearTimeout(toastTimer);toastTimer=setTimeout(()=>host.replaceChildren(),2400);
}
function render() {
  const route=location.hash.slice(1)||'overview';
  const valid=pages[route]?route:'overview';
  document.querySelector('#page-title').textContent=categories.find(c=>c[0]===valid)[1];
  document.querySelector('#navigation').innerHTML=navGroups.map(([label,...items])=>'<p class="nav-label">'+label+'</p><div class="nav-items">'+items.map(([key,title])=>'<a href="#'+key+'" data-title="'+title+'" '+(key===valid?'aria-current="page"':'')+'>'+title+'</a>').join('')+'</div>').join('');
  content.innerHTML=pages[valid]();
  applySearch();
  content.querySelectorAll('.check').forEach(label=>{if(label.textContent==='半选')label.querySelector('input').indeterminate=true;});
  content.querySelectorAll('.switch').forEach(button=>button.onclick=()=>{const on=button.getAttribute('aria-checked')!=='true';button.setAttribute('aria-checked',String(on));button.querySelector('img').src='assets/icon-1915-'+(on?'5684':'5700')+'.svg';});
  content.querySelectorAll('.segmented button').forEach(button=>button.onclick=()=>button.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button))));
  content.querySelectorAll('.select-trigger').forEach(trigger=>{
    const list=trigger.nextElementSibling;
    const close=()=>{list.hidden=true;trigger.setAttribute('aria-expanded','false');};
    trigger.onclick=()=>{const open=list.hidden;list.hidden=!open;trigger.setAttribute('aria-expanded',String(open));if(open)list.querySelector('[aria-selected=true]').focus();};
    list.querySelectorAll('[role=option]').forEach(option=>option.onclick=()=>{trigger.querySelector('span').textContent=option.textContent;list.querySelectorAll('[role=option]').forEach(o=>o.setAttribute('aria-selected',String(o===option)));close();trigger.focus();});
    trigger.parentElement.onkeydown=e=>{if(e.key==='Escape'){close();trigger.focus();e.preventDefault();}if(['ArrowDown','ArrowUp','Home','End'].includes(e.key)){e.preventDefault();list.hidden=false;trigger.setAttribute('aria-expanded','true');const opts=[...list.children];let index=opts.indexOf(document.activeElement);index=e.key==='Home'?0:e.key==='End'?opts.length-1:(index+(e.key==='ArrowDown'?1:-1)+opts.length)%opts.length;opts[index].focus();}};
    trigger.parentElement.addEventListener('focusout',e=>{if(!trigger.parentElement.contains(e.relatedTarget))close();});
  });
  content.querySelectorAll('.clear-search').forEach(button=>button.onclick=()=>{const input=button.parentElement.querySelector('input');input.value='';input.focus();});
  content.querySelectorAll('[data-dialog-width]').forEach(button=>button.onclick=()=>{const modal=document.querySelector('#modal');modal.style.width=button.dataset.dialogWidth+'px';modal.showModal();});
  content.querySelectorAll('[data-toast]').forEach(button=>button.onclick=()=>toast('已经是最新版本',button.dataset.toast));
  content.querySelectorAll('.tab').forEach(tab=>tab.onclick=()=>{const pinned=content.querySelector('.pinned-tab');if(pinned){pinned.classList.remove('selected');pinned.setAttribute('aria-pressed','false');}tab.parentElement.querySelectorAll('.tab').forEach(t=>t.classList.toggle('selected',t===tab));});
  const pinned=content.querySelector('.pinned-tab');
  if(pinned)pinned.onclick=()=>{const on=!pinned.classList.contains('selected');pinned.classList.toggle('selected',on);pinned.setAttribute('aria-pressed',String(on));if(on)content.querySelectorAll('.tab').forEach(t=>t.classList.remove('selected'));else{const first=content.querySelector('.tab');if(first)first.classList.add('selected');}};
  const textarea=content.querySelector('.composer textarea');
  if(textarea){
    textarea.oninput=()=>{content.querySelector('#send').disabled=!textarea.value.trim();};
    content.querySelector('#send').onclick=()=>{toast('已发送示例问题');textarea.value='';textarea.oninput();};
    content.querySelector('#attach').onclick=()=>content.querySelector('#file-input').click();
    content.querySelector('#file-input').onchange=e=>{const list=content.querySelector('#attachments');list.replaceChildren();for(const file of [...e.target.files].slice(0,8)){const item=document.createElement('span');item.className='attachment';item.textContent=file.name;list.append(item);}};
  }
}
root.style.setProperty('--check-asset','url(assets/icon-1952-3289.svg)');
root.style.setProperty('--half-asset','url(assets/icon-1952-3296.svg)');
document.querySelector('[data-close]').innerHTML=icon('close');
document.querySelectorAll('[data-close]').forEach(button=>button.onclick=()=>document.querySelector('#modal').close());
document.querySelector('#confirm').onclick=()=>{document.querySelector('#modal').close();toast();};
document.addEventListener('pointerdown',e=>{document.querySelectorAll('.select-wrap').forEach(w=>{if(!w.contains(e.target)){w.querySelector('[role=listbox]').hidden=true;w.querySelector('.select-trigger').setAttribute('aria-expanded','false');}});});
document.querySelector('#theme-toggle').onclick=()=>{theme=theme==='light'?'dark':'light';applyTheme();if(location.hash==='#colors')render();};
window.addEventListener('hashchange',render);
document.querySelector('#search').addEventListener('input',applySearch);
function applySearch() {
  const q=document.querySelector('#search').value.trim().toLowerCase();
  document.querySelectorAll('#navigation .nav-items').forEach(items=>{
    let shown=0;
    items.querySelectorAll('a').forEach(a=>{const hit=!q||a.textContent.toLowerCase().includes(q);a.hidden=!hit;if(hit)shown++;});
    items.previousElementSibling.hidden=!!q||!shown;
    items.hidden=!!q&&!shown;
  });
}
applyTheme();render();
