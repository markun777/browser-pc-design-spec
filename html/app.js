const source = await fetch('tokens.json?v=20261209-border-rename').then(r => r.json());
const assets = await fetch('assets.json?v=20261202-icon-catalog').then(r => r.json());
const iconCatalog = await fetch('icon-catalog.json?v=20261214-six-sections').then(r => r.json());
const byId = new Map(source.variables.map(v => [v.id, v]));
const byName = new Map(source.variables.map(v => [v.name, v]));
const colorCollection = source.collections.find(c => c.name.includes('Browser Variable'));
const modes = Object.fromEntries(colorCollection.modes.map(m => [m.name.includes('Dark') ? 'dark' : 'light', m.modeId]));
const root = document.documentElement;
const content = document.querySelector('#content');
const navGroups = [['概览',['overview','规范概览']],['组件',['buttons','按钮'],['forms','表单控件'],['menus','菜单与列表'],['settings','设置列表'],['feedback','反馈'],['dialogs','弹窗与浮层'],['composer','搜索与提问']],['应用',['browser','浏览器框架'],['ai-demos','AI 场景 Demo']],['资源',['icons','切图资源'],['colors','颜色变量']]];
const categories = navGroups.flatMap(g => g.slice(1));
const cssTokens = {
  'alpha-weak':'背景/半透明填充/弱透明底','alpha-reverse-strong':'背景/半透明填充/反向强','weak-hover':'交互/弱悬停','strong-selected':'交互/强选中','shadow-menu':'阴影/菜单/颜色','shadow-panel':'阴影/弹窗/颜色','shadow-toast':'阴影/悬停提示/颜色','surface-bg':'背景/表面背景', 'brand-tint-pressed':'主题色/蓝色描边与文字按钮按下', workspace:'背景/深层背景', surface:'背景/菜单、弹窗与工具栏', card:'背景/卡片与次要按钮',
  shallow:'背景/浅层背景', text:'文字·图标/主要', secondary:'文字·图标/次要', muted:'文字·图标/辅助',
  weak:'文字·图标/输入提示与弱图标', brand:'主题色/主题蓝', 'brand-hover':'主题色/主要按钮悬停',
  'brand-pressed':'主题色/主要按钮按下', 'brand-tint':'主题色/蓝色描边与文字按钮悬停',
  border:'边框/默认描边', line:'边框/分割线', 'input-border':'边框/输入框', danger:'状态色/危险 · 主色',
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
  close:'通用操作-关闭.svg', down:'通用操作-下向尖括号.svg', search:'AI-与划词-搜索-16px.svg',
  add:'浏览器工具栏-新建页签-16px.svg', edit:'AI-与划词-新对话-16px.svg', next:'通用操作-右向尖括号.svg',
  send:'AI-与划词-发送-16px.svg', attach:'AI-与划词-添加附件.svg',
  back:'浏览器工具栏-后退-16px.svg', forward:'浏览器工具栏-前进-16px.svg', refresh:'浏览器工具栏-刷新.svg', home:'浏览器工具栏-主页.svg',
  minimize:'Windows-窗口控制-最小化.svg', maximize:'Windows-窗口控制-最大化.svg', windowClose:'Windows-窗口控制-关闭.svg', more:'通用操作-更多.svg'
};
const rawIcon=(file,style='')=>'<span aria-hidden="true" class="icon" style="--icon:url(assets/'+file+'?v=20261215a);'+style+'"></span>';
function icon(name) { return '<span aria-hidden="true" class="icon" data-icon="'+name+'" style="--icon:url(assets/'+icons[name]+'?v=20261215a)"></span>'; }
function image(file, alt='') { return '<img class="asset" src="assets/'+file+'?v=20261215a" alt="'+alt+'">'; }
function button(label, appearance='primary', size='', extra='') { return '<button class="ds-button '+appearance+' '+size+'" '+extra+'>'+label+'</button>'; }
function group(title, node, body, canvas=false, fileKey='UZ7lBn8owqLzarfDYM1j5Z') {
  const id='g-'+[...title].map(c=>c.charCodeAt(0)).join('');
  return '<section class="card" id="'+id+'"><div class="card-heading"><h2>'+title+'</h2><a target="_blank" rel="noreferrer" href="https://www.figma.com/design/'+fileKey+'?node-id='+node.replace(':','-')+'">Figma ↗</a></div><div class="preview'+(canvas?' canvas':'')+'">'+body+'</div></section>';
}
const switchIcon = on => on ? '开关-on-交互-默认.svg' : '开关-off-交互-默认.svg';
function switchButton(on=true, disabled=false) {
  return '<button type="button" role="switch" aria-checked="'+on+'" aria-label="设置开关" class="switch" '+(disabled?'disabled':'')+'><img src="assets/'+switchIcon(on)+'" alt=""></button>';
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
function menuItem(label, leading, tail=false, compact=false) {
  const sizes = {};
  const multitone = new Set(['书签栏-文件夹.svg','类型-文本.svg','类型-字体.svg','类型-未知文件.svg']);
  const leadingIcon = leading?.endsWith('.png') || multitone.has(leading) ? image(leading) : leading ? rawIcon(leading, sizes[leading] ? 'mask-size:'+sizes[leading] : '') : '';
  return '<button class="menu-item '+(compact?'compact':'')+'">'+leadingIcon+'<span>'+label+'</span>'+(tail?'<span class="tail">'+icon('next')+'</span>':'')+'</button>';
}
function panel() {
  return '<div class="panel"><div class="dialog-heading"><h2>面板标题</h2><button class="icon-button" aria-label="关闭面板">'+icon('close')+'</button></div><p>说明当前操作的影响，帮助用户作出决定。</p><div class="actions">'+button('完成')+button('取消','secondary')+'</div></div>';
}
function selectionToolbar() {
  const items = [
    ['复制','通用操作-复制.svg'], ['问 AI','ask-ai-3x.png'],
    ['打开','AI-与划词-打开.svg'], ['搜索','AI-与划词-搜索-16px.svg'],
    ['解读','AI-与划词-大纲.svg'], ['总结','AI-与划词-思考.svg'], ['翻译','AI-与划词-翻译.svg']
  ];
  return '<div class="selection-stage"><div class="selection-toolbar" role="group" aria-label="划词工具栏">'+items.map(([label,file])=>'<button type="button">'+(file.endsWith('.png')?image(file):rawIcon(file))+'<span>'+label+'</span></button>').join('')+'</div></div>';
}

function bindSelectionToolbar() {
  const bar = content.querySelector('.selection-toolbar');
  if (!bar) return;
  const stage = bar.parentElement;
  let x = 0, y = 0, drag;
  bar.addEventListener('pointerdown', event => {
    if (drag || event.button !== 0 || event.target.closest('button')) return;
    drag = {id:event.pointerId, x:event.clientX-x, y:event.clientY-y};
    bar.setPointerCapture(event.pointerId);
    bar.classList.add('dragging');
  });
  bar.addEventListener('pointermove', event => {
    if (drag?.id !== event.pointerId) return;
    x = Math.max(0,Math.min(event.clientX-drag.x,stage.clientWidth-bar.offsetWidth));
    y = Math.max(0,Math.min(event.clientY-drag.y,stage.clientHeight-bar.offsetHeight));
    bar.style.transform = 'translate('+x+'px,'+y+'px)';
  });
  for (const type of ['pointerup','pointercancel','lostpointercapture']) {
    bar.addEventListener(type,event => {
      if (drag?.id !== event.pointerId) return;
      drag = null;
      bar.classList.remove('dragging');
    });
  }
  bar.addEventListener('click',event => {
    const action = event.target.closest('button');
    if (action) toast(action.textContent+' · 操作演示');
  });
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
    group('分段切换','1952:3395','<div class="segmented"><button aria-pressed="true">搜索</button><button aria-pressed="false">问AI</button></div>')+
    group('分段切换 B · 底部指示线','2909:25390','<div class="row">'+[['网页','图片','视频'],['网页','较长的分类名称','视频']].map(labels=>'<div class="segmented-b">'+labels.map((label,i)=>'<button aria-pressed="'+(i===1)+'">'+label+'</button>').join('')+'</div>').join('')+'</div>');
  },
  menus() {
    return group('默认菜单 · 36 px / 14 px','1888:4270','<div class="menu">'+menuItem('添加标签页','menu-add-16px.svg')+menuItem('上传文件或图片','menu-upload-16px.svg')+'<hr class="separator"><div class="group-label">收藏夹</div>'+menuItem('设计资源','书签栏-打开文件夹.png',true)+menuItem('常用链接','menu-star.svg')+'</div>',true)+
    group('紧凑菜单 · 32 px / 12 px','1888:4270','<div class="menu">'+menuItem('设计','书签栏-打开文件夹.png',true,true)+menuItem('Figma Design UI Kit','menu-link.svg',false,true)+menuItem('Google','menu-link.svg',false,true)+menuItem('ChatGPT','menu-link.svg',false,true)+'</div>',true)+
    group('单选列表','2473:2725','<div class="stack" style="max-width:400px">'+[['合并两份书签（推荐）','合并标题和网址相同的书签。'],['使用这台电脑的书签','使用本机保存的书签。'],['使用当前账号的书签','使用账号中保存的书签。']].map(([h,d],i)=>'<label class="choice"><input class="radio" type="radio" name="bookmark-choice" '+(!i?'checked':'')+'><span><strong>'+h+'</strong><small>'+d+'</small></span><button class="ds-button small text-button choice-action" type="button" tabindex="-1">预览</button></label>').join('')+'</div>');
  },
  settings() {
    return group('设置项','1915:4805','<div class="settings-list"><div class="settings-row"><div>浏览器弹窗<p>接收浏览器提供的提示信息</p></div>'+switchButton()+'</div><div class="settings-row"><div>默认搜索引擎</div>'+selectBox(true)+'</div><div class="settings-row"><div>默认浏览器<p>将浏览器设为默认应用</p></div>'+button('设置为默认浏览器')+'</div><div class="settings-row"><div>自定义主页</div><input class="field" aria-label="主页网址" placeholder="请输入网址" style="max-width:328px"></div></div>');
  },
  feedback() {
    return group('Toast','1985:26024','<div class="row">'+['默认','信息','成功','警告','危险'].map((label,i)=>'<button class="toast" data-toast="'+label+'">'+image(toastIcon(label))+'已经是最新版本</button>').join('')+'</div>');
  },
  dialogs() {
    return group('确认弹窗','2078:4290','<div class="row">'+[280,320,360,400,440,480,520,560,600,640].map(w=>button('打开 '+w+' px 弹窗','secondary','','data-dialog-width="'+w+'"')).join('')+'</div>')+
    group('跟随面板','2291:2836',panel(),true)+
    group('表单内容组合','144:1754','<div class="panel"><div class="dialog-heading"><h2>编辑收藏夹</h2><button class="icon-button" aria-label="关闭">'+icon('close')+'</button></div><label class="form-label"><span>名称</span><input class="field" value="浏览器 PC 规范"></label><div class="form-label folder-field"><span>文件夹</span>'+selectBox(false,true)+'</div><div class="actions">'+button('完成')+button('取消','secondary')+'</div></div>',true,'yW4AKtnztP3p5uvDLMBKYw');
  },
  composer() {
    return group('浏览器输入区','2142:5829','<div class="composer"><textarea aria-label="输入问题" placeholder="直接提问，也可以上传图片或文件"></textarea><div id="attachments" class="row"></div><div class="composer-foot"><button class="icon-button" id="attach" aria-label="添加附件">'+icon('attach')+'</button><button class="send" id="send" disabled aria-label="发送">'+icon('send')+'</button></div><input type="file" id="file-input" hidden multiple></div>')+
    group('划词工具栏','10:1939',selectionToolbar(),false,'zcgyJ0rImV0CKy6JstWcUL');
  },
  browser() { return group('Windows 框架','2011:4191',browserMarkup())+group('地址栏','2012:3463',addressMarkup()); },
  'ai-demos'() {
    const demos = [
      ['Browser-Bot-Home.html','AI 助手 · 首页','浏览器框架内嵌 AI 助手首页，含独立浅色主题。'],
      ['Assistant-UI-Markdown-Preview.html','assistant-ui · Markdown 样式','AI 回复中 Markdown 内容的排版预览。'],
      ['Assistant-UI-Tool-Icons.html','assistant-ui · 工具图标','AI 工具调用图标集合。']
    ];
    return '<p class="intro">独立 AI 场景演示页，供 H5 Demo 组合复用。各页为独立完整文档，不随组件库主题切换；点击卡片打开新页面。</p>'+
    '<div class="demo-list">'+demos.map(([file,title,desc])=>'<a class="demo-link" href="'+file+'" target="_blank" rel="noreferrer"><span class="demo-text"><strong>'+title+'</strong><small>'+desc+'</small></span><span class="demo-open">打开 ↗</span></a>').join('')+'</div>';
  },
  icons() {
    const categories = Map.groupBy(iconCatalog, icon => icon.category);
    return [...categories].map(([category, icons]) => group(category,'1:3','<div class="asset-grid">'+icons.map(({name,file,node})=>'<div class="asset-cell"><div class="asset-preview"><img decoding="async" src="assets/'+encodeURIComponent(file)+'?v=20261215a" alt=""></div><div class="asset-details"><span>'+name+'</span><small>'+file+'</small><a href="https://www.figma.com/design/UZ7lBn8owqLzarfDYM1j5Z?node-id='+node.replace(':','-')+'" target="_blank" rel="noreferrer">来源 ↗</a></div></div>').join('')+'</div>')).join('');
  },
  colors() {
    const colors=source.variables.filter(v=>v.type==='COLOR');
    return '<p class="intro">颜色来自当前 Figma 变量快照。切换主题查看解析后的颜色。</p>'+group('颜色变量','1:2',colors.map(v=>{const c=value(v,theme);return '<div class="token-row"><span>'+v.name+'</span><span class="swatch" style="background:'+color(c)+'"></span><code>'+color(c)+'</code></div>';}).join(''));
  }
};
function browserMarkup() {
  const control=(name,label)=>'<button class="icon-button" aria-label="'+label+'">'+icon(name)+'</button>';
  const tab=(label,file,selected=false)=>'<button class="tab '+(selected?'selected':'')+'"><span class="tab-inner">'+image(file)+'<span class="tab-name">'+label+'</span>'+rawIcon('Close-small-关闭-小.svg')+'</span></button>';
  return '<div class="browser"><div class="tabs"><button class="pinned-tab" aria-label="问 AI 常驻页签" aria-pressed="false"><span class="pinned-inner">'+image('ask-ai-3x.png')+'</span></button>'+tab('新标签页','new-tab-3x.png',true)+tab('BBC.CN',asset('2011:4191','imgIcon'))+control('add','新建标签页')+'<div class="window-controls">'+[['标签-16px.svg','页签列表'],['Windows-窗口控制-无痕模式.svg','隐私模式'],['Windows-窗口控制-皮肤中心.svg','皮肤']].map(([id,label])=>'<button class="shell-button" aria-label="'+label+'">'+rawIcon(id)+'</button>').join('')+rawIcon('分割.svg','width:16px;height:34px')+['minimize','maximize','windowClose'].map((n,i)=>'<button class="icon-button'+(n==='windowClose'?' window-close':'')+'" aria-label="'+['最小化','最大化','关闭窗口'][i]+'">'+icon(n)+'</button>').join('')+'</div></div><div class="toolbar"><div class="toolbar-nav">'+['back','forward','refresh','home'].map((n,i)=>control(n,['后退','前进','刷新','主页'][i])).join('')+'</div>'+addressMarkup()+'<div class="toolbar-tools"><button class="ask-ai">'+image('ask-ai-3x.png')+'<span>问AI</span></button>'+[['浏览器工具栏-插件中心.svg','插件'],['浏览器工具栏-下载.svg','下载']].map(([id,label])=>'<button class="icon-button" aria-label="'+label+'">'+rawIcon(id)+'</button>').join('')+'<div class="restore-tabs" role="group" aria-label="页签恢复"><button type="button" aria-label="恢复页签"></button><button type="button" aria-label="展开恢复页签选项"></button>'+rawIcon('浏览器工具栏-恢复页签组合.svg')+'</div>'+control('more','更多')+'<button class="icon-button avatar-button" aria-label="个人中心">'+rawIcon('浏览器工具栏-用户头像.svg','width:20px;height:20px')+'</button></div></div><div class="bookmarks">'+[['书签栏-手机书签（星标）.png','书签'],['书签栏-手机书签（设备）.png','手机书签'],['书签栏-未命名文件夹.png','未命名文件夹']].map(([file,label])=>'<button class="bookmark">'+image(file)+'<span>'+label+'</span></button>').join('')+'</div></div>';
}
function addressMarkup(){return '<label class="address"><span class="address-search">'+icon('search')+'</span><input aria-label="地址栏" placeholder="在此进行搜索，或者输入网址"><button class="address-bookmark" aria-label="收藏此页">'+rawIcon('收藏.svg','width:22px;height:22px')+'</button></label>';}
function toastIcon(state){return ({"默认": "icon-toast-成功.svg", "信息": "icon-toast-信息提示.svg", "成功": "icon-toast-成功.svg", "警告": "icon-toast-警告.svg", "危险": "icon-toast-危险.svg"})[state] || "icon-toast-成功.svg";}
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
  bindSelectionToolbar();
  applySearch();
  // 窗口关闭悬停/按下换反色白图标（Figma 2013:3534/3539），离开恢复黑色母版
  content.querySelectorAll('.window-close').forEach(btn=>{
    const glyph=btn.querySelector('.icon');
    const set=on=>glyph.style.setProperty('--icon','url(assets/'+(on?'Windows-窗口控制-关闭（反色）.svg':icons.windowClose)+'?v=20261215a)');
    btn.addEventListener('pointerenter',()=>set(true));
    btn.addEventListener('pointerleave',()=>set(false));
  });
  content.querySelectorAll('.check').forEach(label=>{if(label.textContent==='半选')label.querySelector('input').indeterminate=true;});
  content.querySelectorAll('.switch').forEach(button=>button.onclick=()=>{const on=button.getAttribute('aria-checked')!=='true';button.setAttribute('aria-checked',String(on));button.querySelector('img').src='assets/'+switchIcon(on);});
  content.querySelectorAll('.segmented button,.segmented-b button').forEach(button=>button.onclick=()=>button.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===button))));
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
root.style.setProperty('--check-asset','url(assets/复选框-状态-选中-类型-默认.svg)');
root.style.setProperty('--half-asset','url(assets/复选框-状态-半选-类型-默认.svg)');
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
