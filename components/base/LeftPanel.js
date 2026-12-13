/** Independent resizable sidebar with a narrow drawer. */
Component.register('LeftPanel', container => initSidebarLayout(container, true),Util.makeDom(`
<div class="d-flex flex-shrink-0" $class="this.state.narrow?'split-narrow':''" >
 <div class="split-tools flex-shrink-0" $.hidden="!this.state.narrow||this.hasAttribute('notoggle')||this.state.toggleHosted">
  <button data-split-toggle type="button" class="btn btn-link text-body-secondary" aria-label="{#Show list#}" $aria-expanded="this.state.pane==='sidebar'?'true':'false'" $onclick="this.toggle()"><i class="bi bi-list" aria-hidden="true"></i></button>
 </div>
  <aside data-split-sidebar tabindex="-1" aria-label="{#List navigation#}" class="d-flex flex-column flex-shrink-0 overflow-hidden bg-body" style="min-width:0;min-height:0" $.hidden="!this.state.sidebarenabled"><div class="d-flex align-items-center gap-2 p-2 flex-shrink-0" $.hidden="!this.state.narrow"><div slot-id="drawer-header" class="d-flex align-items-center flex-fill overflow-hidden"><Nav class="flex-fill" $.state.brand="document.getElementById(thisNode.closest('LeftPanel').getAttribute('toggle-in'))?.state?.brand"></Nav></div><button class="btn-close ms-auto flex-shrink-0" type="button" aria-label="{#Close list#}" $onclick="this.close()"></button></div><div slot-id="content" data-split-content class="d-flex flex-column flex-fill overflow-hidden" style="min-width:0;min-height:0"></div></aside>
  <Resizer aria-label="{#Resize sidebar#}" $.hidden="this.state.narrow||!this.state.sidebarenabled||!this.state.resizable"></Resizer>
</div>`),Util.makeDom(`
<style>
 LeftPanel {min-width:0;min-height:0;}
 LeftPanel > [hidden],LeftPanel [data-split-sidebar] > [hidden] {display:none!important;}
 LeftPanel [data-split-content] > :only-child {flex:1 1 0%;min-width:0;min-height:0;}
 LeftPanel.split-narrow > [data-split-sidebar] {width:min(22rem,calc(100% - 3rem))!important;}
 LeftPanel:not(.split-narrow) > [data-split-sidebar] {border-inline-end:var(--bs-border-width) solid var(--bs-border-color-translucent);}
 LeftPanel:not(.split-narrow):has(> Resizer:not([hidden])) > [data-split-sidebar] {border-inline-end:0;}
</style>`))
