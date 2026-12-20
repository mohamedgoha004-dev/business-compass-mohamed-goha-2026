const $=id=>document.getElementById(id);
const key='business-compass-data-v1';
let data=JSON.parse(localStorage.getItem(key)||'null')||{products:[],sales:[],expenses:[]};
const money=n=>Number(n||0).toLocaleString('ar-EG',{maximumFractionDigits:2})+' ج.م';
const save=()=>{localStorage.setItem(key,JSON.stringify(data));render()};
function render(){
 const revenue=data.sales.reduce((s,x)=>s+x.qty*x.price,0),expenses=data.expenses.reduce((s,x)=>s+x.amount,0);
 $('totalSales').textContent=money(revenue);$('totalExpenses').textContent=money(expenses);$('netProfit').textContent=money(revenue-expenses);$('productCount').textContent=data.products.length;
 $('summary').textContent=data.sales.length?`لديك ${data.sales.length} عملية بيع و${data.expenses.length} مصروف مسجل. صافي الفرق بين المبيعات والمصروفات ${money(revenue-expenses)} قبل احتساب تكلفة البضاعة.`:'ابدأ بإضافة منتجاتك ثم سجّل المبيعات والمصروفات لمتابعة أداء مشروعك.';
 $('saleProduct').innerHTML=data.products.map(p=>`<option value="${p.id}">${escapeHtml(p.name)} (متاح ${p.stock})</option>`).join('')||'<option value="">أضف منتجاً أولاً</option>';
 $('productsList').innerHTML=data.products.map(p=>`<div class="item"><span><b>${escapeHtml(p.name)}</b><br><small>سعر البيع ${money(p.price)} · التكلفة ${money(p.cost)} · المخزون ${p.stock}</small></span><button class="delete" onclick="removeProduct('${p.id}')">حذف</button></div>`).join('')||'<p>لا توجد منتجات حتى الآن.</p>';
 $('salesList').innerHTML=data.sales.map(s=>`<div class="item"><span>${escapeHtml(s.name)} × ${s.qty}<br><small>${money(s.qty*s.price)}</small></span><button class="delete" onclick="removeSale('${s.id}')">حذف</button></div>`).join('')||'<p>لا توجد مبيعات مسجلة.</p>';
 $('expensesList').innerHTML=data.expenses.map(e=>`<div class="item"><span>${escapeHtml(e.name)}<br><small>${money(e.amount)}</small></span><button class="delete" onclick="removeExpense('${e.id}')">حذف</button></div>`).join('')||'<p>لا توجد مصروفات.</p>';
 $('reportText').innerHTML=`<div class="stats"><article class="stat"><span>إجمالي الإيرادات</span><strong>${money(revenue)}</strong></article><article class="stat"><span>المصروفات المسجلة</span><strong>${money(expenses)}</strong></article><article class="stat"><span>الفرق</span><strong>${money(revenue-expenses)}</strong></article><article class="stat"><span>المنتجات</span><strong>${data.products.length}</strong></article></div><p>ملاحظة: هذا ملخص مبسط ولا يخصم تكلفة البضاعة المباعة من الربح.</p>`;
}
function escapeHtml(s){return String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))}
$('productForm').onsubmit=e=>{e.preventDefault();data.products.push({id:crypto.randomUUID(),name:$('productName').value.trim(),price:+$('productPrice').value,cost:+$('productCost').value,stock:+$('productStock').value});e.target.reset();save()};
$('saleForm').onsubmit=e=>{e.preventDefault();let p=data.products.find(x=>x.id===$('saleProduct').value),qty=+$('saleQty').value,price=+$('salePrice').value;if(!p)return alert('أضف منتجاً أولاً');if(qty<1||qty>p.stock)return alert('الكمية غير متاحة في المخزون');p.stock-=qty;data.sales.unshift({id:crypto.randomUUID(),name:p.name,qty,price});e.target.reset();save()};
$('expenseForm').onsubmit=e=>{e.preventDefault();data.expenses.unshift({id:crypto.randomUUID(),name:$('expenseName').value.trim(),amount:+$('expenseAmount').value});e.target.reset();save()};
window.removeProduct=id=>{if(data.sales.some(s=>data.products.find(p=>p.id===id)?.name===s.name))return alert('لا يمكن حذف منتج مرتبط بمبيعات مسجلة.');data.products=data.products.filter(p=>p.id!==id);save()};
window.removeSale=id=>{let s=data.sales.find(x=>x.id===id);if(s){let p=data.products.find(x=>x.name===s.name);if(p)p.stock+=s.qty}data.sales=data.sales.filter(x=>x.id!==id);save()};
window.removeExpense=id=>{data.expenses=data.expenses.filter(x=>x.id!==id);save()};
document.querySelectorAll('.nav').forEach(b=>b.onclick=()=>{document.querySelectorAll('.nav').forEach(x=>x.classList.remove('active'));b.classList.add('active');document.querySelectorAll('.page').forEach(x=>x.classList.add('hidden'));$(b.dataset.page).classList.remove('hidden');$('pageTitle').textContent=b.textContent});
$('today').textContent=new Intl.DateTimeFormat('ar-EG',{weekday:'long',day:'numeric',month:'long'}).format(new Date());
render();