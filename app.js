const API = 'https://api.escuelajs.co/api/v1/products'

let products = []
let filtered = []
let currentPage = 1
let pageSize = 10
let sortState = { field: null, dir: null } // dir: 'asc' | 'desc'

const $search = document.getElementById('search')
const $pageSize = document.getElementById('pageSize')
const $tbody = document.querySelector('#productsTable tbody')
const $pagination = document.getElementById('pagination')
const $sortPrice = document.getElementById('sortPrice')
const $sortName = document.getElementById('sortName')

async function getAllProducts(){
  const res = await fetch(API)
  if(!res.ok) throw new Error('Failed fetch')
  const data = await res.json()
  products = data
  filtered = products.slice()
  render()
}

function render(){
  applySort()
  applySearch()
  renderTable()
  renderPagination()
}

function applySearch(){
  const q = $search.value.trim().toLowerCase()
  if(!q) filtered = products.slice()
  else filtered = products.filter(p => p.title.toLowerCase().includes(q))
  // after filter, ensure page in range
  const maxPage = Math.max(1, Math.ceil(filtered.length / pageSize))
  if(currentPage > maxPage) currentPage = maxPage
}

function applySort(){
  if(!sortState.field) return
  const { field, dir } = sortState
  filtered.sort((a,b)=>{
    let A = a[field]
    let B = b[field]
    if(typeof A === 'string') A = A.toLowerCase()
    if(typeof B === 'string') B = B.toLowerCase()
    if(A < B) return dir === 'asc' ? -1 : 1
    if(A > B) return dir === 'asc' ? 1 : -1
    return 0
  })
}

function renderTable(){
  $tbody.innerHTML = ''
  const start = (currentPage-1)*pageSize
  const pageItems = filtered.slice(start, start+pageSize)
  for(const p of pageItems){
    const tr = document.createElement('tr')
    const imgTd = document.createElement('td')
    const img = document.createElement('img')
    img.src = (p.images && p.images[0]) || ''
    img.alt = p.title
    img.className = 'product-image'
    imgTd.appendChild(img)

    const titleTd = document.createElement('td')
    titleTd.textContent = p.title

    const priceTd = document.createElement('td')
    priceTd.textContent = new Intl.NumberFormat('vi-VN', {style:'currency', currency:'VND'}).format(p.price)

    const catTd = document.createElement('td')
    catTd.textContent = p.category?.name || ''

    tr.appendChild(imgTd)
    tr.appendChild(titleTd)
    tr.appendChild(priceTd)
    tr.appendChild(catTd)
    $tbody.appendChild(tr)
  }
}

function renderPagination(){
  $pagination.innerHTML = ''
  const total = filtered.length
  const pages = Math.max(1, Math.ceil(total / pageSize))

  const makeBtn = (text, cls, onClick) => {
    const b = document.createElement('button')
    b.textContent = text
    b.className = 'page-btn'
    if(cls) b.classList.add(cls)
    b.addEventListener('click', onClick)
    return b
  }

  const prev = makeBtn('Prev', null, ()=>{ if(currentPage>1){currentPage--; renderTable(); renderPagination()} })
  $pagination.appendChild(prev)

  for(let i=1;i<=pages;i++){
    const btn = makeBtn(i, (i===currentPage)?'active':null, ()=>{ currentPage = i; renderTable(); renderPagination() })
    $pagination.appendChild(btn)
  }

  const next = makeBtn('Next', null, ()=>{ if(currentPage<pages){currentPage++; renderTable(); renderPagination()} })
  $pagination.appendChild(next)
}

// Event wiring
$search.addEventListener('input', ()=>{ currentPage = 1; applySearch(); renderTable(); renderPagination() })
$pageSize.addEventListener('change', ()=>{ pageSize = parseInt($pageSize.value,10); currentPage = 1; render() })

$sortPrice.addEventListener('click', ()=>{
  if(sortState.field === 'price'){
    sortState.dir = sortState.dir === 'asc' ? 'desc' : 'asc'
  } else {
    sortState.field = 'price'
    sortState.dir = 'asc'
  }
  updateSortButtons()
  currentPage = 1
  render()
})

$sortName.addEventListener('click', ()=>{
  if(sortState.field === 'title'){
    sortState.dir = sortState.dir === 'asc' ? 'desc' : 'asc'
  } else {
    sortState.field = 'title'
    sortState.dir = 'asc'
  }
  updateSortButtons()
  currentPage = 1
  render()
})

function updateSortButtons(){
  if(sortState.field === 'price'){
    $sortPrice.textContent = `Giá: ${sortState.dir === 'asc' ? 'Tăng' : 'Giảm'}`
  } else {
    $sortPrice.textContent = 'Giá: Không'
  }
  if(sortState.field === 'title'){
    $sortName.textContent = `Tên: ${sortState.dir === 'asc' ? 'A→Z' : 'Z→A'}`
  } else {
    $sortName.textContent = 'Tên: Không'
  }
}

// initialize
getAllProducts().catch(e=>{
  $tbody.innerHTML = `<tr><td colspan="4">Lỗi khi tải dữ liệu: ${e.message}</td></tr>`
})
