(()=>{
 const catalogLive=window.MOC_CATALOG,items=catalogLive.products,app=$('app'),cash=n=>Number(n).toLocaleString('vi-VN')+' ₫';
 let role=null,sessionName='',busy=false;
 const api=async(path,method='GET',b)=>{const r=await fetch('/api/'+path,{method,headers:b?{'Content-Type':'application/json'}:{},body:b?JSON.stringify(b):undefined});const j=await r.json();if(!r.ok)throw Error(j.error||'Lỗi kết nối');return j};
 const msg=t=>{let el=$('moc-msg');if(el)el.textContent=t};
 const link=u=>safeUrl(u)||'';
 let registerMode=false;
 const loginForm=()=>`<section class="moc-auth"><div class="moc-auth-card"><div class="moc-auth-brand"><span aria-hidden="true">❧</span><strong>mộc dưỡng.</strong><small>HIỂU CƠ THỂ · YÊU BẢN THÂN</small></div><h1>${registerMode?'Bắt đầu hành trình cùng Mộc':'Chào mừng bạn trở lại'}</h1><p class="moc-auth-sub">Dành một chút thời gian cho chính mình.</p><a class="moc-google" href="/api/auth/google/start"><svg aria-hidden="true" viewBox="0 0 48 48" width="22" height="22"><path fill="#EA4335" d="M24 9.5c3.54 0 6.71 1.22 9.21 3.6l6.85-6.85C35.9 2.38 30.47 0 24 0 14.62 0 6.51 5.38 2.56 13.22l7.98 6.19C12.43 13.72 17.74 9.5 24 9.5z"/><path fill="#4285F4" d="M46.98 24.55c0-1.57-.15-3.09-.38-4.55H24v9.02h12.94c-.58 2.96-2.24 5.48-4.76 7.18l7.73 6C44.42 38.03 46.98 31.87 46.98 24.55z"/><path fill="#FBBC05" d="M10.53 28.59A14.4 14.4 0 0 1 9.75 24c0-1.59.27-3.13.77-4.59l-7.98-6.19A24 24 0 0 0 0 24c0 3.87.93 7.53 2.56 10.78z"/><path fill="#34A853" d="M24 48c6.48 0 11.93-2.13 15.91-5.8l-7.73-6c-2.15 1.45-4.93 2.3-8.18 2.3-6.26 0-11.57-4.22-13.47-9.91l-7.98 6.19C6.51 42.62 14.62 48 24 48z"/></svg>Tiếp tục với Google</a><div class="moc-auth-divider">hoặc sử dụng tài khoản Mộc</div><form id="member-form">${registerMode?'<label>Tên hiển thị<input name="name" maxlength="100" autocomplete="name" placeholder="Họ và tên"></label>':''}<label>Tên đăng nhập<input name="username" required autocomplete="username" pattern="[A-Za-z0-9_.-]{3,60}" placeholder="Tên đăng nhập (không dùng email)"></label><label>Mật khẩu</label><div class="moc-password"><input id="moc-password" aria-label="Mật khẩu" name="password" type="password" required minlength="10" autocomplete="${registerMode?'new-password':'current-password'}" placeholder="Tối thiểu 10 ký tự"><button type="button" id="moc-show-password" aria-pressed="false">Hiện</button></div><button class="moc-auth-submit" name="action" value="${registerMode?'register':'login'}">${registerMode?'Tạo tài khoản':'Đăng nhập'}</button></form><p id="moc-msg" role="status">${new URLSearchParams(location.search).has('google_error')?'Đăng nhập Google chưa thành công. Vui lòng thử lại.':''}</p><div class="moc-auth-switch">${registerMode?'Đã có tài khoản?':'Bạn chưa có tài khoản?'} <button type="button" id="moc-auth-switch">${registerMode?'Đăng nhập':'Đăng ký ngay'}</button></div><p class="moc-auth-note">Mỗi ngày một chút, khỏe mạnh từ bên trong.</p></div></section>`;
 document.addEventListener('click',e=>{if(e.target.id==='moc-auth-switch'&&!busy){registerMode=!registerMode;app.innerHTML=loginForm()}if(e.target.id==='moc-show-password'){const p=$('moc-password');if(p){const visible=p.type==='password';p.type=visible?'text':'password';e.target.textContent=visible?'Ẩn':'Hiện';e.target.setAttribute('aria-pressed',String(visible))}}});

 const currentCart=()=>MOC_CART.rows(cart);
 async function orders(){if(role!=='member'){app.innerHTML=loginForm();return}
 app.innerHTML='<h1>Đơn hàng của tôi</h1><p id="moc-msg">Đang tải...</p><div id="orders-list"></div>';
 try{
 if(window.MOC_RETURN_CODE){try{await api('orders/'+encodeURIComponent(window.MOC_RETURN_CODE),'POST',{})}catch{}window.MOC_RETURN_CODE=null}
 const rows=await api('orders');if(!$('orders-list'))return;
 $('orders-list').innerHTML=rows.map(o=>`<article><h3>Đơn #${o.code} · ${cash(o.amount)}</h3><p>${({PAID:'Đã thanh toán',PENDING:'Chờ thanh toán',PROCESSING:'Đang xử lý',CHECK_REQUIRED:'Cần đối soát',CREATING:'Đang tạo',CANCELLED:'Đã hủy',EXPIRED:'Hết hạn'})[o.status]||esc(o.status)}</p>${o.items.map(i=>`<p>${esc(i.name)} × ${i.quantity} ${i.download?`<a class="buy-link" href="/api/orders/${o.code}/download/${encodeURIComponent(i.id)}">Tải sản phẩm</a>`:''}</p>`).join('')}${o.status!=='PAID'?`<button data-order-refresh="${o.code}">Kiểm tra thanh toán</button> ${o.checkoutUrl&&link(o.checkoutUrl)&&['PENDING','PROCESSING'].includes(o.status)?`<a class="buy-link" href="${esc(link(o.checkoutUrl))}">Mở mã QR payOS</a>`:''}`:''}</article>`).join('')||'<p>Chưa có đơn hàng.</p>';msg('')
 }catch(e){msg(e.message)}}
 function checkout(){
  if(role!=='member'){app.innerHTML=loginForm();return}
  const rows=currentCart(),physical=rows.some(x=>x.product.kind==='physical');
  const digital=rows.some(x=>x.product.kind==='digital');
  const total=rows.reduce((sum,{product,quantity})=>sum+product.price*quantity,0);
  const ready=rows.length>0&&catalogLive.paymentReady;
  app.innerHTML=`<section class="moc-checkout" aria-labelledby="checkout-title">
   <div class="mc-heading">
    <div><div class="mc-brand">MỘC DƯỠNG <span>·</span> MỘC SHOP</div>
     <h1 id="checkout-title">Thanh toán đơn hàng</h1>
     <p>Hoàn tất thông tin để nhận sản phẩm từ Mộc Dưỡng.</p>
    </div>
    <ol class="mc-steps" aria-label="Tiến trình mua hàng"><li class="mc-done"><a href="#cart"><span>✓</span> Giỏ hàng</a></li><li class="mc-current" aria-current="step"><span>2</span> Thanh toán</li><li><span>3</span> Hoàn tất</li></ol>
   </div>
   ${!rows.length?`<div class="mc-card mc-empty"><h2>${catalogLive.error?'Chưa tải được giỏ hàng':'Giỏ hàng đang trống'}</h2><p>${catalogLive.error?'Vui lòng tải lại trang để kiểm tra kết nối.':'Hãy chọn sản phẩm bạn yêu thích tại Mộc Shop.'}</p><a class="mc-primary" href="#shop">Khám phá Mộc Shop →</a><a class="mc-back" href="#orders">Đơn hàng của tôi</a></div>`:`
   <form id="checkout-form" class="mc-layout">
    <section class="mc-card mc-recipient" aria-labelledby="mc-recipient-title">
     <h2 class="mc-ribbon" id="mc-recipient-title">${physical?'Thông tin người nhận':'Thông tin tài khoản'}</h2>
     ${physical?`
      <div class="mc-fields">
       <label for="mc-name">Họ và tên <span class="mc-required">*</span></label>
       <input id="mc-name" name="name" required maxlength="100" autocomplete="name" value="${esc(sessionName||'')}" placeholder="Nhập họ và tên người nhận">
       <label for="mc-phone">Số điện thoại <span class="mc-required">*</span></label>
       <input id="mc-phone" name="phone" required maxlength="30" type="tel" autocomplete="tel" placeholder="Nhập số điện thoại nhận hàng">
       <label for="mc-address">Địa chỉ nhận hàng <span class="mc-required">*</span></label>
       <textarea id="mc-address" name="address" required maxlength="500" autocomplete="street-address" rows="3" placeholder="Số nhà, đường, phường/xã, tỉnh/thành phố"></textarea>
      </div>
      <div class="mc-notice"><span aria-hidden="true">ⓘ</span><p>Giá thanh toán là tổng giá sản phẩm. Mộc Dưỡng sẽ liên hệ xác nhận giao hàng.</p></div>`:`
      <div class="mc-member"><span class="mc-avatar" aria-hidden="true">${esc(Array.from((sessionName||'Mộc').trim()||'Mộc')[0].toLocaleUpperCase('vi'))}</span><div><small>Thành viên Mộc Dưỡng</small><strong>${esc(sessionName||'Tài khoản của bạn')}</strong><a href="#account">Xem tài khoản →</a></div></div>
      <div class="mc-notice"><span aria-hidden="true">ⓘ</span><p>Đây là sản phẩm số, không cần địa chỉ giao hàng. Sau khi thanh toán được xác nhận, bạn có thể tải sản phẩm trong mục Đơn hàng của tôi.</p></div>`}
      ${physical&&digital?'<div class="mc-notice"><span aria-hidden="true">↓</span><p>Sản phẩm số trong đơn sẽ có thể tải tại Đơn hàng của tôi sau khi thanh toán được xác nhận.</p></div>':''}
      <a class="mc-back" href="#cart">← Quay lại giỏ hàng</a>
    </section>
    <div class="mc-side">
     <section class="mc-card mc-summary" aria-labelledby="mc-summary-title">
      <h2 class="mc-ribbon" id="mc-summary-title">Đơn hàng của bạn</h2>
      <ul class="mc-products">${rows.map(({product:p,quantity:q})=>`<li class="mc-product"><img src="${esc(link(p.image)||'/assets/shop.webp')}" alt="" width="92" height="92" class="mc-product-image"><div class="mc-product-info"><a href="#product-${encodeURIComponent(p.id)}">${esc(p.name)}</a><span class="mc-kind">${p.kind==='digital'?'Sản phẩm số':'Sản phẩm vật lý'}</span><small>SL: ${q} × ${cash(p.price)}</small></div><strong>${cash(p.price*q)}</strong></li>`).join('')}</ul>
      <div class="mc-subtotal"><span>Tạm tính</span><span>${cash(total)}</span></div>
      <div class="mc-total"><h3>Tổng thanh toán</h3><strong>${cash(total)}</strong></div>
     </section>
     <section class="mc-card mc-payment" aria-labelledby="mc-payment-title">
      <h2 id="mc-payment-title">Phương thức thanh toán</h2>
      <div class="mc-method"><span class="mc-radio" aria-hidden="true"></span><strong class="mc-payos">PayOS</strong><div><b>Thanh toán bằng mã QR</b><small>Quét mã bằng ứng dụng ngân hàng.</small></div></div>
      <button type="submit" class="mc-primary" ${ready?'':'disabled'}>Tạo mã QR thanh toán với PayOS <span aria-hidden="true">→</span></button>
      <p id="moc-msg" class="mc-status" role="status" aria-live="polite">${catalogLive.paymentReady?'':'Thanh toán chưa được mở. Vui lòng thử lại sau.'}</p>
      <div class="mc-benefits"><div><span aria-hidden="true">✓</span>Thanh toán qua PayOS</div><div><span aria-hidden="true">↻</span>Theo dõi đơn hàng</div><div><span aria-hidden="true">${physical?'◇':'↓'}</span>${physical?'Xác nhận giao hàng':'Tải sau xác nhận'}</div></div>
     </section>
     <a class="mc-orders" href="#orders">Đơn hàng của tôi →</a>
    </div>
   </form>`}
  </section>`;
  app.querySelectorAll('.mc-product-image').forEach(img=>img.addEventListener('error',()=>{img.src='/assets/shop.webp'},{once:true}));
 }
 const prior=render;render=function(){
 const h=location.hash.slice(1)||'home';if(h==='admin'){location.replace('/admin.html');return}
 prior();
 if(h==='account'){app.innerHTML=role==='member'?`<h1>Xin chào ${esc(sessionName)}</h1><p><a href="#orders">Đơn hàng và học liệu đã mua →</a></p><button id="member-logout">Đăng xuất</button>`:loginForm()}
 else if(h==='orders'){void orders()}
 else if(h==='checkout'){checkout()}
 else if(h==='cart'){if(currentCart().length){const a=app.querySelector('a[href="#checkout"]');if(a)a.className='buy-link'}else {app.querySelector('a[href="#checkout"]')?.remove()}}
 else if(h.startsWith('product-')){const p=items.find(x=>x.id===h.slice(8));app.innerHTML=p?`<div class="detail"><img loading="lazy" src="${esc(link(p.image)||'/assets/shop.webp')}" alt="${esc(p.name)}"><div><h1>${esc(p.name)}</h1><h2>${cash(p.price)}</h2><p>${esc(p.description)}</p>${p.list_price>p.price?`<del>${cash(p.list_price)}</del>`:''}${(p.gallery||'').split(',').filter(Boolean).map(u=>`<img loading="lazy" src="${esc(link(u))}" alt="">`).join('')}${p.details&&window.MocRich?MocRich.render(p.details):''}<button data-n="buy" data-v="${esc(p.id)}">Mua ngay</button> <button data-n="add" data-v="${esc(p.id)}">Thêm vào giỏ</button><p><a href="#shop">Về cửa hàng</a></p></div></div>`:'<h1>Không tìm thấy sản phẩm</h1>'}
 else if(h==='select'){const rows=catalogLive.affiliate;app.innerHTML='<h1>Mộc Select</h1><p>Mộc có thể nhận hoa hồng từ các liên kết tiếp thị.</p><input id="aff-search" placeholder="Tìm sản phẩm"><select id="aff-filter"><option value="">Tất cả danh mục</option>'+[...new Set(rows.map(x=>x.category))].map(c=>`<option value="${esc(c)}">${esc(({'moc-tools':'Dụng cụ dưỡng sinh','moc-kitchen':'Trà và thực dưỡng','moc-mama':'Chăm sóc mẹ','moc-face':'Dưỡng nhan','moc-books':'Sách dưỡng sinh'})[c]||c)}</option>`).join('')+'</select><div class="product-grid" id="aff-list"></div><p id="moc-msg"></p>';drawAff()}
 else if(h==='apps'){app.innerHTML='<h1>Ứng dụng Mộc</h1>'+data.filter(x=>x.kind==='app').map(x=>`<article><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p><a href="${esc(link(x.url)||('#bai-'+x.id))}">Mở ứng dụng</a></article>`).join('')}
 if(h==='home'&&catalogLive.error)app.insertAdjacentHTML('afterbegin','<p role="status">Chưa kết nối được nội dung trực tuyến. Vui lòng tải lại sau.</p>');
 };
 function drawAff(){const el=$('aff-list');if(!el)return;const q=$('aff-search').value.toLocaleLowerCase('vi'),c=$('aff-filter').value;el.innerHTML=catalogLive.affiliate.filter(x=>(!c||x.category===c)&&x.title.toLocaleLowerCase('vi').includes(q)).map(x=>`<article class="product"><img loading="lazy" src="${esc(link(x.image)||'/assets/shop.webp')}" alt="${esc(x.title)}"><h3>${esc(x.title)}</h3><p>${esc(x.description)}</p><a href="${esc(link(x.url))}" target="_blank" rel="noopener noreferrer sponsored">Xem nơi mua</a></article>`).join('')||'<p>Chưa có sản phẩm phù hợp.</p>'}
 document.addEventListener('input',e=>{if(['aff-search','aff-filter'].includes(e.target.id))drawAff()});document.addEventListener('change',e=>{if(e.target.id==='aff-filter')drawAff()});
 document.addEventListener('submit',async e=>{
 if(!['member-form','checkout-form'].includes(e.target.id))return;e.preventDefault();if(busy)return;
 const isCheckout=e.target.id==='checkout-form';
 if(isCheckout&&(role!=='member'||!catalogLive.paymentReady||!currentCart().length))return;
 busy=true;let btn=e.submitter;const original=btn?.innerHTML;
 if(btn){btn.disabled=true;if(isCheckout){btn.textContent='Đang tạo mã QR…';btn.setAttribute('aria-busy','true')}}
 try{const b=Object.fromEntries(new FormData(e.target));if(e.target.id==='member-form'){await api('member/'+(btn?.value==='register'?'register':'login'),'POST',b);const s=await api('session');role=s.role;sessionName=s.name;render()}
 else{const rows=currentCart();const payload=rows.map(x=>({id:x.product.id,quantity:x.quantity}));const fingerprint=JSON.stringify({payload,shipping:b});let saved=load('moc-payment-request',{});if(saved.fingerprint!==fingerprint)saved={fingerprint,id:crypto.randomUUID()};save('moc-payment-request',saved);msg('Đang tạo đơn...');const o=await api('orders','POST',{requestId:saved.id,items:payload,shipping:b});if(o.checkoutUrl&&['PENDING','PROCESSING'].includes(o.status)){cart=[];MOC_CART.persist(cart);localStorage.removeItem('moc-payment-request');location.assign(o.checkoutUrl)}else{msg('Đơn #'+o.code+' đã ghi nhận. Mở đơn hàng để đối soát.');location.hash='orders'}}
 }catch(x){msg(x.message)}finally{busy=false;if(btn){btn.disabled=false;if(isCheckout){btn.innerHTML=original;btn.removeAttribute('aria-busy')}}}
 });
 document.addEventListener('click',async e=>{if(e.target.id==='member-logout'){await api('logout','POST',{});role=null;sessionName='';render()}const code=e.target.dataset.orderRefresh;if(code){e.target.disabled=true;try{await api('orders/'+code,'POST',{});await orders()}catch(x){msg(x.message);e.target.disabled=false}}});
 document.querySelector('footer').insertAdjacentHTML('beforeend',' · <a href="#account">Tài khoản</a> · <a href="#orders">Đơn hàng</a> · <a href="#apps">Ứng dụng</a> · <a href="/admin.html">Admin</a>');
 const ga=catalogLive.settings?.analytics;
 function track(){if(!['#account','#orders','#checkout','#cart','#admin'].includes(location.hash)){fetch('/api/visits',{method:'POST',keepalive:true}).catch(()=>{});if(window.gtag&&load('moc-analytics-consent',false))window.gtag('event','page_view',{page_location:location.origin+'/'+location.hash,page_title:document.title})}}
 const enableGA=()=>{if(window.gtag)return;const s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id='+ga;document.head.append(s);window.dataLayer=window.dataLayer||[];window.gtag=function(){dataLayer.push(arguments)};gtag('js',new Date());gtag('config',ga,{send_page_view:false})};
 if(/^G-[A-Z0-9]+$/.test(ga||'')){const preference=load('moc-analytics-consent',null);if(preference===true)enableGA();const f=document.querySelector('footer');f.insertAdjacentHTML('beforeend',' · <button class="ghost" id="analytics-pref">Tùy chọn thống kê</button>');const showPreference=()=>{document.getElementById('analytics-consent')?.remove();f.insertAdjacentHTML('beforebegin','<section class="section" id="analytics-consent"><p>Cho phép Google Analytics đo lượt truy cập để Mộc cải thiện website? Không gửi thông tin tài khoản hoặc đơn hàng.</p><button data-analytics="yes">Đồng ý</button> <button data-analytics="no" class="ghost">Không đồng ý</button></section>')};if(preference===null)showPreference();document.addEventListener('click',e=>{if(e.target.id==='analytics-pref')showPreference();if(e.target.dataset.analytics){const allow=e.target.dataset.analytics==='yes';save('moc-analytics-consent',allow);if(allow){window['ga-disable-'+ga]=false;enableGA();window.gtag?.('event','page_view',{page_location:location.origin,page_title:'Mộc Dưỡng'})}else{window['ga-disable-'+ga]=true}document.getElementById('analytics-consent')?.remove()}})}
 window.addEventListener('hashchange',track);
 api('session').then(s=>{role=s.role;sessionName=s.name;render();track()}).catch(()=>{render()});
})();
