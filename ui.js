(() => {
  // Updated by `npm run build`. Source files stay directly executable.
  const build = { version: 'mxlb9wfa', files: {"frameworks/Bootstrap.js":"mxlads2a","frameworks/State.js":"mv92v8qg","libraries/ChartJS.js":"mrpzd5nk","libraries/CodeMirror.js":"mxlb9w80","libraries/CodeMirrorCPP.js":"mxlb9wdt","libraries/CodeMirrorCSS.js":"mxlb9wbg","libraries/CodeMirrorGo.js":"mxlb9wbg","libraries/CodeMirrorHTML.js":"mxlb9wek","libraries/CodeMirrorJSON.js":"mxlb9wbg","libraries/CodeMirrorJava.js":"mxlb9wbg","libraries/CodeMirrorJavaScript.js":"mxlb9wbg","libraries/CodeMirrorMarkdown.js":"mxlb9wfa","libraries/CodeMirrorPlain.js":"mxlb9w8d","libraries/CodeMirrorPython.js":"mxlb9wbg","libraries/CodeMirrorRust.js":"mxlb9wdv","libraries/CodeMirrorSQL.js":"mxlb9w9c","libraries/CodeMirrorShell.js":"mxlb9w9c","libraries/CodeMirrorTypeScript.js":"mxlb9wdt","libraries/CodeMirrorXML.js":"mxlb9wbg","libraries/CodeMirrorYAML.js":"mxlb9wbg","libraries/Markdown.js":"mxlb9wdw","libraries/SortableJS.js":"mrpzd5nk","utilities/Disposer.js":"mxkpwvhs","utilities/DrawerFrame.js":"mvulanoo","utilities/Editor.js":"mv92v8qg","utilities/GraphCanvas.js":"mv92v8qg","utilities/GraphDocument.js":"mv92v8qg","utilities/HTTP.js":"mv92v8qg","utilities/ListDataSource.js":"mxl6df2z","utilities/MouseMover.js":"mv92v8qg","utilities/SortableAPI.js":"mv92v8qg","utilities/UUID.js":"mv92v8qg","utilities/VirtualScroll.js":"mv92v8qg","components/base/API.js":"mxkpqaat","components/base/ActionBar.js":"mxksfws3","components/base/ActionSheet.js":"mvulanoo","components/base/AppShell.js":"mxjwczow","components/base/AutoForm.js":"mxl5cd8b","components/base/Dialog.js":"mxl51i9s","components/base/Drawer.js":"mvulanoo","components/base/FilterBar.js":"mv92v8qg","components/base/ItemCollection.js":"mxl5nk8k","components/base/LeftPanel.js":"mxl3p5vo","components/base/List.js":"mvualzow","components/base/Modal.js":"mvualzow","components/base/Nav.js":"mxl86j4z","components/base/PageHeader.js":"mxjqbei8","components/base/Pagination.js":"mxl8brwa","components/base/Pane.js":"mv92v8qg","components/base/RequestState.js":"mxktwdeo","components/base/Resizer.js":"mxk3czze","components/base/SidePanel.js":"mxktcdho","components/base/SplitPane.js":"mxl2rz51","components/base/Toast.js":"mv92v8qg","components/base/Toolbar.js":"mxl6457p","components/base/View.js":"mv92v8qg","components/data/Calendar.js":"mxl7sd5d","components/data/CardGrid.js":"mxl2h7zy","components/data/Chart.js":"mxky365j","components/data/DataGrid.js":"mxl7d99b","components/data/ImageViewer.js":"mxkrcunh","components/data/PagedList.js":"mxkyq9rq","components/editor/CodeEditor.js":"mxkpwvhs","components/editor/GraphEditor.js":"mxl1xr6m","components/editor/Kanban.js":"mxl23u44","components/editor/MarkdownViewer.js":"mxkoksgc","components/editor/Mindmap.js":"mxl1vp4l","components/editor/Resizer.js":"mt1jtr6w","components/form/ColorPicker.js":"mxkqvryn","components/form/DatePicker.js":"mvualzow","components/form/FileUpload.js":"mxkq1vwl","components/form/IconPicker.js":"mxkraklx","components/form/RemoteSelect.js":"mxkqcou4","components/form/ResourcePicker.js":"mvualzow","components/form/StepForm.js":"mxl9vbd6","components/form/TagsInput.js":"mxl5wdqy","components/form/TreeSelect.js":"mvualzow"} };
  const script = document.currentScript;
  if (!script || document.readyState !== 'loading') {
    throw new Error('ui.js must be loaded by a normal <script> while the document is parsing');
  }
  const requestedNames = (script?.getAttribute('components') || '')
    .split(',')
    .map(name => name.trim())
    .filter(Boolean);

  const modules = {
    ChartJS: { path: 'libraries/ChartJS.js' },
    SortableJS: { path: 'libraries/SortableJS.js' },
    CodeMirror: { path: 'libraries/CodeMirror.js' },
    Markdown: { path: 'libraries/Markdown.js' },
    ListDataSource: { path: 'utilities/ListDataSource.js' },
    DrawerFrame: { path: 'utilities/DrawerFrame.js' },
    Disposer: { path: 'utilities/Disposer.js' },
    Editor: { path: 'utilities/Editor.js', needs: ['HTTP'] },
    GraphCanvas: { path: 'utilities/GraphCanvas.js' },
    GraphDocument: { path: 'utilities/GraphDocument.js' },
    HTTP: { path: 'utilities/HTTP.js' },
    SortableAPI: { path: 'utilities/SortableAPI.js', needs: ['SortableJS'] },
    UUID: { path: 'utilities/UUID.js' },
    VirtualScroll: { path: 'utilities/VirtualScroll.js' },
    API: { path: 'components/base/API.js', needs: ['Toast'] },
    ActionBar: { path: 'components/base/ActionBar.js' },
    AutoForm: { path: 'components/base/AutoForm.js', needs: ['Toast','UUID','Disposer'] },
    Drawer: { path: 'components/base/Drawer.js', needs: ['UUID','Disposer','DrawerFrame'] },
    ActionSheet: { path: 'components/base/ActionSheet.js', needs: ['Drawer'] },
    Dialog: { path: 'components/base/Dialog.js', needs: ['Modal'] },
    FilterBar: { path: 'components/base/FilterBar.js' },
    ItemCollection: { path: 'components/base/ItemCollection.js', needs: ['SortableAPI','Disposer'] },
    List: { path: 'components/base/List.js', needs: ['VirtualScroll','Dialog','Disposer'] },
    Modal: { path: 'components/base/Modal.js', needs: ['Disposer'] },
    Nav: { path: 'components/base/Nav.js', needs: ['Dialog','Disposer'] },
    PageHeader: { path: 'components/base/PageHeader.js' },
    Pagination: { path: 'components/base/Pagination.js', needs: ['Disposer','Toolbar'] },
    RequestState: { path: 'components/base/RequestState.js' },
    MouseMover: { path: 'utilities/MouseMover.js' },
    Resizer: { path: 'components/base/Resizer.js', needs: ['MouseMover'] },
    SidePanel: { path: 'components/base/SidePanel.js', needs: ['UUID','Disposer'] },
    LeftPanel: { path: 'components/base/LeftPanel.js', needs: ['SplitPane','Nav'] },
    SplitPane: { path: 'components/base/SplitPane.js', needs: ['Resizer','Disposer','UUID'] },
    Toolbar: { path: 'components/base/Toolbar.js', needs: ['Disposer'] },
    Toast: { path: 'components/base/Toast.js', needs: ['Disposer'] },
    View: { path: 'components/base/View.js' },
    PagedList: { path: 'components/data/PagedList.js', needs: ['ListDataSource','Pagination','RequestState','Disposer','Toolbar'] },
    CardGrid: { path: 'components/data/CardGrid.js', needs: ['AutoForm','Modal','Dialog','RemoteSelect'] },
    Chart: { path: 'components/data/Chart.js', needs: ['ChartJS','Disposer'] },
    DBTypeInput: { path: 'components/data/DataGrid.js', needs: ['DataGrid'] },
    DataGrid: { path: 'components/data/DataGrid.js', needs: ['VirtualScroll','AutoForm','Dialog','Resizer','DatePicker','ColorPicker','IconPicker','TagsInput','Toolbar'] },
    CodeEditor: { path: 'components/editor/CodeEditor.js', needs: ['CodeMirror','Editor','Disposer','AutoForm'] },
    GraphEditor: { path: 'components/editor/GraphEditor.js', needs: ['MouseMover','Editor','GraphDocument','GraphCanvas','Disposer','AutoForm','Modal','Dialog'] },
    Kanban: { path: 'components/editor/Kanban.js', needs: ['Editor','SortableAPI','Disposer','AutoForm','Modal','Dialog'] },
    MarkdownViewer: { path: 'components/editor/MarkdownViewer.js', needs: ['Markdown','Disposer'] },
    Mindmap: { path: 'components/editor/Mindmap.js', needs: ['MouseMover','Editor','GraphDocument','GraphCanvas','Disposer','AutoForm','Modal','Dialog'] },
    ColorPicker: { path: 'components/form/ColorPicker.js', needs: ['AutoForm'] },
    DatePicker: { path: 'components/form/DatePicker.js', needs: ['AutoForm'] },
    IconPicker: { path: 'components/form/IconPicker.js', needs: ['AutoForm'] },
    RemoteSelect: { path: 'components/form/RemoteSelect.js', needs: ['HTTP','Toast','Disposer'] },
    ResourcePicker: { path: 'components/form/ResourcePicker.js', needs: ["Modal", "PagedList", "Disposer"] },
    TreeSelect: { path: 'components/form/TreeSelect.js', needs: ["List", "ResourcePicker", "Disposer"] },
    FileUpload: { path: 'components/form/FileUpload.js', needs: ["Disposer"] },
    StepForm: { path: 'components/form/StepForm.js', needs: ["Disposer"] },
    ImageViewer: { path: 'components/data/ImageViewer.js', needs: ["Modal", "Disposer"] },
    Calendar: { path: 'components/data/Calendar.js', needs: ['Disposer'] },
    TagsInput: { path: 'components/form/TagsInput.js', needs: ['AutoForm'] }
  };

  const groups = {
  "base": [
    "API",
    "ActionBar",
    "AutoForm",
    "Dialog",
    "FilterBar",
    "ItemCollection",
    "List",
    "Modal",
    "Nav",
    "PageHeader",
    "Pagination",
    "RequestState",
    "Resizer",
    "SidePanel",
    "SplitPane",
    "LeftPanel",
    "Toolbar",
    "Toast",
    "View"
  ],
  "form": [
    "StepForm",
    "FileUpload",
    "TreeSelect",
    "ResourcePicker",
    "ColorPicker",
    "DatePicker",
    "IconPicker",
    "RemoteSelect",
    "TagsInput"
  ],
  "data": [
    "Calendar",
    "ImageViewer",
    "PagedList",
    "CardGrid",
    "Chart",
    "DBTypeInput",
    "DataGrid"
  ],
  "editor": [
    "CodeEditor",
    "GraphEditor",
    "Kanban",
    "MarkdownViewer",
    "Mindmap"
  ]
};
  const qualified = Object.fromEntries(Object.entries(groups).flatMap(([group, names]) => names.map(name => [`${group}.${name}`, name])));
  const requested = requestedNames.flatMap(name => groups[name] || [qualified[name] || name]);

  if (!script.hasAttribute('components')) throw new Error('ui.js requires components="..."');

  const base = new URL('.', script.src);
  const autoVersion = new URL(script.src).searchParams.get('autoversion') === '1';
  const minified = /(?:^|\/)ui\.min\.js$/.test(new URL(script.src).pathname);
  const sourceUrl = path => {
    const sourcePath = minified ? path.replace(/\.js$/, '.min.js') : path;
    const url = new URL(sourcePath, base);
    const version = build.files[path];
    if (version && !autoVersion) url.searchParams.set('v', version);
    return url.href;
  };
  const loadingAssets = new Map();
  const loadAsset = path => {
    if (loadingAssets.has(path)) return loadingAssets.get(path);
    const task = new Promise((resolve, reject) => {
      const asset = document.createElement('script');
      asset.src = sourceUrl(path);
      asset.onload = () => resolve(asset);
      asset.onerror = () => reject(new Error(`Failed to load UI asset: ${path}`));
      document.head.appendChild(asset);
    }).catch(error => { loadingAssets.delete(path); throw error; });
    loadingAssets.set(path, task);
    return task;
  };
  globalThis.__ApigoUIRuntime = { sourceUrl, loadAsset };
  const written = new Set();
  const writeScript = path => { if(written.has(path))return;written.add(path);document.write(`<script src="${sourceUrl(path)}"><\/script>`); };
  // Frameworks and compatibility utilities are unconditional; specialized dependencies are resolved below.
  if (!globalThis.Component) writeScript('frameworks/State.js');
  if (!globalThis.bootstrap) writeScript('frameworks/Bootstrap.js');
  ['HTTP', 'VirtualScroll', 'MouseMover']
    .forEach(name => writeScript(modules[name].path));
  const loaded = new Set(['HTTP', 'VirtualScroll', 'MouseMover'])
  const load = name => {
    if (loaded.has(name)) return
    loaded.add(name)
    const mod = modules[name]
    if (!mod) throw new Error(`Unknown UI component: ${name}`)
    ;(mod.needs || []).forEach(load)
    writeScript(mod.path)
  }
  requested.forEach(load)
})();
