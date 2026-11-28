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

/* Three-language museum interface: Russian is the first-visit default. */
(()=>{
"use strict";
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>Array.from(r.querySelectorAll(s));
const selector=$("#languageSelect");
const page=location.pathname.split("/").pop()||"index.html";
const storedText=new WeakMap();
const dictionary={
ru:{
"LANG":"ЯЗЫК","HOME":"ГЛАВНАЯ","CHRONOLOGY":"ХРОНОЛОГИЯ","ANATOMY":"УСТРОЙСТВО","ENGINEERING":"ИНЖЕНЕРИЯ","EVOLUTION":"ЭВОЛЮЦИЯ","AVIATION":"АВИАЦИЯ","COLLECTION":"КОЛЛЕКЦИЯ",
"Home":"Главная","Chronology":"Хронология","Anatomy":"Устройство","Engineering":"Инженерия","Evolution":"Эволюция","Aviation":"Авиация","Collection":"Коллекция",
"A MUSEUM OF MOTION · A DIGITAL HERITAGE EXHIBITION":"МУЗЕЙ ДВИЖЕНИЯ · ЦИФРОВАЯ ИСТОРИЧЕСКАЯ ЭКСПОЗИЦИЯ","The Railway":"Железная дорога","Age of Motion":"Эпоха движения",
"How steam, steel and human ingenuity changed distance — and the rhythm of everyday life.":"Как пар, сталь и человеческая изобретательность изменили расстояния и сам ритм повседневной жизни.",
"Enter the exhibition ↗":"Войти в экспозицию ↗","Explore the locomotive":"Изучить паровоз","A CURATED JOURNEY · ARCHIVAL IMAGERY · INTERACTIVE EXHIBITS":"КУРАТОРСКИЙ МАРШРУТ · ИСТОРИЧЕСКИЕ ИЗОБРАЖЕНИЯ · ИНТЕРАКТИВНЫЕ ЭКСПОНАТЫ",
"Trevithick's Penydarren run":"Пробег Тревитика в Пенидаррене","Rainhill locomotive trials":"Испытания локомотивов в Рейнхилле","Cherepanov locomotive":"Паровоз Черепановых","Tsarskoye Selo railway":"Царскосельская железная дорога",
"THE CURATOR'S ROUTE":"КУРАТОРСКИЙ МАРШРУТ","History you can":"История, в которую","step inside":"можно войти",
"More than a sequence of dates: a story of people, engineering decisions and infrastructure that transformed an experiment into a new transport system.":"Это больше, чем последовательность дат: история людей, инженерных решений и инфраструктуры, превративших эксперимент в новую транспортную систему.",
"01 / CHRONOLOGY":"01 / ХРОНОЛОГИЯ","The first locomotives":"Первые локомотивы","From Penydarren to Russia's first passenger railway. Explore the milestones and the context behind them.":"От Пенидаррена до первой пассажирской железной дороги России. Изучите ключевые события и их исторический контекст.",
"02 / INTERACTIVE OBJECT":"02 / ИНТЕРАКТИВНЫЙ ЭКСПОНАТ","Steam locomotive anatomy":"Устройство паровоза","Explore the boiler, firebox, cylinders, rods and driving wheels in an interactive model.":"Изучите котёл, топку, цилиндры, шатуны и ведущие колёса на интерактивной модели.",
"03 / ENGINEERING":"03 / ИНЖЕНЕРИЯ","How steam works":"Как работает паровая машина","Follow the transformation of heat into pressure, motion and traction.":"Проследите, как тепло превращается в давление, движение и тяговое усилие.",
"04 / TECHNOLOGY":"04 / ТЕХНОЛОГИИ","The evolution of trains":"Эволюция поездов","Steam, diesel, electric traction and the high-speed railway age.":"Паровая тяга, дизельные и электрические локомотивы, эпоха высокоскоростных поездов.",
"05 / FLIGHT":"05 / ПОЛЁТ","From rails to the sky":"От рельсов к небу","Discover how the same ambition to overcome distance shaped aviation.":"Узнайте, как стремление преодолевать расстояния привело к развитию авиации.",
"06 / COLLECTION":"06 / КОЛЛЕКЦИЯ","Stories in objects":"Истории в предметах","Tools, drawings, mechanisms and models — the material memory of an era.":"Инструменты, чертежи, механизмы и модели — материальная память эпохи.",
"FROM BOILER TO MOTION":"ОТ КОТЛА К ДВИЖЕНИЮ","becomes history":"становится историей",
"Behind every locomotive is a system of connected decisions: a heat source, a boiler, cylinders, mechanical transmission and a track strong enough to carry the load. Explore not only the power of the machine, but the conditions that made it possible.":"За каждым локомотивом стоит целая система инженерных решений: источник тепла, котёл, цилиндры, механическая передача и путь, способный выдерживать нагрузку. Изучите не только мощь машины, но и условия, которые сделали её возможной.",
"Open the engineering gallery ↗":"Открыть инженерную галерею ↗","“The railway changed more than the speed of travel. It changed the scale of what was possible.”":"«Железная дорога изменила не только скорость передвижения. Она изменила границы возможного».",
"HISTORY & SOURCES":"ИСТОРИЯ И ИСТОЧНИКИ","Research behind":"Исследование, лежащее","the exhibition":"в основе экспозиции",
"Key dates and technical notes are paired with museum collections and historical resources. Interpretive exhibit cards are clearly distinguished from official collection records.":"Ключевые даты и технические сведения дополнены музейными коллекциями и историческими источниками. Учебные описания экспонатов отделены от официальных музейных инвентарных записей.",
"Start with the chronology ↗":"Начать с хронологии ↗","THE RAILWAY AGE · A MUSEUM OF MOTION":"THE RAILWAY AGE · МУЗЕЙ ДВИЖЕНИЯ","RAILWAYS · ENGINEERING · FLIGHT":"ЖЕЛЕЗНЫЕ ДОРОГИ · ИНЖЕНЕРИЯ · АВИАЦИЯ",
"Selected heritage images: Wikimedia Commons contributors. Image credits and reuse terms are listed on the Collection page.":"Исторические изображения предоставлены авторами Wikimedia Commons. Сведения об авторах и условиях использования приведены на странице «Коллекция».",
"01 / CHRONOLOGY · 1804–1838":"01 / ХРОНОЛОГИЯ · 1804–1838","The first":"Первые","locomotives":"локомотивы","The transition from an industrial experiment to the railway as a regular transport system.":"Путь от промышленного эксперимента к железной дороге как регулярной транспортной системе.",
"INTERACTIVE TIMELINE":"ИНТЕРАКТИВНАЯ ХРОНОЛОГИЯ","Four turning points":"Четыре поворотных события","Choose a year to explore the event, its engineering significance and its place in transport history.":"Выберите год, чтобы узнать о событии, его инженерном значении и месте в истории транспорта.",
"Penydarren":"Пенидаррен","Rainhill":"Рейнхилл","Cherepanovs":"Черепановы","1837–38":"1837–38","Tsarskoye Selo":"Царское Село",
"Further reading:":"Дополнительные материалы:","People's Collection Wales":"Народная коллекция Уэльса","Science Museum Group — Rocket":"Музей науки — Rocket",", and":", а также",
"THE WIDER CONTEXT":"ИСТОРИЧЕСКИЙ КОНТЕКСТ","A locomotive":"Локомотиву","needed a railway":"нужна была железная дорога","Early steam engines depended on metallurgy, track quality, coal supply, workshops, capital and the willingness of people to trust a new machine. Railway history is the history of an entire infrastructure.":"Первые паровые машины зависели от развития металлургии, качества рельсов, поставок угля, мастерских, инвестиций и готовности людей доверять новой технике. История локомотива — это история целой инфраструктуры.","Explore the engineering ↗":"Изучить инженерию ↗",
"02 / INTERACTIVE OBJECT":"02 / ИНТЕРАКТИВНЫЙ ЭКСПОНАТ","Steam locomotive":"Паровоз","anatomy":"устройство","Select a numbered point or an item in the list. This educational model illustrates the major systems of a traditional steam locomotive.":"Выберите номер на схеме или пункт в списке. Эта учебная модель показывает основные системы классического паровоза.",
"INTERACTIVE MODEL":"ИНТЕРАКТИВНАЯ МОДЕЛЬ","Inside the machine":"Внутри машины","Explore the key components and understand how they work together to move the locomotive.":"Изучите основные компоненты и поймите, как они совместно приводят локомотив в движение.","SELECTED COMPONENT":"ВЫБРАННАЯ ДЕТАЛЬ",
"The boiler contains water. Hot gases transfer heat through the boiler tubes, producing steam for the engine.":"В котле находится вода. Горячие газы передают ей тепло через жаровые трубы, образуя пар для работы машины.",
"A CONNECTED SYSTEM":"ЕДИНАЯ СИСТЕМА","Every component":"Каждая деталь","has a role":"выполняет свою роль",
"The boiler supplies steam. The cylinders drive the pistons. The connecting rods transfer force to the wheels. Reliable operation also depends on fuel, water, draught and adhesion between wheel and rail.":"Котёл производит пар. В цилиндрах пар приводит в движение поршни. Шатуны передают усилие колёсам. Надёжная работа также зависит от топлива, воды, тяги и сцепления колеса с рельсом.","Follow the energy cycle ↗":"Проследить путь энергии ↗",
"03 / ENGINEERING GALLERY":"03 / ИНЖЕНЕРНАЯ ГАЛЕРЕЯ","How steam":"Как пар","becomes motion":"превращается в движение","Five stages explain how fuel energy becomes mechanical work and traction at the rail.":"Пять этапов показывают, как энергия топлива превращается в механическую работу и тяговое усилие на рельсах.",
"THE ENERGY CYCLE":"ЭНЕРГЕТИЧЕСКИЙ ЦИКЛ","From fire to movement":"От огня к движению","The steam locomotive is an integrated system. Each stage depends on the one before it.":"Паровоз — это единая система, в которой каждый этап зависит от предыдущего.",
"01 / FUEL":"01 / ТОПЛИВО","Combustion":"Горение","Coal burns in the firebox, releasing heat energy. Airflow and fuel feed determine how steadily the fire can supply energy.":"Уголь сгорает в топке, выделяя тепловую энергию. Поток воздуха и подача топлива определяют устойчивость горения.",
"02 / BOILER":"02 / КОТЁЛ","Heat transfer":"Передача тепла","Hot combustion gases pass through boiler flues. Heat moves through metal surfaces into the surrounding water.":"Горячие продукты сгорания проходят по трубам котла. Тепло через металлические стенки передаётся окружающей их воде.",
"03 / STEAM":"03 / ПАР","Pressure":"Давление","Water turns into pressurised steam. The regulator controls how much steam is admitted to the cylinders.":"Вода превращается в пар под давлением. Регулятор управляет подачей пара в цилиндры.",
"04 / CYLINDERS":"04 / ЦИЛИНДРЫ","Reciprocating force":"Возвратно-поступательное движение","Steam pressure moves pistons inside cylinders. Valve gear controls the admission and exhaust of steam.":"Давление пара перемещает поршни внутри цилиндров. Парораспределительный механизм управляет впуском и выпуском пара.",
"05 / DRIVING GEAR":"05 / ПРИВОД","Rotational motion":"Вращательное движение","Connecting rods transfer piston movement to the driving wheels, creating tractive effort at the rail.":"Шатуны передают движение поршней ведущим колёсам, создавая тяговое усилие на рельсах.",
"06 / EXHAUST":"06 / ВЫПУСК ПАРА","Induced draught":"Создание тяги","Exhaust steam helps draw combustion gases through the fire and boiler, supporting the cycle while the engine works.":"Отработавший пар помогает создавать тягу, протягивая продукты сгорания через топку и котёл во время работы машины.",
"This is a simplified educational explanation. Real locomotives varied in boiler arrangement, valve gear, superheating, draught systems and operating practice.":"Это упрощённое учебное объяснение. Реальные паровозы различались конструкцией котла, парораспределительным механизмом, наличием пароперегревателя, системой тяги и режимами работы.",
"ENGINEERING TRADE-OFFS":"ИНЖЕНЕРНЫЕ КОМПРОМИССЫ","Power was":"Одной мощности","not enough":"было недостаточно","A successful locomotive needed a pressure vessel that could be operated safely, a reliable supply of fuel and water, effective exhaust and draught, a maintainable mechanical system and track capable of carrying repeated dynamic loads. The machine and the railway had to evolve together.":"Успешному локомотиву требовались безопасный котёл высокого давления, надёжное снабжение топливом и водой, эффективный выпуск пара и тяга, ремонтопригодные механизмы и путь, выдерживающий динамические нагрузки. Машина и железная дорога должны были развиваться вместе.","Return to the model ↗":"Вернуться к модели ↗",
"04 / TECHNOLOGICAL HISTORY":"04 / ИСТОРИЯ ТЕХНОЛОГИЙ","The evolution":"Эволюция","of trains":"поездов","Railway history is a continuing search for more efficient traction, greater reliability, safety and comfort.":"История железных дорог — это постоянный поиск более эффективной тяги, надёжности, безопасности и комфорта.",
"EARLY 1800s":"НАЧАЛО XIX ВЕКА","Experimental steam":"Экспериментальная паровая тяга","Early engines tested the very possibility of steam traction. Engineers balanced locomotive weight, boiler power and the strength of the track.":"Первые машины проверяли саму возможность паровой тяги. Инженеры искали баланс между массой локомотива, мощностью котла и прочностью пути.",
"LATE 1800s":"КОНЕЦ XIX ВЕКА","The mature steam age":"Расцвет паровой тяги","Better boilers, improved mechanisms and expanding networks made railways central to industrial and passenger mobility.":"Совершенствование котлов и механизмов, а также расширение сетей сделали железные дороги основой промышленных и пассажирских перевозок.",
"20TH CENTURY":"XX ВЕК","Diesel & electric":"Дизель и электричество","New power systems changed maintenance, operating economics and the possibilities of mainline and commuter services.":"Новые силовые установки изменили обслуживание, экономику эксплуатации и возможности магистрального и пригородного движения.",
"LATE 20TH–21ST CENTURY":"КОНЕЦ XX — XXI ВЕК","High-speed rail":"Высокоскоростные поезда","Aerodynamics, electronics, materials and purpose-built infrastructure opened a new chapter in passenger transport.":"Аэродинамика, электроника, новые материалы и специализированная инфраструктура открыли новую главу пассажирских перевозок.",
"MORE THAN THE ENGINE":"БОЛЬШЕ, ЧЕМ ДВИГАТЕЛЬ","The railway evolved":"Железная дорога развивалась","as a whole":"как единая система","INFRASTRUCTURE":"ИНФРАСТРУКТУРА","Track & bridges":"Путь и мосты","Rail profiles, sleepers, ballast, bridges and earthworks developed to carry heavier trains at higher speeds.":"Профили рельсов, шпалы, балласт, мосты и земляное полотно совершенствовались, чтобы выдерживать более тяжёлые и быстрые поезда.",
"SAFETY":"БЕЗОПАСНОСТЬ","Signals & control":"Сигнализация и управление","Communication, signalling and interlocking systems became essential to coordinating trains and protecting movement.":"Связь, сигнализация и системы централизации стали необходимы для координации поездов и безопасного движения.",
"THE PASSENGER":"ПАССАЖИР","Stations & service":"Вокзалы и обслуживание","Carriages, timetables, terminals and passenger services reshaped the experience of travel and the growth of cities.":"Вагоны, расписания, вокзалы и пассажирские услуги изменили опыт путешествий и повлияли на рост городов.",
"Continue: from rails to the sky ↗":"Продолжить: от рельсов к небу ↗",
"05 / THE HISTORY OF FLIGHT":"05 / ИСТОРИЯ ПОЛЁТА","From rails":"От рельсов","to the sky":"к небу","When railways transformed movement on land, aviation opened another route through space — above the ground.":"Когда железные дороги изменили передвижение по земле, авиация открыла новый маршрут — в воздушном пространстве.",
"A NEW DIMENSION OF TRAVEL":"НОВОЕ ИЗМЕРЕНИЕ ПУТЕШЕСТВИЙ","Humanity":"Человек","takes flight":"поднимается в небо","Aviation added a third dimension to transport history: altitude, range and the freedom to travel beyond the physical corridors of the railway.":"Авиация добавила в историю транспорта третье измерение: высоту, дальность и свободу передвижения за пределами железнодорожных маршрутов.",
"THREE CHAPTERS OF FLIGHT":"ТРИ ЭТАПА ИСТОРИИ ПОЛЁТА","A new route":"Новый маршрут","through the air":"по воздуху","Aviation developed as its own engineering discipline while continuing the wider ambition to connect people and places.":"Авиация сформировалась как отдельная инженерная отрасль, продолжив общую идею соединения людей и мест.",
"Controlled flight":"Управляемый полёт","The Wright brothers' powered flight became one of the defining milestones in early aviation.":"Моторный полёт братьев Райт стал одной из ключевых вех ранней авиации.",
"1910s–1930s":"1910–1930-е годы","Practical aircraft":"Практическое применение самолётов","Aircraft developed from experimental machines into tools for communication, observation and transport.":"Самолёты прошли путь от экспериментальных аппаратов до средств связи, наблюдения и перевозки.",
"TODAY":"СЕГОДНЯ","Global networks":"Глобальные сети","Modern aviation links continents and operates alongside rail, road and maritime transport.":"Современная авиация соединяет континенты и работает наряду с железнодорожным, автомобильным и морским транспортом.",
"06 / VIRTUAL COLLECTION":"06 / ВИРТУАЛЬНАЯ КОЛЛЕКЦИЯ","Stories in":"Истории","objects":"в предметах","Machines, mechanisms and documents tell the story of a transport revolution through the material details of everyday life.":"Машины, механизмы и документы рассказывают о транспортной революции через материальные детали повседневной жизни.",
"EXHIBITION CATALOGUE":"КАТАЛОГ ЭКСПОЗИЦИИ","Explore the collection":"Исследуйте коллекцию","Filter the educational exhibits by theme or search by name. These are interpretive learning cards, not official inventory records from a physical museum.":"Отфильтруйте учебные экспонаты по теме или найдите их по названию. Это образовательные описания, а не официальные инвентарные записи реального музея.",
"All objects":"Все экспонаты","Locomotives":"Локомотивы","Infrastructure":"Инфраструктура","Early steam engine":"Ранний паровоз","Early locomotives showed that steam power could move useful loads along a prepared track.":"Первые локомотивы показали, что паровая машина может перемещать полезный груз по подготовленному пути.",
"Driving wheelset":"Колёсная пара","Wheels, axle and connected mechanical parts transfer the locomotive's force to the rails.":"Колёса, ось и связанные механизмы передают усилие локомотива рельсам.",
"Engineering drawing":"Инженерный чертёж","The graphic language that links calculation, manufacture and the precise assembly of a machine.":"Графический язык, соединяющий расчёт, производство и точную сборку машины.",
"Station lantern":"Станционный фонарь","Lighting was part of the organisation of platforms, service areas and night railway operations.":"Освещение было важной частью организации платформ, служебных помещений и ночной работы железной дороги.",
"Early aircraft":"Ранний самолёт","Light structures, fabric covering and propellers embody the experimental spirit of early flight.":"Лёгкий каркас, тканевая обшивка и пропеллер отражают дух экспериментов ранней авиации.",
"Railway signal":"Железнодорожный сигнал","Signals and communication devices coordinate movement and help protect railway operations.":"Сигналы и средства связи координируют движение и помогают обеспечивать безопасность железной дороги.",
"IMAGE CREDITS":"АВТОРСТВО ИЗОБРАЖЕНИЙ","St Pancras station: Fred Romero, CC BY 2.0. Wright Flyer 1903: Aviation poseidon, CC BY-SA 4.0. Steam-locomotive cutaway: Dionysius Lardner (1856), public domain. Penydarren replica: The wub, CC BY-SA 4.0. Additional Rocket imagery is linked to its Wikimedia Commons record.":"Вокзал Сент-Панкрас: Fred Romero, CC BY 2.0. Самолёт Wright Flyer 1903: Aviation poseidon, CC BY-SA 4.0. Схема паровоза: Dionysius Lardner (1856), общественное достояние. Реплика локомотива Пенидаррен: The wub, CC BY-SA 4.0. Дополнительные изображения Rocket сопровождаются ссылками на Wikimedia Commons.",
"FURTHER READING":"ДЛЯ ДАЛЬНЕЙШЕГО ЧТЕНИЯ","Museum collections":"Музейные коллекции","& historical resources":"и исторические источники",
"Science Museum Group":"Музей науки","Stephenson's Rocket — object record and collection information.":"Rocket Стефенсона — описание и сведения из музейной коллекции.",
"HISTORY":"ИСТОРИЯ","People's Collection Wales":"Народная коллекция Уэльса","Richard Trevithick's steam locomotive and the Penydarren story.":"Паровоз Ричарда Тревитика и история Пенидаррена.",
"ARCHIVE":"АРХИВ","Presidential Library":"Президентская библиотека","Historical materials about the Tsarskoye Selo railway.":"Исторические материалы о Царскосельской железной дороге."
},
uz:{
"LANG":"TIL","HOME":"BOSH SAHIFA","CHRONOLOGY":"XRONOLOGIYA","ANATOMY":"TUZILISH","ENGINEERING":"MUHANDISLIK","EVOLUTION":"EVOLYUTSIYA","AVIATION":"AVIATSIYA","COLLECTION":"KOLLEKSIYA",
"Home":"Bosh sahifa","Chronology":"Xronologiya","Anatomy":"Tuzilish","Engineering":"Muhandislik","Evolution":"Evolyutsiya","Aviation":"Aviatsiya","Collection":"Kolleksiya",
"A MUSEUM OF MOTION · A DIGITAL HERITAGE EXHIBITION":"HARAKAT MUZEYI · RAQAMLI TARIXIY KO‘RGAZMA","The Railway":"Temiryo‘l","Age of Motion":"Harakat davri",
"How steam, steel and human ingenuity changed distance — and the rhythm of everyday life.":"Bug‘, po‘lat va inson zakovati masofalarni hamda kundalik hayot sur’atini qanday o‘zgartirganini kashf eting.",
"Enter the exhibition ↗":"Ko‘rgazmaga kirish ↗","Explore the locomotive":"Lokomotivni o‘rganish","A CURATED JOURNEY · ARCHIVAL IMAGERY · INTERACTIVE EXHIBITS":"SARALANGAN SAYOHAT · TARIXIY TASVIRLAR · INTERAKTIV EKSPONATLAR",
"Trevithick's Penydarren run":"Trevitikning Penydarren sinovi","Rainhill locomotive trials":"Reynhill lokomotiv sinovlari","Cherepanov locomotive":"Cherepanov lokomotivi","Tsarskoye Selo railway":"Tsarskoye Selo temiryo‘li",
"THE CURATOR'S ROUTE":"KURATOR YO‘NALISHI","History you can":"Ichiga kirib","step inside":"o‘rganiladigan tarix",
"More than a sequence of dates: a story of people, engineering decisions and infrastructure that transformed an experiment into a new transport system.":"Bu shunchaki sanalar ketma-ketligi emas: tajribani yangi transport tizimiga aylantirgan insonlar, muhandislik qarorlari va infratuzilma tarixi.",
"01 / CHRONOLOGY":"01 / XRONOLOGIYA","The first locomotives":"Ilk lokomotivlar","From Penydarren to Russia's first passenger railway. Explore the milestones and the context behind them.":"Penydarrendan Rossiyadagi ilk yo‘lovchi temiryo‘ligacha. Muhim voqealar va ularning tarixiy mazmunini o‘rganing.",
"02 / INTERACTIVE OBJECT":"02 / INTERAKTIV EKSPONAT","Steam locomotive anatomy":"Parovoz tuzilishi","Explore the boiler, firebox, cylinders, rods and driving wheels in an interactive model.":"Interaktiv model orqali qozon, o‘txona, silindrlar, shatunlar va yetakchi g‘ildiraklarni o‘rganing.",
"03 / ENGINEERING":"03 / MUHANDISLIK","How steam works":"Bug‘ qanday ishlaydi","Follow the transformation of heat into pressure, motion and traction.":"Issiqlik bosim, harakat va tortish kuchiga qanday aylanishini kuzating.",
"04 / TECHNOLOGY":"04 / TEXNOLOGIYA","The evolution of trains":"Poyezdlar evolyutsiyasi","Steam, diesel, electric traction and the high-speed railway age.":"Bug‘, dizel, elektr tortish tizimlari va tezyurar temiryo‘llar davri.",
"05 / FLIGHT":"05 / PARVOZ","From rails to the sky":"Rellslardan osmonga","Discover how the same ambition to overcome distance shaped aviation.":"Masofalarni yengib o‘tish istagi aviatsiya rivojiga qanday ta’sir qilganini bilib oling.",
"06 / COLLECTION":"06 / KOLLEKSIYA","Stories in objects":"Buyumlardagi hikoyalar","Tools, drawings, mechanisms and models — the material memory of an era.":"Asboblar, chizmalar, mexanizmlar va modellar — bir davrning moddiy xotirasi.",
"FROM BOILER TO MOTION":"QOZONDAN HARAKATGACHA","becomes history":"tarixga aylanadi",
"Behind every locomotive is a system of connected decisions: a heat source, a boiler, cylinders, mechanical transmission and a track strong enough to carry the load. Explore not only the power of the machine, but the conditions that made it possible.":"Har bir lokomotiv ortida o‘zaro bog‘liq muhandislik yechimlari turadi: issiqlik manbai, qozon, silindrlar, mexanik uzatma va yukni ko‘tara oladigan temiryo‘l. Mashinaning kuchi bilan birga uni yaratishga imkon bergan sharoitlarni ham o‘rganing.",
"Open the engineering gallery ↗":"Muhandislik galereyasini ochish ↗","“The railway changed more than the speed of travel. It changed the scale of what was possible.”":"“Temiryo‘l faqat safar tezligini emas, balki imkoniyatlar ko‘lamini ham o‘zgartirdi.”",
"HISTORY & SOURCES":"TARIX VA MANBALAR","Research behind":"Ko‘rgazma ortidagi","the exhibition":"tadqiqot",
"Key dates and technical notes are paired with museum collections and historical resources. Interpretive exhibit cards are clearly distinguished from official collection records.":"Muhim sanalar va texnik ma’lumotlar muzey kolleksiyalari hamda tarixiy manbalar bilan to‘ldirilgan. O‘quv tavsiflari rasmiy muzey inventar yozuvlaridan alohida ko‘rsatilgan.",
"Start with the chronology ↗":"Xronologiyadan boshlash ↗","THE RAILWAY AGE · A MUSEUM OF MOTION":"THE RAILWAY AGE · HARAKAT MUZEYI","RAILWAYS · ENGINEERING · FLIGHT":"TEMIRYO‘LLAR · MUHANDISLIK · AVIATSIYA",
"Selected heritage images: Wikimedia Commons contributors. Image credits and reuse terms are listed on the Collection page.":"Tarixiy tasvirlar Wikimedia Commons mualliflariga tegishli. Mualliflik va foydalanish shartlari “Kolleksiya” sahifasida keltirilgan.",
"01 / CHRONOLOGY · 1804–1838":"01 / XRONOLOGIYA · 1804–1838","The first":"Ilk","locomotives":"lokomotivlar","The transition from an industrial experiment to the railway as a regular transport system.":"Sanoat tajribasidan muntazam transport tizimi sifatidagi temiryo‘lgacha bo‘lgan taraqqiyot.",
"INTERACTIVE TIMELINE":"INTERAKTIV XRONOLOGIYA","Four turning points":"To‘rtta muhim bosqich","Choose a year to explore the event, its engineering significance and its place in transport history.":"Voqea, uning muhandislik ahamiyati va transport tarixidagi o‘rnini bilish uchun yilni tanlang.",
"Penydarren":"Penydarren","Rainhill":"Reynhill","Cherepanovs":"Cherepanovlar","1837–38":"1837–38","Tsarskoye Selo":"Tsarskoye Selo",
"Further reading:":"Qo‘shimcha o‘qish:","People's Collection Wales":"Uels xalq kolleksiyasi","Science Museum Group — Rocket":"Science Museum Group — Rocket",", and":", hamda",
"THE WIDER CONTEXT":"KENGROQ TARIXIY KONTEKST","A locomotive":"Lokomotivga","needed a railway":"temiryo‘l kerak edi","Early steam engines depended on metallurgy, track quality, coal supply, workshops, capital and the willingness of people to trust a new machine. Railway history is the history of an entire infrastructure.":"Ilk bug‘ mashinalari metallurgiya, relslar sifati, ko‘mir ta’minoti, ustaxonalar, sarmoya va odamlarning yangi texnikaga ishonishiga bog‘liq edi. Temiryo‘l tarixi — butun infratuzilma tarixidir.","Explore the engineering ↗":"Muhandislikni o‘rganish ↗",
"02 / INTERACTIVE OBJECT":"02 / INTERAKTIV EKSPONAT","Steam locomotive":"Parovoz","anatomy":"tuzilishi","Select a numbered point or an item in the list. This educational model illustrates the major systems of a traditional steam locomotive.":"Chizmada raqamlangan nuqtani yoki ro‘yxatdagi qismni tanlang. Ushbu o‘quv modeli an’anaviy parovozning asosiy tizimlarini ko‘rsatadi.",
"INTERACTIVE MODEL":"INTERAKTIV MODEL","Inside the machine":"Mashina ichida","Explore the key components and understand how they work together to move the locomotive.":"Asosiy qismlarni o‘rganing va ular lokomotivni harakatga keltirish uchun qanday ishlashini tushuning.",
"SELECTED COMPONENT":"TANLANGAN QISM","The boiler contains water. Hot gases transfer heat through the boiler tubes, producing steam for the engine.":"Qozonda suv bo‘ladi. Issiq gazlar quvurlar orqali suvga issiqlik uzatadi va dvigatel uchun bug‘ hosil qiladi.",
"A CONNECTED SYSTEM":"YAXLIT TIZIM","Every component":"Har bir qism","has a role":"o‘z vazifasiga ega",
"The boiler supplies steam. The cylinders drive the pistons. The connecting rods transfer force to the wheels. Reliable operation also depends on fuel, water, draught and adhesion between wheel and rail.":"Qozon bug‘ ishlab chiqaradi. Silindrlar porshenlarni harakatga keltiradi. Shatunlar kuchni g‘ildiraklarga uzatadi. Ishonchli ishlash yoqilg‘i, suv, tortish va g‘ildirak bilan rels orasidagi ilashishga ham bog‘liq.","Follow the energy cycle ↗":"Energiya aylanishini kuzatish ↗",
"03 / ENGINEERING GALLERY":"03 / MUHANDISLIK GALEREYASI","How steam":"Bug‘ qanday","becomes motion":"harakatga aylanadi","Five stages explain how fuel energy becomes mechanical work and traction at the rail.":"Besh bosqich yoqilg‘i energiyasi mexanik ish va relsdagi tortish kuchiga qanday aylanishini tushuntiradi.",
"THE ENERGY CYCLE":"ENERGIYA AYLANISHI","From fire to movement":"Olovdan harakatgacha","The steam locomotive is an integrated system. Each stage depends on the one before it.":"Parovoz — yaxlit tizim. Har bir bosqich avvalgisiga bog‘liq.",
"01 / FUEL":"01 / YOQILG‘I","Combustion":"Yonish","Coal burns in the firebox, releasing heat energy. Airflow and fuel feed determine how steadily the fire can supply energy.":"O‘txonada ko‘mir yonib, issiqlik energiyasini chiqaradi. Havo oqimi va yoqilg‘i uzatilishi yonish barqarorligini belgilaydi.",
"02 / BOILER":"02 / QOZON","Heat transfer":"Issiqlik uzatish","Hot combustion gases pass through boiler flues. Heat moves through metal surfaces into the surrounding water.":"Yonishdan hosil bo‘lgan issiq gazlar qozon quvurlaridan o‘tadi. Issiqlik metall devorlar orqali suvga uzatiladi.",
"03 / STEAM":"03 / BUG‘","Pressure":"Bosim","Water turns into pressurised steam. The regulator controls how much steam is admitted to the cylinders.":"Suv bosim ostidagi bug‘ga aylanadi. Regulyator silindrlarga qancha bug‘ kirishini boshqaradi.",
"04 / CYLINDERS":"04 / SILINDRLAR","Reciprocating force":"Ilgarilanma-qaytma harakat","Steam pressure moves pistons inside cylinders. Valve gear controls the admission and exhaust of steam.":"Bug‘ bosimi silindr ichidagi porshenlarni harakatlantiradi. Bug‘ taqsimlash mexanizmi kirish va chiqarishni boshqaradi.",
"05 / DRIVING GEAR":"05 / YURITMA","Rotational motion":"Aylanma harakat","Connecting rods transfer piston movement to the driving wheels, creating tractive effort at the rail.":"Shatunlar porshen harakatini yetakchi g‘ildiraklarga uzatib, relsda tortish kuchini hosil qiladi.",
"06 / EXHAUST":"06 / BUG‘ CHIQARISH","Induced draught":"Tortish hosil qilish","Exhaust steam helps draw combustion gases through the fire and boiler, supporting the cycle while the engine works.":"Ishlatilgan bug‘ yonish gazlarini o‘txona va qozon orqali tortishga yordam beradi va ish jarayonini qo‘llab-quvvatlaydi.",
"This is a simplified educational explanation. Real locomotives varied in boiler arrangement, valve gear, superheating, draught systems and operating practice.":"Bu soddalashtirilgan o‘quv izohidir. Haqiqiy parovozlar qozon tuzilishi, bug‘ taqsimlash mexanizmi, bug‘ni qizdirish, tortish tizimlari va ishlash tartibi bilan farq qilgan.",
"ENGINEERING TRADE-OFFS":"MUHANDISLIK MUVOZANATI","Power was":"Faqat quvvat","not enough":"yetarli emas edi","A successful locomotive needed a pressure vessel that could be operated safely, a reliable supply of fuel and water, effective exhaust and draught, a maintainable mechanical system and track capable of carrying repeated dynamic loads. The machine and the railway had to evolve together.":"Muvaffaqiyatli lokomotiv uchun xavfsiz bosim qozoni, yoqilg‘i va suvning ishonchli ta’minoti, samarali bug‘ chiqarish va tortish tizimi, ta’mirlash mumkin bo‘lgan mexanizmlar hamda dinamik yuklarga bardoshli yo‘l zarur edi. Mashina va temiryo‘l birgalikda rivojlanishi kerak edi.","Return to the model ↗":"Modelga qaytish ↗",
"04 / TECHNOLOGICAL HISTORY":"04 / TEXNOLOGIK TARIX","The evolution":"Poyezdlar","of trains":"evolyutsiyasi","Railway history is a continuing search for more efficient traction, greater reliability, safety and comfort.":"Temiryo‘l tarixi samaraliroq tortish tizimi, ishonchlilik, xavfsizlik va qulaylikni izlash jarayonidir.",
"EARLY 1800s":"XIX ASR BOSHLARI","Experimental steam":"Ilk bug‘ tajribalari","Early engines tested the very possibility of steam traction. Engineers balanced locomotive weight, boiler power and the strength of the track.":"Ilk mashinalar bug‘ tortish imkoniyatini sinadi. Muhandislar lokomotiv og‘irligi, qozon quvvati va yo‘l mustahkamligi o‘rtasida muvozanat izladilar.",
"LATE 1800s":"XIX ASR OXIRI","The mature steam age":"Bug‘ davrining yuksalishi","Better boilers, improved mechanisms and expanding networks made railways central to industrial and passenger mobility.":"Takomillashgan qozonlar, mexanizmlar va kengaygan tarmoqlar temiryo‘llarni sanoat hamda yo‘lovchi tashishning asosiga aylantirdi.",
"20TH CENTURY":"XX ASR","Diesel & electric":"Dizel va elektr","New power systems changed maintenance, operating economics and the possibilities of mainline and commuter services.":"Yangi energiya tizimlari texnik xizmat, ekspluatatsiya xarajatlari va magistral hamda shahar atrofi qatnovi imkoniyatlarini o‘zgartirdi.",
"LATE 20TH–21ST CENTURY":"XX ASR OXIRI — XXI ASR","High-speed rail":"Tezyurar temiryo‘l","Aerodynamics, electronics, materials and purpose-built infrastructure opened a new chapter in passenger transport.":"Aerodinamika, elektronika, materiallar va maxsus infratuzilma yo‘lovchi tashishda yangi davrni ochdi.",
"MORE THAN THE ENGINE":"FAQAT DVIGATEL EMAS","The railway evolved":"Temiryo‘l","as a whole":"yaxlit tizim sifatida rivojlandi","INFRASTRUCTURE":"INFRASTRUKTURA","Track & bridges":"Yo‘l va ko‘priklar","Rail profiles, sleepers, ballast, bridges and earthworks developed to carry heavier trains at higher speeds.":"Rels profillari, shpallar, ballast, ko‘priklar va yer inshootlari og‘irroq hamda tezroq poyezdlarni tashish uchun takomillashdi.",
"SAFETY":"XAVFSIZLIK","Signals & control":"Signallar va boshqaruv","Communication, signalling and interlocking systems became essential to coordinating trains and protecting movement.":"Aloqa, signalizatsiya va markazlashtirish tizimlari poyezdlarni muvofiqlashtirish hamda harakat xavfsizligini ta’minlashda muhim bo‘ldi.",
"THE PASSENGER":"YO‘LOVCHI","Stations & service":"Vokzallar va xizmat","Carriages, timetables, terminals and passenger services reshaped the experience of travel and the growth of cities.":"Vagonlar, jadval, vokzallar va yo‘lovchi xizmatlari sayohat tajribasi hamda shaharlar rivojini o‘zgartirdi.",
"Continue: from rails to the sky ↗":"Davom etish: relslardan osmonga ↗",
"05 / THE HISTORY OF FLIGHT":"05 / PARVOZ TARIXI","From rails":"Relslardan","to the sky":"osmonga","When railways transformed movement on land, aviation opened another route through space — above the ground.":"Temiryo‘llar quruqlikdagi harakatni o‘zgartirgan bo‘lsa, aviatsiya fazoda — yer ustida yangi yo‘l ochdi.",
"A NEW DIMENSION OF TRAVEL":"SAYOHATNING YANGI O‘LCHAMI","Humanity":"Insoniyat","takes flight":"parvozga ko‘tariladi","Aviation added a third dimension to transport history: altitude, range and the freedom to travel beyond the physical corridors of the railway.":"Aviatsiya transport tarixiga uchinchi o‘lchamni qo‘shdi: balandlik, uzoqlik va temiryo‘l yo‘laklaridan tashqarida erkin harakatlanish imkonini.",
"THREE CHAPTERS OF FLIGHT":"PARVOZ TARIXINING UCH BOSQICHI","A new route":"Havodagi","through the air":"yangi yo‘l","Aviation developed as its own engineering discipline while continuing the wider ambition to connect people and places.":"Aviatsiya mustaqil muhandislik sohasi sifatida rivojlandi va odamlar hamda joylarni bog‘lash maqsadini davom ettirdi.",
"Controlled flight":"Boshqariladigan parvoz","The Wright brothers' powered flight became one of the defining milestones in early aviation.":"Rayt aka-ukalarining dvigatelli parvozi ilk aviatsiya tarixidagi muhim bosqichlardan biriga aylandi.",
"1910s–1930s":"1910–1930-YILLAR","Practical aircraft":"Amaliy samolyotlar","Aircraft developed from experimental machines into tools for communication, observation and transport.":"Samolyotlar tajriba qurilmalaridan aloqa, kuzatuv va transport vositalariga aylandi.",
"TODAY":"BUGUN","Global networks":"Global tarmoqlar","Modern aviation links continents and operates alongside rail, road and maritime transport.":"Zamonaviy aviatsiya qit’alarni bog‘laydi va temiryo‘l, avtomobil hamda dengiz transporti bilan birga ishlaydi.",
"06 / VIRTUAL COLLECTION":"06 / VIRTUAL KOLLEKSIYA","Stories in":"Buyumlardagi","objects":"hikoyalar","Machines, mechanisms and documents tell the story of a transport revolution through the material details of everyday life.":"Mashinalar, mexanizmlar va hujjatlar transport inqilobini kundalik hayotning moddiy tafsilotlari orqali hikoya qiladi.",
"EXHIBITION CATALOGUE":"KO‘RGAZMA KATALOGI","Explore the collection":"Kolleksiyani o‘rganing","Filter the educational exhibits by theme or search by name. These are interpretive learning cards, not official inventory records from a physical museum.":"O‘quv eksponatlarini mavzu bo‘yicha saralang yoki nomi orqali qidiring. Bular izohli o‘quv kartalari, haqiqiy muzeyning rasmiy inventar yozuvlari emas.",
"All objects":"Barcha eksponatlar","Locomotives":"Lokomotivlar","Infrastructure":"Infratuzilma","Early steam engine":"Ilk bug‘ lokomotivi","Early locomotives showed that steam power could move useful loads along a prepared track.":"Ilk lokomotivlar bug‘ kuchi tayyorlangan yo‘l bo‘ylab yuk tashiy olishini ko‘rsatdi.",
"Driving wheelset":"Yetakchi g‘ildirak jufti","Wheels, axle and connected mechanical parts transfer the locomotive's force to the rails.":"G‘ildiraklar, o‘q va unga ulangan mexanik qismlar lokomotiv kuchini relslarga uzatadi.",
"Engineering drawing":"Muhandislik chizmasi","The graphic language that links calculation, manufacture and the precise assembly of a machine.":"Hisob-kitob, ishlab chiqarish va mashinani aniq yig‘ishni bog‘laydigan grafik til.",
"Station lantern":"Vokzal fonari","Lighting was part of the organisation of platforms, service areas and night railway operations.":"Yoritish platformalar, xizmat hududlari va tungi temiryo‘l ishlarini tashkil etishning bir qismi edi.",
"Early aircraft":"Ilk samolyot","Light structures, fabric covering and propellers embody the experimental spirit of early flight.":"Yengil konstruksiya, mato qoplama va vintlar dastlabki parvozlar davridagi izlanish ruhini aks ettiradi.",
"Railway signal":"Temiryo‘l signali","Signals and communication devices coordinate movement and help protect railway operations.":"Signallar va aloqa qurilmalari harakatni muvofiqlashtiradi hamda temiryo‘l xavfsizligiga yordam beradi.",
"IMAGE CREDITS":"TASVIRLAR MUALLIFLIGI","St Pancras station: Fred Romero, CC BY 2.0. Wright Flyer 1903: Aviation poseidon, CC BY-SA 4.0. Steam-locomotive cutaway: Dionysius Lardner (1856), public domain. Penydarren replica: The wub, CC BY-SA 4.0. Additional Rocket imagery is linked to its Wikimedia Commons record.":"St Pancras vokzali: Fred Romero, CC BY 2.0. Wright Flyer 1903: Aviation poseidon, CC BY-SA 4.0. Parovoz kesimi chizmasi: Dionysius Lardner (1856), jamoat mulki. Penydarren nusxasi: The wub, CC BY-SA 4.0. Rocket tasvirlariga Wikimedia Commons orqali havola berilgan.",
"FURTHER READING":"QO‘SHIMCHA O‘QISH","Museum collections":"Muzey kolleksiyalari","& historical resources":"va tarixiy manbalar","Science Museum Group":"Science Museum Group",
"Stephenson's Rocket — object record and collection information.":"Stephenson Rocket lokomotivi — obyekt yozuvi va kolleksiya ma’lumotlari.",
"HISTORY":"TARIX","People's Collection Wales":"People's Collection Wales","Richard Trevithick's steam locomotive and the Penydarren story.":"Richard Trevithick parovozi va Penydarren voqeasi.",
"ARCHIVE":"ARXIV","Presidential Library":"Prezident kutubxonasi","Historical materials about the Tsarskoye Selo railway.":"Tsarskoye Selo temiryo‘li haqida tarixiy materiallar."
}};
const titles={
ru:{"index.html":"Путешествие сквозь время | The Railway Age","timeline.html":"Первые локомотивы | The Railway Age","anatomy.html":"Устройство паровоза | The Railway Age","engineering.html":"Как пар превращается в движение | The Railway Age","evolution.html":"Эволюция поездов | The Railway Age","aviation.html":"От рельсов к небу | The Railway Age","collection.html":"Истории в предметах | The Railway Age"},
en:{"index.html":"A Journey Through Time | The Railway Age","timeline.html":"The First Locomotives | The Railway Age","anatomy.html":"Steam Locomotive Anatomy | The Railway Age","engineering.html":"How Steam Becomes Motion | The Railway Age","evolution.html":"The Evolution of Trains | The Railway Age","aviation.html":"From Rails to the Sky | The Railway Age","collection.html":"Stories in Objects | The Railway Age"},
uz:{"index.html":"Vaqt bo‘ylab sayohat | The Railway Age","timeline.html":"Ilk lokomotivlar | The Railway Age","anatomy.html":"Parovoz tuzilishi | The Railway Age","engineering.html":"Bug‘ qanday harakatga aylanadi | The Railway Age","evolution.html":"Poyezdlar evolyutsiyasi | The Railway Age","aviation.html":"Rellslardan osmonga | The Railway Age","collection.html":"Buyumlardagi tarix | The Railway Age"}
};
const timeline={
ru:{
"1804":{year:"1804",title:"Тревитик и Пенидаррен",text:"21 февраля 1804 года локомотив Ричарда Тревитика совершил одну из первых документированных поездок паровой машины по рельсовому пути. Он перевёз железо и пассажиров по промышленной дороге в Южном Уэльсе. Эксперимент подтвердил потенциал паровой тяги, но выявил ограничения чугунных рельсов.",facts:[["21 фев","дата пробега"],["≈10 т","груз"],["Уэльс","место события"]]},
"1829":{year:"1829",title:"Рейнхиллские испытания",text:"Ливерпульско-Манчестерская железная дорога искала надёжную тягу для регулярного движения. В испытаниях в Рейнхилле победил Rocket Роберта Стефенсона. Его многотрубный котёл и выхлопная труба стали важными усовершенствованиями конструкции паровоза.",facts:[["1829","год испытаний"],["Rocket","победитель"],["Стефенсон","конструктор"]]},
"1834":{year:"1834",title:"Локомотив Черепановых",text:"Ефим и Мирон Черепановы построили паровоз для промышленной железной дороги на Урале. Машина связывала рудник с Выйским заводом и стала важным примером раннего российского локомотивостроения.",facts:[["1833–34","создание и испытания"],["Урал","место проекта"],["Черепановы","инженеры"]]},
"1837":{year:"1837–1838",title:"Царскосельская железная дорога",text:"В 1837 году открылась первая в России пассажирская железная дорога между Санкт-Петербургом и Царским Селом. Сначала использовалась смешанная тяга; с апреля 1838 года движение стало паровым. Позже линию продлили до Павловска.",facts:[["1837","открытие линии"],["Петербург","начальная станция"],["Павловск","продление линии"]]}
},,
en:{
"1804":{year:"1804",title:"Trevithick at Penydarren",text:"On 21 February 1804, Richard Trevithick's locomotive made one of the earliest documented journeys by a steam engine on rails. It hauled iron and passengers along an industrial tramroad in South Wales. The experiment demonstrated the potential of high-pressure steam traction, while also exposing the limits of the cast-iron track.",facts:[["21 Feb","date of the run"],["≈10 tons","reported load"],["Wales","place of the trial"]]},
"1829":{year:"1829",title:"The Rainhill Trials",text:"The Liverpool and Manchester Railway needed dependable power for regular service. At the Rainhill Trials, Robert Stephenson's Rocket emerged as the winner. Its multi-tube boiler and blast-pipe brought important improvements in steam-locomotive performance.",facts:[["1829","trial year"],["Rocket","winner"],["Stephenson","designer"]]},
"1834":{year:"1834",title:"The Cherepanov locomotive",text:"Efim and Miron Cherepanov built a steam locomotive for an industrial railway in the Urals. The machine linked a mine with the Vyisky works and became an important example of early Russian locomotive engineering.",facts:[["1833–34","construction and trials"],["Urals","location"],["Cherepanovs","engineers"]]},
"1837":{year:"1837–1838",title:"The Tsarskoye Selo Railway",text:"In 1837, Russia's first passenger railway opened between St Petersburg and Tsarskoye Selo. The railway initially used mixed traction; from April 1838, services became steam-operated. The line was later extended to Pavlovsk.",facts:[["1837","line opened"],["St Petersburg","starting point"],["Pavlovsk","later extension"]]}
},
uz:{
"1804":{year:"1804",title:"Trevitik va Penydarren",text:"1804-yil 21-fevralda Richard Trevithick lokomotivi relsli yo‘lda bug‘ mashinasining dastlabki hujjatlashtirilgan safarlaridan birini amalga oshirdi. U Janubiy Uelsdagi sanoat yo‘lida temir va yo‘lovchilarni tashidi. Tajriba bug‘ tortish kuchini ko‘rsatdi, biroq cho‘yan relslarning imkoniyatlari cheklanganini ham namoyon etdi.",facts:[["21-fev","sinov sanasi"],["≈10 t","yuk"],["Uels","voqea joyi"]]},
"1829":{year:"1829",title:"Reynhill sinovlari",text:"Liverpul–Manchester temiryo‘li muntazam qatnov uchun ishonchli tortish tizimini izlayotgan edi. Reynhill sinovlarida Robert Stephensonning Rocket lokomotivi g‘olib bo‘ldi. Uning ko‘p quvurli qozoni va bug‘ chiqarish quvuri parovoz tuzilishidagi muhim takomillashuvlar edi.",facts:[["1829","sinov yili"],["Rocket","g‘olib"],["Stephenson","konstruktor"]]},
"1834":{year:"1834",title:"Cherepanovlar lokomotivi",text:"Yefim va Miron Cherepanovlar Uraldagi sanoat temiryo‘li uchun parovoz qurdilar. Mashina konni Viy zavodi bilan bog‘lagan va Rossiyada ilk lokomotivsozlik rivojining muhim namunasi bo‘lgan.",facts:[["1833–34","yaratilishi va sinovlari"],["Ural","loyiha joyi"],["Cherepanovlar","muhandislar"]]},
"1837":{year:"1837–1838",title:"Tsarskoye Selo temiryo‘li",text:"1837-yilda Rossiyadagi ilk yo‘lovchi temiryo‘li Sankt-Peterburg va Tsarskoye Selo o‘rtasida ochildi. Dastlab aralash tortish ishlatilgan; 1838-yil apreldan qatnov bug‘ lokomotivlariga o‘tdi. Keyinchalik yo‘l Pavlovskgacha uzaytirildi.",facts:[["1837","yo‘l ochilgan yil"],["Peterburg","boshlang‘ich bekat"],["Pavlovsk","keyingi uzaytma"]]}
}
};
const parts={
ru:[["Паровой котёл","Основной сосуд с водой. Горячие газы проходят по трубам и передают воде тепло, образуя пар."],["Топка","Здесь сгорает топливо. Выделившееся тепло передаётся поверхностям котла."],["Жаровые трубы","Проводят горячие продукты сгорания через котёл и увеличивают площадь теплообмена."],["Дымовая труба","Отводит продукты сгорания. Выхлопной пар помогает создавать тягу в топке."],["Цилиндры и поршни","Пар под давлением поступает в цилиндры и перемещает поршни вперёд и назад."],["Шатуны","Преобразуют возвратно-поступательное движение поршней во вращение ведущих колёс."],["Ведущие колёса","Передают тяговое усилие рельсам через контакт колеса с головкой рельса."],["Кабина машиниста","Рабочее место локомотивной бригады для управления паром, тормозами и приборами."]],
en:[["Steam boiler","The boiler contains water. Hot gases transfer heat through the boiler tubes, producing steam for the engine."],["Firebox","Fuel burns in the firebox. The released heat is transferred to the boiler surfaces."],["Boiler tubes","Carry hot combustion gases through the boiler and increase the surface available for heat transfer."],["Chimney","Carries exhaust gases away. Exhaust steam helps create the draught that pulls air through the fire."],["Cylinders & pistons","Pressurised steam enters the cylinder and drives the piston back and forth."],["Connecting rods","Convert the piston's reciprocating motion into rotation at the driving wheels."],["Driving wheels","Transmit tractive effort to the rails through the contact between wheel and rail."],["Driver's cab","The crew's working space for regulating steam, applying brakes and monitoring instruments."]],
uz:[["Bug‘ qozoni","Suv saqlanadigan asosiy idish. Issiq gazlar quvurlardan o‘tib, suvga issiqlik uzatadi va bug‘ hosil qiladi."],["O‘txona","Bu yerda yoqilg‘i yonadi. Ajralgan issiqlik qozon yuzalariga uzatiladi."],["Qozon quvurlari","Issiq yonish gazlarini qozon orqali o‘tkazib, issiqlik almashinuvi yuzasini kengaytiradi."],["Tutun quvuri","Yonish mahsulotlarini chiqaradi. Chiqarilayotgan bug‘ o‘txonada tortish hosil bo‘lishiga yordam beradi."],["Silindrlar va porshenlar","Bosim ostidagi bug‘ silindrlarga kirib, porshenlarni oldinga va orqaga harakatlantiradi."],["Shatunlar","Porshenlarning ilgarilanma-qaytma harakatini yetakchi g‘ildiraklarning aylanishiga aylantiradi."],["Yetakchi g‘ildiraklar","G‘ildirak va rels orasidagi kontakt orqali tortish kuchini relslarga uzatadi."],["Mashinist kabinasi","Lokomotiv brigadasi bug‘, tormoz va asboblarni boshqaradigan ish joyi."]]
};
let lang="ru",year="1804",partIndex=0;
function lookup(source,language){return dictionary[language]?.[source]||source}
function renderTimeline(){
 const d=timeline[lang]?.[year];if(!d)return;
 [["#storyYear",d.year],["#storyTitle",d.title],["#storyText",d.text]].forEach(([sel,val])=>{const el=$(sel);if(el)el.textContent=val});
 const facts=$("#facts");if(facts)facts.innerHTML=d.facts.map(([v,l])=>'<div class="fact"><strong>'+v+'</strong><span>'+l+'</span></div>').join("");
}
function renderParts(){
 const d=parts[lang][partIndex];if(!d)return;
 if($("#partTitle"))$("#partTitle").textContent=d[0];
 if($("#partText"))$("#partText").textContent=d[1];
 const partListElement=$("#partList");if(partListElement){partListElement.querySelectorAll("button").forEach((b,i)=>{b.classList.toggle("active",i===partIndex);const number=document.createElement("span");number.textContent="0"+(i+1);b.replaceChildren(number,document.createTextNode(parts[lang][i][0]));});}
}
function updateDynamicLabels(){
 const desktop=$("#modeBtn");if(desktop){const on=document.body.classList.contains("desktop-mode");desktop.textContent=lang==="ru"?(on?"▣ РЕЖИМ ПК: ВКЛ":"▣ РЕЖИМ ДЛЯ ПК"):lang==="uz"?(on?"▣ ПК REJIMI: YOQILDI":"▣ KOMPYUTER REJIMI"):(on?"▣ DESKTOP: ON":"▣ DESKTOP MODE")}
 const menu=$("#menuBtn");if(menu){const open=$("#mobileMenu")?.classList.contains("open");menu.textContent=lang==="ru"?(open?"✕ ЗАКРЫТЬ":"☰ МЕНЮ"):lang==="uz"?(open?"✕ YOPISH":"☰ MENYU"):(open?"✕ CLOSE":"☰ MENU")}
}
function setLanguage(next){
 lang=["ru","en","uz"].includes(next)?next:"ru";
 document.documentElement.lang=lang;
 const walker=document.createTreeWalker(document.body,NodeFilter.SHOW_TEXT);
 let node;
 while((node=walker.nextNode())){
  if(!storedText.has(node))storedText.set(node,node.nodeValue);
  const source=storedText.get(node),trim=source.trim();if(!trim)continue;
  const translated=lookup(trim,lang);
  const lead=source.match(/^\\s*/)?.[0]||"",tail=source.match(/\\s*$/)?.[0]||"";
  node.nodeValue=lead+translated+tail;
 }
 const titleMap={
  ru:{"index.html":"Путешествие сквозь время | The Railway Age","timeline.html":"Первые локомотивы | The Railway Age","anatomy.html":"Устройство паровоза | The Railway Age","engineering.html":"Как пар превращается в движение | The Railway Age","evolution.html":"Эволюция поездов | The Railway Age","aviation.html":"От рельсов к небу | The Railway Age","collection.html":"Истории в предметах | The Railway Age"},
  en:{"index.html":"A Journey Through Time | The Railway Age","timeline.html":"The First Locomotives | The Railway Age","anatomy.html":"Steam Locomotive Anatomy | The Railway Age","engineering.html":"How Steam Becomes Motion | The Railway Age","evolution.html":"The Evolution of Trains | The Railway Age","aviation.html":"From Rails to the Sky | The Railway Age","collection.html":"Stories in Objects | The Railway Age"},
  uz:{"index.html":"Vaqt bo‘ylab sayohat | The Railway Age","timeline.html":"Ilk lokomotivlar | The Railway Age","anatomy.html":"Parovoz tuzilishi | The Railway Age","engineering.html":"Bug‘ qanday harakatga aylanadi | The Railway Age","evolution.html":"Poyezdlar evolyutsiyasi | The Railway Age","aviation.html":"Rellslardan osmonga | The Railway Age","collection.html":"Buyumlardagi tarix | The Railway Age"}
 };
 document.title=titleMap[lang][page]||titleMap.ru["index.html"];
 const search=$("#collectionSearch");if(search)search.placeholder=lang==="ru"?"Поиск по коллекции…":lang==="uz"?"Kolleksiyadan qidirish…":"Search collection…";
 if(selector){selector.value=lang;selector.setAttribute("aria-label",lang==="ru"?"Выбрать язык":lang==="uz"?"Tilni tanlash":"Select language");}
 renderTimeline();renderParts();updateDynamicLabels();
 document.body.classList.add("language-changing");
 window.setTimeout(()=>document.body.classList.remove("language-changing"),220);
 try{localStorage.setItem("railway-age-language",lang)}catch(error){}
}
if(selector)selector.addEventListener("change",()=>setLanguage(selector.value));
$$(".tabs button").forEach(button=>button.addEventListener("click",()=>{year=button.dataset.year;window.setTimeout(renderTimeline,160)}));
$$(".part-list button").forEach((button,i)=>button.addEventListener("click",()=>{partIndex=i;window.setTimeout(renderParts,80)}));
$("#modeBtn")?.addEventListener("click",()=>window.setTimeout(updateDynamicLabels,0));
$("#menuBtn")?.addEventListener("click",()=>window.setTimeout(updateDynamicLabels,0));
let start="ru";try{const saved=localStorage.getItem("railway-age-language");if(["ru","en","uz"].includes(saved))start=saved}catch(error){}
setLanguage(start);
})();