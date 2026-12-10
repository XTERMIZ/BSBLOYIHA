/* BMW Museum: extended 3D architecture, exhibition explorer, photo viewer and quiz. */
(async function () {
  "use strict";
  const $ = (selector, root) => (root || document).querySelector(selector);
  const $$ = (selector, root) => Array.from((root || document).querySelectorAll(selector));
  const language = () => ["en", "ru", "uz"].includes(document.documentElement.lang) ? document.documentElement.lang : "en";
  const canvas = $("#bmw3dCanvas");
  const stage = $("#bmw3dStage");
  const fallback = $("#bmw3dFallback");
  const status = $("#bmwBuildStatus");
  if (!canvas || !stage) return;

  const copy = {
    en: {
      ready: "MODEL READY · DRAG TO ROTATE", build: "PLAY BUILD ANIMATION", pause: "PAUSE ROTATION", resume: "RESUME ROTATION",
      floorNotes: ["Ground plaza and entrance approach.", "The first exhibition deck and the museum’s central route.", "A gallery level connected to the spiral ramp.", "Upper exhibition spaces and the glass rotunda.", "The top gallery and roof terrace."],
      stages: ["FOUNDATION", "CENTRAL ROTUNDA", "EXHIBITION HOUSES", "GLASS ENVELOPE", "SPIRAL RAMP", "MUSEUM COMPLETE"],
      houseNames: ["House of Design","House of the Company","House of Motorcycles","House of Technology","House of Motorsport","House of the Series","House of the Brand"],
      houseTexts: [
        "Follow the design process from first sketches and early ideas to the proportions, surfaces and details that define a BMW.",
        "Discover the people, milestones and decisions behind the company, from its origins to the present day.",
        "Explore the engineering and design of BMW motorcycles and the stories of two-wheeled mobility.",
        "See how engines, materials, electronics and new ideas have shaped the driving experience.",
        "Enter the world of competition, from early racing machines to modern performance engineering.",
        "Compare generations and see how the 3, 5 and 7 Series have changed across decades.",
        "Explore the relationship between BMW, its customers, visual identity and the culture around mobility."
      ],
      houseFacts: ["DESIGN · FORM · MATERIAL","PEOPLE · ORIGINS · HISTORY","TWO WHEELS · MOTORCYCLES","ENGINEERING · INNOVATION","RACING · PERFORMANCE","GENERATIONS · MODEL LINES","IDENTITY · CULTURE · COMMUNITY"],
      quizQuestionWord:"QUESTION", quizScoreWord:"SCORE", quizStart: "QUESTION 01 / 03", quizNext: "NEXT QUESTION", quizAgain: "PLAY AGAIN", quizDone: "ROUND COMPLETE",
      quizCorrect: "Correct. Nice work.", quizWrong: "Not quite. Read the note and try the next one.", quizResult: "Your result: {score} / 3",
      quizQuestions: [
        {q:"In which year did the BMW Museum first open?",o:["1966","1973","2008","2016"],a:1,e:"The BMW Museum opened on 18 May 1973."},
        {q:"What is the museum’s famous circular building often called?",o:["The Ring","The Bowl","The Cylinder","The Pavilion"],a:1,e:"The Rotunda is popularly known as the “Bowl”."},
        {q:"How many themed exhibition houses form the permanent exhibition?",o:["Three","Five","Seven","Ten"],a:2,e:"The permanent exhibition is organised through seven themed houses."},
        {q:"Which model began BMW’s car-production story in 1929?",o:["BMW 3/15 PS","BMW 328","BMW 2002","BMW 507"],a:0,e:"The BMW 3/15 PS was the first production car to wear the BMW emblem."},
        {q:"What connects the levels inside the Rotunda?",o:["A lift only","A central ramp","An outdoor bridge","A railway platform"],a:1,e:"A central ramp links the exhibition platforms inside the Rotunda."}
      ]
    },
    ru: {
      ready: "МОДЕЛЬ ГОТОВА · ПЕРЕТАСКИВАЙТЕ ДЛЯ ПОВОРОТА", build: "ЗАПУСТИТЬ СБОРКУ", pause: "ОСТАНОВИТЬ ВРАЩЕНИЕ", resume: "ВОЗОБНОВИТЬ ВРАЩЕНИЕ",
      floorNotes: ["Площадь перед музеем и главный вход.", "Первый выставочный уровень и центральный маршрут.", "Выставочная галерея, связанная со спиральным пандусом.", "Верхние выставочные пространства и стеклянная ротонда.", "Верхняя галерея и терраса на крыше."],
      stages: ["ОСНОВАНИЕ", "ЦЕНТРАЛЬНАЯ РОТОНДА", "ВЫСТАВОЧНЫЕ ЗАЛЫ", "СТЕКЛЯННЫЙ ФАСАД", "СПИРАЛЬНЫЙ ПАНДУС", "МУЗЕЙ ГОТОВ"],
      houseNames: ["Дом дизайна","Дом компании","Дом мотоциклов","Дом технологий","Дом автоспорта","Дом модельных серий","Дом бренда"],
      houseTexts: [
        "Проследите путь от первых эскизов и идей до пропорций, поверхностей и деталей, формирующих дизайн BMW.",
        "Познакомьтесь с людьми, важными событиями и решениями в истории компании — от истоков до наших дней.",
        "Изучите инженерные решения и дизайн мотоциклов BMW и историю двухколёсной мобильности.",
        "Узнайте, как двигатели, материалы, электроника и новые идеи меняли ощущения от вождения.",
        "Откройте мир соревнований: от ранних гоночных машин до современных спортивных технологий.",
        "Сравните поколения и проследите, как менялись серии 3, 5 и 7 на протяжении десятилетий.",
        "Изучите связь BMW с клиентами, визуальную идентичность марки и культуру мобильности."
      ],
      houseFacts: ["ДИЗАЙН · ФОРМА · МАТЕРИАЛЫ","ЛЮДИ · ИСТОКИ · ИСТОРИЯ","ДВА КОЛЕСА · МОТОЦИКЛЫ","ИНЖЕНЕРИЯ · ИННОВАЦИИ","ГОНКИ · ПРОИЗВОДИТЕЛЬНОСТЬ","ПОКОЛЕНИЯ · СЕРИИ","ИДЕНТИЧНОСТЬ · КУЛЬТУРА"],
      quizQuestionWord:"ВОПРОС", quizScoreWord:"СЧЁТ", quizStart: "ВОПРОС 01 / 03", quizNext: "СЛЕДУЮЩИЙ ВОПРОС", quizAgain: "ЕЩЁ РАУНД", quizDone: "РАУНД ЗАВЕРШЁН",
      quizCorrect: "Верно! Отличная работа.", quizWrong: "Не совсем. Прочитайте пояснение и переходите дальше.", quizResult: "Ваш результат: {score} / 3",
      quizQuestions: [
        {q:"В каком году впервые открылся музей BMW?",o:["1966","1973","2008","2016"],a:1,e:"Музей BMW открылся 18 мая 1973 года."},
        {q:"Как часто называют знаменитое круглое здание музея?",o:["Кольцо","Чаша","Цилиндр","Павильон"],a:1,e:"Ротонду часто называют «Чашей» (Bowl)."},
        {q:"Сколько тематических выставочных домов включает постоянная экспозиция?",o:["Три","Пять","Семь","Десять"],a:2,e:"Постоянная экспозиция организована в семи тематических домах."},
        {q:"Какая модель начала автомобильную историю BMW в 1929 году?",o:["BMW 3/15 PS","BMW 328","BMW 2002","BMW 507"],a:0,e:"BMW 3/15 PS стала первым серийным автомобилем с эмблемой BMW."},
        {q:"Что соединяет уровни внутри ротонды?",o:["Только лифт","Центральный пандус","Наружный мост","Железнодорожная платформа"],a:1,e:"Центральный пандус соединяет выставочные платформы внутри ротонды."}
      ]
    },
    uz: {
      ready: "MODEL TAYYOR · AYLANTIRISH UCHUN SUDRANG", build: "QURILISHNI BOSHLASH", pause: "AYLANISHNI TO‘XTATISH", resume: "AYLANISHNI DAVOM ETTIRISH",
      floorNotes: ["Muzey oldidagi maydon va asosiy kirish qismi.", "Birinchi ko‘rgazma qavati va markaziy yo‘nalish.", "Spiral yo‘lak bilan bog‘langan ko‘rgazma galereyasi.", "Yuqori ko‘rgazma maydonlari va shisha rotunda.", "Eng yuqori galereya va tom terrassasi."],
      stages: ["POYDEVOR", "MARKAZIY ROTUNDA", "KO‘RGAZMA ZALLARI", "SHISHA FASAD", "SPIRAL YO‘LAK", "MUZEY TAYYOR"],
      houseNames: ["Dizayn uyi","Kompaniya uyi","Mototsikllar uyi","Texnologiyalar uyi","Avtosport uyi","Model qatorlari uyi","Brend uyi"],
      houseTexts: [
        "Dastlabki eskiz va g‘oyalardan BMW dizaynini belgilovchi proporsiya, sirt va detallargacha bo‘lgan jarayonni kuzating.",
        "Kompaniyaning tashkil topishidan bugungi kungacha bo‘lgan tarixi, muhim voqealari va insonlari bilan tanishing.",
        "BMW mototsikllarining muhandisligi, dizayni va ikki g‘ildirakli harakatlanish tarixini o‘rganing.",
        "Dvigatellar, materiallar, elektronika va yangi g‘oyalar haydash tajribasini qanday o‘zgartirganini ko‘ring.",
        "Dastlabki poyga avtomobillaridan zamonaviy sport texnologiyalarigacha bo‘lgan musobaqalar olamiga kiring.",
        "Avlodlarni taqqoslang va 3, 5 hamda 7 Series qatorlari o‘n yilliklar davomida qanday o‘zgarganini kuzating.",
        "BMW, mijozlar, brendning vizual qiyofasi va harakatlanish madaniyati o‘rtasidagi bog‘liqlikni o‘rganing."
      ],
      houseFacts: ["DIZAYN · SHAKL · MATERIALLAR","INSONLAR · KELIB CHIQISH · TARIX","IKKI G‘ILDIRAK · MOTOTSIKL","MUHANDISLIK · INNOVATSIYA","POYGA · UNUMDORLIK","AVLODLAR · MODEL QATORLARI","O‘ZIGA XOSLIK · MADANIYAT"],
      quizQuestionWord:"SAVOL", quizScoreWord:"NATIJA", quizStart: "SAVOL 01 / 03", quizNext: "KEYINGI SAVOL", quizAgain: "QAYTA O‘YNASH", quizDone: "BOSQICH YAKUNLANDI",
      quizCorrect: "To‘g‘ri! Juda yaxshi.", quizWrong: "Bu javob to‘g‘ri emas. Izohni o‘qing va keyingisiga o‘ting.", quizResult: "Natijangiz: {score} / 3",
      quizQuestions: [
        {q:"BMW muzeyi ilk bor qaysi yilda ochilgan?",o:["1966","1973","2008","2016"],a:1,e:"BMW muzeyi 1973-yil 18-mayda ochilgan."},
        {q:"Muzeyning mashhur aylana binosi qanday nom bilan ataladi?",o:["Halqa","Kosacha (Bowl)","Silindr","Pavilon"],a:1,e:"Rotunda ko‘pincha “Bowl” — kosacha deb ataladi."},
        {q:"Doimiy ekspozitsiya nechta mavzuli ko‘rgazma uyidan tashkil topgan?",o:["Uchta","Beshta","Yettita","O‘nta"],a:2,e:"Doimiy ekspozitsiya yettita mavzuli uyga ajratilgan."},
        {q:"1929-yilda BMW avtomobil tarixini qaysi model boshlagan?",o:["BMW 3/15 PS","BMW 328","BMW 2002","BMW 507"],a:0,e:"BMW 3/15 PS BMW emblemasini taqqan ilk seriyali avtomobil edi."},
        {q:"Rotunda ichidagi qavatlarni nima bog‘laydi?",o:["Faqat lift","Markaziy spiral yo‘lak","Tashqi ko‘prik","Temiryo‘l platformasi"],a:1,e:"Markaziy yo‘lak rotunda ichidagi ko‘rgazma platformalarini bog‘laydi."}
      ]
    }
  };

  const words = () => copy[language()];

  const staticText = {
    en:{
      cameraLabel:"CAMERA · SELECT A VIEW",viewOverview:"OVERVIEW",viewRotunda:"ROTUNDA",viewEntrance:"ENTRANCE",
      sceneLabel:"SCENE OPTIONS",nightLabel:"NIGHT LIGHTING",explodedLabel:"EXPLODED VIEW",rampLabel:"SHOW SPIRAL RAMP",floorLabel:"EXPLORE AN EXHIBITION LEVEL",
      photoKicker:"THE ARCHIVE IN PICTURES",photoTitle:"Inside the<br/><em>museum world.</em>",photoLead:"A visual collection of exhibition spaces, motorsport heritage and newer electric design. Select any photograph to open the larger view.",
      photoTag1:"01 / MODEL HISTORY",photoCaption1:"Generations on display",photoTag2:"02 / ARCHITECTURE",photoCaption2:"The Bowl after dark",
      photoTag3:"03 / MOTORSPORT",photoCaption3:"A room for M legends",photoTag4:"04 / BMW CLASSIC",photoCaption4:"Racing heritage",
      photoTag5:"05 / NEUE KLASSE",photoCaption5:"Electric design, next chapter",
      explorerKicker:"EXPLORE THE EXHIBITION",explorerTitle:"Seven houses.<br/><em>Seven perspectives.</em>",explorerLead:"Choose a themed exhibition house to explore a different side of BMW history, from design and technology to motorsport and brand culture.",
      quizKicker:"THE CURATOR’S CHALLENGE",quizTitle:"How much do<br/><em>you remember?</em>",quizLead:"Take a quick three-question tour through the museum’s architecture and BMW history. Each round selects three questions from the archive.",quizTop:"BMW MUSEUM · QUICK QUIZ"
    },
    ru:{
      cameraLabel:"КАМЕРА · ВЫБЕРИТЕ РАКУРС",viewOverview:"ОБЩИЙ ВИД",viewRotunda:"РОТОНДА",viewEntrance:"ВХОД",
      sceneLabel:"ПАРАМЕТРЫ СЦЕНЫ",nightLabel:"НОЧНОЕ ОСВЕЩЕНИЕ",explodedLabel:"РАЗОБРАННЫЙ ВИД",rampLabel:"ПОКАЗАТЬ ПАНДУС",floorLabel:"ВЫБЕРИТЕ ВЫСТАВОЧНЫЙ УРОВЕНЬ",
      photoKicker:"МУЗЕЙ В ФОТОГРАФИЯХ",photoTitle:"Внутри<br/><em>мира BMW.</em>",photoLead:"Фотографии выставочных залов, гоночного наследия и нового электрического дизайна. Нажмите на снимок, чтобы открыть его крупнее.",
      photoTag1:"01 / ИСТОРИЯ МОДЕЛЕЙ",photoCaption1:"Поколения на выставке",photoTag2:"02 / АРХИТЕКТУРА",photoCaption2:"«Чаша» в ночном свете",
      photoTag3:"03 / АВТОСПОРТ",photoCaption3:"Зал легенд M",photoTag4:"04 / BMW CLASSIC",photoCaption4:"Гоночное наследие",
      photoTag5:"05 / NEUE KLASSE",photoCaption5:"Новая глава электрического дизайна",
      explorerKicker:"ИЗУЧИТЕ ЭКСПОЗИЦИЮ",explorerTitle:"Семь домов.<br/><em>Семь историй.</em>",explorerLead:"Выберите тематический выставочный дом и откройте другую сторону истории BMW: от дизайна и технологий до автоспорта и культуры бренда.",
      quizKicker:"ВЫЗОВ КУРАТОРА",quizTitle:"Что вы<br/><em>запомнили?</em>",quizLead:"Пройдите короткий тест из трёх вопросов об архитектуре музея и истории BMW. В каждом раунде случайно выбираются три вопроса.",quizTop:"МУЗЕЙ BMW · БЫСТРАЯ ВИКТОРИНА"
    },
    uz:{
      cameraLabel:"KAMERA · KO‘RINISHNI TANLANG",viewOverview:"UMUMIY KO‘RINISH",viewRotunda:"ROTUNDA",viewEntrance:"KIRISH",sceneLabel:"SAHNA SOZLAMALARI",
      nightLabel:"TUNGI YORITISH",explodedLabel:"QATLAMLARGA AJRATISH",rampLabel:"SPIRAL YO‘LAKNI KO‘RSATISH",floorLabel:"KO‘RGAZMA QAVATINI TANLANG",
      photoKicker:"FOTOSURATLARDA MUZEY",photoTitle:"BMW<br/><em>olamining ichida.</em>",photoLead:"Ko‘rgazma zallari, avtosport merosi va yangi elektr dizaynidan fototanlov. Kattaroq ko‘rish uchun suratni tanlang.",
      photoTag1:"01 / MODELLAR TARIXI",photoCaption1:"Ko‘rgazmadagi avlodlar",photoTag2:"02 / ME’MORCHILIK",photoCaption2:"Tungi yoritishdagi “Kosacha”",
      photoTag3:"03 / AVTOSPORT",photoCaption3:"M afsonalari zali",photoTag4:"04 / BMW CLASSIC",photoCaption4:"Poyga merosi",
      photoTag5:"05 / NEUE KLASSE",photoCaption5:"Elektr dizaynining yangi bosqichi",
      explorerKicker:"KO‘RGAZMANI O‘RGANING",explorerTitle:"Yetti uy.<br/><em>Yetti qarash.</em>",explorerLead:"Dizayn va texnologiyalardan avtosport hamda brend madaniyatigacha BMW tarixining turli yo‘nalishlarini ochish uchun mavzuli ko‘rgazma uyini tanlang.",
      quizKicker:"KURATOR SINOVI",quizTitle:"Nimalarni<br/><em>eslab qoldingiz?</em>",quizLead:"Muzey me’morchiligi va BMW tarixi bo‘yicha uchta savoldan iborat qisqa sinovdan o‘ting. Har bosqichda arxivdan uchta savol tanlanadi.",quizTop:"BMW MUZEYI · QISQA TEST"
    }
  };
  function paintExtraLabels(){
    const labels=staticText[language()];
    $("[data-bmw-extra]").forEach(el=>{
      const key=el.dataset.bmwExtra;
      if(labels[key]!==undefined)el.innerHTML=labels[key];
    });
  }
  try {
    const THREE = await import("https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js");
    const renderer = new THREE.WebGLRenderer({canvas:canvas,antialias:true,alpha:true,powerPreference:"high-performance"});
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;

    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0x071820);
    const camera = new THREE.PerspectiveCamera(34,1,.1,180);
    const target = new THREE.Vector3(0,5.2,0);
    let cameraDistance=35, yaw=.72, pitch=.36, drag=false, lastX=0, lastY=0, autoRotate=true;
    let building=true, buildStart=performance.now(), exploded=false, night=false, rampVisible=true;
    let cameraGoal=null;
    const root = new THREE.Group();
    scene.add(root);

    const ambient = new THREE.HemisphereLight(0xe7dfcb,0x1a2930,1.65);
    scene.add(ambient);
    const key = new THREE.DirectionalLight(0xffe5c1,2.6);
    key.position.set(20,27,13);scene.add(key);
    const fill = new THREE.DirectionalLight(0x80b7c0,1.2);
    fill.position.set(-18,13,-17);scene.add(fill);
    const plazaGlow = new THREE.PointLight(0xd9ad6e,0,26);
    plazaGlow.position.set(0,9,0);scene.add(plazaGlow);

    const mat = {
      stone:new THREE.MeshStandardMaterial({color:0xaaa18f,roughness:.72,metalness:.18}),
      darkStone:new THREE.MeshStandardMaterial({color:0x243b42,roughness:.56,metalness:.35}),
      ivory:new THREE.MeshStandardMaterial({color:0xe5d9c0,roughness:.48,metalness:.22}),
      brass:new THREE.MeshStandardMaterial({color:0xc6a16a,roughness:.3,metalness:.62}),
      glass:new THREE.MeshPhysicalMaterial({color:0x7baeb7,roughness:.19,metalness:.12,transparent:true,opacity:.25,side:THREE.DoubleSide,depthWrite:false}),
      glassDark:new THREE.MeshPhysicalMaterial({color:0x254e5a,roughness:.2,metalness:.2,transparent:true,opacity:.5,side:THREE.DoubleSide}),
      black:new THREE.MeshStandardMaterial({color:0x091116,roughness:.52,metalness:.38}),
      lit:new THREE.MeshStandardMaterial({color:0xf2c98d,emissive:0x8a5724,emissiveIntensity:.22,roughness:.4}),
      green:new THREE.MeshStandardMaterial({color:0x526c5b,roughness:.9}),
      blue:new THREE.MeshStandardMaterial({color:0x244c67,roughness:.48,metalness:.25})
    };
    const groups = {};
    ["base","rotunda","decks","ramp","wings","landscape"].forEach(name=>{groups[name]=new THREE.Group();root.add(groups[name]);});
    const addMesh=(group,geometry,material,x,y,z)=>{const mesh=new THREE.Mesh(geometry,material);mesh.position.set(x,y,z);group.add(mesh);return mesh;};
    const ring=(group,r,t,y,material)=>{const mesh=addMesh(group,new THREE.TorusGeometry(r,t,10,128),material,0,y,0);mesh.rotation.x=Math.PI/2;return mesh;};

    // Plaza and layered foundation.
    addMesh(groups.base,new THREE.CylinderGeometry(15.6,16,.34,112),mat.darkStone,0,.02,0);
    addMesh(groups.base,new THREE.CylinderGeometry(14.8,15.2,.16,112),mat.stone,0,.26,0);
    ring(groups.base,15.0,.09,.36,mat.brass);
    addMesh(groups.base,new THREE.CylinderGeometry(10.8,11.2,.62,112),mat.stone,0,.58,0);
    ring(groups.base,10.7,.1,.91,mat.brass);
    addMesh(groups.base,new THREE.CylinderGeometry(9.65,9.9,.32,112),mat.darkStone,0,1.03,0);

    // Central tower and five suspended exhibition decks.
    addMesh(groups.rotunda,new THREE.CylinderGeometry(1.75,2.15,10.7,64),mat.darkStone,0,5.8,0);
    addMesh(groups.rotunda,new THREE.CylinderGeometry(2.25,2.25,10.5,64,1,true),mat.glassDark,0,5.65,0);
    for(let i=0;i<5;i++){
      const y=1.45+i*1.82;
      const deckGroup=new THREE.Group();deckGroup.position.y=y;groups.decks.add(deckGroup);
      const deck=addMesh(deckGroup,new THREE.CylinderGeometry(9.45-i*.15,9.55-i*.15,.18,112),i%2?mat.ivory:mat.stone,0,0,0);
      const opening=addMesh(deckGroup,new THREE.CylinderGeometry(2.8,2.8,.25,64),mat.darkStone,0,.04,0);
      ring(deckGroup,9.25-i*.15,.075,.12,mat.brass);
      ring(deckGroup,3.05,.045,.14,mat.ivory);
      const glow=ring(deckGroup,8.95-i*.15,.075,.17,mat.lit);glow.visible=false;
      deckGroup.userData.floorGlow=glow;
      for(let j=0;j<28;j++){
        const a=j/28*Math.PI*2, r=8.75-i*.12;
        const pillar=addMesh(deckGroup,new THREE.CylinderGeometry(.045,.065,1.1,8),mat.ivory,Math.cos(a)*r,.63,Math.sin(a)*r);
        pillar.rotation.z=Math.sin(a)*.02;
      }
      for(let j=0;j<14;j++){
        const a=j/14*Math.PI*2,r=5.25;
        const post=addMesh(deckGroup,new THREE.CylinderGeometry(.025,.04,.48,6),mat.brass,Math.cos(a)*r,.28,Math.sin(a)*r);
      }
    }

    // Bowl-shaped outer profile, glass curtain wall, and architectural ribs.
    const bowlPoints=[
      new THREE.Vector2(6.7,3.0),new THREE.Vector2(7.25,3.45),new THREE.Vector2(8.3,4.1),
      new THREE.Vector2(9.35,5.0),new THREE.Vector2(9.7,5.8),new THREE.Vector2(9.5,6.45),
      new THREE.Vector2(9.0,6.8),new THREE.Vector2(8.25,6.9),new THREE.Vector2(7.55,6.6),
      new THREE.Vector2(7.2,6.05),new THREE.Vector2(7.0,5.15),new THREE.Vector2(6.7,3.0)
    ];
    const bowl=addMesh(groups.rotunda,new THREE.LatheGeometry(bowlPoints,128),mat.glass,0,0,0);
    bowl.material.side=THREE.DoubleSide;
    for(let i=0;i<6;i++){
      const y=3.25+i*.62, r=7.3+i*.43;
      ring(groups.rotunda,r,.065,.0+y, i%2?mat.brass:mat.ivory);
    }
    for(let i=0;i<56;i++){
      const a=i/56*Math.PI*2,r=8.75;
      const rib=addMesh(groups.rotunda,new THREE.BoxGeometry(.09,3.25,.11),mat.ivory,Math.sin(a)*r,5.0,Math.cos(a)*r);
      rib.rotation.y=a;
    }
    addMesh(groups.rotunda,new THREE.CylinderGeometry(9.55,8.1,.42,128),mat.darkStone,0,7.03,0);
    ring(groups.rotunda,9.5,.13,7.28,mat.brass);
    ring(groups.rotunda,6.2,.09,7.28,mat.brass);
    addMesh(groups.rotunda,new THREE.CylinderGeometry(6.18,6.18,.12,128),mat.darkStone,0,7.2,0);

    // Spiral ramp ribbon, guardrails and central stair core.
    const rampSteps=720, turns=2.85, rampTop=8.0, rampInner=3.15, rampOuter=6.55;
    const vertices=[],indices=[];
    for(let i=0;i<=rampSteps;i++){
      const t=i/rampSteps,a=t*turns*Math.PI*2,y=1.8+t*rampTop;
      vertices.push(Math.cos(a)*rampInner,y,Math.sin(a)*rampInner,Math.cos(a)*rampOuter,y,Math.sin(a)*rampOuter);
      if(i<rampSteps){const k=i*2;indices.push(k,k+1,k+2,k+1,k+3,k+2);}
    }
    const rampGeo=new THREE.BufferGeometry();
    rampGeo.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));
    rampGeo.setIndex(indices);rampGeo.computeVertexNormals();rampGeo.setDrawRange(0,0);
    const rampMat=new THREE.MeshStandardMaterial({color:0xc6a16a,metalness:.38,roughness:.42,side:THREE.DoubleSide});
    const rampMesh=new THREE.Mesh(rampGeo,rampMat);groups.ramp.add(rampMesh);
    const outerRailPoints=[],innerRailPoints=[];
    for(let i=0;i<=rampSteps;i++){
      const t=i/rampSteps,a=t*turns*Math.PI*2,y=1.8+t*rampTop;
      outerRailPoints.push(new THREE.Vector3(Math.cos(a)*(rampOuter+.07),y+.24,Math.sin(a)*(rampOuter+.07)));
      innerRailPoints.push(new THREE.Vector3(Math.cos(a)*(rampInner-.06),y+.18,Math.sin(a)*(rampInner-.06)));
    }
    const railA=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(outerRailPoints),rampSteps,.05,8,false),mat.brass);
    const railB=new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(innerRailPoints),rampSteps,.035,7,false),mat.ivory);
    groups.ramp.add(railA,railB);railA.visible=false;railB.visible=false;

    // Seven connected exhibition houses, with windows, roof lines and linking walkways.
    const wingNames=words().houseNames;
    for(let i=0;i<7;i++){
      const angle=(i/7)*Math.PI*2-.18;
      const x=Math.sin(angle)*12.1,z=Math.cos(angle)*12.1;
      const wing=new THREE.Group();wing.position.set(x,0,z);wing.rotation.y=angle;groups.wings.add(wing);
      addMesh(wing,new THREE.BoxGeometry(5.6,2.5,4.2),i%2?mat.darkStone:mat.stone,0,1.65,0);
      addMesh(wing,new THREE.BoxGeometry(5.82,.16,4.4),mat.brass,0,2.98,0);
      addMesh(wing,new THREE.BoxGeometry(5.35,.9,4.02),mat.glassDark,0,2.35,0);
      addMesh(wing,new THREE.BoxGeometry(5.98,.14,4.56),mat.ivory,0,.37,0);
      for(let j=0;j<6;j++){
        const wx=-2.25+j*.9;
        addMesh(wing,new THREE.BoxGeometry(.055,.88,.07),mat.ivory,wx,2.35,2.04);
      }
      const bridge=addMesh(wing,new THREE.BoxGeometry(3.2,.16,1.25),mat.brass,0,.95,-3.0);
      bridge.rotation.y=0;
      const windowGlow=addMesh(wing,new THREE.BoxGeometry(4.8,.055,.035),mat.lit,0,1.95,2.14);
      windowGlow.userData.light=true;
      wing.userData.houseIndex=i;
    }

    // Roof crown and museum sign.
    addMesh(groups.rotunda,new THREE.CylinderGeometry(6.15,6.25,.2,112),mat.ivory,0,7.65,0);
    ring(groups.rotunda,5.85,.09,7.78,mat.brass);
    const signCanvas=document.createElement("canvas");signCanvas.width=1024;signCanvas.height=256;
    const ctx=signCanvas.getContext("2d");
    ctx.fillStyle="#102a33";ctx.fillRect(0,0,1024,256);
    ctx.strokeStyle="#c6a16a";ctx.lineWidth=5;ctx.strokeRect(22,22,980,212);
    ctx.fillStyle="#ead9b8";ctx.font="54px Georgia";ctx.textAlign="center";ctx.fillText("THE BMW MUSEUM",512,116);
    ctx.fillStyle="#c6a16a";ctx.font="22px Arial";ctx.letterSpacing="9px";ctx.fillText("A CONCEPTUAL ARCHITECTURAL STUDY",512,167);
    const signTexture=new THREE.CanvasTexture(signCanvas);signTexture.colorSpace=THREE.SRGBColorSpace;
    const sign=addMesh(groups.rotunda,new THREE.PlaneGeometry(8.5,2.0),new THREE.MeshBasicMaterial({map:signTexture,transparent:true,side:THREE.DoubleSide}),0,4.6,9.3);
    sign.rotation.y=Math.PI;

    // Small display cars in the plaza establish scale.
    function makeCar(x,z,color,angle){
      const car=new THREE.Group();car.position.set(x,.58,z);car.rotation.y=angle||0;groups.landscape.add(car);
      const bodyMat=new THREE.MeshStandardMaterial({color:color,metalness:.45,roughness:.32});
      addMesh(car,new THREE.BoxGeometry(2.3,.62,1.03),bodyMat,0,.42,0);
      addMesh(car,new THREE.BoxGeometry(1.15,.53,.88),mat.glassDark,0,.98,-.06);
      addMesh(car,new THREE.BoxGeometry(2.05,.12,1.04),mat.darkStone,0,.17,0);
      for(const sx of [-.78,.78])for(const sz of [-.56,.56]){
        const wheel=addMesh(car,new THREE.CylinderGeometry(.28,.28,.18,18),mat.black,sx,.26,sz);
        wheel.rotation.z=Math.PI/2;
      }
      for(const sz of [-.525,.525]){
        addMesh(car,new THREE.BoxGeometry(.32,.12,.025),mat.lit, .86,.5,sz);
      }
      return car;
    }
    makeCar(-12.1,.8,0x8d342d,.35);makeCar(12.3,1.2,0xd9d0bb,-.42);makeCar(-13,-3.4,0x244b67,.25);
    makeCar(12.7,-3.2,0xaaa18f,-.25);

    // Plaza trees, low planting beds and slim light columns.
    for(let i=0;i<18;i++){
      const a=i/18*Math.PI*2,r=17.1+(i%2)*.45,x=Math.cos(a)*r,z=Math.sin(a)*r;
      const tree=new THREE.Group();tree.position.set(x,0,z);groups.landscape.add(tree);
      addMesh(tree,new THREE.CylinderGeometry(.11,.16,1.2,7),mat.brass,0,.6,0);
      addMesh(tree,new THREE.IcosahedronGeometry(.72,1),mat.green,0,1.55,0);
      addMesh(tree,new THREE.IcosahedronGeometry(.46,1),mat.green,.12,2.05,.04);
      addMesh(tree,new THREE.CylinderGeometry(.48,.54,.12,24),mat.darkStone,0,.08,0);
    }
    const lampMat=new THREE.MeshStandardMaterial({color:0xe3c38e,emissive:0x91652c,emissiveIntensity:.15});
    for(let i=0;i<12;i++){
      const a=i/12*Math.PI*2,r=13.6,x=Math.cos(a)*r,z=Math.sin(a)*r;
      addMesh(groups.landscape,new THREE.CylinderGeometry(.035,.05,2.35,8),mat.ivory,x,1.17,z);
      addMesh(groups.landscape,new THREE.SphereGeometry(.13,10,8),lampMat,x,2.38,z);
    }

    const floorGroups=groups.decks.children;
    let chosenFloor=0;
    function selectFloor(index){
      chosenFloor=Math.max(0,Math.min(4,index));
      floorGroups.forEach((g,i)=>{if(g.userData.floorGlow)g.userData.floorGlow.visible=i===chosenFloor;});
      $$(".bmw-floor-buttons button").forEach(b=>b.classList.toggle("active",Number(b.dataset.floor)===chosenFloor));
      const note=$("#bmwFloorNote");if(note)note.textContent=words().floorNotes[chosenFloor];
      target.y=2.3+chosenFloor*1.2;
      cameraGoal={yaw:yaw,pitch:Math.max(.15,pitch),distance:Math.max(26,cameraDistance),target:target.clone()};
    }
    function updateCamera(){
      camera.position.set(target.x+Math.sin(yaw)*cameraDistance,target.y+Math.sin(pitch)*cameraDistance*.75,target.z+Math.cos(yaw)*cameraDistance);
      camera.lookAt(target);
    }
    function preset(name){
      const presets={
        overview:{yaw:.72,pitch:.34,distance:35,target:new THREE.Vector3(0,5.2,0)},
        bowl:{yaw:.18,pitch:.18,distance:24,target:new THREE.Vector3(0,6.1,0)},
        entrance:{yaw:Math.PI,pitch:.12,distance:27,target:new THREE.Vector3(0,2.3,0)}
      };
      const p=presets[name]||presets.overview;
      cameraGoal={yaw:p.yaw,pitch:p.pitch,distance:p.distance,target:p.target.clone()};
      $$(".bmw-view-buttons button").forEach(b=>b.classList.toggle("active",b.dataset.view===name));
    }
    const buildParts=[
      {group:groups.base,start:0,duration:850},
      {group:groups.rotunda,start:500,duration:1700},
      {group:groups.decks,start:950,duration:1400},
      {group:groups.wings,start:2100,duration:1250},
      {group:groups.ramp,start:2500,duration:1700},
      {group:groups.landscape,start:3400,duration:1100}
    ];
    const ease=t=>1-Math.pow(1-Math.max(0,Math.min(1,t)),3);
    function setBuild(p){
      const ms=p*4800;
      buildParts.forEach(part=>{
        const q=ease((ms-part.start)/part.duration);
        part.group.scale.setScalar(Math.max(.001,q));
      });
      const rp=ease((ms-2450)/1700);
      rampGeo.setDrawRange(0,Math.floor(indices.length*rp));
      railA.visible=rp>.98&&rampVisible;railB.visible=rp>.98&&rampVisible;
      if(status){const ix=p>.96?5:p>.76?4:p>.42?3:p>.23?2:p>.08?1:0;status.textContent=words().stages[ix]+" · "+Math.round(p*100)+"%";}
    }
    function replayBuild(){
      building=true;buildStart=performance.now();setBuild(0);
      if(reduced){building=false;setBuild(1);}
    }
    const reduced=window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if(reduced){autoRotate=false;building=false;setBuild(1);}else setBuild(0);
    if(status)status.textContent=words().ready;
    updateCamera();

    const resize=()=>{
      const w=Math.max(1,stage.clientWidth),h=Math.max(1,stage.clientHeight);
      renderer.setSize(w,h,false);camera.aspect=w/h;camera.updateProjectionMatrix();
    };
    const resizeObserver=new ResizeObserver(resize);resizeObserver.observe(stage);resize();

    canvas.addEventListener("pointerdown",e=>{drag=true;lastX=e.clientX;lastY=e.clientY;canvas.setPointerCapture(e.pointerId);});
    canvas.addEventListener("pointermove",e=>{
      if(!drag)return;
      const dx=e.clientX-lastX,dy=e.clientY-lastY;lastX=e.clientX;lastY=e.clientY;
      yaw+=dx*.007;pitch=Math.max(-.12,Math.min(.8,pitch+dy*.004));
      cameraGoal=null;updateCamera();
    });
    ["pointerup","pointercancel","lostpointercapture"].forEach(name=>canvas.addEventListener(name,()=>{drag=false;}));
    canvas.addEventListener("wheel",e=>{e.preventDefault();cameraDistance=Math.max(19,Math.min(58,cameraDistance+e.deltaY*.025));cameraGoal=null;updateCamera();},{passive:false});

    $("#bmwBuildBtn")?.addEventListener("click",replayBuild);
    $("#bmwAutoBtn")?.addEventListener("click",()=>{
      autoRotate=!autoRotate;
      const b=$("#bmwAutoBtn span");if(b)b.textContent=autoRotate?words().pause:words().resume;
      const icon=$("#bmwAutoBtn b");if(icon)icon.textContent=autoRotate?"Ⅱ":"▶";
    });
    $("#bmwResetBtn")?.addEventListener("click",()=>{cameraDistance=35;yaw=.72;pitch=.36;target.set(0,5.2,0);cameraGoal=null;preset("overview");});
    $$(".bmw-view-buttons button").forEach(b=>b.addEventListener("click",()=>preset(b.dataset.view)));
    $$(".bmw-floor-buttons button").forEach(b=>b.addEventListener("click",()=>selectFloor(Number(b.dataset.floor))));
    $("#bmwNightToggle")?.addEventListener("change",e=>{
      night=e.target.checked;
      scene.background.set(night?0x040d15:0x071820);
      ambient.intensity=night?0.72:1.65;key.intensity=night?0.65:2.6;fill.intensity=night?1.55:1.2;plazaGlow.intensity=night?3.4:0;
      mat.lit.emissiveIntensity=night?1.65:.22;
    });
    $("#bmwExplodedToggle")?.addEventListener("change",e=>{
      exploded=e.target.checked;
      const offsets={base:0,rotunda:exploded?2.2:0,decks:exploded?3.8:0,wings:exploded?5.7:0,ramp:exploded?7.5:0,landscape:0};
      Object.keys(offsets).forEach(k=>{groups[k].position.y=offsets[k];});
    });
    $("#bmwRampToggle")?.addEventListener("change",e=>{
      rampVisible=e.target.checked;rampMesh.visible=rampVisible;railA.visible=rampVisible&&(!building);railB.visible=rampVisible&&(!building);
    });
    selectFloor(0);

    function frame(now){
      requestAnimationFrame(frame);
      if(building){
        const p=Math.min(1,(now-buildStart)/4800);setBuild(p);if(p>=1)building=false;
      }
      if(cameraGoal){
        yaw+=((cameraGoal.yaw-yaw)*.055);pitch+=(cameraGoal.pitch-pitch)*.055;cameraDistance+=(cameraGoal.distance-cameraDistance)*.055;
        target.lerp(cameraGoal.target,.055);
        if(Math.abs(cameraGoal.distance-cameraDistance)<.02)cameraGoal=null;
      }
      if(autoRotate&&!drag&&!reduced&&!cameraGoal)yaw+=.0009;
      updateCamera();
      renderer.render(scene,camera);
    }
    requestAnimationFrame(frame);
  } catch (error) {
    canvas.hidden=true;
    if(fallback)fallback.hidden=false;
    if(status)status.textContent="STATIC PREVIEW · 3D UNAVAILABLE";
    console.warn("BMW 3D scene could not start:",error);
  }

  // House explorer with language-aware content.
  let activeHouse=0;
  function paintHouses(){
    const t=words();
    $(".bmw-house-tabs button").forEach((button,i)=>{
      button.classList.toggle("active",i===activeHouse);
      button.setAttribute("aria-selected",String(i===activeHouse));
      const number=String(i+1).padStart(2,"0");
      const marker=document.createElement("span");marker.textContent=number;
      button.replaceChildren(marker,document.createTextNode(" "+t.houseNames[i].toUpperCase()));
    });
    const number=$("#bmwHouseNumber"),title=$("#bmwHouseTitle"),body=$("#bmwHouseText"),fact=$("#bmwHouseFact");
    if(number)number.textContent="EXHIBITION HOUSE / 0"+(activeHouse+1);
    if(title)title.textContent=t.houseNames[activeHouse];
    if(body)body.textContent=t.houseTexts[activeHouse];
    if(fact)fact.textContent=t.houseFacts[activeHouse];
  }
  $$(".bmw-house-tabs button").forEach(b=>b.addEventListener("click",()=>{activeHouse=Number(b.dataset.house);paintHouses();}));
  paintHouses();

  // A short, restartable three-question museum quiz.
  let quizRound=[0,1,2],quizStep=0,quizScore=0,answered=false;
  const quizOptions=$("#bmwQuizOptions"),quizQuestion=$("#bmwQuizQuestion"),quizFeedback=$("#bmwQuizFeedback");
  const quizProgress=$("#bmwQuizProgress"),quizStepLabel=$("#bmwQuizStep"),quizScoreLabel=$("#bmwQuizScore"),quizNext=$("#bmwQuizNext");
  function renderQuiz(){
    const t=words(),done=quizStep>=quizRound.length;
    if(done){
      if(quizStepLabel)quizStepLabel.textContent=t.quizDone;
      if(quizQuestion)quizQuestion.textContent=t.quizResult.replace("{score}",String(quizScore));
      if(quizOptions)quizOptions.replaceChildren();
      if(quizFeedback)quizFeedback.textContent=quizScore===3?t.quizCorrect:"";
      if(quizProgress)quizProgress.style.width="100%";
      if(quizScoreLabel)quizScoreLabel.textContent=t.quizResult.replace("{score}",String(quizScore));
      if(quizNext){quizNext.disabled=false;quizNext.textContent=t.quizAgain;}
      return;
    }
    const q=t.quizQuestions[quizRound[quizStep]];
    if(quizStepLabel)quizStepLabel.textContent=t.quizQuestionWord+" "+(String(quizStep+1).padStart(2,"0"))+" / 03";
    if(quizQuestion)quizQuestion.textContent=q.q;
    if(quizOptions){
      quizOptions.replaceChildren();
      q.o.forEach((option,index)=>{
        const button=document.createElement("button");button.type="button";button.textContent=option;
        button.addEventListener("click",()=>{
          if(answered)return;answered=true;
          const correct=index===q.a;if(correct)quizScore++;
          Array.from(quizOptions.children).forEach((child,i)=>{
            child.disabled=true;
            if(i===q.a)child.classList.add("correct");
            else if(i===index)child.classList.add("incorrect");
          });
          if(quizFeedback)quizFeedback.textContent=(correct?t.quizCorrect:t.quizWrong)+" "+q.e;
          if(quizNext)quizNext.disabled=false;
          if(quizScoreLabel)quizScoreLabel.textContent=t.quizScoreWord+" "+quizScore+" / "+(quizStep+1);
        });
        quizOptions.appendChild(button);
      });
    }
    if(quizFeedback)quizFeedback.textContent="";
    if(quizProgress)quizProgress.style.width=(quizStep/3*100)+"%";
    if(quizScoreLabel)quizScoreLabel.textContent=t.quizScoreWord+" "+quizScore+" / 3";
    if(quizNext){quizNext.disabled=true;quizNext.textContent=t.quizNext;}
  }
  function newQuiz(){
    quizRound=[0,1,2,3,4].sort(()=>Math.random()-.5).slice(0,3);
    quizStep=0;quizScore=0;answered=false;renderQuiz();
  }
  quizNext?.addEventListener("click",()=>{
    if(quizStep>=quizRound.length){newQuiz();return;}
    if(!answered)return;
    quizStep++;answered=false;renderQuiz();
  });
  newQuiz();

  // Photo lightbox and graceful image fallbacks.
  const dialog=$("#bmwPhotoDialog"),dialogImage=$("#bmwDialogImage"),dialogCaption=$("#bmwDialogCaption");
  $$(".bmw-photo-open").forEach(button=>button.addEventListener("click",()=>{
    const img=$("img",button.closest(".bmw-photo-card"));
    if(!img||!dialog)return;
    if(dialogImage){dialogImage.src=img.currentSrc||img.src;dialogImage.alt=img.alt;}
    if(dialogCaption)dialogCaption.textContent=img.alt;
    if(typeof dialog.showModal==="function")dialog.showModal();else dialog.setAttribute("open","");
  }));
  $("#bmwDialogClose")?.addEventListener("click",()=>{if(dialog?.close)dialog.close();else dialog?.removeAttribute("open");});
  dialog?.addEventListener("click",e=>{if(e.target===dialog)dialog.close();});
  $$(".bmw-photo-card img").forEach(img=>img.addEventListener("error",()=>{
    img.style.opacity=".08";
    const fig=img.closest("figure");if(fig){const caption=$("figcaption",fig);if(caption)caption.insertAdjacentText("beforeend"," · IMAGE SOURCE UNAVAILABLE");}
  },{once:true}));

  // Update the new widget labels when the shared language selector changes.
  document.addEventListener("change",e=>{
    if(e.target&&e.target.id==="languageSelect"){
      setTimeout(()=>{paintExtraLabels();paintHouses();renderQuiz();const b=$("#bmwAutoBtn span");if(b)b.textContent=autoRotate?words().pause:words().resume;},0);
    }
  });
})();