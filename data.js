/* Данные кодов. Ключи: t/te — название (ru/en), d/de — описание,
   phone — номер для телефона, pc — команда ПК, ps — кнопки PlayStation, xbox — кнопки Xbox.
   onlyPhone — код есть только в телефоне, old — кода нет на PS3 и Xbox 360. */
var PLATFORMS = [
  { id: "ps", ru: "PlayStation", en: "PlayStation" },
  { id: "xbox", ru: "Xbox", en: "Xbox" },
  { id: "pc", ru: "ПК", en: "PC" },
  { id: "phone", ru: "Телефон", en: "Phone" }
];

var CATEGORIES = [
  { id: "persona", ru: "Персонаж", en: "Character" },
  { id: "items", ru: "Предметы", en: "Items" },
  { id: "transport", ru: "Транспорт", en: "Vehicles" },
  { id: "world", ru: "Мир", en: "World" }
];

var CHEATS = {
  persona: [
    {
      t: "Неуязвимость",
      te: "Invincibility",
      d: "Делает вас неуязвимым для всех повреждений на пять минут.",
      de: "Makes you immune to all damage for five minutes.",
      phone: "1-999-724-654-5537",
      pc: "PAINKILLER",
      ps: "→ ✕ → ← → R1 → ← ✕ △",
      xbox: "→ A → ← → RB → ← A Y"
    },
    {
      t: "Максимум здоровья и брони",
      te: "Max health and armour",
      d: "Полностью восстанавливает шкалы здоровья и брони.",
      de: "Fills your health and armour and repairs the car you sit in.",
      phone: "1-999-887-853",
      pc: "TURTLE",
      ps: "○ L1 △ R2 ✕ □ ○ → □ L1 L1 L1",
      xbox: "B LB Y RT A X B → X LB LB LB"
    },
    {
      t: "Супер прыжок",
      te: "Super jump",
      d: "Позволяет прыгать намного выше; удерживайте кнопку прыжка для еще более высокого прыжка.",
      de: "Lets you jump much higher. Hold jump to go higher still.",
      phone: "1-999-467-8648",
      pc: "HOPTOIT",
      ps: "← ← △ △ → → ← → □ R1 R2",
      xbox: "← ← Y Y → → ← → X RB RT"
    },
    {
      t: "Быстрый бег",
      te: "Fast run",
      d: "Увеличивает скорость спринта.",
      de: "Makes your character run and sprint faster.",
      phone: "1-999-228-2463",
      pc: "CATCHME",
      ps: "△ ← → → L2 L1 □",
      xbox: "Y ← → → LT LB X"
    },
    {
      t: "Быстрое плавание",
      te: "Fast swim",
      d: "Увеличивает скорость плавания.",
      de: "Makes your character swim faster.",
      phone: "1-999-468-44557",
      pc: "GOTGILLS",
      ps: "← ← L1 → → R2 ← L2 →",
      xbox: "← ← LB → → RT ← LT →"
    },
    {
      t: "Перезарядка специальной способности",
      te: "Recharge special ability",
      d: "Заполняет шкалу специальной способности вашего персонажа.",
      de: "Fills the special ability bar of your character.",
      phone: "1-999-769-3787",
      pc: "POWERUP",
      ps: "✕ ✕ □ R1 L1 ✕ → ← ✕",
      xbox: "A A X RB LB A → ← A"
    },
    {
      t: "Падение с неба",
      te: "Skyfall",
      d: "Сбрасывает вас с неба с большой высоты.",
      de: "Drops you from high in the sky with no parachute.",
      phone: "1-999-759-3255",
      pc: "SKYFALL",
      ps: "L1 L2 R1 R2 ← → ← → L1 L2 R1 R2 ← → ← →",
      xbox: "LB LT RB RT ← → ← → LB LT RB RT ← → ← →"
    },
    {
      t: "Режим пьяницы",
      te: "Drunk mode",
      d: "Мгновенно опьяняет вашего персонажа с размытым зрением и пошатыванием.",
      de: "Makes your character drunk, with blurred vision and unsteady steps.",
      phone: "1-999-547867",
      pc: "LIQUOR",
      ps: "△ → → ← → □ ○ ←",
      xbox: "Y → → ← → X B ←"
    },
    {
      t: "Повысить уровень розыска",
      te: "Raise wanted level",
      d: "Повышает ваш уровень розыска на одну звезду.",
      de: "Adds one wanted star.",
      phone: "1-999-384-48483",
      pc: "FUGITIVE",
      ps: "R1 R1 ○ R2 ← → ← → ← →",
      xbox: "RB RB B RT ← → ← → ← →"
    },
    {
      t: "Понизить уровень розыска",
      te: "Lower wanted level",
      d: "Понижает ваш уровень розыска на одну звезду.",
      de: "Removes one wanted star.",
      phone: "1-999-529-93787",
      pc: "LAWYERUP",
      ps: "R1 R1 ○ R2 → ← → ← → ←",
      xbox: "RB RB B RT → ← → ← → ←"
    },
    {
      t: "Лунная гравитация",
      te: "Moon gravity",
      d: "Уменьшает гравитацию, поэтому предметы и персонажи парят или падают медленно.",
      de: "Lowers gravity, so people and things float or fall slowly.",
      phone: "1-999-356-2837",
      pc: "FLOATER",
      ps: "← ← L1 R1 L1 → ← L1 ←",
      xbox: "← ← LB RB LB → ← LB ←"
    },
    {
      t: "Взрывные атаки в ближнем бою",
      te: "Explosive melee attacks",
      d: "Все атаки в ближнем бою вызывают взрывы при ударе.",
      de: "Your punches and kicks explode on contact.",
      phone: "1-999-468-42637",
      pc: "HOTHANDS",
      ps: "→ ← ✕ △ R1 ○ ○ ○ L2",
      xbox: "→ ← A Y RB B B B LT"
    },
    {
      t: "Бах-бах (Взрывные пули)",
      te: "Explosive ammo",
      d: "Каждая пуля вызывает взрыв при попадании.",
      de: "Every bullet explodes where it lands.",
      phone: "1-999-444-439",
      pc: "HIGHEX",
      ps: "→ □ ✕ ← R1 R2 ← → → L1 L1 L1",
      xbox: "→ X A ← RB RT ← → → LB LB LB"
    },
    {
      t: "Зажигательные пули",
      te: "Flaming bullets",
      d: "Пули поджигают врагов и воспламеняющиеся предметы при попадании.",
      de: "Bullets set people and objects on fire.",
      phone: "1-999-462-363-4279",
      pc: "INCENDIARY",
      ps: "L1 R1 □ R1 ← R2 R1 ← □ → L1 L1",
      xbox: "LB RB X RB ← RT RB ← X → LB LB"
    },
    {
      t: "Замедленное прицеливание",
      te: "Slow motion aim",
      d: "Активирует режим замедленного движения при прицеливании через прицел.",
      de: "Slows time while you aim down the sights.",
      phone: "1-999-332-3393",
      pc: "DEADEYE",
      ps: "□ L2 R1 △ ← □ L2 → ✕",
      xbox: "X LT RB Y ← X LT → A"
    },
    {
      t: "Черный телефон",
      te: "Black phone",
      d: "Делает телефон черным и вызывает небольшой взрыв рядом. Введите номер снова, чтобы вернуть телефон.",
      de: "Turns your phone black and sets off a small explosion above you. Dial again to undo.",
      phone: "1-999-367-3767",
      onlyPhone: true,
      old: true
    }
  ],

  items: [
    {
      t: "Дать оружие и боеприпасы",
      te: "All weapons and ammo",
      d: "Дает вам обрез, снайперскую винтовку, винтовку, ПП, пистолет, гранаты, РПГ и нож.",
      de: "Gives you a shotgun, sniper rifle, rifle, SMG, pistol, grenades, RPG and knife.",
      phone: "1-999-866-587",
      pc: "TOOLUP",
      ps: "△ R2 ← L1 ✕ → △ ↓ □ L1 L1 L1",
      xbox: "Y RT ← LB A → Y ↓ X LB LB LB"
    },
    {
      t: "Дать парашют",
      te: "Parachute",
      d: "Добавляет парашют в ваш инвентарь.",
      de: "Puts a parachute in your inventory.",
      phone: "1-999-759-3483",
      pc: "SKYDIVE",
      ps: "← → L1 L2 R1 R2 R2 ← ← → L1",
      xbox: "← → LB LT RB RT RT ← ← → LB"
    }
  ],

  transport: [
    {
      t: "Вызвать Buzzard",
      te: "Spawn Buzzard",
      d: "Вызывает вооруженный вертолет Buzzard.",
      de: "Spawns an armed Buzzard attack helicopter.",
      phone: "1-999-289-9633",
      pc: "BUZZOFF",
      ps: "○ ○ L1 ○ ○ ○ L1 L2 R1 △ ○ △",
      xbox: "B B LB B B B LB LT RB Y B Y"
    },
    {
      t: "Вызвать Comet",
      te: "Spawn Comet",
      d: "Вызывает спортивный автомобиль Comet.",
      de: "Spawns a Pfister Comet sports car.",
      phone: "1-999-266-38",
      pc: "COMET",
      ps: "R1 ○ R2 → L1 L2 ✕ ✕ □ R1",
      xbox: "RB B RT → LB LT A A X RB"
    },
    {
      t: "Вызвать Sanchez",
      te: "Spawn Sanchez",
      d: "Вызывает квадроцикл Maibatsu Sanchez.",
      de: "Spawns a Maibatsu Sanchez dirt bike.",
      phone: "1-999-633-7263",
      pc: "OFFROAD",
      ps: "○ ✕ L1 ○ ○ L1 ○ R1 R2 L2 L1 L1",
      xbox: "B A LB B B LB B RB RT LT LB LB"
    },
    {
      t: "Вызвать мусоровоз",
      te: "Spawn Trashmaster",
      d: "Вызывает большой грузовик для вывоза мусора.",
      de: "Spawns a Trashmaster garbage truck.",
      phone: "1-999-872-7433",
      pc: "TRASHED",
      ps: "○ R1 ○ R1 ← ← R1 L1 ○ →",
      xbox: "B RB B RB ← ← RB LB B →"
    },
    {
      t: "Вызвать лимузин",
      te: "Spawn Stretch limo",
      d: "Вызывает удлиненный лимузин.",
      de: "Spawns a Stretch limousine.",
      phone: "1-999-846-39663",
      pc: "VINEWOOD",
      ps: "R2 → L2 ← ← R1 L1 ○ →",
      xbox: "RT → LT ← ← RB LB B →"
    },
    {
      t: "Вызвать трюковой самолет",
      te: "Spawn Mallard stunt plane",
      d: "Вызывает ловкий трюковой самолет.",
      de: "Spawns a Mallard stunt plane.",
      phone: "1-999-2276-78676",
      pc: "BARNSTORM",
      ps: "○ → L1 L2 ← R1 L1 L1 ← ← ✕ △",
      xbox: "B → LB LT ← RB LB LB ← ← A Y"
    },
    {
      t: "Вызвать гольф-кар",
      te: "Spawn Caddy",
      d: "Вызывает гольф-кар Caddy.",
      de: "Spawns a Caddy golf cart.",
      phone: "1-999-465-3461",
      pc: "HOLEIN1",
      ps: "○ L1 ← R1 L2 ✕ R1 L1 ○ ✕",
      xbox: "B LB ← RB LT A RB LB B A"
    },
    {
      t: "Вызвать Rapid GT",
      te: "Spawn Rapid GT",
      d: "Вызывает спортивный автомобиль Dewbauchee Rapid GT.",
      de: "Spawns a Dewbauchee Rapid GT sports car.",
      phone: "1-999-727-4348",
      pc: "RAPIDGT",
      ps: "R2 R2 L1 ○ → L1 R1 → ← ○ R2",
      xbox: "RT RT LB B → LB RB → ← B RT"
    },
    {
      t: "Вызвать PCJ-600",
      te: "Spawn PCJ-600",
      d: "Вызывает спортивный мотоцикл PCJ-600.",
      de: "Spawns a PCJ-600 sports bike.",
      phone: "1-999-762-538",
      pc: "ROCKET",
      ps: "R1 → ← → R2 ← → □ → L2 L1 L1",
      xbox: "RB → ← → RT ← → X → LT LB LB"
    },
    {
      t: "Вызвать BMX",
      te: "Spawn BMX",
      d: "Вызывает велосипед BMX.",
      de: "Spawns a BMX bike.",
      phone: "1-999-226-348",
      pc: "BANDIT",
      ps: "← ← → → ← → □ ○ △ R1 R2",
      xbox: "← ← → → ← → X B Y RB RT"
    },
    {
      t: "Вызвать кукурузник Duster",
      te: "Spawn Duster",
      d: "Вызывает кукурузник Duster.",
      de: "Spawns a Duster crop duster plane.",
      phone: "1-999-359-77729",
      pc: "FLYSPRAY",
      ps: "→ ← R1 R1 R1 ← △ △ ✕ ○ L1 L1",
      xbox: "→ ← RB RB RB ← Y Y A B LB LB"
    },
    {
      t: "Вызвать гидросамолет Dodo",
      te: "Spawn Dodo seaplane",
      d: "Вызывает гидросамолет Dodo. Сначала пройдите случайное событие «Гидросамолет».",
      de: "Spawns a Dodo seaplane. First complete the Sea Plane random event.",
      phone: "1-999-398-4628",
      pc: "EXTINCT",
      ps: "□ R1 □ R1 ← ← R1 L1 □ →",
      xbox: "X RB X RB ← ← RB LB X →",
      onlyPhone: true,
      old: true
    },
    {
      t: "Вызвать Duke O'Death",
      te: "Spawn Duke O'Death",
      d: "Вызывает машину Duke O'Death. Сначала пройдите случайное событие «Дуэль».",
      de: "Spawns the Duke O'Death. First complete the Duel random event.",
      phone: "1-999-332-84227",
      pc: "DEATHCAR",
      ps: "△ R1 △ R1 → ← R1 L1 △ →",
      xbox: "Y RB Y RB → ← RB LB Y →",
      onlyPhone: true,
      old: true
    },
    {
      t: "Вызвать подлодку Kraken",
      te: "Spawn Kraken",
      d: "Вызывает подлодку Kraken. Сначала сфотографируйте всех 20 животных.",
      de: "Spawns the Kraken submarine. First photograph all 20 animals.",
      phone: "1-999-282-2537",
      pc: "BUBBLES",
      ps: "R2 ← L2 → → R1 L1 □ →",
      xbox: "RT ← LT → → RB LB X →",
      onlyPhone: true,
      old: true
    }
  ],

  world: [
    {
      t: "Сменить погоду",
      te: "Change weather",
      d: "Меняет погоду по кругу: ясно, облачно, дождь, гроза.",
      de: "Moves the weather on to the next type.",
      phone: "1-999-625-348-7246",
      pc: "MAKEITRAIN",
      ps: "R2 ✕ L1 L1 L2 L2 L2 □",
      xbox: "RT A LB LB LT LT LT X"
    },
    {
      t: "Замедление времени",
      te: "Slow motion",
      d: "Замедляет время. Введите код снова, чтобы ускорить его.",
      de: "Slows the game down. Enter it again to speed it up.",
      phone: "1-999-756-966",
      pc: "SLOWMO",
      ps: "△ ← → → □ R2 R1",
      xbox: "Y ← → → X RT RB"
    },
    {
      t: "Скользкие машины",
      te: "Slippery cars",
      d: "Машины теряют сцепление с дорогой и легче уходят в занос.",
      de: "Cars lose grip and slide as if the road were ice.",
      phone: "1-999-766-9329",
      pc: "SNOWDAY",
      ps: "△ R1 R1 ← R1 L1 R2 L1",
      xbox: "Y RB RB ← RB LB RT LB"
    },
    {
      t: "Режим режиссера",
      te: "Director Mode",
      d: "Включает режим режиссера: играйте за любого персонажа, пешехода или животное.",
      de: "Starts Director Mode: play as any character, pedestrian or animal.",
      phone: "1-999-578-25368",
      pc: "JRTALENT",
      onlyPhone: true,
      old: true
    }
  ]
};
