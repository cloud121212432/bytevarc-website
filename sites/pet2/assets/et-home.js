(function(){
  var RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
  var $=function(q){return document.querySelector(q)};

  // walk-in cover
  var W=$("#xWalk");
  if(W){
    var p1=W.querySelector(".xp1"),p2=W.querySelector(".xp2"),h1=W.querySelector(".h1w"),h2=W.querySelector(".h2w"),st=W.querySelector(".xstats");
    var mob=function(){return innerWidth<=820};
    function walk(){
      var r=W.getBoundingClientRect(),p=RM?1:clamp(-r.top/Math.max(1,r.height-innerHeight),0,1);
      p1.style.transform="scale("+(1+p*.55).toFixed(3)+")";
      var f=clamp((p-.42)/.3,0,1);p1.style.opacity=(1-f).toFixed(3);p2.style.opacity=f.toFixed(3);
      p2.style.transform="scale("+(1.15-f*.15).toFixed(3)+")";
      var a=clamp(p/.3,0,1);h1.style.opacity=(1-a).toFixed(3);
      h1.style.transform=(mob()?"":"translateY(-50%) ")+"translateY("+(-a*60)+"px)";
      var b=clamp((p-.55)/.3,0,1);h2.style.opacity=b.toFixed(3);h2.style.transform="translateY("+((1-b)*40)+"px)";h2.classList.toggle("on",b>.5);
      st.style.opacity=b.toFixed(3);st.style.transform="translateY("+((1-b)*30)+"px)";
    }
    addEventListener("scroll",walk,{passive:true});addEventListener("resize",walk);walk();
  }

  // arches: one per category, opens that category in the shop
  var ar=$("#xArches");
  if(ar&&typeof CATS!=="undefined"){
    var count=function(id){try{return PRODUCTS.filter(function(p){return catOf(p)===id&&!p.variantOf}).length}catch(e){return 0}};
    ar.innerHTML=CATS.map(function(c){var n=count(c.id);return '<button type="button" class="xArch" data-c="'+c.id+'"><span class="af"><span class="xaph"><img src="'+c.photo+'" alt="" loading="lazy"></span></span><b>'+c.name+'<small>'+n+(n===1?" item":" items")+'</small></b></button>'}).join("");
    ar.addEventListener("click",function(e){var b=e.target.closest(".xArch");if(!b)return;var t=document.querySelector('#catrow .cat[data-c="'+b.dataset.c+'"]');if(t)t.click();var s=document.getElementById("shop");if(s)s.scrollIntoView({behavior:RM?"auto":"smooth"})});
  }

  // fanned isopod deck
  var fan=$("#xFan");
  if(fan&&typeof PRODUCTS!=="undefined"){
    var L=PRODUCTS.filter(function(p){return p.cat==="iso"&&p.photo&&!p.acc&&!p.variantOf&&p.stock!=="out"}).slice(0,9);
    var pr=function(p){try{return priceOf(p)}catch(e){return "₹"+p.price}};
    fan.innerHTML=L.map(function(p){return '<div class="xCard" tabindex="0" role="group" aria-label="'+p.name+', '+pr(p)+'"><img src="'+p.photo+'" alt="" loading="lazy" draggable="false"><a href="#p-'+p.id+'" aria-label="See '+p.name+'"></a><span class="cn">'+p.name+'</span><span class="cp">'+pr(p)+'</span><button type="button" class="xadd" data-id="'+p.id+'" aria-label="Add '+p.name+' to cart">+</button></div>'}).join("");
    var cards=[].slice.call(fan.children);
    function lay(){var step=innerWidth<760?7.5:6.2,mid=(cards.length-1)/2;cards.forEach(function(c,i){var d=i-mid;c.dataset.b="rotate("+(d*step)+"deg)";c.style.transform=c.dataset.b;c.style.zIndex=10-Math.round(Math.abs(d))})}
    cards.forEach(function(c){
      c.addEventListener("pointermove",function(e){if(e.pointerType!=="mouse")return;var r=c.getBoundingClientRect(),x=(e.clientX-r.left)/r.width-.5,y=(e.clientY-r.top)/r.height-.5;c.style.transform=c.dataset.b+" translateY(-26px) rotateY("+(x*16)+"deg) rotateX("+(-y*14)+"deg)";c.style.zIndex=30});
      c.addEventListener("pointerleave",lay);
      c.addEventListener("focus",function(){c.style.transform=c.dataset.b+" translateY(-26px)";c.style.zIndex=30});c.addEventListener("blur",lay);
    });
    fan.addEventListener("click",function(e){var b=e.target.closest(".xadd");if(b&&typeof addToCart==="function"){e.preventDefault();addToCart(b.dataset.id)}});
    lay();addEventListener("resize",lay);
  }
})();
