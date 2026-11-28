(()=>{
"use strict";
const $=(selector,root=document)=>root.querySelector(selector);
const $$=(selector,root=document)=>Array.from(root.querySelectorAll(selector));

// Mobile navigation
const menu=$("#mobileMenu"),menuButton=$("#menuBtn");
if(menu&&menuButton){
  menuButton.addEventListener("click",()=>{
    const opened=menu.classList.toggle("open");
    menuButton.setAttribute("aria-expanded",String(opened));
    menuButton.textContent=opened?"✕ CLOSE":"☰ MENU";
  });
}

// Persistent desktop layout switch
const modeButton=$("#modeBtn");
try{
  if(localStorage.getItem("railway-age-desktop-mode")==="on"){
    document.body.classList.add("desktop-mode");
  }
}catch(error){}
function refreshModeLabel(){
  if(!modeButton)return;
  const enabled=document.body.classList.contains("desktop-mode");
  modeButton.textContent=enabled?"▣ DESKTOP: ON":"▣ DESKTOP MODE";
  modeButton.setAttribute("aria-pressed",String(enabled));
}
refreshModeLabel();
if(modeButton){
  modeButton.addEventListener("click",()=>{
    document.body.classList.toggle("desktop-mode");
    try{
      localStorage.setItem("railway-age-desktop-mode",
        document.body.classList.contains("desktop-mode")?"on":"off");
    }catch(error){}
    refreshModeLabel();
  });
}

// Reading progress
const progress=$("#pageProgress");
function updateProgress(){
  if(!progress)return;
  const max=document.documentElement.scrollHeight-window.innerHeight;
  progress.style.width=(max>0?window.scrollY/max*100:0)+"%";
}
window.addEventListener("scroll",updateProgress,{passive:true});
updateProgress();

// Progressive reveal: visual content is never hidden if this observer fails.
const revealItems=$$(".reveal");
if("IntersectionObserver" in window){
  const observer=new IntersectionObserver(entries=>{
    entries.forEach(entry=>{
      if(entry.isIntersecting){
        entry.target.classList.add("visible");
        observer.unobserve(entry.target);
      }
    });
  },{threshold:0.08});
  revealItems.forEach(item=>observer.observe(item));
}else{
  revealItems.forEach(item=>item.classList.add("visible"));
}

// Timeline entries and image changes
const timelineData={
  "1804":{
    year:"1804",title:"Trevithick at Penydarren",
    text:"On 21 February 1804, Richard Trevithick's locomotive made one of the earliest documented journeys by a steam engine on rails. It hauled iron and passengers along an industrial tramroad in South Wales. The experiment demonstrated the potential of high-pressure steam traction, while also exposing the limits of the cast-iron track.",
    image:"https://museum.wales/media-dams/214d3f68-9cbe-343d-98df-ac2fa9cc7ed0/large/",
    facts:[["21 Feb","date of the run"],["≈10 t","reported load"],["Wales","location"]]
  },
  "1829":{
    year:"1829",title:"The Rainhill Trials",
    text:"The Liverpool and Manchester Railway needed dependable power for regular service. At the Rainhill Trials, Robert Stephenson's Rocket emerged as the winner. Its multi-tube boiler and blast-pipe brought important improvements in steam-locomotive performance.",
    image:"https://3.bp.blogspot.com/-lqCBKUMDRBk/XcwqSPvXnsI/AAAAAAAAjU8/4ZmdWlxY5UQXyhscHF3sFy4lFd3E_gLggCLcBGAsYHQ/s1600/stephenson-rocket.jpg",
    facts:[["1829","trial year"],["Rocket","winner"],["Stephenson","designer"]]
  },
  "1834":{
    year:"1834",title:"The Cherepanov locomotive",
    text:"Efim and Miron Cherepanov built a steam locomotive for an industrial railway in the Urals. The machine linked a mine with the Vyisky works and became an important example of early Russian locomotive engineering.",
    image:"https://museum.wales/media-dams/214d3f68-9cbe-343d-98df-ac2fa9cc7ed0/large/",
    facts:[["1833–34","construction and trials"],["Urals","location"],["Cherepanovs","engineers"]]
  },
  "1837":{
    year:"1837–1838",title:"The Tsarskoye Selo Railway",
    text:"In 1837, Russia's first passenger railway opened between St Petersburg and Tsarskoye Selo. The railway initially used mixed traction; from April 1838, services became steam-operated. The line was later extended to Pavlovsk.",
    image:"https://images.ctfassets.net/r49k2skuorjz/19NnhgjuqRhrUcEwGXQvAo/1395f517946aef8deb51e4a93dc1a097/_Users_jfranco_tripactions.com_Desktop_blog-migration_images_StPancras_ijonro.jpg",
    facts:[["1837","line opened"],["St Petersburg","starting point"],["Pavlovsk","later extension"]]
  }
};
$$(".tabs button").forEach(button=>{
  button.addEventListener("click",()=>{
    const data=timelineData[button.dataset.year];
    if(!data)return;
    $$(".tabs button").forEach(item=>item.classList.toggle("active",item===button));
    [["#storyYear",data.year],["#storyTitle",data.title],["#storyText",data.text]].forEach(([selector,value])=>{
      const element=$(selector);
      if(element){
        element.style.opacity="0";
        window.setTimeout(()=>{
          element.textContent=value;
          element.style.opacity="1";
        },130);
      }
    });
    const photo=$(".timeline .photo");
    if(photo&&data.image)photo.style.backgroundImage="url("+JSON.stringify(data.image)+")";
    const facts=$("#facts");
    if(facts){
      facts.innerHTML=data.facts.map(([value,label])=>
        '<div class="fact"><strong>'+value+'</strong><span>'+label+'</span></div>'
      ).join("");
    }
  });
});

// Locomotive component explorer
const components=[
  ["Steam boiler","The main pressure vessel containing water. Hot gases pass through boiler tubes and transfer heat to the water, producing steam."],
  ["Firebox","Fuel burns in the firebox. The released heat is transferred to the boiler surfaces."],
  ["Boiler tubes","Carry hot combustion gases through the boiler and increase the surface available for heat transfer."],
  ["Chimney","Carries exhaust gases away. Exhaust steam helps create the draught that pulls air through the fire."],
  ["Cylinders & pistons","Pressurised steam enters the cylinder and drives the piston back and forth."],
  ["Connecting rods","Convert the piston's reciprocating motion into rotation at the driving wheels."],
  ["Driving wheels","Transmit tractive effort to the rails through the contact between wheel and rail."],
  ["Driver's cab","The crew's working space for regulating steam, applying brakes and monitoring instruments."]
];
const partList=$("#partList");
if(partList){
  function selectPart(index){
    const part=components[index];
    if(!part)return;
    const title=$("#partTitle"),description=$("#partText");
    if(title)title.textContent=part[0];
    if(description)description.textContent=part[1];
    $$("button",partList).forEach((button,i)=>button.classList.toggle("active",i===index));
    $$(".part").forEach(point=>{
      point.style.fill=Number(point.dataset.part)===index?"#f3dcae":"#c6a16a";
    });
  }
  components.forEach((part,index)=>{
    const item=document.createElement("li");
    const button=document.createElement("button");
    button.innerHTML='<span>0'+(index+1)+'</span>'+part[0];
    button.addEventListener("click",()=>selectPart(index));
    item.appendChild(button);
    partList.appendChild(item);
  });
  selectPart(0);
  let zoom=1;
  const engine=$("#engineSvg");
  $("#zoomIn")?.addEventListener("click",()=>{
    zoom=Math.min(1.4,zoom+0.08);
    if(engine)engine.style.transform="scale("+zoom+")";
  });
  $("#zoomOut")?.addEventListener("click",()=>{
    zoom=Math.max(0.78,zoom-0.08);
    if(engine)engine.style.transform="scale("+zoom+")";
  });
  $("#resetEngine")?.addEventListener("click",()=>{
    zoom=1;
    if(engine)engine.style.transform="";
    selectPart(0);
  });
  $$(".part").forEach(point=>point.addEventListener("click",()=>selectPart(Number(point.dataset.part))));
}

// Collection filters and live search
const filterButtons=$$(".filters button");
function filterCollection(){
  const active=$(".filters button.active");
  const category=active?active.dataset.filter:"all";
  const query=$("#collectionSearch")?$("#collectionSearch").value.toLowerCase().trim():"";
  $$(".item").forEach(card=>{
    const categoryMatch=category==="all"||card.dataset.category===category;
    const searchMatch=!query||card.textContent.toLowerCase().includes(query);
    card.hidden=!(categoryMatch&&searchMatch);
  });
}
filterButtons.forEach(button=>button.addEventListener("click",()=>{
  filterButtons.forEach(item=>item.classList.toggle("active",item===button));
  filterCollection();
}));
$("#collectionSearch")?.addEventListener("input",filterCollection);

// Graceful fallback when a third-party image host is unavailable.
$(".item .art img").forEach(image=>{
  const showFallback=()=>{
    const holder=image.parentElement;
    if(!holder||holder.dataset.fallbackApplied==="yes")return;
    holder.dataset.fallbackApplied="yes";
    const fallback=document.createElement("span");
    fallback.className="image-fallback";
    fallback.textContent=(image.alt||"Museum object").split(" ").slice(0,3).join(" ");
    holder.replaceChildren(fallback);
  };
  image.addEventListener("error",showFallback,{once:true});
  if(image.complete&&image.naturalWidth===0)showFallback();
});

// Active navigation state
const currentPage=location.pathname.split("/").pop()||"index.html";
$$(".links a").forEach(link=>{
  if(link.getAttribute("href")===currentPage)link.classList.add("active");
});
})();