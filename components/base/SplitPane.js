const leftPanelLayouts = new WeakMap()

const initSidebarLayout = (container, standalone = false) => {
  const number=(name,fallback,panel=container)=>{const value=Number(panel.getAttribute(name));return Number.isFinite(value)&&value>0?value:fallback}
  const host = standalone ? container.parentElement : container
  const min=number('min',160),max=Math.max(min,number('max',560)),mainMin=number('main-min',240),breakpoint=number('breakpoint',768)
  container.state.width??=280
  container.state.pane??='main'
  container.state.sidebarenabled??=true
  container.state.resizable??=true
  container.state.narrow=false
  const sidebar=container.querySelector('[data-split-sidebar]'),resizer=container.querySelector('Resizer'),toggle=container.querySelector('[data-split-toggle]')
  sidebar.id ||= 'split-sidebar-'+UUID.make()
  toggle.setAttribute('aria-controls',sidebar.id)
  resizer.target=sidebar;resizer.setAttribute('min',String(min))
  const toggleTarget=container.getAttribute('toggle-in')
  container.state.toggleHosted=false
  let externalToggle, toggleObserver
  const syncToggle=()=>{
    const nav=toggleTarget&&document.getElementById(toggleTarget)
    if(nav?.tagName==='NAV'&&!externalToggle){
      externalToggle=document.createElement('button')
      externalToggle.type='button'
      externalToggle.className='btn btn-link text-body-secondary flex-shrink-0 me-2'
      externalToggle.setAttribute('data-nav-sidebar-toggle','')
      externalToggle.setAttribute('aria-controls',sidebar.id)
      externalToggle.append(toggle.firstElementChild.cloneNode(true))
      externalToggle.addEventListener('click',()=>container.toggle())
      externalToggle.sidebarOwner=container
      const next=[...nav.children].find(button=>button.sidebarOwner && container.compareDocumentPosition(button.sidebarOwner)&Node.DOCUMENT_POSITION_FOLLOWING)
      if(next) nav.insertBefore(externalToggle,next)
      else {
        const previous=[...nav.children].findLast(button=>button.sidebarOwner)
        if(previous) previous.after(externalToggle)
        else nav.prepend(externalToggle)
      }
      container.state.toggleHosted=true
      toggleObserver=new MutationObserver(syncToggle)
      toggleObserver.observe(toggle,{attributes:true,subtree:true,attributeFilter:['aria-label','title','class']})
    }
    if(externalToggle){
      const label=toggle.getAttribute('aria-label')
      if(label&&externalToggle.getAttribute('aria-label')!==label)externalToggle.setAttribute('aria-label',label)
      if(externalToggle.title!==toggle.title)externalToggle.title=toggle.title
      const icon=toggle.firstElementChild.className
      if(externalToggle.firstElementChild.className!==icon)externalToggle.firstElementChild.className=icon
      externalToggle.hidden=!container.state.narrow
      externalToggle.setAttribute('aria-expanded',String(container.state.pane==='sidebar'))
    }
  }
  let drawer=null,frame,layoutFrame,disposed=false
  const publish=pane=>{if(container.state.pane===pane)return;container.state.pane=pane;container.dispatchEvent(new CustomEvent('panechange',{detail:pane}))}
  const syncDrawer=()=>{
    if(disposed||sidebar.matches('.showing,.hiding'))return
    if(container.state.narrow&&container.state.sidebarenabled){
      sidebar.classList.add('offcanvas','offcanvas-start')
      drawer ||= bootstrap.Offcanvas.getOrCreateInstance(sidebar,{backdrop:true,keyboard:true,scroll:false})
      if(container.state.pane==='sidebar'){if(!sidebar.classList.contains('show')){drawer.show();sidebar.focus()}}else drawer.hide()
    }else{
      drawer?.hide()
      sidebar.classList.remove('offcanvas','offcanvas-start')
    }
  }
  const schedule=()=>{if(disposed)return;cancelAnimationFrame(frame);frame=requestAnimationFrame(syncDrawer)}
  const peers = () => standalone ? [...host.children].filter(panel => panel !== container && panel.tagName === 'LEFTPANEL') : []
  const layout=()=>{
    const available=host.clientWidth
    const siblings=peers().filter(panel=>panel.state?.sidebarenabled!==false)
    const required=siblings.reduce((width,panel)=>width+number('min',160,panel)+9,min+9)
    const reserved=Math.max(mainMin,...siblings.map(panel=>number('main-min',240,panel)))
    const threshold=Math.max(breakpoint,required+reserved,...siblings.map(panel=>number('breakpoint',768,panel)))
    const narrow=container.state.sidebarenabled&&available<threshold
    if(container.state.narrow!==narrow)container.state.narrow=narrow
    const occupied = siblings.reduce((width, panel) => width + (panel.state?.narrow ? 0 : panel.offsetWidth), 0)
    const limit=Math.max(min,Math.min(max,available-occupied-reserved-9))
    resizer.setAttribute('max',String(limit))
    if(!container.state.narrow&&container.state.sidebarenabled){const value=Number(container.state.width);resizer.dispatchEvent(new CustomEvent('bind',{detail:Math.max(min,Math.min(limit,Number.isFinite(value)?value:280))}))}
    syncToggle()
    schedule()
  }
  container.show=pane=>{if(!['sidebar','main'].includes(pane))throw Error(container.tagName + '.show: expected sidebar or main');publish(pane);schedule()}
  container.close=()=>{if(container.state.narrow)container.show('main')}
  container.toggle=()=>container.show(container.state.pane==='sidebar'?'main':'sidebar')
  container.addEventListener('bind',event=>{if(Number.isFinite(event.detail)&&event.detail>0)container.state.width=event.detail})
  resizer.addEventListener('change',event=>{container.state.width=event.detail;container.dispatchEvent(new CustomEvent('change',{detail:event.detail}))})
  sidebar.addEventListener('hide.bs.offcanvas',()=>{if(!disposed&&container.state.narrow&&container.state.pane==='sidebar')publish('main')})
  sidebar.addEventListener('shown.bs.offcanvas',schedule)
  sidebar.addEventListener('hidden.bs.offcanvas',()=>{if(!disposed&&container.state.narrow&&container.state.pane==='main')(externalToggle??container.trigger??toggle).focus();schedule()})
  const layoutRow=()=>{layout();peers().forEach(panel=>leftPanelLayouts.get(panel)?.())}
  const stops=['width','sidebarenabled'].map(key=>container.state.__watch(key,layoutRow));stops.push(container.state.__watch('pane',()=>{syncToggle();schedule()}))
  const observer=new ResizeObserver(()=>{
    cancelAnimationFrame(layoutFrame)
    layoutFrame=requestAnimationFrame(layout)
  })
  observer.observe(host)
  DOMDisposer.add(container,()=>{disposed=true;leftPanelLayouts.delete(container);peers().forEach(panel=>leftPanelLayouts.get(panel)?.());toggleObserver?.disconnect();externalToggle?.remove();cancelAnimationFrame(frame);cancelAnimationFrame(layoutFrame);observer.disconnect();stops.forEach(stop=>stop());if(drawer){if(sidebar.matches('.show,.showing,.hiding')){sidebar.addEventListener('hidden.bs.offcanvas',()=>drawer.dispose(),{once:true});if(sidebar.classList.contains('showing'))sidebar.addEventListener('shown.bs.offcanvas',()=>drawer.hide(),{once:true});else if(!sidebar.classList.contains('hiding'))drawer.hide()}else drawer.dispose()}})
  if(standalone)leftPanelLayouts.set(container,layout)
  layoutRow()
}

/** Shared sidebar: persistent desktop split, accessible narrow drawer. */
Component.register('SplitPane', initSidebarLayout,Util.makeDom(`
<div class="d-flex flex-column overflow-hidden" $class="this.state.narrow?'split-narrow':''" style="flex:1 1 0%;min-width:0;min-height:0">
 <div class="split-tools flex-shrink-0" $.hidden="!this.state.narrow||this.hasAttribute('notoggle')||this.state.toggleHosted">
  <button data-split-toggle type="button" class="btn btn-link text-body-secondary" $aria-label="this.getAttribute('sidebar-label')||'{#Show list#}'" $title="this.getAttribute('sidebar-label')" $aria-expanded="this.state.pane==='sidebar'?'true':'false'" $onclick="this.toggle()"><i $class="'bi bi-'+(this.getAttribute('toggle-icon')||'list')" aria-hidden="true"></i></button>
 </div>
 <div class="d-flex flex-fill overflow-hidden" style="min-width:0;min-height:0">
  <aside data-split-sidebar tabindex="-1" $aria-label="this.getAttribute('sidebar-label')||'{#List navigation#}'" class="d-flex flex-column flex-shrink-0 overflow-hidden bg-body" style="min-width:0;min-height:0" $.hidden="!this.state.sidebarenabled"><div class="d-flex align-items-center gap-2 p-2 flex-shrink-0" $.hidden="!this.state.narrow"><strong $if="this.hasAttribute('sidebar-label')" $text="this.getAttribute('sidebar-label')"></strong><div slot-id="drawer-header" class="d-flex align-items-center"></div><button class="btn-close ms-auto flex-shrink-0" type="button" aria-label="{#Close list#}" $onclick="this.show('main')"></button></div><div slot-id="sidebar" data-split-content class="d-flex flex-column flex-fill overflow-hidden" style="min-width:0;min-height:0"></div></aside>
  <Resizer aria-label="{#Resize sidebar#}" $.hidden="this.state.narrow||!this.state.sidebarenabled||!this.state.resizable"></Resizer>
  <section slot-id="main" data-split-main class="d-flex flex-column flex-fill overflow-hidden" style="min-width:0;min-height:0"></section>
 </div>
</div>`),Util.makeDom(`
<style>
 SplitPane > .split-tools {padding:var(--ui-tool-space,.5rem);}
 SplitPane[notoggle] > .split-tools {display:none;}
 SplitPane > div > [hidden],SplitPane [data-split-sidebar] > [hidden] {display:none !important;}
 SplitPane [data-split-content] > :only-child,SplitPane > div > [data-split-main] > :only-child {flex:1 1 0%;min-width:0;min-height:0;}
 SplitPane.split-narrow > div > [data-split-sidebar] {width:min(22rem,calc(100% - 3rem)) !important;}
</style>`))
