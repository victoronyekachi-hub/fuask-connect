const pages = ['home','community','marketplace','transport','news','library','assistant','account'];
const labels = {home:'Overview',community:'Community',marketplace:'Marketplace',transport:'Transport',news:'Campus news',library:'Digital library',assistant:'AI assistant',account:'My account'};
const sidebar = document.getElementById('sidebar');
const toast = document.getElementById('toast');
let toastTimer;
function showToast(message){toast.textContent=message;toast.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>toast.classList.remove('show'),3200)}
function goToPage(page){
  if(!pages.includes(page)) return;
  document.querySelectorAll('.page').forEach(el=>el.classList.toggle('active-page',el.id===`page-${page}`));
  document.querySelectorAll('.nav-link[data-page]').forEach(el=>el.classList.toggle('active',el.dataset.page===page));
  document.getElementById('crumb').textContent=labels[page];
  sidebar.classList.remove('open');
  window.scrollTo({top:0,behavior:'smooth'});
}
document.addEventListener('click',e=>{
  const target=e.target.closest('[data-page]');
  if(target){e.preventDefault();goToPage(target.dataset.page)}
  const notice=e.target.closest('[data-notice]');
  if(notice) showToast(notice.dataset.notice);
});
document.getElementById('themeToggle').addEventListener('click',()=>{
  document.body.classList.toggle('dark');
  const dark=document.body.classList.contains('dark');
  document.getElementById('themeToggle').textContent=dark?'☾':'☼';
  localStorage.setItem('fuask-connect-theme',dark?'dark':'light');
});
if(localStorage.getItem('fuask-connect-theme')==='dark'){document.body.classList.add('dark');document.getElementById('themeToggle').textContent='☾'}
document.getElementById('mobileMenu').addEventListener('click',()=>sidebar.classList.toggle('open'));
document.getElementById('globalSearch').addEventListener('keydown',e=>{
  if(e.key==='Enter' && e.target.value.trim()) showToast('Campus search will be connected when news, products and student profiles are added.');
});
document.getElementById('aiForm').addEventListener('submit',e=>{
  e.preventDefault();const input=document.getElementById('aiPrompt');const value=input.value.trim();if(!value)return;
  const messages=document.getElementById('aiMessages');const bubble=document.createElement('div');bubble.className='user-message';bubble.textContent=value;messages.appendChild(bubble);
  const reply=document.createElement('div');reply.className='bot-message';reply.textContent='Thanks for your question! The AI service is not connected in this first interface build. In the next stage, we will connect a secure AI backend so I can provide useful answers.';messages.appendChild(reply);input.value='';messages.scrollTop=messages.scrollHeight;
});
document.getElementById('librarySearch').addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.value.trim())showToast('Library search will be connected when approved resources are uploaded.')});
