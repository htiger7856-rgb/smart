
// STORAGE
const load=(k)=>JSON.parse(localStorage.getItem(k)||"[]");
const save=(k,v)=>localStorage.setItem(k,JSON.stringify(v));

// OPEN PAGE
function openPage(id,e){
document.querySelectorAll('.page').forEach(p=>p.style.display='none');
document.getElementById(id).style.display='block';
document.querySelectorAll('.tab button').forEach(b=>b.classList.remove('active'));
if(e) e.target.classList.add('active');
if(id==='products') renderProducts();
if(id==='invoice'){ renderInvoiceSearch(); renderInvoice(); }
if(id==='history') renderHistory();
}

// PRODUCTS
function renderProducts(){
let list=load('products');
let q=document.getElementById('productSearch').value.toLowerCase();
let box=document.getElementById('productList'); box.innerHTML='';
list.filter(p=>p.name.toLowerCase().includes(q)).forEach(p=>{
box.innerHTML+=`<div class='list-item'><b>${p.name}</b> — PKR ${p.rate}</div>`;
});
}

function addProduct(){
let name=document.getElementById('pName').value.trim();
let rate=Number(document.getElementById('pRate').value);
if(!name || !rate) return alert('Enter valid data');
let list=load('products');
list.push({id:Date.now(),name,rate});
save('products',list);
renderProducts();
}

// INVOICE
function renderInvoiceSearch(){
let list=load('products');
let q=document.getElementById('invoiceSearch').value.toLowerCase();
let box=document.getElementById('invoiceSearchList'); box.innerHTML='';
list.filter(p=>p.name.toLowerCase().includes(q))
.forEach(p=>{
box.innerHTML+=`<div class='list-item'><b>${p.name}</b> PKR ${p.rate}
<button onclick="addToInvoice(${p.id})">Add</button></div>`;
});
}

function addToInvoice(id){
let p=load('products').find(x=>x.id===id);
let inv=load('invoice');
inv.push({id:Date.now(),name:p.name,rate:p.rate,quantity:1,discount:0,tax:0});
save('invoice',inv);
renderInvoice();
}

function renderInvoice(){
let list=load('invoice');
let box=document.getElementById('invoiceList'); box.innerHTML='';
let total=0;

list.forEach(i=>{
let sub=(i.rate*i.quantity)-i.discount;
let tax=(sub*(i.tax||0))/100;
let fin=sub+tax;
total+=fin;

box.innerHTML+=`
<div class='list-item'>
<b>${i.name}</b><br>
Qty <input type='number' value='${i.quantity}' onchange='updateQty(${i.id},this.value)' style='width:60px'>
Disc <input type='number' value='${i.discount}' onchange='updateDisc(${i.id},this.value)' style='width:60px'>
Tax% <input type='number' value='${i.tax}' onchange='updateTax(${i.id},this.value)' style='width:60px'>
<br>Subtotal: ${sub.toFixed(2)} — Tax: ${tax.toFixed(2)}<br><b>Total: ${fin.toFixed(2)}</b>
</div>`;
});
document.getElementById('totalAmount').innerText=total.toFixed(2);
}

function updateQty(id,v){let x=load('invoice');let i=x.find(k=>k.id===id);i.quantity=Number(v);save('invoice',x);renderInvoice();}
function updateDisc(id,v){let x=load('invoice');let i=x.find(k=>k.id===id);i.discount=Number(v);save('invoice',x);renderInvoice();}
function updateTax(id,v){let x=load('invoice');let i=x.find(k=>k.id===id);i.tax=Number(v);save('invoice',x);renderInvoice();}
function clearInvoice(){save('invoice',[]);renderInvoice();}

// HISTORY + PDF
function renderHistory(){
let h=load('invoice_history').reverse();
let box=document.getElementById('historyList'); box.innerHTML='';
h.forEach(e=>{
box.innerHTML+=`<div class='list-item'><b>${e.customer}</b><br>${e.date}<br>Total: PKR ${e.total}</div>`;
});
}

function clearHistory(){save('invoice_history',[]);renderHistory();}

async function generatePDF(){
const {jsPDF}=window.jspdf;
const doc=new jsPDF();
let y=10;
let name=document.getElementById('invoiceName').value||'Unknown';
let list=load('invoice');
let sum=0;

list.forEach(i=>{
let sub=(i.rate*i.quantity)-i.discount;
let tax=(sub*(i.tax||0))/100;
let fin=sub+tax;
sum+=fin;
});

doc.text('Invoice',10,y); y+=10;
doc.text('Customer: '+name,10,y); y+=10;

list.forEach(i=>{
let sub=(i.rate*i.quantity)-i.discount;
let tax=(sub*(i.tax||0))/100;
let fin=sub+tax;
doc.text(`${i.name} Qty:${i.quantity} Total:${fin}`,10,y);
y+=8;
});

doc.text('Grand Total: PKR '+sum,10,y);
doc.save('invoice.pdf');

// Save history
let h=load('invoice_history');
h.push({id:Date.now(),customer:name,total:sum,date:new Date().toLocaleString(),items:list});
save('invoice_history',h);
}
