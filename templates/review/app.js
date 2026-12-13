/** Shared data and persistence for the admin demo. */
const adminPages = ['home','customers','customer-detail','customer-edit','customer-record','tasks','task-detail','history','grid','login','profile','states']
function adminCustomerOperation(){return admin_state.customerAction?.id||adminPage()}
const adminProfileFields=[{name:'name',label:'{#姓名#}',type:'text',setting:{required:true}},{name:'email',label:'{#邮箱#}',type:'email',setting:{required:true}},{name:'team',label:'{#所属团队#}',type:'text'},{name:'signature',label:'{#个人说明#}',type:'textarea',colspan:'full'}]
const adminClone=value=>JSON.parse(JSON.stringify(value))
function adminInitial(){try{const saved=LocalStorage.adminTemplateData;if(saved?.version===1&&Array.isArray(saved.customers)&&Array.isArray(saved.orders)&&saved.profile&&saved.preferences&&Array.isArray(saved.activity))return saved}catch{}return adminSeed()}
const customerCities = ['上海','杭州','深圳']
function customerCategory(){
  const city=Hash.adminCustomers ? Hash.adminCustomers.filters?.city : Hash.customerCategory
  return customerCities.includes(city)?city:'all'
}
function adminCustomerQuery(){
  const value=Hash.adminCustomers
  const city=customerCategory()
  const filters=value?.filters&&typeof value.filters==='object'&&!Array.isArray(value.filters) ? {...value.filters} : {}
  if(city==='all') delete filters.city
  else filters.city=city
  return {
    page:Number(value?.page)||1, pagesize:Number(value?.pagesize)||Number(admin_state.data.preferences.pageSize)||20,
    search:typeof value?.search==='string'?value.search:'', sort:typeof value?.sort==='string'?value.sort:'',
    filters
  }
}
const admin_state=NewState({
  data:NewState(adminClone(adminInitial())),customerDraft:NewState({}),customerDraftId:'',
  customerAction:null,customerActionOpen:false,customerActionStep:0,customerActionMessage:'',
  profileDraft:NewState({}),preferencesDraft:NewState({}),notice:'',error:'',saving:false,
  failNextSave:false,
  customerSource:null
})
admin_state.profileDraft=NewState(adminClone(admin_state.data.profile))
admin_state.preferencesDraft=NewState(adminClone(admin_state.data.preferences))
admin_state.customerSource=ListDataSource.create({items:admin_state.data.customers,...adminCustomerQuery(),filterfields:[{name:'status',label:'{#合作状态#}',type:'select',options:[{value:'待跟进',label:'{#待跟进#}'},{value:'合作中',label:'{#合作中#}'}]},{name:'city',label:'{#城市#}',type:'select',options:customerCities}]})
{
  const key='adminCustomers',source=admin_state.customerSource
  source.addEventListener('querychange',event=>{if(JSON.stringify(adminCustomerQuery())!==JSON.stringify(event.detail))Hash.go({[key]:event.detail})})
  Hash.__watch(key,()=>source.restoreQuery(adminCustomerQuery()))
  Hash.__watch('customerCategory',()=>{if(!Hash.adminCustomers)source.restoreQuery(adminCustomerQuery())})
}
function adminPage(){return adminPages.includes(Hash.adminPage)?Hash.adminPage:Hash.adminPage?'missing':'home'}
function adminNavPage(){return {'customer-detail':'customers','customer-edit':'customers','task-detail':'tasks'}[adminPage()]||adminPage()}
function adminCustomer(){return admin_state.data.customers.find(item=>item.id===Hash.adminId)}
async function adminOpenCustomer(id){return adminGo({adminPage:'customer-detail',adminId:id})}
function adminMoney(value){return '¥ '+Number(value||0).toLocaleString('zh-CN',{minimumFractionDigits:2,maximumFractionDigits:2})}
function adminDate(value){return new Date(value).toLocaleString('zh-CN',{hour12:false})}
const adminChangeKeys=['AdminCustomer','AdminProfile','AdminPreferences','AdminImport','AdminGrid']
function adminDirty(){return adminChangeKeys.some(key=>State.changes[key]===true)}
Hash.__watch('adminPage',()=>{admin_state.notice=''})
async function adminDiscard(){if(!adminDirty())return true;if(!await Dialog.confirm('{#放弃未保存的示例修改？#}'))return false;for(const key of adminChangeKeys)State.changes[key]=false;if(admin_state.importDraft)admin_state.importDraft=adminEmptyImport();admin_state.customerDraftId='';admin_state.profileDraft=NewState(adminClone(admin_state.data.profile));admin_state.preferencesDraft=NewState(adminClone(admin_state.data.preferences));return true}
async function adminGo(patch,guarded=false){if(!guarded&&!await adminDiscard())return false;if(guarded){if(!State.changes.AdminImport&&admin_state.importDraft?.source.length)admin_state.importDraft=adminEmptyImport();if(!State.changes.AdminCustomer)admin_state.customerDraftId='';if(!State.changes.AdminProfile)admin_state.profileDraft=NewState(adminClone(admin_state.data.profile));if(!State.changes.AdminPreferences)admin_state.preferencesDraft=NewState(adminClone(admin_state.data.preferences))}admin_state.error='';admin_state.notice='';Hash.go({adminId:null,adminReturn:null,...patch});return true}
function adminPrepareCustomer(){
  if(!['customer-edit','customer-create'].includes(adminCustomerOperation()))return
  const id=admin_state.customerAction||adminPage()==='customer-create'?'new':Hash.adminId||'new'
  if(admin_state.customerDraftId===id&&State.changes.AdminCustomer)return
  if(State.changes.AdminCustomer)return
  const record=id==='new'?null:adminCustomer();if(id!=='new'&&!record){admin_state.customerDraftId='';return}admin_state.customerDraftId=id
  admin_state.customerDraft=NewState(record?adminClone(record):{name:'',contact:'',email:'',phone:'',city:'上海',status:'待跟进',notes:'',favorite:false})
  State.changes.AdminCustomer=false
}
Hash.__watch('adminPage',adminPrepareCustomer);Hash.__watch('adminId',adminPrepareCustomer);adminPrepareCustomer()
async function adminCommit(change,label,detail,customerId){
  if(admin_state.saving)return false
  admin_state.saving=true;admin_state.error='';admin_state.notice=''
  try{
    const next=adminClone(admin_state.data);change(next)
    next.activity.unshift({id:UUID.make(),time:new Date().toISOString(),label,detail,customerId})
    if(admin_state.failNextSave){admin_state.failNextSave=false;throw Error('{#演示保存失败：修改已保留，请再次保存。#}')}
    LocalStorage.adminTemplateData=next
    admin_state.data=NewState(next)
    await admin_state.customerSource.setItems(next.customers)
    admin_state.notice=label+'{#，已保存到当前浏览器。#}'
    return true
  }catch(error){admin_state.error=error.message?.startsWith('{#演示保存失败')?error.message:'{#本地保存失败，请检查浏览器存储空间后重试。#}'
    return false
  }
  finally{admin_state.saving=false}
}
async function adminSaveCustomer(event){event.preventDefault();return adminPersistCustomer(event.detail)}
async function adminPersistCustomer(input){const value=adminClone(input),id=admin_state.customerDraftId==='new'?'C-'+UUID.make():admin_state.customerDraftId;value.id=id
  if(await adminCommit(data=>{const index=data.customers.findIndex(item=>item.id===id);if(index<0)data.customers.unshift(value);else data.customers[index]=value},'{#保存客户#}',value.name,id)){
    State.changes.AdminCustomer=false
    admin_state.customerDraftId=id
    if(admin_state.customerAction){adminCloseCustomerAction();return}
    if(Hash.adminReturn==='customer-record'&&globalThis.reviewCustomerRecord){reviewCustomerRecord.hide(true);return}
    Hash.go({adminPage:Hash.adminReturn==='customer-record'?'customer-record':'customer-detail',adminReturn:null,adminId:id})
  }
}
function adminValidateCustomer(data){const errors={};if(!data.name?.trim())errors.name='{#请填写客户名称。#}';if(!data.contact?.trim())errors.contact='{#请填写联系人。#}';if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(data.email||''))errors.email='{#请填写有效邮箱。#}';return errors}
async function adminSaveProfile(event){event.preventDefault();const value=adminClone(event.detail);if(await adminCommit(data=>{data.profile=value},'{#保存个人资料#}',value.name))State.changes.AdminProfile=false}
function adminHistory(){return admin_state.data.activity.filter(item=>(item.label+' '+item.detail).includes(typeof Hash.adminHistory==='string'?Hash.adminHistory:''))}
addEventListener('pagehide',event=>{if(!event.persisted){admin_state.customerSource.dispose()}})

function adminCompactMoney(value){return new Intl.NumberFormat(Cookie.language?.startsWith('en')?'en':'zh-CN',{style:'currency',currency:'CNY',currencyDisplay:'narrowSymbol',notation:'compact',maximumFractionDigits:2}).format(value)}
