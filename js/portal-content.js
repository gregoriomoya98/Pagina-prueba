/* Contenido público del Portal Institucional Freites. La clave publishable/anon es pública; nunca colocar service_role aquí. */
(function () {
  'use strict';
  var SUPABASE_URL = 'https://qoueiljnjyfkxitflpon.supabase.co';
  var SUPABASE_KEY = 'sb_publishable_X_1GqUrs6MIpN5ucZYqdAA_g9VZfkoH';
  var CATS_NOTICIAS = {1:'Gestión municipal',2:'Desarrollo social',3:'Servicios públicos',4:'Cultura y deporte',5:'Producción',6:'Institucional'};
  var CATS_TRAMITES = {1:'Hacienda y Tributos',2:'Catastro e Ingeniería',3:'Registro Civil',4:'Atención Social',5:'Otros'};
  function get(tabla, params) {
    return fetch(SUPABASE_URL + '/rest/v1/' + tabla + '?' + params, {
      headers: { apikey: SUPABASE_KEY, Authorization: 'Bearer ' + SUPABASE_KEY }
    }).then(function (r) { if (!r.ok) throw new Error('No se pudo consultar el contenido.'); return r.json(); });
  }
  function portada(path) { return path ? SUPABASE_URL + '/storage/v1/object/public/portal-noticias/' + encodeURIComponent(path).replace(/%2F/g,'/') : ''; }
  function fecha(v) { return v ? new Date(v).toLocaleDateString('es-VE',{day:'numeric',month:'long',year:'numeric'}) : ''; }
  function css() {
    if (document.getElementById('portalCmsStyles')) return;
    var s=document.createElement('style');s.id='portalCmsStyles';s.textContent='.cms-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(250px,1fr));gap:22px}.cms-card{background:#fff;border:1px solid #e5eaf1;border-radius:16px;overflow:hidden;box-shadow:0 8px 26px rgba(15,35,65,.07);color:#17233b}.cms-card img{width:100%;height:180px;object-fit:cover;display:block}.cms-card__body{padding:18px}.cms-card__meta{font-size:.78rem;color:#64748b;margin-bottom:8px}.cms-card h3{font-size:1.08rem;margin:0 0 9px}.cms-card p{line-height:1.55;margin:0 0 14px;color:#475569}.cms-card button{border:0;background:#123477;color:#fff;border-radius:8px;padding:10px 14px;font:inherit;cursor:pointer}.cms-empty{padding:24px;text-align:center;color:#64748b}.cms-modal-text{white-space:pre-line;line-height:1.7;color:#334155}.cms-detail{position:fixed;inset:0;background:#0b1730a8;z-index:9999;display:grid;place-items:center;padding:20px}.cms-detail>div{max-width:720px;width:100%;max-height:85vh;overflow:auto;background:#fff;border-radius:16px;padding:26px}.cms-detail button{float:right;border:0;background:#edf2f8;padding:8px 12px;border-radius:8px;cursor:pointer}@media(max-width:600px){.cms-card img{height:155px}}';document.head.appendChild(s);
  }
  function modal(titulo, cuerpo) { var wrap=document.createElement('div');wrap.className='cms-detail';var box=document.createElement('div');var close=document.createElement('button');close.type='button';close.textContent='Cerrar';close.addEventListener('click',function(){wrap.remove();});var h=document.createElement('h2');h.textContent=titulo;var p=document.createElement('div');p.className='cms-modal-text';p.textContent=cuerpo;box.append(close,h,p);wrap.appendChild(box);wrap.addEventListener('click',function(e){if(e.target===wrap)wrap.remove();});document.body.appendChild(wrap); }
  function renderNoticias() {
    var host=document.getElementById('noticiasPortalGrid');if(!host)return;
    get('portal_noticias','select=id,titulo,resumen,contenido,categoria_id,imagen_path,fecha_publicacion&estado=eq.publicada&order=fecha_publicacion.desc&limit=6').then(function(rows){
      host.textContent='';if(!rows.length){host.innerHTML='<p class="cms-empty">Próximamente publicaremos noticias de la gestión municipal.</p>';return;}
      rows.forEach(function(n){var card=document.createElement('article');card.className='cms-card';if(n.imagen_path){var im=document.createElement('img');im.src=portada(n.imagen_path);im.alt='';im.loading='lazy';card.appendChild(im);}var body=document.createElement('div');body.className='cms-card__body';var meta=document.createElement('div');meta.className='cms-card__meta';meta.textContent=(CATS_NOTICIAS[n.categoria_id]||'Institucional')+' · '+fecha(n.fecha_publicacion);var h=document.createElement('h3');h.textContent=n.titulo;var p=document.createElement('p');p.textContent=n.resumen;var b=document.createElement('button');b.type='button';b.textContent='Leer noticia';b.addEventListener('click',function(){modal(n.titulo,n.contenido);});body.append(meta,h,p,b);card.appendChild(body);host.appendChild(card);});
    }).catch(function(){host.innerHTML='<p class="cms-empty">No fue posible cargar las noticias en este momento.</p>';});
  }
  function renderTramites() {
    var host=document.getElementById('tramitesGrid');if(!host)return;
    get('portal_tramites','select=id,nombre,descripcion,requisitos,procedimiento,categoria_id,oficina,horario,tiempo_estimado,costo,observaciones&estado=eq.activo&order=categoria_id.asc,nombre.asc').then(function(rows){
      host.textContent='';if(!rows.length){host.innerHTML='<p class="cms-empty">No hay trámites publicados actualmente.</p>';return;}
      rows.forEach(function(t){var card=document.createElement('article');card.className='cms-card';var body=document.createElement('div');body.className='cms-card__body';var meta=document.createElement('div');meta.className='cms-card__meta';meta.textContent=CATS_TRAMITES[t.categoria_id]||'Otros';var h=document.createElement('h3');h.textContent=t.nombre;var p=document.createElement('p');p.textContent=t.descripcion;var b=document.createElement('button');b.type='button';b.textContent='Ver requisitos';b.addEventListener('click',function(){var partes=[t.descripcion,'REQUISITOS\n'+(t.requisitos||'No especificados'),'PROCEDIMIENTO\n'+(t.procedimiento||'No especificado'),'OFICINA\n'+(t.oficina||'No especificada'),'HORARIO\n'+(t.horario||'No especificado'),'TIEMPO ESTIMADO\n'+(t.tiempo_estimado||'No especificado'),'COSTO\n'+(t.costo||'No especificado'),t.observaciones?'OBSERVACIONES\n'+t.observaciones:''].filter(Boolean);modal(t.nombre,partes.join('\n\n'));});body.append(meta,h,p,b);card.appendChild(body);host.appendChild(card);});
      var filtros=document.getElementById('filtrosTramites');if(filtros){filtros.textContent='';[['todos','Todos'],['1',CATS_TRAMITES[1]],['2',CATS_TRAMITES[2]],['3',CATS_TRAMITES[3]],['4',CATS_TRAMITES[4]],['5',CATS_TRAMITES[5]]].forEach(function(x){var b=document.createElement('button');b.type='button';b.className='filter-chip'+(x[0]==='todos'?' is-active':'');b.textContent=x[1];b.addEventListener('click',function(){Array.prototype.forEach.call(filtros.children,function(z){z.classList.remove('is-active');});b.classList.add('is-active');Array.prototype.forEach.call(host.children,function(c){c.hidden=x[0]!=='todos'&&c.dataset.cat!==x[0];});});filtros.appendChild(b);});Array.prototype.forEach.call(host.children,function(c,i){c.dataset.cat=String(rows[i].categoria_id);});}
      var search=document.getElementById('buscadorTramites');if(search){var fresh=search.cloneNode(true);search.parentNode.replaceChild(fresh,search);search=fresh;search.addEventListener('input',function(){var q=search.value.toLocaleLowerCase('es');Array.prototype.forEach.call(host.children,function(c){c.hidden=c.textContent.toLocaleLowerCase('es').indexOf(q)<0;});});}
    }).catch(function(){host.innerHTML='<p class="cms-empty">No fue posible cargar los trámites en este momento.</p>';});
  }
  document.addEventListener('DOMContentLoaded',function(){css();renderNoticias();renderTramites();});
})();
