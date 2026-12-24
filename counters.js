// Lista de héroes (diciembre 2026)
const HEROES = {
  Tank: ["D.Mon","D.Va","Domina","Doomfist","Hazard","Junker Queen","Mauga","Orisa","Ramattra","Reinhardt","Roadhog","Sigma","Winston","Wrecking Ball","Zarya"],
  Damage: ["Anran","Ashe","Bastion","Cassidy","Echo","Emre","Freja","Genji","Hanzo","Hudson","Junkrat","Mei","Pharah","Reaper","Shion","Sierra","Sojourn","Soldier: 76","Symmetra","Torbjörn","Tracer","Vendetta","Venture","Widowmaker"],
  Support: ["Ana","Baptiste","Brigitte","Doctrine","Illari","Jetpack Cat","Juno","Kiriko","Lifeweaver","Lúcio","Mercy","Mizuki","Moira","Sombra","Wuyang","Zenyatta"]
};

// enemigo: héroes que le hacen counter.
// Es una base de partida: ajústenla según cómo juegan y los parches.
const COUNTERS = {
  "D.Va": ["Zarya","Mei","Symmetra"],
  "Doomfist": ["Orisa","Sombra","Ana"],
  "Mauga": ["Ana","Orisa","Reaper"],
  "Orisa": ["Zarya","Reaper","Zenyatta"],
  "Reinhardt": ["Ramattra","Pharah","Bastion"],
  "Roadhog": ["Ana","Reaper","Orisa"],
  "Sigma": ["Winston","Lúcio","Symmetra"],
  "Winston": ["Reaper","Roadhog","Brigitte"],
  "Wrecking Ball": ["Sombra","Cassidy","Ana"],
  "Zarya": ["Reinhardt","Bastion","Pharah"],
  "Ashe": ["Winston","D.Va","Genji"],
  "Bastion": ["Genji","Sigma","Ana"],
  "Cassidy": ["Sigma","Widowmaker","Ashe"],
  "Echo": ["Cassidy","Soldier: 76","Ashe"],
  "Genji": ["Winston","Moira","Symmetra"],
  "Hanzo": ["Winston","D.Va","Tracer"],
  "Junkrat": ["Pharah","Echo","D.Va"],
  "Mei": ["Pharah","Echo","Widowmaker"],
  "Pharah": ["Ashe","Cassidy","Soldier: 76"],
  "Reaper": ["Cassidy","Pharah","Ana"],
  "Symmetra": ["Pharah","Winston","Echo"],
  "Torbjörn": ["Pharah","Sigma","Echo"],
  "Tracer": ["Cassidy","Brigitte","Torbjörn"],
  "Widowmaker": ["Winston","D.Va","Sombra"],
  "Ana": ["Winston","Genji","Tracer"],
  "Mercy": ["Ashe","Widowmaker","Sombra"],
  "Zenyatta": ["Tracer","Genji","Winston"]
};
