const currentEl=document.getElementById("current")
const historyEl=document.getElementById("history")
const keys=document.querySelector(".keys")
const historyPanel=document.getElementById("history-panel")
const historyList=document.getElementById("history-list")
const historyCount=document.getElementById("history-count")
const HISTORY_KEY="calc-history"
const PIN_KEY="calc-history-pin-enabled"
let historyData=[]
let pinEnabled=false
try{historyData=JSON.parse(localStorage.getItem(HISTORY_KEY)||"[]")}catch(e){historyData=[]}
try{pinEnabled=JSON.parse(localStorage.getItem(PIN_KEY)||"false")}catch(e){pinEnabled=false}
function saveHistory(){localStorage.setItem(HISTORY_KEY,JSON.stringify(historyData))}
function savePin(){localStorage.setItem(PIN_KEY,JSON.stringify(pinEnabled))}
const historyPinned=document.getElementById("history-pinned")
const pinnedExpr=document.querySelector("#history-pinned .pinned-expr")
const pinnedRes=document.querySelector("#history-pinned .pinned-res")
const togglePinBtn=document.querySelector('[data-action="toggle-pin"]')
const toggleHistoryBtn=document.querySelector('[data-action="toggle-history"]')
const goBackBtn=document.querySelector('[data-action="go-back"]')
let prevExpression=null
let prevHistory=null
const THEME_KEY="calc-theme"
const themeButtons=document.querySelectorAll(".theme-swatch")
function applyTheme(name){
const themes=["aurora","sunset","deep-romance"]
themes.forEach(t=>document.body.classList.remove("theme-"+t))
document.body.classList.add("theme-"+name)
localStorage.setItem(THEME_KEY,name)
themeButtons.forEach(b=>b.classList.toggle("active",b.getAttribute("data-theme")===name))
}
const savedTheme=localStorage.getItem(THEME_KEY)
applyTheme(savedTheme&&["aurora","sunset","deep-romance"].includes(savedTheme)?savedTheme:"aurora")
function startHearts(){
 const stars=document.querySelector('.heart-stars')
 if(!stars) return
 stars.innerHTML=''
 for(let i=0;i<20;i++){
   const s=document.createElement('span')
   const size=6+Math.random()*18
   s.style.left=Math.random()*100+'%'
   s.style.width=size+'px'
   s.style.height=size+'px'
   s.style.animationDuration=(5+Math.random()*8)+'s'
   s.style.animationDelay=(-Math.random()*8)+'s'
   s.style.opacity=(Math.random()*0.7+0.2).toString()
   s.style.borderRadius='50%'
   s.style.background='radial-gradient(circle at 50% 50%, rgba(255,120,180,0.95), rgba(255,120,180,0.1))'
   stars.appendChild(s)
 }
}
startHearts()
themeButtons.forEach(btn=>{
btn.addEventListener("click",()=>{
const t=btn.getAttribute("data-theme")
if(!t)return
applyTheme(t)
})
})
function renderHistory(){
historyList.innerHTML=""
for(let i=historyData.length-1;i>=0;i--){
const item=historyData[i]
const li=document.createElement("li")
const left=document.createElement("div")
left.className="left"
const expr=document.createElement("div")
expr.className="expr"
expr.textContent=pretty(item.expr)+" ="
const res=document.createElement("div")
res.className="res"
res.textContent=item.result
const time=document.createElement("div")
time.className="time"
time.textContent=new Date(item.time).toLocaleString()
left.appendChild(expr);left.appendChild(res)
left.appendChild(time)
const actions=document.createElement("div")
actions.className="actions"
const useExpr=document.createElement("button")
useExpr.textContent="Use Expr"
useExpr.dataset.action="use-expression"
useExpr.dataset.index=String(i)
const useRes=document.createElement("button")
useRes.textContent="Use Result"
useRes.dataset.action="use-result"
useRes.dataset.index=String(i)
actions.appendChild(useExpr);actions.appendChild(useRes)
li.appendChild(left);li.appendChild(actions)
historyList.appendChild(li)
}
if(historyCount){
historyCount.textContent=String(historyData.length)
historyCount.style.visibility=historyData.length?"visible":"hidden"
}
renderPinned()
renderPinButton()
}
renderHistory()
function renderPinned(){
if(!historyPinned)return
if(pinEnabled&&historyData.length){
const last=historyData[historyData.length-1]
historyPinned.classList.remove("hidden")
if(pinnedExpr)pinnedExpr.textContent=pretty(last.expr)+" ="
if(pinnedRes)pinnedRes.textContent=String(last.result)
}else{
historyPinned.classList.add("hidden")
}
}
function renderPinButton(){
if(!togglePinBtn)return
togglePinBtn.textContent=pinEnabled?"Unpin Latest":"Pin Latest"
}
let expression=""
let justEvaluated=false
function setCurrent(v){currentEl.textContent=v}
function setHistory(v){historyEl.textContent=v}
function isOperator(ch){return ch==="+"||ch==="-"||ch==="*"||ch==="/"}
function pushDigit(d){
if(d==="."&&(expression.endsWith(".")||lastNumberHasDot()))return
expression+=d
justEvaluated=false
setCurrent(pretty(expression))
}
function lastNumberHasDot(){
const m=expression.match(/(\d+(\.\d*)?|\.\d+)(?!.*(\d+(\.\d*)?|\.\d+))/)
if(!m)return false
return m[0].includes(".")
}
function pushOperator(op){
if(expression.length===0&&op!=="-")return
if(expression.length===0&&op==="-" ){expression=op;setCurrent(pretty(expression));return}
if(isOperator(expression.slice(-1))){expression=expression.slice(0,-1)+op}else{expression+=op}
setCurrent(pretty(expression))
}
function clearAll(){expression="";setCurrent("0");setHistory("");justEvaluated=false}
function deleteLast(){
if(expression.length===0)return
expression=expression.slice(0,-1)
setCurrent(expression.length?pretty(expression):"0")
}
function percent(){
if(!expression.length)return
const lastNumber=expression.match(/(\d+(\.\d*)?|\.\d+)(?!.*(\d+(\.\d*)?|\.\d+))/)
if(!lastNumber)return
const start=expression.lastIndexOf(lastNumber[0])
const num=parseFloat(lastNumber[0])
const p=(num/100).toString()
expression=expression.slice(0,start)+p
setCurrent(pretty(expression))
}
function copyResult(){
if(!expression.length) return
navigator.clipboard?.writeText(expression).then(()=>{
setHistory('Copied result to clipboard')
setTimeout(()=>{if(historyEl.textContent=== 'Copied result to clipboard') setHistory('')}, 1500)
}).catch(()=>{
setHistory('Copy failed')
setTimeout(()=>{if(historyEl.textContent=== 'Copy failed') setHistory('')}, 1500)
})
}
function pretty(s){return s.replace(/\*/g,"×").replace(/\//g,"÷")}
function tokenize(expr){
const tokens=[]
let i=0
while(i<expr.length){
const ch=expr[i]
if(ch===" "){i++;continue}
if(isOperator(ch)){tokens.push(ch);i++;continue}
if(ch==="."||/\d/.test(ch)){
let j=i+1
while(j<expr.length&&(/\d/.test(expr[j])||expr[j]==="."))j++
tokens.push(expr.slice(i,j))
i=j
continue
}
i++
}
return tokens
}
function toRPN(tokens){
const out=[]
const ops=[]
const prec={"+":1,"-":1,"*":2,"/":2}
const assoc={"+":"L","-":"L","*":"L","/":"L"}
for(const t of tokens){
if(isOperator(t)){
while(ops.length){
const o2=ops[ops.length-1]
if(isOperator(o2)&&((assoc[t]==="L"&&prec[t]<=prec[o2])||(assoc[t]==="R"&&prec[t]<prec[o2]))){out.push(ops.pop());continue}
break
}
ops.push(t)
}else{
out.push(t)
}
}
while(ops.length)out.push(ops.pop())
return out
}
function evalRPN(rpn){
const st=[]
for(const t of rpn){
if(isOperator(t)){
const b=parseFloat(st.pop())
const a=parseFloat(st.pop())
let r=0
if(t==="+")r=a+b
else if(t==="-" )r=a-b
else if(t==="*")r=a*b
else r=a/b
st.push(r)
}else{
st.push(t)
}
}
return st.pop()
}
function equals(){
if(!expression.length)return
if(isOperator(expression.slice(-1)))return
const tokens=tokenize(expression)
const rpn=toRPN(tokens)
const result=evalRPN(rpn)
setHistory(pretty(expression)+" =")
expression=String(result)
setCurrent(pretty(expression))
justEvaluated=true
historyData.push({expr:historyEl.textContent.replace(" =","")||expression,result:String(result),time:Date.now()})
if(historyData.length>25)historyData=historyData.slice(-25)
saveHistory()
renderHistory()
}
keys.addEventListener("click",e=>{
const btn=e.target
if(!(btn instanceof HTMLButtonElement))return
const d=btn.getAttribute("data-digit")
const a=btn.getAttribute("data-action")
if(d){pushDigit(d);return}
if(a==="add")pushOperator("+")
else if(a==="subtract")pushOperator("-")
else if(a==="multiply")pushOperator("*")
else if(a==="divide")pushOperator("/")
else if(a==="clear")clearAll()
else if(a==="delete")deleteLast()
else if(a==="percent")percent()
else if(a==="equals")equals()
})
document.body.addEventListener("click",e=>{
const btn=e.target
if(!(btn instanceof HTMLButtonElement))return
const a=btn.getAttribute("data-action")
if(a==="copy-result")copyResult()
})
function showLastHistoryOnDisplay(){
if(!historyData.length)return
const last=historyData[historyData.length-1]
setHistory(pretty(last.expr)+" =")
expression=String(last.result)
setCurrent(pretty(expression))
justEvaluated=false
}
toggleHistoryBtn&&toggleHistoryBtn.addEventListener("click",()=>{
const wasOpen=historyPanel.classList.contains("open")
historyPanel.classList.toggle("open")
const isOpen=historyPanel.classList.contains("open")
toggleHistoryBtn.classList.toggle("active",isOpen)
if(!wasOpen&&isOpen){
prevExpression=expression
prevHistory=historyEl.textContent
showLastHistoryOnDisplay()
}
})
goBackBtn&&goBackBtn.addEventListener("click",()=>{
if(prevExpression!==null){
expression=prevExpression
setCurrent(expression?pretty(expression):"0")
}
if(prevHistory!==null){
setHistory(prevHistory)
}
justEvaluated=false
historyPanel.classList.remove("open")
toggleHistoryBtn&&toggleHistoryBtn.classList.remove("active")
prevExpression=null
prevHistory=null
})
togglePinBtn&&togglePinBtn.addEventListener("click",()=>{
pinEnabled=!pinEnabled
savePin()
renderPinned()
renderPinButton()
})
document.querySelector('[data-action="clear-history"]').addEventListener("click",()=>{
historyData=[]
saveHistory()
renderHistory()
})
historyList.addEventListener("click",e=>{
const t=e.target
if(!(t instanceof HTMLButtonElement))return
const idx=parseInt(t.dataset.index||"-1",10)
if(isNaN(idx))return
const item=historyData[idx]
if(!item)return
if(t.dataset.action==="use-expression"){
expression=item.expr.replace(/[×]/g,"*").replace(/[÷]/g,"/")
setCurrent(pretty(expression))
setHistory("")
justEvaluated=false
}else if(t.dataset.action==="use-result"){
expression=item.result
setCurrent(pretty(expression))
setHistory("")
justEvaluated=false
}
})
window.addEventListener("keydown",e=>{
const k=e.key
const code=e.code
if(code&&code.startsWith("Numpad")){
const c=code.replace("Numpad","")
if(/^[0-9]$/.test(c)){pushDigit(c);return}
if(c==="Decimal"){pushDigit(".");return}
if(c==="Add"){pushOperator("+");return}
if(c==="Subtract"){pushOperator("-");return}
if(c==="Multiply"){pushOperator("*");return}
if(c==="Divide"){pushOperator("/");return}
if(c==="Enter"){equals();return}
}
if(/\d/.test(k))pushDigit(k)
else if(k===".")pushDigit(".")
else if(k==="+")pushOperator("+")
else if(k==="-" )pushOperator("-")
else if(k==="*" )pushOperator("*")
else if(k==="/" )pushOperator("/")
else if(k.toLowerCase()==="x")pushOperator("*")
else if(k==="Enter"||k==="=")equals()
else if(k==="Backspace")deleteLast()
else if(k==="Escape")clearAll()
else if(k==="%")percent()
})
