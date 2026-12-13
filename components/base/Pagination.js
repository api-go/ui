/** Independent Bootstrap pager; optionally linked to a shared ListDataSource. */
Component.register('Pagination',container=>{
  if(container.hasAttribute('overflow-actions')) ToolbarOverflow.attach(container)
  const initial=container.source
  Object.defineProperty(container,'source',{get:()=>container.state.source,set:value=>{container.state.source=value},configurable:true})
  container.source=initial||null
  container.state.page??=1;container.state.pagesize??=20;container.state.total??=0;container.state.busy??=false
  container.state.sizes??=[10,20,50]
  container.state._pageLimit=5
  container.state._menuRow=null
  container.state._menuColumns=5
  container.state._menuOffset=0
  const rowHeight=36,windowRows=16,maxMenuRows=100000
  let resizeFrame, menuFrame, toolsWidth=0
  const measure=()=>{
    for(const node of container.querySelectorAll('.pagination-info,.pagination-actions,.pagination-navigation'))observer.observe(node)
    const layout=container.querySelector('.pagination-layout')
    const info=container.querySelector('.pagination-info')
    const actions=container.querySelector('.pagination-actions')
    const controls=container.querySelector('.pagination-controls')
    const settings=container.querySelector('[data-page-jump]')
    const current=container.querySelector('.pagination-navigation .active .page-link')
    if(!current)return
    const width=element=>element?.getBoundingClientRect().width||0
    const arrows=[...container.querySelectorAll('.pagination-arrow')].reduce((sum,arrow)=>sum+width(arrow),0)
    const gap=parseFloat(getComputedStyle(layout).columnGap)||0
    const batch=container.hasAttribute('overflow-actions')?toolsWidth:Math.min(actions?.scrollWidth||0,container.clientWidth*.35)
    const available=layout.clientWidth-width(info)-width(settings)-arrows-batch-gap*2
    const limit=Math.max(2,Math.min(15,Math.floor(available/width(current))))
    const focused=document.activeElement
    const sibling=controls?.contains(focused)&&focused.closest('.pagination-sibling')
    const arrow=controls?.contains(focused)&&focused.closest('.pagination-arrow')
    if(container.state._pageLimit!==limit)container.state._pageLimit=limit
    const compact=getComputedStyle(controls).getPropertyValue('--pagination-compact').trim()==='1'
    if((compact&&(sibling||arrow))||(sibling&&!container.pages().some(entry=>entry.label===focused.getAttribute('aria-label')))){
      (settings.disabled?current:settings).focus({preventScroll:true})
    }
    const openToggle=container.querySelector('[data-page-jump][aria-expanded="true"]')
    if(openToggle&&container.state._menuRow!==null)layoutMenu(openToggle)
  }
  const observer=new ResizeObserver(()=>{
    cancelAnimationFrame(resizeFrame)
    resizeFrame=requestAnimationFrame(measure)
  })
  container.addEventListener('toolbarwidth',event=>{
    toolsWidth=event.detail
    cancelAnimationFrame(resizeFrame)
    resizeFrame=requestAnimationFrame(measure)
  })
  observer.observe(container)
  resizeFrame=requestAnimationFrame(measure)
  DOMDisposer.add(container,()=>{observer.disconnect();cancelAnimationFrame(resizeFrame);cancelAnimationFrame(menuFrame)})
  container.model=()=>container.source?.state||container.state
  const positive=(value,fallback)=>Number.isSafeInteger(Number(value))&&Number(value)>0?Number(value):fallback
  container._size=()=>positive(container.model().pagesize,20)
  container.total=()=>Number.isSafeInteger(Number(container.model().total))&&Number(container.model().total)>0?Number(container.model().total):0
  container.pageCount=()=>Math.max(1,Math.ceil(container.total()/positive(container.model().pagesize,20)))
  container.currentPage=()=>Math.min(container.pageCount(),positive(container.model().page,1))
  container.busy=()=>!!(container.model().loading||container.model().busy)
  container.availableSizes=()=>[...new Set([positive(container.model().pagesize,20),...container.state.sizes.filter(size=>Number.isSafeInteger(Number(size))&&Number(size)>0).map(Number)])].sort((a,b)=>a-b)
  container.rangeStart=()=>container.total()?(container.currentPage()-1)*positive(container.model().pagesize,20)+1:0
  container.rangeEnd=()=>Math.min(container.total(),container.currentPage()*positive(container.model().pagesize,20))
  container.pages=()=>{
    const last=container.pageCount(),page=container.currentPage(),limit=container.state._pageLimit
    const number=value=>({page:value,label:String(value),key:String(value)})
    const gap=direction=>({page:0,label:'…',key:direction,direction})
    if(last<=limit)return Array.from({length:last},(_,index)=>number(index+1))
    if(limit<5){
      if(limit===2)return page>last/2?[gap('backward'),number(page)]:[number(page),gap('forward')]
      let start=Math.max(1,Math.min(page-Math.floor((limit-2)/2),last-limit+2)),end=start+limit-2
      if(limit===4){start=Math.max(1,Math.min(page-1,last-2));end=start+2}
      const result=Array.from({length:end-start+1},(_,index)=>number(start+index))
      if(start>1&&(end===last||start-1>last-end))result.unshift(gap('backward'))
      else if(end<last)result.push(gap('forward'))
      return result
    }
    // Preserve the current page's siblings before spending space on boundaries.
    const render=(start,end,boundaries)=>{
      const numbers=Array.from({length:end-start+1},(_,index)=>start+index)
      if(boundaries){if(start>1)numbers.unshift(1);if(end<last)numbers.push(last)}
      const result=[]
      if(!boundaries&&start>1)result.push(start===2?number(1):gap('backward'))
      let previous=0
      for(const value of numbers){
        if(previous&&value===previous+2)result.push(number(previous+1))
        else if(previous&&value>previous+2)result.push(gap(value<page?'backward':'forward'))
        result.push(number(value));previous=value
      }
      if(!boundaries&&end<last)result.push(end===last-1?number(last):gap('forward'))
      return result
    }
    let start=Math.max(1,page-1),end=Math.min(last,page+1)
    const boundaries=render(start,end,true).length<=limit,fit=(start,end)=>render(start,end,boundaries)
    let result=fit(start,end)
    for(let step=0;step<limit;step++){
      const candidates=[]
      if(start>1)candidates.push({start:start-1,end})
      if(end<last)candidates.push({start,end:end+1})
      candidates.sort((a,b)=>Math.abs((page-a.start)-(a.end-page))-Math.abs((page-b.start)-(b.end-page)))
      const next=candidates.map(candidate=>({...candidate,entries:fit(candidate.start,candidate.end)})).find(candidate=>candidate.entries.length<=limit)
      if(!next)break
      start=next.start;end=next.end;result=next.entries
    }
    return result
  }
  const change=detail=>{
    if(!container.dispatchEvent(new CustomEvent('beforechange',{detail,cancelable:true})))return false
    if(container.source){if(detail.pagesize!==Number(container.model().pagesize))container.source.setPageSize(detail.pagesize);else container.source.setPage(detail.page)}
    container.dispatchEvent(new CustomEvent('change',{detail}));return true
  }
  container.go=page=>{page=Number(page);if(container.busy()||!Number.isSafeInteger(page)||page<1||page>container.pageCount()||page===container.currentPage())return false;return change({page,pagesize:positive(container.model().pagesize,20)})}
  container.resize=size=>{
    size=Number(size);if(container.busy()||!Number.isSafeInteger(size)||size<1||size===Number(container.model().pagesize))return false
    const settingsToggle=container.querySelector('[data-page-settings]')
    if(!change({page:1,pagesize:size}))return false
    if(settingsToggle&&bootstrap.Dropdown.getInstance(settingsToggle)){
      bootstrap.Dropdown.getInstance(settingsToggle).hide()
      settingsToggle.focus()
    }
    return true
  }
  container.menuStart=()=>Math.max(0,(container.state._menuRow??0)-4)
  container.menuCount=()=>Math.min(maxMenuRows,Math.ceil(container.pageCount()/container.state._menuColumns))
  container.menuPages=()=>{
    if(container.state._menuRow===null)return []
    const columns=container.state._menuColumns
    const start=container.menuStart()
    const first=(container.state._menuOffset+start)*columns
    const length=Math.min(columns*windowRows,(container.menuCount()-start)*columns,container.pageCount()-first)
    return Array.from({length:Math.max(0,length)},(_,index)=>first+index+1)
  }
  container.menuScroll=event=>{
    if(!menuFrame)container.state._menuRow=Math.floor(event.currentTarget.scrollTop/rowHeight)
  }
  container.pickPage=page=>{
    if(page!==container.currentPage()&&!container.go(page))return
    const button=container.querySelector('[data-page-jump]')
    bootstrap.Dropdown.getInstance(button)?.hide()
    button.focus()
  }
  const layoutMenu=(button,opening=false)=>{
    const grid=button.parentElement.querySelector('.pagination-page-grid')
    const columns=getComputedStyle(grid).gridTemplateColumns.split(' ').length
    if(!opening&&columns===container.state._menuColumns)return
    container.state._menuColumns=columns
    const currentRow=Math.floor((container.currentPage()-1)/columns)
    const totalRows=Math.ceil(container.pageCount()/columns)
    // Keep virtual spacers within browser layout limits. The jump input reaches any page.
    const offset=Math.max(0,Math.min(currentRow-Math.floor(maxMenuRows/2),totalRows-maxMenuRows))
    container.state._menuOffset=offset
    const row=currentRow-offset
    if(opening)button.parentElement.querySelector('input[name=page]').value=container.currentPage()
    container.state._menuRow=row
    cancelAnimationFrame(menuFrame)
    menuFrame=requestAnimationFrame(()=>{
      menuFrame=0
      if(button.getAttribute('aria-expanded')!=='true')return
      grid.scrollTop=row*rowHeight-(grid.clientHeight-rowHeight)/2
      container.state._menuRow=Math.floor(grid.scrollTop/rowHeight)
      if(opening)grid.querySelector('[aria-current="page"]')?.focus({preventScroll:true})
      bootstrap.Dropdown.getInstance(button)?.update()
    })
  }
  container.addEventListener('shown.bs.dropdown',event=>{
    if(event.target.matches('[data-page-jump]'))layoutMenu(event.target,true)
  })
  container.submitPage=event=>{
    event.preventDefault()
    const input=event.currentTarget.elements.page,value=input.valueAsNumber
    if(!Number.isFinite(value))return
    const page=Math.min(container.pageCount(),Math.max(1,Math.trunc(value)))
    input.value=page
    container.pickPage(page)
  }
  container.addEventListener('hidden.bs.dropdown',event=>{
    if(event.target.matches('[data-page-jump]'))container.state._menuRow=null
  })
  DOMDisposer.add(container,()=>{
    for(const button of container.querySelectorAll('[data-page-settings],[data-page-jump]'))bootstrap.Dropdown.getInstance(button)?.dispose()
  })
},Util.makeDom(`
<div><div class="pagination-layout d-flex align-items-center gap-1">
  <div class="pagination-info d-flex align-items-center gap-1 flex-shrink-0">
    <div slot-id="summary" $if="!this.state.hidesummary" class="pagination-summary small text-body text-nowrap" role="status"><span class="pagination-caption text-body-secondary">{#Current#} </span><span $text="this.rangeStart()+'~'+this.rangeEnd()"></span><span class="pagination-separator text-body-tertiary" aria-hidden="true"> / </span><span class="pagination-caption text-body-secondary">{#Total#} </span><span $text="this.total()"></span></div>
  </div>
  <div slot-id="actions" class="pagination-actions d-flex align-items-center gap-2 text-nowrap"></div>
  <div class="pagination pagination-controls align-items-stretch flex-shrink-0 ms-auto mb-0">
    <div slot-id="controls" class="pagination-navigation" role="navigation" aria-label="{#Pagination#}">
      <ul class="pagination mb-0" $style="'--pagination-digits:'+String(this.pageCount()).length">
        <li class="page-item pagination-arrow" $class="this.busy()||this.currentPage()===1?'disabled':''"><button type="button" class="page-link" aria-label="{#Previous#}" $disabled="this.busy()||this.currentPage()===1" $onclick="this.go(this.currentPage()-1)"><span aria-hidden="true">‹</span></button></li>
        <li class="page-item" $each="this.pages().filter(entry=>entry.page)" as="entry" key="key" $class="entry.page===this.currentPage()?'active':'pagination-sibling'">
          <button type="button" class="page-link" $class="entry.page===this.currentPage()?'fw-semibold':''" $disabled="this.busy()" $aria-label="entry.label" $aria-current="entry.page===this.currentPage()?'page':'false'" $onclick="this.go(entry.page)"><span class="pagination-label" $text="entry.label"></span></button>
        </li>
      </ul>
    </div>
    <div class="page-item dropdown flex-shrink-0 pagination-menu">
      <button type="button" class="page-link h-100" data-page-jump data-page-settings data-bs-toggle="dropdown" data-bs-auto-close="outside" aria-expanded="false" aria-label="{#Page settings#}" title="{#Page settings#}" $disabled="this.busy()"><i class="bi bi-three-dots" aria-hidden="true"></i></button>
      <div class="dropdown-menu dropdown-menu-end pagination-jump p-2" $style="'--pagination-digits:'+String(this.pageCount()).length">
        <div class="pagination-page-grid" role="group" aria-label="{#Pages#}" $onscroll="this.menuScroll(event)">
          <div class="pagination-page-spacer" aria-hidden="true" $style="'height:'+(this.menuStart()*36)+'px'"></div>
          <button type="button" $each="this.menuPages()" as="page" key="page" class="btn btn-sm btn-link" $class="page===this.currentPage()?'bg-primary-subtle text-primary-emphasis fw-semibold':''" $aria-current="page===this.currentPage()?'page':null" $text="page" $onclick="this.pickPage(page)"></button>
          <div class="pagination-page-spacer" aria-hidden="true" $style="'height:'+Math.max(0,(this.menuCount()-this.menuStart()-16)*36)+'px'"></div>
        </div>
        <div slot-id="size">
          <label class="d-flex align-items-center justify-content-between gap-2 py-2"><span class="small text-body-secondary text-nowrap">{#Per page#}</span><select class="form-select form-select-sm w-auto" aria-label="{#Per page#}" $disabled="this.busy()" $onchange="this.resize(event.target.value);event.target.value=this._size()"><option $each="this.availableSizes()" as="size" $value="size" $selected="Number(size)===this._size()" $text="size"></option></select></label>
        </div>
        <div slot-id="settings"></div>
        <form class="d-flex gap-2 border-top pt-2" novalidate $onsubmit="this.submitPage(event)" aria-label="{#Go to page#}">
          <input class="form-control form-control-sm" name="page" type="number" min="1" $max="this.pageCount()" step="1" required aria-label="{#Page#}">
          <button class="btn btn-primary btn-sm flex-shrink-0" type="submit" $disabled="this.busy()">{#Go#}</button>
        </form>
      </div>
    </div>
    <div class="page-item pagination-arrow pagination-next" $class="this.busy()||this.currentPage()===this.pageCount()?'disabled':''"><button type="button" class="page-link h-100" aria-label="{#Next#}" $disabled="this.busy()||this.currentPage()===this.pageCount()" $onclick="this.go(this.currentPage()+1)"><span aria-hidden="true">›</span></button></div>
  </div>
</div></div>`),Util.makeDom(`<style>
Pagination {display:block;min-width:0;width:100%;container-type:inline-size;}
Pagination .pagination {
  --bs-pagination-color:var(--bs-primary-text-emphasis);
  --bs-pagination-hover-color:var(--bs-primary-text-emphasis);
  --bs-pagination-focus-color:var(--bs-primary-text-emphasis);
  --bs-pagination-active-color:var(--bs-primary-text-emphasis);
  --bs-pagination-active-bg:var(--bs-primary-bg-subtle);
  --bs-pagination-active-border-color:var(--bs-primary-border-subtle);
}
Pagination .pagination-navigation, Pagination .pagination-actions {min-width:0;}
Pagination:not([overflow-actions]) .pagination-actions {overflow-x:auto;}
Pagination[overflow-actions] .pagination-actions {flex:1 1 0;}
Pagination[overflow-actions] .pagination-summary {font-variant-numeric:tabular-nums;}
Pagination .pagination-jump {--bs-dropdown-min-width:0;inline-size:min(max(15rem,calc(5 * var(--pagination-digits,1) * 1ch + 4rem)),calc(100vw - 1rem));}
Pagination .pagination-page-grid {display:grid;grid-template-columns:repeat(auto-fill,minmax(clamp(20%,calc(var(--pagination-digits,1) * 1ch + .25rem),100%),1fr));max-block-size:min(180px,36vh);overflow:auto;scrollbar-gutter:stable;overscroll-behavior:contain;overflow-anchor:none;}
Pagination .pagination-page-grid > button {min-width:0;height:36px;padding-inline:0;font-variant-numeric:tabular-nums;}
Pagination .pagination-page-grid > button:focus-visible {outline:2px solid var(--bs-primary-text-emphasis);outline-offset:-2px;box-shadow:none;}
Pagination .pagination-page-spacer {grid-column:1/-1;}
Pagination .pagination-controls > .pagination-menu > .page-link,
Pagination .pagination-controls > .pagination-next > .page-link {margin-inline-start:calc(-1 * var(--bs-pagination-border-width));}
Pagination .pagination-controls .pagination-navigation .pagination:not(.pagination-lg,.pagination-sm) .page-item:last-of-type > .page-link {border-start-end-radius:0;border-end-end-radius:0;}
Pagination .pagination-controls > .pagination-menu > .page-link {border-radius:0;}
Pagination .pagination-controls > .pagination-next > .page-link {border-start-end-radius:var(--bs-pagination-border-radius);border-end-end-radius:var(--bs-pagination-border-radius);}
Pagination .pagination-controls:not(:has(.pagination-navigation .pagination-arrow)) > .pagination-next {display:none;}
@container(max-width:27rem) {
 Pagination .pagination-controls {--pagination-compact:1;}
 Pagination .pagination-arrow:not(:focus-within), Pagination .pagination-sibling:not(:focus-within) {display:none;}
 Pagination .pagination-navigation .page-item.active > button {border-radius:var(--bs-pagination-border-radius) 0 0 var(--bs-pagination-border-radius);}
 Pagination .pagination-controls > .pagination-menu > .page-link {border-start-end-radius:var(--bs-pagination-border-radius);border-end-end-radius:var(--bs-pagination-border-radius);}
}
Pagination .pagination-label {display:inline-block;inline-size:calc(var(--pagination-digits,1)*1ch);font-variant-numeric:tabular-nums;text-align:center;}
Pagination .pagination:where(:not(.pagination-sm,.pagination-lg)) {--bs-pagination-font-size:var(--ui-button-font,1rem);--bs-pagination-padding-y:var(--ui-button-y,.375rem);--bs-pagination-padding-x:var(--ui-button-x,.75rem);}
@container(max-width:35.999rem) {Pagination .pagination-caption {display:none;}}
</style>`))
