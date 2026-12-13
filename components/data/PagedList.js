/** Paged list with opt-in tools and selection, without virtualization. */
Component.register('PagedList',container=>{
  const initial=container.source,owned=initial?null:ListDataSource.create({items:[]})
  Object.defineProperty(container,'source',{get:()=>container.state.source,set:value=>{container.state.source=value},configurable:true})
  container.state.source=initial||owned
  container.state.selection??=[];container.state.sortoptions??=[]
  container.state.columns??=[]
  const inheritFilterFields=container.state.filterfields==null
  container.state.filterfields??=container.source.filterfields||[]
  container.state.filterdraft??=NewState({...container.source.state.filters})
  container.state.showheader??=!container.hasAttribute('hideheader')
  container.state.view??=container.getAttribute('view')||'list'
  container.state.scroll??=container.getAttribute('scroll')||'internal'
  const normalizeView=value=>{if(!['list','cards','table'].includes(value))container.state.view='list'}
  const normalizeScroll=value=>{if(!['internal','document'].includes(value))container.state.scroll='internal'}
  normalizeView(container.state.view);normalizeScroll(container.state.scroll)
  container.state.__watch('view',normalizeView);container.state.__watch('scroll',normalizeScroll)
  container.state.height??=container.getAttribute('height')||'32rem'
  container.cellValue=(column,item)=>typeof column?.format==='function'?column.format(item[column.name],item):(item[column?.name]??'')
  let sortToggle
  container._sort=value=>{
    // Close the native menu before reactive classes update its toggle.
    sortToggle=container.querySelector('[data-list-sort]')
    if(sortToggle)bootstrap.Dropdown.getOrCreateInstance(sortToggle).hide()
    container.source.setQuery({sort:value})
  }
  container.resetFilters=()=>{container.state.searchdraft='';for(const key of Object.keys(container.state.filterdraft))container.state.filterdraft[key]='';container.search()}
  container.state.searchdraft??=container.source.state.search
  container.searchOnEnter=container.hasAttribute('search-on-enter')
  if(container.searchOnEnter && typeof ToolbarOverflow !== 'undefined') ToolbarOverflow.attach(container)
  container.freezeFirst=container.hasAttribute('freeze-first')
  container.hasRowAction=()=>Boolean(container.state.rowaction?.label)
  container.rowAction=item=>container.dispatchEvent(new CustomEvent('rowaction',{detail:{item}}))
  container.state.searchable??=container.hasAttribute('searchable')
  container.state.sortable??=container.hasAttribute('sortable')
  container.state.selectable??=container.hasAttribute('selectable')
  container.state.hidepagination??=container.hasAttribute('hidepagination')
  const idfield=container.getAttribute('idfield')||'id'
  container.querySelectorAll('[data-list-rows]').forEach(row=>row.setAttribute('key',idfield))
  container.model=()=>container.source.state
  container.keyOf=item=>item[idfield]
  container.selected=item=>container.state.selection.includes(container.keyOf(item))
  const publish=ids=>{container.state.selection=ids;container.dispatchEvent(new CustomEvent('selectionchange',{detail:[...ids]}))}
  container.toggle=item=>{if(!container.state.selectable||container.model().loading)return false;const id=container.keyOf(item);if(id==null)return false;publish(container.selected(item)?container.state.selection.filter(key=>key!==id):[...container.state.selection,id]);return true}
  container.selectAll=()=>{if(!container.state.selectable||container.model().loading)return false;publish([...new Set(container.model().rows.map(container.keyOf).filter(id=>id!=null))]);return true}
  container.clearSelection=()=>{if(!container.state.selection.length)return false;publish([]);return true}
  container.search=()=>{
    const query={search:container.state.searchdraft,filters:Object.fromEntries(Object.entries(container.state.filterdraft).filter(([,value])=>value!=null&&value!==''))}
    const unchanged=container.source.state.search===query.search&&JSON.stringify(container.source.state.filters)===JSON.stringify(query.filters)
    container.source.setQuery(query);if(unchanged)container.source.reload()
  }
  container.activate=item=>container.dispatchEvent(new CustomEvent('itemclick',{detail:{item}}))
  let release=()=>{},attached=false
  const syncDraft=source=>{
    container.state.searchdraft=source.state.search
    const draft=container.state.filterdraft,values=source.state.filters
    for(const key of new Set([...Object.keys(draft),...Object.keys(values)]))draft[key]=values[key]??''
  }
  const attach=source=>{
    release();container.clearSelection();if(attached)syncDraft(source)
    if(inheritFilterFields)container.state.filterfields=source.filterfields||[]
    attached=true
    const query=event=>{container.clearSelection();syncDraft(source);container.dispatchEvent(new CustomEvent('querychange',{detail:event.detail}))}
    source.addEventListener('querychange',query);release=()=>source.removeEventListener('querychange',query)
  }
  container.state.__watch('source',attach);attach(container.source)
  container.state.__watch('selectable',value=>{if(!value)container.clearSelection()})
  DOMDisposer.add(container,()=>{release();owned?.dispose();if(sortToggle)bootstrap.Dropdown.getInstance(sortToggle)?.dispose()})
},Util.makeDom(`
<div class="paged-list-root d-flex flex-column" $data-scroll="this.state.scroll" $style="this.state.scroll==='document'?'height:auto':'height:'+this.state.height">
  <div class="paged-list-toolbar ui-toolbar d-flex flex-wrap align-items-center px-2 px-sm-3 border-bottom" $class="this.searchOnEnter?'paged-list-inline ui-toolbar-sized':''" $if="this.state.searchable||this.state.filterfields.length||this.state.sortable" data-no-changebind>
    <form class="ui-toolbar-fields d-flex flex-wrap align-items-center flex-fill" $data-toolbar-group="this.searchOnEnter?'':null" role="search" aria-label="{#Filters#}" $if="this.state.searchable||this.state.filterfields.length" $onsubmit="event.preventDefault();event.stopPropagation();this.search()">
      <div class="position-relative paged-list-search" $if="this.state.searchable"><i class="bi bi-search text-body-secondary position-absolute top-50 start-0 translate-middle-y ms-3 pe-none" aria-hidden="true"></i><input class="form-control" $class="this.searchOnEnter?'form-control-sm ps-4':'ps-5'" aria-label="{#Search#}" placeholder="{#Search#}" type="search" $bind="this.state.searchdraft" $disabled="this.model().loading"></div>
      <button class="btn btn-outline-secondary" $class="this.searchOnEnter?'visually-hidden':''" $tabindex="this.searchOnEnter?'-1':null" $aria-hidden="this.searchOnEnter?'true':null" type="submit" aria-label="{#Search#}" title="{#Search#}" $disabled="this.model().loading"><i class="bi bi-search" aria-hidden="true"></i><span class="d-none d-sm-inline ms-sm-1">{#Search#}</span></button>
      <div class="input-group paged-list-filter" $data-toolbar-item="this.searchOnEnter?'':null" $each="this.state.filterfields" as="field"><span class="input-group-text text-body-secondary" $if="!this.searchOnEnter||field.type!=='select'" $text="field.label||field.name"></span>
        <select $if="field.type==='select'" class="form-select" $class="this.searchOnEnter?'form-select-sm':''" $aria-label="field.label||field.name" $bind="this.state.filterdraft[field.name]" $onchange="if(this.searchOnEnter){this.state.filterdraft[field.name]=event.target.value;this.search()}" $disabled="this.model().loading"><option value="" $text="this.searchOnEnter?(field.label||field.name):'{#All#}'"></option><option $each="field.options||[]" as="choice" $value="String(choice.value??choice)" $text="choice.label??choice"></option></select>
        <input $if="field.type!=='select'" class="form-control" $type="['number','date'].includes(field.type)?field.type:'text'" $aria-label="field.label||field.name" $placeholder="field.placeholder||''" $bind="this.state.filterdraft[field.name]" $disabled="this.model().loading">
      </div>
    </form>
    <div class="dropdown flex-shrink-0 ms-auto" $class="this.state.searchable||this.state.filterfields.length?'border-start ps-2':''" $if="this.state.sortable">
      <button type="button" class="btn" $class="(this.searchOnEnter?'btn-sm ':'')+(this.model().sort?'btn-primary':'btn-outline-secondary')" data-bs-toggle="dropdown" data-list-sort aria-label="{#Sort#}" title="{#Sort#}" $disabled="this.model().loading"><i class="bi bi-sort-down" aria-hidden="true"></i></button>
      <div class="dropdown-menu dropdown-menu-end"><h6 class="dropdown-header">{#Sort#}</h6><button type="button" class="dropdown-item" $onclick="this._sort('')">{#Default order#}</button><button type="button" class="dropdown-item" $each="this.state.sortoptions" as="order" $onclick="this._sort(order.value)" $text="order.label"></button></div>
    </div>
    <div slot-id="toolbar-actions" class="paged-list-actions d-flex align-items-center gap-2 ms-auto"></div>
  </div>
  <div slot-id="toolbar" class="px-2"></div>
  <div class="paged-list-body flex-fill" $tabindex="this.state.view==='table'?'0':null" $aria-label="this.state.view==='table'?'{#Records#}':null">
  <div slot-id="header" class="paged-list-header" $class="this.state.scroll==='internal'?'position-sticky top-0 z-1':''" $if="this.state.showheader&&this.state.view==='list'">
    <template $if="this.state.columns.length"><div class="d-flex align-items-center gap-3 px-2 px-sm-3 py-2 border-bottom bg-body-tertiary fw-semibold small">
    <span class="paged-list-selection-spacer" $if="this.state.selectable"></span>
    <div class="row g-2 flex-nowrap flex-fill"><div class="paged-list-cell" $each="this.state.columns" as="column" $class="(column.class||'col')+' text-'+(column.align||'start')" $text="column.label||column.name"></div></div>
    </div></template>
  </div>
    <RequestState $.state.loading="this.model().loading" $.state.error="this.model().error" $.state.empty="this.model().loaded&&!this.model().rows.length" $.state.hasdata="this.model().rows.length>0" $onretry="this.source.reload()">
      <div slot="content" $class="this.parent.state.view==='table'?'':this.parent.state.view==='cards'?'paged-list-cards gap-3 py-3 px-2 px-sm-3':'list-group list-group-flush'">
        <table $if="this.parent.state.view==='table'" class="table table-hover align-middle mb-0 paged-list-table" $class="(this.parent.freezeFirst?'paged-list-frozen ':'')+(this.parent.hasRowAction()?'paged-list-action-frozen':'')">
          <thead $if="this.parent.state.showheader"><tr><th scope="col" $each="this.parent.state.columns" as="column" $text="column.label||column.name"></th><th scope="col" class="paged-list-row-action" $if="this.parent.hasRowAction()"><span class="visually-hidden" $text="this.parent.state.rowaction.label"></span></th></tr></thead>
          <tbody>
            <tr data-list-rows $each="this.parent.model().rows" as="item" $class="this.parent.selected(item)?'table-active':''">
              <th scope="row"><div class="d-flex align-items-center gap-2">
                <label $if="this.parent.state.selectable" class="paged-list-row-select"><input class="form-check-input m-0" type="checkbox" $aria-label="{#Select item#}: \${item.name??item.label??item.id}" $.checked="this.parent.selected(item)" $disabled="this.parent.model().loading" $onchange="event.stopPropagation();this.parent.toggle(item)"></label>
                <button class="btn btn-link text-primary-emphasis fw-semibold p-0 text-start" type="button" $onclick="this.parent.activate(item)" $text="this.parent.cellValue(this.parent.state.columns[0],item)"></button>
              </div></th>
              <td $each="this.parent.state.columns.slice(1)" as="column" $text="this.parent.cellValue(column,item)"></td>
              <td $if="this.parent.hasRowAction()" class="paged-list-row-action text-center"><button type="button" class="btn btn-sm btn-link text-primary-emphasis" $title="this.parent.state.rowaction.label" $aria-label="this.parent.state.rowaction.label+': '+(item.name??this.parent.keyOf(item))" $onclick="this.parent.rowAction(item)"><i $class="'bi bi-'+(this.parent.state.rowaction.icon||'pencil')" aria-hidden="true"></i></button></td>
            </tr>
          </tbody>
        </table>
        <template $if="this.parent.state.view!=='table'">
        <div data-list-rows $each="this.parent.model().rows" as="item" index="rowIndex">
          <article $class="(this.parent.state.view==='cards'?'card paged-list-card h-100':'list-group-item px-2 px-sm-3')+(this.parent.selected(item)?' bg-primary-subtle':'')" $aria-selected="this.parent.selected(item)?'true':'false'">
            <div class="d-flex gap-3" $class="this.parent.state.view==='cards'?'card-body align-items-start':'align-items-center'">
              <label $if="this.parent.state.selectable" class="paged-list-row-select"><input class="form-check-input m-0" type="checkbox" $aria-label="{#Select item#}: \${item.name??item.label??item.id}" $.checked="this.parent.selected(item)" $disabled="this.parent.model().loading" $onchange="event.stopPropagation();this.parent.toggle(item)"></label>
              <div slot-id="item" class="paged-list-item-content flex-fill" $ondblclick="this.parent.activate(item)">
                <template $if="!this.parent.state.columns.length"><div class="fw-medium text-break" $text="item.name??item.label??item.id"></div><div class="small text-body-secondary text-break" $if="item.summary" $text="item.summary"></div></template>
                <div $if="this.parent.state.columns.length" $class="this.parent.state.view==='cards'?'d-flex flex-column gap-2':'row g-2 flex-nowrap'">
                  <div class="paged-list-cell" $each="this.parent.state.columns" as="column" $class="this.parent.state.view==='cards'?'d-flex justify-content-between gap-2':(column.class||'col')+' text-'+(column.align||'start')"><span class="small text-body-secondary" $if="this.parent.state.view==='cards'" $text="column.label||column.name"></span><span class="text-break" $text="this.parent.cellValue(column,item)"></span></div>
                </div>
              </div>
            </div>
          </article>
        </div>
        </template>
      </div>
      <div slot="empty" class="p-4 text-center text-body-secondary" slot-id="empty">{#No results#}</div>
    </RequestState>
  </div>
  <div slot-id="pagination" class="paged-list-footer ui-toolbar ui-toolbar-footer border-top px-2 px-sm-3" $if="!this.state.hidepagination">
    <Pagination overflow-actions $.source="this.source" $.state.hidesummary="this.state.selectable">
      <div slot="settings" slot-id="settings"></div>
      <template slot="actions"><div class="d-flex align-items-center gap-2 small ui-sm flex-fill" data-toolbar-group="up">
        <template $if="this.parent.state.selectable">
          <div class="d-flex align-items-center gap-1 text-body-secondary" role="group" aria-label="{#Current page selection#}">
            <button class="btn btn-sm btn-link p-0 border-0 lh-1" type="button" $aria-label="this.parent.state.selection.length===this.parent.model().rows.length&&this.parent.state.selection.length?'{#Clear Selection#}':'{#Select page#}'" $title="this.parent.state.selection.length===this.parent.model().rows.length&&this.parent.state.selection.length?'{#Clear Selection#}':'{#Select page#}'" $disabled="this.parent.model().loading||!this.parent.model().rows.length" $onclick="this.parent.state.selection.length===this.parent.model().rows.length?this.parent.clearSelection():this.parent.selectAll()"><i $class="'bi bi-check-all fs-6'+(this.parent.state.selection.length?' text-primary-emphasis':'')" aria-hidden="true"></i></button>
            <span role="status" class="text-nowrap"><span class="visually-hidden">{#Selected#}: </span><span $text="this.parent.state.selection.length"></span> / <span $text="this.parent.model().rows.length"></span></span>
          </div>
          <div slot-id="selection-actions" class="d-flex gap-1" data-toolbar-item></div>
        </template>
      </div></template>
    </Pagination>
  </div>
</div>`),Util.makeDom(`<style>
PagedList {display:block;min-width:0;min-height:0;height:100%;}
PagedList.paged-list-root {min-height:0;max-height:100%;}
PagedList.paged-list-root[data-scroll=internal] > .paged-list-body {overflow:auto;min-height:0;}
PagedList.paged-list-root[data-scroll=document] > .paged-list-body {overflow:visible;}
PagedList.paged-list-root[data-scroll=document] {max-height:none;}
PagedList .paged-list-toolbar form, PagedList .paged-list-cell, PagedList .paged-list-item-content {min-width:0;}
PagedList .paged-list-search {flex:2 1 12rem;}
PagedList .paged-list-search .form-control {background:color-mix(in srgb,var(--bs-tertiary-bg),var(--bs-secondary-bg) 45%);border-color:transparent;}
PagedList .paged-list-search .form-control:hover {border-color:var(--bs-border-color);}
PagedList .paged-list-search .form-control:focus {border-color:var(--bs-primary);background:var(--bs-body-bg);}
PagedList .paged-list-filter {flex:1 1 9rem;}
PagedList [data-list-rows] > .list-group-item {border-width:0 0 var(--bs-border-width);border-color:var(--bs-border-color-translucent);}
PagedList .paged-list-filter .form-select {min-width:4rem;}
@media (max-width:575.98px) {
 PagedList .paged-list-search {flex:1 1 calc(100% - 4rem);}
 PagedList .paged-list-filter {flex:1 1 7.5rem;flex-wrap:nowrap;}
 PagedList .paged-list-filter .input-group-text {padding-inline:.375rem;}
 PagedList .paged-list-filter .form-select {min-width:0;padding-inline:.375rem 1.5rem;background-position:right .375rem center;}
}
PagedList .paged-list-footer {display:flex;align-items:center;}
PagedList [data-toolbar-item]:empty {display:none!important;}
PagedList .paged-list-toolbar, PagedList .paged-list-header, PagedList .paged-list-footer {flex-shrink:0;}
PagedList .paged-list-cards {display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,18rem),1fr));}
PagedList [data-list-rows] {min-width:0;}
PagedList .paged-list-actions:empty {display:none!important;}
PagedList .paged-list-inline {row-gap:.25rem;padding-inline:1rem!important;}
PagedList .paged-list-inline form {flex:1 1 min(9rem,100%)!important;flex-wrap:nowrap!important;gap:.5rem;}
PagedList .paged-list-inline .paged-list-search > i {margin-inline-start:.5rem!important;}
PagedList .paged-list-inline .paged-list-search {flex:1 1 4.25rem;min-width:4.25rem;}
PagedList .paged-list-inline .paged-list-filter {flex:0 0 auto;width:max-content;}
PagedList .paged-list-inline .paged-list-actions {flex-shrink:0;}
PagedList .paged-list-inline .form-select {background-color:color-mix(in srgb,var(--bs-tertiary-bg),var(--bs-secondary-bg) 45%);border-color:transparent;border-radius:var(--bs-border-radius)!important;}
PagedList .paged-list-inline .form-select:focus {border-color:var(--bs-primary);}
PagedList .paged-list-row-select {display:inline-flex;align-items:center;justify-content:center;flex:0 0 2.75rem;min-height:2.75rem;cursor:pointer;}
PagedList .paged-list-table {width:100%;border-collapse:separate;border-spacing:0;}
PagedList .paged-list-table :is(th,td) {padding:.375rem 1rem;white-space:nowrap;border-color:var(--bs-border-color-translucent);}
@media (max-width:575.98px) { PagedList .paged-list-table :is(th,td) {padding-inline:.5rem;} }
PagedList .paged-list-table thead th {position:sticky;top:0;z-index:2;background-color:var(--bs-tertiary-bg);}
PagedList .paged-list-table tbody th {background-color:var(--bs-body-bg);}
PagedList .paged-list-frozen tr > :first-child {position:sticky;inset-inline-start:0;z-index:1;border-inline-end:var(--bs-border-width) solid var(--bs-border-color-translucent);}
PagedList .paged-list-frozen thead tr > :first-child {z-index:3;}
PagedList .paged-list-action-frozen tr > .paged-list-row-action {position:sticky;inset-inline-end:0;z-index:1;width:1%;border-inline-start:var(--bs-border-width) solid var(--bs-border-color-translucent);}
PagedList .paged-list-action-frozen tbody tr > .paged-list-row-action {background-color:var(--bs-body-bg);}
PagedList .paged-list-action-frozen thead tr > .paged-list-row-action {z-index:3;}
PagedList .paged-list-selection-spacer {width:2.75rem;flex-shrink:0;}
</style>`))
