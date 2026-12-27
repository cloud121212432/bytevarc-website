(function(){
  var RM=matchMedia("(prefers-reduced-motion: reduce)").matches;
  var clamp=function(v,a,b){return Math.max(a,Math.min(b,v))};
  var $=function(q){return document.querySelector(q)};

  // moving strip of promises at the top
  var n=$(".notice");
  if(n&&!n.querySelector(".gT")){
    var parts=n.innerHTML.split("·").map(function(x){return "<span>"+x.trim()+"</span>"}).join("");
    n.innerHTML='<div class="gT">'+parts+parts+parts+parts+"</div>";
  }

  // header gets a line once you scroll
  var hd=$("header");
  function hs(){if(hd)hd.classList.toggle("gS",scrollY>8)}
  addEventListener("scroll",hs,{passive:true});hs();

  // gentle reveals
  if("IntersectionObserver" in window&&!RM){
    var io=new IntersectionObserver(function(es){es.forEach(function(e){if(e.isIntersecting){e.target.classList.add("in");io.unobserve(e.target)}})},{rootMargin:"0px 0px -10% 0px"});
    document.querySelectorAll(".gRv").forEach(function(el){io.observe(el)});
  }else document.querySelectorAll(".gRv").forEach(function(el){el.classList.add("in")});

  // hero: the photo opens out of its glass pane as you scroll
  var H=$("#gHero");
  if(H){
    var ph=H.querySelector(".gPh"),gB=$("#gB");
    var mob=function(){return innerWidth<=820};
    function hero(){
      var r=H.getBoundingClientRect(),p=RM?0:clamp(-r.top/Math.max(1,r.height-innerHeight),0,1);
      var e=p<.75?1-Math.pow(1-p/.75,3):1;
      var s0=mob()?[52,5,4,5,22]:[12,4,9,47,26];
      var v=s0.map(function(x){return x*(1-e)});
      ph.style.setProperty("--t",v[0]+"%");ph.style.setProperty("--r",v[1]+"%");ph.style.setProperty("--b",v[2]+"%");ph.style.setProperty("--l",v[3]+"%");ph.style.setProperty("--rd",v[4]+"px");
      ph.style.setProperty("--sh",e.toFixed(3));
      H.style.setProperty("--oa",(1-clamp(e*1.6,0,1)).toFixed(3));
      H.style.setProperty("--up",(e*60)+"px");
      var ob=clamp((e-.6)/.4,0,1);H.style.setProperty("--ob",ob.toFixed(3));gB.classList.toggle("on",ob>.5);
    }
    addEventListener("scroll",hero,{passive:true});addEventListener("resize",hero);hero();
  }

  // isopod rail
  var tr=$("#gTrack"),rail=$("#gRail");
  if(tr&&typeof PRODUCTS!=="undefined"){
    var list=PRODUCTS.filter(function(p){return p.cat==="iso"&&p.photo&&p.sci&&!p.acc&&!p.variantOf});
    var rup=function(p){try{return priceOf(p)}catch(e){return "₹"+p.price}};
    tr.innerHTML=list.map(function(p){return '<article class="gIso"><a class="im" href="#p-'+p.id+'"><img src="'+p.photo+'" alt="'+p.name+' isopod" loading="lazy"></a><div><h3>'+p.name+'</h3><span class="pr">'+rup(p)+'</span><i>'+p.sci+'</i>'+(p.stock==="out"?'<a class="add" href="#p-'+p.id+'">View</a>':'<button type="button" class="add" data-id="'+p.id+'">Add</button>')+'</div></article>'}).join("");
    tr.addEventListener("click",function(e){var a=e.target.closest("button.add[data-id]");if(a&&typeof addToCart==="function")addToCart(a.dataset.id)});
    function size(){if(innerWidth<=820){rail.style.removeProperty("--rh");return}var extra=Math.max(0,tr.scrollWidth-innerWidth);rail.style.setProperty("--rh",(innerHeight+extra*1.1)+"px")}
    function railF(){if(innerWidth<=820){tr.style.removeProperty("--x");return}var r=rail.getBoundingClientRect(),p=clamp(-r.top/Math.max(1,r.height-innerHeight),0,1),extra=Math.max(0,tr.scrollWidth-innerWidth);
      tr.style.setProperty("--x",(-p*extra)+"px");rail.style.setProperty("--p",p.toFixed(3))}
    size();railF();addEventListener("resize",function(){size();railF()});addEventListener("scroll",railF,{passive:true});
    addEventListener("load",function(){size();railF()});
  }
})();
addEventListener("load",function(){var c=document.getElementById("catrow");if(c&&innerWidth<=820&&!location.hash)c.scrollLeft=0});
