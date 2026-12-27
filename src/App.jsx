import React, { useState, useEffect, useRef } from 'react';
import html2canvas from 'html2canvas';
import { initializeApp } from 'firebase/app';
import { getFirestore, collection, addDoc, deleteDoc, doc, setDoc, onSnapshot } from 'firebase/firestore';

// BASE DE DATOS DE JUGADORES FC 27 - LIGA MX
const PLANTILLAS_LIGAMX = {
  "América": ["Luis Malagón", "Fernando Tapia", "Rodolfo Cota", "César Lugo", "Santiago Múñoz", "Santiago Ramos", "Israel Reyes", "Ramón Juárez", "Miguel Vázquez", "Franco Rossano", "Cristian Borja", "Dagoberto Espinoza", "Kevin Álvarez", "Emilio Lara", "Alan Cervantes", "Ricardo Cariño", "Ivan de la Cruz", "Erick Sánchez", "Carlos Álvarez", "Richard Sánchez", "Diego Valdés", "Brian Rodríguez", "Óscar Perea", "Javairo Dilrosun", "Zinedine González", "Alejandro Zendejas", "Henry Martín", "Miguel Borja"],
  "Cruz Azul": ["Kevin Mier", "Andrés Gudiño", "Ricardo Rodríguez", "Emmanuel Ochoa", "Willer Ditta", "Jesús Orozco Chiquete", "Alán Montes", "Gonzalo Piovi", "Raymundo Rubio", "Omar Campos", "Ralph Orquin", "Alan Mozo", "Erik Lira", "Amaury García", "Cristian Jiménez", "Jeremy Márquez", "Carlos Rodríguez", "Agustín Palavecino", "José Paradela", "Luka Romero", "Andrés Montaño", "Fernando Sámano", "Carlos Rotondi", "Amaury Morales", "Rogelio González", "Nicolás Ibáñez", "Christian Ebere", "Gabriel Fernández", "Jean Cabral", "Mateo Levy", "Bryan Gamboa"],
  "Chivas": ["Raúl Rangel", "Óscar Whalley", "Sebastián Liceaga", "Diego Campillo", "José Castillo", "Daniel Aguirre", "Luis Gabriel Rey", "Miguel Tapias", "Bryan González", "Richard Ledezma", "Miguel Gómez", "Omar Govea", "Fernando González", "Luis Romo", "Santiago Sandoval", "Efraín Álvarez", "Brian Gutiérrez", "Jordan Carrillo", "Kevin Castañeda", "Jonathan Pérez", "Roberto Alvarado", "Hugo Camberos", "Ricardo Marín", "Ángel Sepúlveda", "Hormigol"],
  "Toluca": ["Hugo González", "Luis García", "Ronaldo Beltrán", "David Skrem", "Federico Pereira", "Bruno Méndez", "Everardo López", "Luan", "Antonio Briseño", "Brian García", "Jesús Gallardo", "Santiago Simón", "Diego Barbosa", "Franco Romero", "Fernando Arce", "Marcel Ruiz", "Erick Gutiérrez", "Nicolás Castro", "Víctor Guzmán", "Alexis Vega", "Pável Pérez", "Helinho", "Jesús Angulo", "Federico Viñas", "Paulinho", "Iván López", "Jorge Díaz Price", "Oswaldo Virgen"],
  "Tigres": ["Nahuel Guzmán", "Felipe Rodríguez", "Antonio Carrera", "Joaquim", "Alan Franco", "Jesús Angulo", "Rafael Guerrero", "Marco Farfán", "Osvaldo Rodríguez", "Francisco Reyes", "Fernando Ordóñez", "Jesús Garza", "Vladimir Loroña", "Rômulo", "César Araújo", "Henrique Simeoae", "Fernando Gorriarán", "Juan Pablo Vigón", "Juan Brunetta", "Marcelo Flores", "Emiliano Gómez", "Diego Sánchez", "Mauro Lainez", "Jaidyn Contreras", "Diego Lainez", "Ozziel Herrera", "Rodrigo Aguirre", "Ricardo Monreal", "Guillermo Martínez"],
  "Monterrey": ["Luis Cárdenas", "Esteban Andrada", "César Ramos", "Víctor Guzmán", "Carlos Salcedo", "César Bustos", "Gerardo Arteaga", "Alonso Aceves", "Luis Reyes", "Ricardo Chávez", "Érick Aguirre", "Stefan Medina", "Javier Casillas", "Fidel Ambriz", "César Garza", "Jorge Rodríguez", "Orbelín Pineda", "Iker Fimbres", "Óliver Torres", "Sebastián Rodríguez", "Paxon Ruffin", "Lucas Ocampos", "Luca Orellano", "Jesús Corona", "Hugo Cuypers", "Diego Rossi", "Roberto de la Rosa", "Uros Djurdjevic"],
  "Tijuana": ["Antonio Rodríguez", "Salim Hernández", "Alejandro Gómez", "Jackson Porozo", "Unai Bilbao", "Alan Vega", "Pablo Ortiz", "Rafael Fernández", "Aarón Mejía", "Iván Tona", "Ángel Zapata", "Frank Boya", "Ignacio Rivero", "Ramiro Árciga", "Gilberto Mora", "Aldahir Pérez", "Yael Padilla", "Adonis Preciado", "Francisco González", "Diego Abreu", "Mourad El Ghezouani", "Shamar Nicholson", "Elias Manoel"],
  "Pumas": ["Keylor Navas", "Pablo Lara", "Miguel Paul", "Nathan Silva", "Rubén Duarte", "Ángel Azuaje", "Tony Leone", "Álvaro Angulo", "Cristian Calderón", "Rodrigo López", "Pablo Bennevendo", "Jesús Rivas", "Pablo Monroy", "Santiago Trigos", "Pedro Vite", "Adalberto Carrasquilla", "Víctor Arteaga", "Sebastián Córdova", "Israel Luna", "Ángel Rico", "César Huerta", "Luciano Herrera", "Uriel Antuna", "Alan Medina", "Robert Morales", "Jariel", "José Juan Macías", "Santiago López", "Juninho Vieira"],
  "Atlas": ["Camilo Vargas", "Antonio Sánchez", "Juan José Purata", "Adonis Frías", "Gaddi Aguirre", "Manuel Capasso", "Adrián Mora", "Rivaldo Lozano", "Jorge Rodríguez", "Milton Valenzuela", "Jorge Sánchez", "Víctor Ríos", "Paulo Ramírez", "Édgar Zaldívar", "Aldo Rocha", "Elías Montiel", "Luis Esteves", "Arturo González", "Kevin Zenón", "Sergio Hernández", "Duk", "Luis Gamboa", "Florián Monzón", "Ryan Mmaee"],
  "León": ["Óscar García", "Julio González", "Jhohan Romaña", "Valentín Gauthier", "Juan Guevara", "Sebastián Vegas", "Paul Bellón", "Salvador Reyes", "Abraham Villegas", "Iván Moreno", "Bryan Colula", "David Ramírez", "Rodrigo Echeverría", "José Rodríguez", "Sebastián Fierro", "Fernando Beltrán", "Ángel Estrada", "Luis Valadez", "Ismael Díaz", "Daniel Arcila", "Juan Domínguez", "Edgar Guerra", "Jordi Cortizo", "Diber Cambindo", "Alfonso Alvarado", "Santiago Londoño"],
  "Atlante": ["Jordan García", "Óscar Jiménez", "Roberto Barragán", "Aarón Quirós", "Diego Magaña", "Luis Sánchez", "Nico Carrera", "Eduardo Tercero", "Cristóbal Alfaro", "Walter Clar", "Armando Escobar", "Ari Contreras", "Walter Portales", "Hardy Meza", "Eugenio Pizzuto", "Martín Fernández", "Leonardo Mejía", "Jhojan Julio", "Maximiliano García", "Javier Ibarra", "Octavio Vázquez", "Christian Bermúdez", "Martín Sarrafiore", "Luis Calzadilla", "Edgar Jiménez", "Daniel González", "Gilberto Adame", "Luis Puente", "Jairón Charcopa", "Joaquín Moxica"],
  "Puebla": ["Daniel Gutiérrez", "Jesús Rodríguez", "Facundo Almada", "Eduardo Navarro", "José Pachuca", "Juan Pablo Vargas", "Ángel Leyva", "Fernando Monárrez", "Jair Díaz", "Óscar Villa", "Iker Moreno", "Alberto Herrera", "Alonso Ramírez", "Lucas Camilo", "Eduardo Armenta", "Sergio Sanabria", "Mathías Tomás", "Omar Moreno", "Carlos Baltazar", "Alejandro Organista", "Raúl Castillo", "Heriberto Jurado", "Kevin Velasco", "Brayan Garnica", "Eduardo Mustre", "Ignacio Maestro Puch", "Luifer Hernández"],
  "Querétaro": ["José Hernández", "Guillermo Allison", "Lucas Abascia", "Diego Reyes", "Carlos Villanueva", "Paulo Victor", "Daniel Parra", "Bayron Duarte", "Sergio García Brothers", "Santiago Homenchenko", "Bernardo Parra", "Carlo García", "Érik Dueñas", "Álex Alcalá", "Muno Martínez", "Jesús Arellano", "Juan Robles", "Denilson Muñoz", "Enzo Giménez", "Iker Benito", "Waldo Madrid", "Alí Ávila", "Mateo Coronel", "Eduardo Pérez"],
  "Pachuca": ["Carlos Moreno", "José Eulogio", "Sergio Barreto", "Jorge Berlanga", "Eduardo Bauermann", "Pedro Budib", "Francisco Venegas", "Mauricio Isais", "Carlos Sánchez", "Sebastián Santos", "Christian Rivera", "Lenin Rodríguez", "Alán Bautista", "Andrés Arroyo", "Rodolfo Pizarro", "Oussama Idrissi", "Kenedy", "Alexéi Domínguez", "Nicolás Vallejo", "Adrián Alcaraz", "Illian Hernández", "Salomón Rondón"],
  "Atlético de San Luis": ["Andrés Sánchez", "César López", "Gibrán Lajud", "Eduardo Águila", "Robson Bambu", "Miguel García", "Benjamín Galindo", "Juanpe", "Lucas Esteves", "Aldo Cruz", "Román Torres", "Johan Caicedo", "Roberto Meraz", "Sébastien Salles-Lamonge", "Óscar Macías", "Sebastián Pérez Bouquet", "David Rodríguez", "Rafa Llorente", "Benjamín Galdames", "Anderson Duarte", "Jesús Medina", "João Pedro", "Santiago Muñoz", "Leonardo Flores", "Felipe Mora", "Ronaldo Nájera"],
  "Necaxa": ["Javier Orantes", "Christopher Andrade", "Luis Jiménez", "Naves", "Agustín Oliveros", "Alexis Peña", "Raúl Martínez", "Francisco Méndez", "Diego Ochoa", "Carlos Vargas", "Emilio Martínez", "Pedro Pedraza", "Danny Leyva", "Lorenzo Faravelli", "Kevin Rosero", "Mauro Zaleta", "Javier Ruiz", "Juan Torres", "Matías Espíndola", "Israel Tello", "Rogelio Cortéz", "Emilio Rodríguez", "Owen González", "Julián Carranza", "Juan Valencia", "Misael Pedroza"],
  "Juárez": ["Sebastián Jurado", "Benny Díaz", "Guillermo Ruíz", "Gilberto Sepúlveda", "Jesús Murillo", "Haret Ortega", "Daniel Piña", "Bryan Romero", "Alejandro Mayorga", "Eder López", "Francisco Nevárez", "Javier Aquino", "Denzell García", "Rodrigo Dourado", "Lucas Romero", "Said Godínez", "Leonardo Rodríguez", "Monchu", "Guilherme Castilho", "Juan Sigala", "José Luis Rodríguez", "Madson", "Raymundo Fulgencio", "Ricardinho", "Jairo Torres", "Óscar Estupiñán", "Luca Martínez Dupuy", "Ettson Ayón"],
  "Santos Laguna": ["Carlos Acevedo", "Héctor Holguín", "Bruno Amione", "Franco Pardo", "Efraín Orona", "Felipe Sánchez", "Geovanni Pérez", "Emmanuel Echeverría", "Kevin Picón", "Mauricio Cuevas", "José Abella", "Aldo López", "Salvador Mariscal", "Javier Güémez", "Pedro Aquino", "Facundo Cáseres", "Nelson Cedillo", "Ezequiel Bullaude", "Fran Villalba", "Luis Gómez", "Joshua Mancha", "Kevin Palacios", "Diego González", "Ramiro Sordo", "Diego Medina", "Lucas Di Yorio", "Eduardo Aguirre", "Esteban Lozano", "Tahiel Jiménez"]
};

// BASE DE DATOS DE JUGADORES FC 27 - CHAMPIONS LEAGUE
const PLANTILLAS_CHAMPIONS = {
  "Real Madrid": ["Thibaut Courtois", "Andriy Lunin", "Dani Carvajal", "Trent Alexander-Arnold", "Éder Militão", "Antonio Rüdiger", "Raúl Asencio", "Dean Huijsen", "Ferland Mendy", "Fran García", "Federico Valverde", "Aurélien Tchouaméni", "Eduardo Camavinga", "Jude Bellingham", "Arda Güler", "Brahim Díaz", "Dani Ceballos", "Vinícius Júnior", "Kylian Mbappé", "Rodrygo", "Endrick"],
  "Barcelona": ["Marc-André ter Stegen", "Wojciech Szczęsny", "Joan García", "Jules Koundé", "Pau Cubarsí", "Ronald Araújo", "Alejandro Balde", "Iñigo Martínez", "Eric García", "Pedri", "Gavi", "Frenkie de Jong", "Dani Olmo", "Fermín López", "Marc Casadó", "Lamine Yamal", "Raphinha", "Robert Lewandowski", "Ferran Torres", "Marcus Rashford"],
  "PSG": ["Gianluigi Donnarumma", "Lucas Chevalier", "Achraf Hakimi", "Marquinhos", "Willian Pacho", "Nuno Mendes", "Lucas Beraldo", "Vitinha", "João Neves", "Fabián Ruiz", "Warren Zaïre-Emery", "Lee Kang-in", "Ousmane Dembélé", "Khvicha Kvaratskhelia", "Bradley Barcola", "Désiré Doué", "Gonçalo Ramos"],
  "Bayern Múnich": ["Manuel Neuer", "Jonas Urbig", "Joshua Kimmich", "Dayot Upamecano", "Jonathan Tah", "Kim Min-jae", "Alphonso Davies", "Konrad Laimer", "Aleksandar Pavlović", "Leon Goretzka", "Jamal Musiala", "Michael Olise", "Luis Díaz", "Serge Gnabry", "Harry Kane", "Lennart Karl"],
  "Manchester City": ["Ederson", "James Trafford", "Rúben Dias", "Joško Gvardiol", "John Stones", "Abdukodir Khusanov", "Rayan Aït-Nouri", "Rico Lewis", "Rodri", "Tijjani Reijnders", "Phil Foden", "Rayan Cherki", "Bernardo Silva", "Nico González", "Erling Haaland", "Omar Marmoush", "Jérémy Doku", "Savinho"],
  "Arsenal": ["David Raya", "Kepa Arrizabalaga", "William Saliba", "Gabriel Magalhães", "Jurriën Timber", "Ben White", "Riccardo Calafiori", "Myles Lewis-Skelly", "Declan Rice", "Martín Zubimendi", "Martin Ødegaard", "Mikel Merino", "Eberechi Eze", "Bukayo Saka", "Gabriel Martinelli", "Viktor Gyökeres", "Kai Havertz", "Leandro Trossard", "Noni Madueke"],
  "Liverpool": ["Alisson Becker", "Giorgi Mamardashvili", "Virgil van Dijk", "Ibrahima Konaté", "Jeremie Frimpong", "Milos Kerkez", "Andrew Robertson", "Conor Bradley", "Alexis Mac Allister", "Ryan Gravenberch", "Dominik Szoboszlai", "Florian Wirtz", "Curtis Jones", "Mohamed Salah", "Cody Gakpo", "Alexander Isak", "Hugo Ekitike", "Federico Chiesa"],
  "Inter de Milán": ["Yann Sommer", "Josep Martínez", "Alessandro Bastoni", "Benjamin Pavard", "Francesco Acerbi", "Yann Bisseck", "Denzel Dumfries", "Federico Dimarco", "Nicolò Barella", "Hakan Çalhanoğlu", "Henrikh Mkhitaryan", "Davide Frattesi", "Piotr Zieliński", "Lautaro Martínez", "Marcus Thuram", "Ange-Yoan Bonny"],
  "Atlético de Madrid": ["Jan Oblak", "Juan Musso", "José María Giménez", "Robin Le Normand", "Clément Lenglet", "Marcos Llorente", "Nahuel Molina", "Álex Baena", "Pablo Barrios", "Conor Gallagher", "Koke", "Johnny Cardoso", "Giuliano Simeone", "Julián Álvarez", "Antoine Griezmann", "Alexander Sørloth", "Thiago Almada"],
  "Chelsea": ["Robert Sánchez", "Filip Jörgensen", "Reece James", "Levi Colwill", "Wesley Fofana", "Marc Cucurella", "Malo Gusto", "Moisés Caicedo", "Enzo Fernández", "Roméo Lavia", "Cole Palmer", "Pedro Neto", "Estêvão", "Jamie Gittens", "João Pedro", "Liam Delap", "Nicolas Jackson"],
  "Juventus": ["Michele Di Gregorio", "Mattia Perin", "Bremer", "Federico Gatti", "Pierre Kalulu", "Andrea Cambiaso", "Manuel Locatelli", "Khéphren Thuram", "Teun Koopmeiners", "Weston McKennie", "Kenan Yıldız", "Francisco Conceição", "Jonathan David", "Dušan Vlahović", "Nico González"],
  "Borussia Dortmund": ["Gregor Kobel", "Nico Schlotterbeck", "Waldemar Anton", "Niklas Süle", "Julian Ryerson", "Yan Couto", "Felix Nmecha", "Pascal Groß", "Jobe Bellingham", "Marcel Sabitzer", "Julian Brandt", "Karim Adeyemi", "Serhou Guirassy", "Maximilian Beier"],
  "Manchester United": ["André Onana", "Altay Bayındır", "Matthijs de Ligt", "Lisandro Martínez", "Leny Yoro", "Noussair Mazraoui", "Diogo Dalot", "Patrick Dorgu", "Bruno Fernandes", "Kobbie Mainoo", "Manuel Ugarte", "Casemiro", "Amad Diallo", "Matheus Cunha", "Bryan Mbeumo", "Benjamin Šeško", "Joshua Zirkzee"],
  "Tottenham": ["Guglielmo Vicario", "Cristian Romero", "Micky van de Ven", "Pedro Porro", "Destiny Udogie", "Rodrigo Bentancur", "Pape Matar Sarr", "Lucas Bergvall", "James Maddison", "Dejan Kulusevski", "Mohammed Kudus", "Brennan Johnson", "Dominic Solanke", "Richarlison", "Mathys Tel"],
  "Napoli": ["Alex Meret", "Vanja Milinković-Savić", "Alessandro Buongiorno", "Amir Rrahmani", "Giovanni Di Lorenzo", "Mathías Olivera", "Stanislav Lobotka", "Scott McTominay", "André-Frank Zambo Anguissa", "Kevin De Bruyne", "Matteo Politano", "David Neres", "Noa Lang", "Romelu Lukaku", "Lorenzo Lucca"],
  "Aston Villa": ["Emiliano Martínez", "Ezri Konsa", "Pau Torres", "Matty Cash", "Lucas Digne", "Ian Maatsen", "Amadou Onana", "Youri Tielemans", "Boubacar Kamara", "John McGinn", "Morgan Rogers", "Leon Bailey", "Ollie Watkins", "Donyell Malen"],
  "Real Betis": ["Álvaro Valles", "Adrián", "Marc Bartra", "Diego Llorente", "Natan", "Héctor Bellerín", "Romain Perraud", "Marc Roca", "Pablo Fornals", "Giovani Lo Celso", "Isco", "Antony", "Abde Ezzalzouli", "Cucho Hernández", "Cédric Bakambu"],
  "Galatasaray": ["Fernando Muslera", "Günay Güvenç", "Davinson Sánchez", "Abdülkerim Bardakcı", "Kaan Ayhan", "Ismail Jakobs", "Lucas Torreira", "Gabriel Sara", "Mario Lemina", "İlkay Gündoğan", "Leroy Sané", "Barış Alper Yılmaz", "Yunus Akgün", "Victor Osimhen", "Mauro Icardi"],
  "Athletic Club": ["Unai Simón", "Álex Padilla", "Dani Vivian", "Aitor Paredes", "Yeray Álvarez", "Aymeric Laporte", "Jesús Areso", "Hugo Rincón", "Yuri Berchiche", "Johaneko Louis-Jean", "Beñat Prados", "Oihan Sancet", "Iñigo Ruiz de Galarreta", "Mikel Jauregizar", "Alejandro Rego", "Beñat Gerenabarrena", "Peio Canales", "Álex Berenguer", "Iñaki Williams", "Nico Williams", "Gorka Guruzeta", "Maroan Sannadi", "Nico Serrano", "Robert Navarro", "Álvaro Djaló"],
  "AC Milan": ["Mike Maignan", "Fikayo Tomori", "Strahinja Pavlović", "Matteo Gabbia", "Tijjani Reijnders", "Youssouf Fofana", "Luka Modrić", "Christian Pulisic", "Rafael Leão", "Santiago Giménez"],
  "Bayer Leverkusen": ["Mark Flekken", "Edmond Tapsoba", "Piero Hincapié", "Alejandro Grimaldo", "Exequiel Palacios", "Robert Andrich", "Aleix García", "Malik Tillman", "Patrik Schick", "Victor Boniface"]
};

// LLAVES OFICIALES LIGUILLA LIGA MX (PARTIDO ÚNICO - 8 MINUTOS)
const LLAVES_OCTAVOS_MX = [
  { id: 'O1', lado: 'Izquierdo', equipoA: 'Monterrey', equipoB: 'Santos' },
  { id: 'O2', lado: 'Izquierdo', equipoA: 'Chivas', equipoB: 'Necaxa' },
  { id: 'O3', lado: 'Izquierdo', equipoA: 'Pachuca', equipoB: 'Cruz Azul' },
  { id: 'O4', lado: 'Izquierdo', equipoA: 'Toluca', equipoB: 'Atlas' },
  { id: 'O5', lado: 'Derecho', equipoA: 'Juárez', equipoB: 'Atl. San Luis' },
  { id: 'O6', lado: 'Derecho', equipoA: 'Atlante', equipoB: 'Pumas' },
  { id: 'O7', lado: 'Derecho', equipoA: 'Puebla', equipoB: 'América' },
  { id: 'O8', lado: 'Derecho', equipoA: 'Tigres', equipoB: 'Tijuana' }
];

// BOMBOS CHAMPIONS (10 FUERTES vs 10 MEDIOS/DÉBILES PARA JORNADAS 1-9 PAREJAS)
const BOMBO_FUERTES = [
  { manager: "César", equipo: "Real Madrid" },
  { manager: "Migue", equipo: "Barcelona" },
  { manager: "Martín", equipo: "PSG" },
  { manager: "Huamas", equipo: "Bayern Múnich" },
  { manager: "Jorge", equipo: "Manchester City" },
  { manager: "José Luis", equipo: "Arsenal" },
  { manager: "Carlos", equipo: "Liverpool" },
  { manager: "Adrián", equipo: "Inter de Milán" },
  { manager: "Emanuel", equipo: "Atlético de Madrid" },
  { manager: "Alex", equipo: "Chelsea" }
];

const BOMBO_MEDIOS = [
  { manager: "Iván García", equipo: "Juventus" },
  { manager: "Tata", equipo: "Borussia Dortmund" },
  { manager: "Alejandro", equipo: "Manchester United" },
  { manager: "Yeyyo", equipo: "Tottenham" },
  { manager: "Ernesto", equipo: "Napoli" },
  { manager: "Dylan", equipo: "Aston Villa" },
  { manager: "Joseph", equipo: "Real Betis" },
  { manager: "Hugo", equipo: "Galatasaray" },
  { manager: "Edgar", equipo: "Athletic Club" },
  { manager: "Félix", equipo: "Por definir" }
];

// GENERADOR DETERMINÍSTICO DEL CALENDARIO CHAMPIONS (19 JORNADAS TODOS CONTRA TODOS)
const generarCalendarioChampions = () => {
  const jornadas = [];
  const roundRobin = (lista) => {
    const n = lista.length;
    const arr = [...lista];
    const rondas = [];
    for (let r = 0; r < n - 1; r++) {
      const partidosRonda = [];
      for (let i = 0; i < n / 2; i++) {
        const local = r % 2 === 0 ? arr[i] : arr[n - 1 - i];
        const visitante = r % 2 === 0 ? arr[n - 1 - i] : arr[i];
        partidosRonda.push({ local, visitante });
      }
      rondas.push(partidosRonda);
      arr.splice(1, 0, arr.pop());
    }
    return rondas;
  };

  const rondasA = roundRobin(BOMBO_FUERTES);
  const rondasB = roundRobin(BOMBO_MEDIOS);

  for (let j = 0; j < 9; j++) {
    jornadas.push({
      numero: j + 1,
      etiqueta: `Jornada ${j + 1}`,
      partidos: [...rondasA[j], ...rondasB[j]]
    });
  }

  for (let k = 0; k < 10; k++) {
    const partidosInter = [];
    for (let i = 0; i < 10; i++) {
      const eqA = BOMBO_FUERTES[i];
      const eqB = BOMBO_MEDIOS[(i + k) % 10];
      const local = (i + k) % 2 === 0 ? eqA : eqB;
      const visitante = (i + k) % 2 === 0 ? eqB : eqA;
      partidosInter.push({ local, visitante });
    }
    jornadas.push({
      numero: 10 + k,
      etiqueta: `Jornada ${10 + k}`,
      partidos: partidosInter
    });
  }
  return jornadas;
};

const CALENDARIO_CHAMPIONS = generarCalendarioChampions();

// FUNCIONES AUXILIARES
const normalizarNombre = (nombre) => nombre?.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");

const equiposCoinciden = (eq1, eq2) => {
  if (!eq1 || !eq2) return false;
  const n1 = normalizarNombre(eq1);
  const n2 = normalizarNombre(eq2);
  if (n1 === n2) return true;
  if (n1.includes('san luis') && n2.includes('san luis')) return true;
  if (n1.includes('santos') && n2.includes('santos')) return true;
  if ((n1.includes('paris') || n1 === 'psg') && (n2.includes('paris') || n2 === 'psg')) return true;
  if (n1.includes('man city') && n2.includes('manchester city')) return true;
  if (n2.includes('man city') && n1.includes('manchester city')) return true;
  if (n1.includes('man united') && n2.includes('manchester united')) return true;
  if (n2.includes('man united') && n1.includes('manchester united')) return true;
  if ((n1.includes('napoles') || n1.includes('napoli')) && (n2.includes('napoles') || n2.includes('napoli'))) return true;
  if (n1.includes('inter') && n2.includes('inter')) return true;
  if ((n1.includes('athletic') || n1.includes('bilbao')) && (n2.includes('athletic') || n2.includes('bilbao'))) return true;
  if (n1.includes('bayern') && n2.includes('bayern')) return true;
  if ((n1 === 'madrid' || n1 === 'real madrid') && (n2 === 'madrid' || n2 === 'real madrid')) return true;
  return n1.includes(n2) || n2.includes(n1);
};

const obtenerPlantilla = (equipoBuscado, torneo) => {
  if (!equipoBuscado) return ['Plantilla no registrada'];
  const diccionario = torneo === 'champions' ? PLANTILLAS_CHAMPIONS : PLANTILLAS_LIGAMX;
  for (const [nombreEquipo, jugadores] of Object.entries(diccionario)) {
    if (equiposCoinciden(nombreEquipo, equipoBuscado)) {
      return jugadores;
    }
  }
  return ['Plantilla no registrada'];
};

const getPesoJornada = (jornadaStr) => {
  if (!jornadaStr) return 0;
  if (jornadaStr.includes('Jornada')) return parseInt(jornadaStr.replace(/\D/g, '')) || 0;
  if (jornadaStr === 'Octavos de Final') return 99;
  if (jornadaStr === 'Cuartos de Final') return 100;
  if (jornadaStr === 'Semifinal') return 101;
  if (jornadaStr === 'Final') return 102;
  return 98;
};

const ordenarPorJornada = (lista) => {
  return [...lista].sort((a, b) => {
    const pesoA = getPesoJornada(a.jornada);
    const pesoB = getPesoJornada(b.jornada);
    if (pesoA !== pesoB) return pesoA - pesoB;
    return new Date(a.fecha || 0) - new Date(b.fecha || 0);
  });
};

// CONFIGURACIÓN DE FIREBASE
const firebaseConfig = {
  apiKey: "AIzaSyDCfSq7cmCSWMOtlyKq23WOxf6E-7NNU0o",
  authDomain: "fc27torneito-ccb63.firebaseapp.com",
  projectId: "fc27torneito-ccb63",
  storageBucket: "fc27torneito-ccb63.firebasestorage.app",
  messagingSenderId: "585558391120",
  appId: "1:585558391120:web:adb93fd7b7bcfbeb85d455"
};

const app = initializeApp(firebaseConfig);
const db = getFirestore(app);

export default function App() {
  const [torneo, setTorneo] = useState('ligamx'); // 'ligamx' | 'champions'
  const [vista, setVista] = useState('tabla');
  const [partidosMX, setPartidosMX] = useState([]);
  const [jugadoresMX, setJugadoresMX] = useState([]);
  const [partidosCL, setPartidosCL] = useState([]);
  const [jugadoresCL, setJugadoresCL] = useState([]);
  const [jornadasLiberadas, setJornadasLiberadas] = useState([1]);
  const [resultadoReciente, setResultadoReciente] = useState(null);

  useEffect(() => {
    const u1 = onSnapshot(collection(db, 'partidos'), (s) => setPartidosMX(s.docs.map(d => ({ id: d.id, ...d.data() }))));
    const u2 = onSnapshot(collection(db, 'jugadores'), (s) => setJugadoresMX(s.docs.map(d => ({ id: d.id, ...d.data() }))));
    const u3 = onSnapshot(collection(db, 'partidos_champions'), (s) => setPartidosCL(s.docs.map(d => ({ id: d.id, ...d.data() }))));
    const u4 = onSnapshot(collection(db, 'jugadores_champions'), (s) => setJugadoresCL(s.docs.map(d => ({ id: d.id, ...d.data() }))));
    const u5 = onSnapshot(doc(db, 'config', 'champions'), (d) => {
      if (d.exists() && Array.isArray(d.data().jornadasLiberadas)) {
        setJornadasLiberadas(d.data().jornadasLiberadas);
      }
    });
    return () => { u1(); u2(); u3(); u4(); u5(); };
  }, []);

  const cambiarTorneo = (nuevoTorneo) => {
    setTorneo(nuevoTorneo);
    if (vista === 'liguilla' || vista === 'calendario' || vista === 'tarjeta') {
      setVista('tabla');
    }
  };

  const esCL = torneo === 'champions';
  const partidos = esCL ? partidosCL : partidosMX;
  const jugadores = esCL ? jugadoresCL : jugadoresMX;
  const colPartidos = esCL ? 'partidos_champions' : 'partidos';
  const colJugadores = esCL ? 'jugadores_champions' : 'jugadores';

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-12">
      <header className={`${esCL ? 'bg-gradient-to-r from-indigo-950 via-blue-950 to-slate-950' : 'bg-gradient-to-r from-slate-900 via-blue-900 to-slate-900'} text-white shadow-lg pb-6 pt-6 px-4 rounded-b-[2.5rem] mb-8 transition-colors duration-500`}>
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex bg-black/30 p-1 rounded-full border border-white/15 mb-4">
            <button
              onClick={() => cambiarTorneo('ligamx')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${!esCL ? 'bg-blue-600 text-white shadow' : 'text-slate-300 hover:text-white'}`}
            >
              🇲🇽 Liga MX
            </button>
            <button
              onClick={() => cambiarTorneo('champions')}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${esCL ? 'bg-indigo-600 text-white shadow' : 'text-slate-300 hover:text-white'}`}
            >
              🇪🇺 Champions League
            </button>
          </div>

          <h1 className="text-3xl md:text-4xl font-black uppercase tracking-tight mb-5">
            {esCL ? (
              <>CHAMPIONS <span className="text-indigo-400">FC 27</span></>
            ) : (
              <>LIGA MX <span className="text-blue-400">FC 27</span></>
            )}
          </h1>

          <nav className="flex flex-wrap justify-center gap-1.5 bg-slate-800/50 p-2 rounded-2xl mx-auto max-w-3xl backdrop-blur-sm border border-slate-700/50">
            <button onClick={() => setVista('tabla')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-semibold transition-all flex-grow ${vista === 'tabla' ? (esCL ? 'bg-indigo-600' : 'bg-blue-600') + ' shadow-md text-white' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'}`}>🏆 General</button>
            {!esCL && (
              <button onClick={() => setVista('liguilla')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-semibold transition-all flex-grow ${vista === 'liguilla' ? 'bg-blue-600 shadow-md text-white' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'}`}>🏅 Liguilla</button>
            )}
            {esCL && (
              <button onClick={() => setVista('calendario')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-semibold transition-all flex-grow ${vista === 'calendario' ? 'bg-indigo-600 shadow-md text-white' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'}`}>🗓️ Calendario</button>
            )}
            <button onClick={() => setVista('goleadores')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-semibold transition-all flex-grow ${vista === 'goleadores' ? (esCL ? 'bg-indigo-600' : 'bg-blue-600') + ' shadow-md text-white' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'}`}>⚽ Goleadores</button>
            <button onClick={() => setVista('resultados')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-semibold transition-all flex-grow ${vista === 'resultados' ? (esCL ? 'bg-indigo-600' : 'bg-blue-600') + ' shadow-md text-white' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'}`}>📅 Resultados</button>
            <button onClick={() => setVista('reportar')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-semibold transition-all flex-grow ${vista === 'reportar' || vista === 'tarjeta' ? (esCL ? 'bg-indigo-600' : 'bg-blue-600') + ' shadow-md text-white' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'}`}>📝 Reportar</button>
            <button onClick={() => setVista('admin')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-semibold transition-all flex-grow ${vista === 'admin' ? (esCL ? 'bg-indigo-600' : 'bg-blue-600') + ' shadow-md text-white' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'}`}>⚙️ Admin</button>
          </nav>
        </div>
      </header>

      <main className="max-w-4xl mx-auto px-2 md:px-4">
        {vista === 'tabla' && <VistaTablas partidos={partidos} jugadores={jugadores} torneo={torneo} />}
        {vista === 'liguilla' && !esCL && <VistaLiguilla partidos={partidosMX} jugadores={jugadoresMX} />}
        {vista === 'calendario' && esCL && <VistaCalendarioChampions partidos={partidosCL} jugadores={jugadoresCL} jornadasLiberadas={jornadasLiberadas} />}
        {vista === 'goleadores' && <VistaGoleadores partidos={partidos} jugadores={jugadores} />}
        {vista === 'resultados' && <VistaResultados partidos={partidos} jugadores={jugadores} />}
        {vista === 'reportar' && <VistaReportar jugadores={jugadores} torneo={torneo} colPartidos={colPartidos} setVista={setVista} setResultadoReciente={setResultadoReciente} />}
        {vista === 'tarjeta' && <TarjetaResultado resultado={resultadoReciente} jugadores={jugadores} torneo={torneo} setVista={setVista} />}
        {vista === 'admin' && <VistaAdmin partidos={partidos} jugadores={jugadores} jugadoresMX={jugadoresMX} torneo={torneo} colPartidos={colPartidos} colJugadores={colJugadores} jornadasLiberadas={jornadasLiberadas} db={db} />}
      </main>
    </div>
  );
}

function VistaTablas({ partidos, jugadores, torneo }) {
  const [expandido, setExpandido] = useState(null);
  const partidosFaseRegular = partidos.filter(p => !p.jornada || p.jornada.includes('Jornada'));

  const tabla = jugadores.map(j => {
    let pts = 0, pj = 0, gf = 0, gc = 0, pg = 0, pe = 0, pp = 0;
    const misPartidos = [];
    
    partidosFaseRegular.forEach(p => {
      if (p.local === j.equipo) {
        pj++; gf += p.golesLocal; gc += p.golesVisitante;
        if (p.golesLocal > p.golesVisitante) { pts += 3; pg++; }
        else if (p.golesLocal === p.golesVisitante) { pts += 1; pe++; }
        else pp++;
        misPartidos.push(p);
      }
      if (p.visitante === j.equipo) {
        pj++; gf += p.golesVisitante; gc += p.golesLocal;
        if (p.golesVisitante > p.golesLocal) { pts += 3; pg++; }
        else if (p.golesVisitante === p.golesLocal) { pts += 1; pe++; }
        else pp++;
        misPartidos.push(p);
      }
    });
    return { ...j, pts, pj, gf, gc, pg, pe, pp, dif: gf - gc, misPartidos: ordenarPorJornada(misPartidos) };
  }).sort((a, b) => b.pts - a.pts || b.dif - a.dif || b.gf - a.gf);

  const toggleFila = (id) => setExpandido(expandido === id ? null : id);

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
      <div className="bg-slate-50 p-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">
          {torneo === 'champions' ? '🇪🇺 Tabla General Champions' : '🏆 Clasificación General'}
        </h2>
      </div>
      <div className="w-full">
        {tabla.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-sm">
            No hay equipos registrados aún en este torneo. Inscríbelos en la pestaña Admin.
          </div>
        ) : (
          <div className="flex flex-col divide-y divide-slate-100">
            <div className="flex text-[10px] sm:text-xs font-bold text-slate-500 bg-slate-50 py-3 px-2 sm:px-4 items-center">
              <div className="w-8 text-center">POS</div>
              <div className="flex-1 pl-2">MÁNAGER / EQUIPO</div>
              <div className="w-8 text-center">PJ</div>
              <div className="w-10 text-center">DIF</div>
              <div className="w-10 text-center text-slate-800">PTS</div>
              <div className="w-6 text-center"></div>
            </div>

            {tabla.map((fila, i) => {
              const isFirst = i === 0;
              const isLast = i === tabla.length - 1 && tabla.length > 1;
              const isExpanded = expandido === fila.id;
              
              return (
                <div key={fila.id} className="flex flex-col">
                  <div 
                    onClick={() => toggleFila(fila.id)}
                    className={`flex items-center py-2.5 px-2 sm:px-4 cursor-pointer hover:bg-blue-50/40 transition-colors ${isFirst ? 'bg-amber-50/30' : ''} ${isLast ? 'bg-red-50/10' : ''}`}
                  >
                    <div className={`w-8 text-center font-black ${isFirst ? 'text-amber-500 text-base' : 'text-slate-400 text-sm'}`}>{i + 1}</div>
                    <div className="flex-1 pl-2 flex flex-col justify-center min-w-0">
                      <div className="font-bold text-slate-800 text-sm sm:text-base flex items-center gap-1.5 truncate leading-tight">
                        {fila.nombre} {isFirst && <span>👑</span>}
                      </div>
                      <div className="text-[10px] sm:text-xs text-slate-500 font-semibold truncate leading-tight">{fila.equipo}</div>
                    </div>
                    <div className="w-8 text-center text-xs sm:text-sm font-medium text-slate-600">{fila.pj}</div>
                    <div className={`w-10 text-center text-xs sm:text-sm font-bold ${fila.dif > 0 ? 'text-emerald-600' : fila.dif < 0 ? 'text-rose-600' : 'text-slate-500'}`}>
                      {fila.dif > 0 ? `+${fila.dif}` : fila.dif}
                    </div>
                    <div className={`w-10 text-center font-black text-base sm:text-lg ${torneo === 'champions' ? 'text-indigo-600' : 'text-blue-600'}`}>{fila.pts}</div>
                    <div className="w-6 text-center text-[10px] text-slate-400">{isExpanded ? '🔽' : '▶️'}</div>
                  </div>

                  {isExpanded && (
                    <div className="bg-slate-50/80 px-2 sm:px-4 py-4 border-t border-slate-100 shadow-inner">
                      <div className="flex justify-between items-center bg-white rounded-lg border border-slate-200 shadow-sm p-3 mb-4 max-w-sm mx-auto">
                        <div className="text-center flex-1"><div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Ganados</div><div className="font-black text-slate-700">{fila.pg}</div></div>
                        <div className="w-px h-8 bg-slate-100"></div>
                        <div className="text-center flex-1"><div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Empatados</div><div className="font-black text-slate-700">{fila.pe}</div></div>
                        <div className="w-px h-8 bg-slate-100"></div>
                        <div className="text-center flex-1"><div className="text-[10px] text-slate-400 font-bold uppercase mb-1">Perdidos</div><div className="font-black text-slate-700">{fila.pp}</div></div>
                        <div className="w-px h-8 bg-slate-100"></div>
                        <div className="text-center flex-1"><div className="text-[10px] text-slate-400 font-bold uppercase mb-1">GF-GC</div><div className="font-bold text-slate-600 text-xs mt-1">{fila.gf}-{fila.gc}</div></div>
                      </div>

                      <div className="max-w-md mx-auto">
                        <h4 className="text-[10px] sm:text-xs font-black text-slate-400 uppercase tracking-widest mb-3 text-center border-b border-slate-200 pb-2">Historial de Resultados</h4>
                        {fila.misPartidos.length === 0 ? (
                          <p className="text-sm text-center text-slate-400 italic py-2">Aún no ha jugado partidos.</p>
                        ) : (
                          <div className="space-y-2">
                            {fila.misPartidos.map((p, idx) => {
                              let bgClass = "bg-white border-slate-200", icon = "⬜", resultadoTexto = "EMPATE";
                              if (p.local === fila.equipo) {
                                if (p.golesLocal > p.golesVisitante) { bgClass = "bg-emerald-50 border-emerald-100"; icon = "✅"; resultadoTexto = "VICTORIA"; }
                                else if (p.golesLocal < p.golesVisitante) { bgClass = "bg-rose-50 border-rose-100"; icon = "❌"; resultadoTexto = "DERROTA"; }
                              } else {
                                if (p.golesVisitante > p.golesLocal) { bgClass = "bg-emerald-50 border-emerald-100"; icon = "✅"; resultadoTexto = "VICTORIA"; }
                                else if (p.golesVisitante < p.golesLocal) { bgClass = "bg-rose-50 border-rose-100"; icon = "❌"; resultadoTexto = "DERROTA"; }
                              }
                              return (
                                <div key={p.id || idx} className={`p-3 rounded-xl border shadow-sm ${bgClass}`}>
                                  <div className="flex justify-between items-center mb-2">
                                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">{p.jornada || 'Partido'}</span>
                                    <span className="text-[10px] font-black uppercase flex items-center gap-1">{icon} {resultadoTexto}</span>
                                  </div>
                                  <div className="flex justify-center items-center font-bold text-xs sm:text-sm">
                                    <span className={`flex-1 text-right truncate pr-2 ${p.local === fila.equipo ? 'text-blue-700 font-black' : 'text-slate-600'}`}>{p.local}</span>
                                    <span className="bg-white px-3 py-1 rounded shadow-sm border border-slate-100 text-slate-800 font-black tracking-widest">{p.golesLocal} - {p.golesVisitante}</span>
                                    <span className={`flex-1 text-left truncate pl-2 ${p.visitante === fila.equipo ? 'text-blue-700 font-black' : 'text-slate-600'}`}>{p.visitante}</span>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

function VistaLiguilla({ partidos, jugadores }) {
  const [rondaActiva, setRondaActiva] = useState('Octavos de Final');

  const buscarPartido = (ronda, eqA, eqB) => {
    if (!eqA || !eqB) return null;
    return partidos.find(p =>
      p.jornada === ronda && (
        (equiposCoinciden(p.local, eqA) && equiposCoinciden(p.visitante, eqB)) ||
        (equiposCoinciden(p.local, eqB) && equiposCoinciden(p.visitante, eqA))
      )
    );
  };

  const obtenerGanador = (ronda, eqA, eqB) => {
    const p = buscarPartido(ronda, eqA, eqB);
    if (!p) return null;
    if (p.golesLocal > p.golesVisitante) return p.local;
    if (p.golesVisitante > p.golesLocal) return p.visitante;
    return null;
  };

  const getManager = (eq) => {
    if (!eq) return '';
    return jugadores.find(j => equiposCoinciden(j.equipo, eq))?.nombre || '';
  };

  const octavos = LLAVES_OCTAVOS_MX.map(l => ({
    ...l,
    partido: buscarPartido('Octavos de Final', l.equipoA, l.equipoB),
    ganador: obtenerGanador('Octavos de Final', l.equipoA, l.equipoB)
  }));

  const cuartos = [
    { id: 'C1', lado: 'Izquierdo', equipoA: octavos[0].ganador, equipoB: octavos[1].ganador, labelA: 'Ganador O1', labelB: 'Ganador O2' },
    { id: 'C2', lado: 'Izquierdo', equipoA: octavos[2].ganador, equipoB: octavos[3].ganador, labelA: 'Ganador O3', labelB: 'Ganador O4' },
    { id: 'C3', lado: 'Derecho', equipoA: octavos[4].ganador, equipoB: octavos[5].ganador, labelA: 'Ganador O5', labelB: 'Ganador O6' },
    { id: 'C4', lado: 'Derecho', equipoA: octavos[6].ganador, equipoB: octavos[7].ganador, labelA: 'Ganador O7', labelB: 'Ganador O8' }
  ].map(l => ({
    ...l,
    partido: buscarPartido('Cuartos de Final', l.equipoA, l.equipoB),
    ganador: obtenerGanador('Cuartos de Final', l.equipoA, l.equipoB)
  }));

  const semis = [
    { id: 'S1', lado: 'Izquierdo', equipoA: cuartos[0].ganador, equipoB: cuartos[1].ganador, labelA: 'Ganador C1', labelB: 'Ganador C2' },
    { id: 'S2', lado: 'Derecho', equipoA: cuartos[2].ganador, equipoB: cuartos[3].ganador, labelA: 'Ganador C3', labelB: 'Ganador C4' }
  ].map(l => ({
    ...l,
    partido: buscarPartido('Semifinal', l.equipoA, l.equipoB),
    ganador: obtenerGanador('Semifinal', l.equipoA, l.equipoB)
  }));

  const finalMatch = {
    id: 'F1',
    lado: 'Gran Final',
    equipoA: semis[0].ganador,
    equipoB: semis[1].ganador,
    labelA: 'Finalista 1',
    labelB: 'Finalista 2',
    partido: buscarPartido('Final', semis[0].ganador, semis[1].ganador),
    ganador: obtenerGanador('Final', semis[0].ganador, semis[1].ganador)
  };

  const TarjetaLlave = ({ llave }) => {
    const p = llave.partido;
    const gA = p ? (equiposCoinciden(p.local, llave.equipoA) ? p.golesLocal : p.golesVisitante) : '-';
    const gB = p ? (equiposCoinciden(p.local, llave.equipoB) ? p.golesLocal : p.golesVisitante) : '-';
    const ganoA = llave.ganador && equiposCoinciden(llave.ganador, llave.equipoA);
    const ganoB = llave.ganador && equiposCoinciden(llave.ganador, llave.equipoB);

    return (
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="bg-slate-50 px-3 py-1.5 border-b border-slate-100 flex justify-between items-center text-[10px] font-bold text-slate-400 uppercase tracking-wider">
          <span>Llave {llave.id} • {llave.lado}</span>
          <span>{p ? '✅ Finalizado' : '⏳ Por jugar'}</span>
        </div>
        <div className="divide-y divide-slate-100">
          <div className={`flex items-center justify-between px-4 py-3 ${ganoA ? 'bg-emerald-50/60' : ''}`}>
            <div className="min-w-0 pr-2">
              <div className={`text-sm font-black truncate ${llave.equipoA ? 'text-slate-800' : 'text-slate-400 italic'}`}>
                {llave.equipoA || llave.labelA} {ganoA && '🏆'}
              </div>
              {llave.equipoA && <div className="text-[10px] text-slate-400 font-semibold">{getManager(llave.equipoA)}</div>}
            </div>
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-base ${ganoA ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
              {gA}
            </div>
          </div>
          <div className={`flex items-center justify-between px-4 py-3 ${ganoB ? 'bg-emerald-50/60' : ''}`}>
            <div className="min-w-0 pr-2">
              <div className={`text-sm font-black truncate ${llave.equipoB ? 'text-slate-800' : 'text-slate-400 italic'}`}>
                {llave.equipoB || llave.labelB} {ganoB && '🏆'}
              </div>
              {llave.equipoB && <div className="text-[10px] text-slate-400 font-semibold">{getManager(llave.equipoB)}</div>}
            </div>
            <div className={`w-9 h-9 rounded-lg flex items-center justify-center font-black text-base ${ganoB ? 'bg-emerald-600 text-white' : 'bg-slate-100 text-slate-700'}`}>
              {gB}
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-5">
      <div className="bg-gradient-to-r from-slate-900 to-blue-950 text-white p-5 rounded-2xl shadow-lg text-center">
        <div className="text-[10px] font-bold tracking-widest text-blue-300 uppercase mb-1">Fase Final • Partido Único (8 min)</div>
        <h2 className="text-2xl font-black uppercase">🏅 Liguilla Liga MX</h2>
        {finalMatch.ganador && (
          <div className="mt-3 inline-block bg-amber-400 text-slate-950 font-black px-4 py-1.5 rounded-full text-sm shadow">
            👑 CAMPEÓN: {finalMatch.ganador} ({getManager(finalMatch.ganador)})
          </div>
        )}
      </div>

      <div className="flex gap-1.5 bg-white p-1.5 rounded-xl shadow-sm border border-slate-200 overflow-x-auto">
        {['Octavos de Final', 'Cuartos de Final', 'Semifinal', 'Final'].map(r => (
          <button
            key={r}
            onClick={() => setRondaActiva(r)}
            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold whitespace-nowrap transition-all ${rondaActiva === r ? 'bg-blue-600 text-white shadow' : 'text-slate-500 hover:bg-slate-100'}`}
          >
            {r.replace(' de Final', '')}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {rondaActiva === 'Octavos de Final' && octavos.map(l => <TarjetaLlave key={l.id} llave={l} />)}
        {rondaActiva === 'Cuartos de Final' && cuartos.map(l => <TarjetaLlave key={l.id} llave={l} />)}
        {rondaActiva === 'Semifinal' && semis.map(l => <TarjetaLlave key={l.id} llave={l} />)}
        {rondaActiva === 'Final' && <div className="md:col-span-2 max-w-md mx-auto w-full"><TarjetaLlave llave={finalMatch} /></div>}
      </div>
    </div>
  );
}

// CALENDARIO CHAMPIONS (SOLO MUESTRA JORNADAS LIBERADAS POR EL ADMIN, SIN PISTAS DE NIVELES)
function VistaCalendarioChampions({ partidos, jugadores, jornadasLiberadas }) {
  const jornadasVisibles = CALENDARIO_CHAMPIONS.filter(j => jornadasLiberadas.includes(j.numero));
  const [jornadaSel, setJornadaSel] = useState(() => jornadasVisibles[jornadasVisibles.length - 1]?.numero || 1);

  useEffect(() => {
    if (jornadasVisibles.length > 0 && !jornadasLiberadas.includes(jornadaSel)) {
      setJornadaSel(jornadasVisibles[jornadasVisibles.length - 1].numero);
    }
  }, [jornadasLiberadas, jornadaSel, jornadasVisibles]);

  const resolverEquipo = (item) => {
    const reg = jugadores.find(j => normalizarNombre(j.nombre) === normalizarNombre(item.manager));
    return reg ? reg.equipo : item.equipo;
  };

  if (jornadasVisibles.length === 0) {
    return (
      <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-8 text-center">
        <div className="text-4xl mb-3">🔒</div>
        <h2 className="text-lg font-black text-slate-800 mb-1">Calendario Bloqueado</h2>
        <p className="text-sm text-slate-500">El administrador aún no ha liberado la siguiente jornada. ¡Mantente atento!</p>
      </div>
    );
  }

  const jornadaActual = jornadasVisibles.find(j => j.numero === jornadaSel) || jornadasVisibles[0];

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4 text-center">
        <h2 className="text-lg font-black text-slate-800 mb-3">🗓️ Calendario Champions League</h2>
        <div className="flex gap-1.5 overflow-x-auto pb-2 justify-start sm:justify-center">
          {jornadasVisibles.map(j => (
            <button
              key={j.numero}
              onClick={() => setJornadaSel(j.numero)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold flex-shrink-0 transition-all ${jornadaSel === j.numero ? 'bg-indigo-600 text-white shadow' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
            >
              J{j.numero}
            </button>
          ))}
        </div>
      </div>

      <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-2.5 flex justify-between items-center text-xs font-bold text-indigo-800">
        <span>{jornadaActual.etiqueta}</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {jornadaActual.partidos.map((m, idx) => {
          const eqLocal = resolverEquipo(m.local);
          const eqVis = resolverEquipo(m.visitante);
          const jugado = partidos.find(p =>
            p.jornada === jornadaActual.etiqueta && (
              (equiposCoinciden(p.local, eqLocal) && equiposCoinciden(p.visitante, eqVis)) ||
              (equiposCoinciden(p.local, eqVis) && equiposCoinciden(p.visitante, eqLocal))
            )
          );

          return (
            <div key={idx} className={`bg-white rounded-xl border p-3.5 shadow-sm ${jugado ? 'border-emerald-200 bg-emerald-50/20' : 'border-slate-200'}`}>
              <div className="flex justify-between items-center mb-2 text-[10px] font-bold text-slate-400 uppercase">
                <span>Partido {idx + 1}</span>
                <span>{jugado ? '✅ Jugado' : '⏳ Pendiente'}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <div className="flex-1 text-right min-w-0">
                  <div className="font-black text-slate-800 text-xs sm:text-sm truncate">{eqLocal}</div>
                  <div className="text-[10px] text-slate-400 font-semibold truncate">{m.local.manager}</div>
                </div>
                <div className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-black text-xs whitespace-nowrap">
                  {jugado ? `${jugado.golesLocal} - ${jugado.golesVisitante}` : 'VS'}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="font-black text-slate-800 text-xs sm:text-sm truncate">{eqVis}</div>
                  <div className="text-[10px] text-slate-400 font-semibold truncate">{m.visitante.manager}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {jornadasVisibles.length < 19 && (
        <div className="text-center text-xs text-slate-400 font-medium pt-2">
          🔒 Las siguientes jornadas permanecen ocultas hasta que el Admin las libere.
        </div>
      )}
    </div>
  );
}

function VistaGoleadores({ partidos, jugadores }) {
  const [expandido, setExpandido] = useState(null);
  const conteoGoles = {};

  partidos.forEach(p => {
    const sumarGol = (jugador, equipo, cantidad) => {
      const key = `${jugador}-${equipo}`;
      if (!conteoGoles[key]) {
        const owner = jugadores.find(j => j.equipo === equipo)?.nombre || 'Desconocido';
        conteoGoles[key] = { id: key, jugadorFC: jugador, equipo: equipo, manager: owner, goles: 0, rivales: {} };
      }
      conteoGoles[key].goles += cantidad;
      const rival = p.local === equipo ? p.visitante : p.local;
      conteoGoles[key].rivales[rival] = (conteoGoles[key].rivales[rival] || 0) + cantidad;
    };

    if (p.incidencias) {
      p.incidencias.forEach(inc => {
        if (inc.tipo === '⚽ Gol' && inc.jugador) {
          sumarGol(inc.jugador, inc.equipo, inc.cantidad ? parseInt(inc.cantidad) : 1);
        }
      });
    } else if (p.anotadores) {
      p.anotadores.forEach(a => {
        if (a.startsWith('⚽')) {
          const match = a.match(/⚽ (.*?)(?: x(\d+))? \((.*?)\)/);
          if (match) {
            const cant = match[2] ? parseInt(match[2]) : 1;
            sumarGol(match[1].trim(), match[3].trim(), cant);
          }
        }
      });
    }
  });

  const tablaGoleadores = Object.values(conteoGoles).sort((a, b) => b.goles - a.goles || a.jugadorFC.localeCompare(b.jugadorFC));
  const toggleExpandir = (id) => setExpandido(expandido === id ? null : id);

  return (
    <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
      <div className="bg-slate-50 p-4 border-b border-slate-100 flex items-center justify-between">
        <h2 className="text-lg font-bold text-slate-800">⚽ Tabla de Goleadores</h2>
      </div>
      <div className="w-full">
        {tablaGoleadores.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-sm">Aún no hay goles registrados.</div>
        ) : (
          <div className="flex flex-col divide-y divide-slate-100">
            <div className="flex text-[10px] sm:text-xs font-bold text-slate-500 bg-slate-50 py-3 px-2 sm:px-4 items-center">
              <div className="w-8 text-center">POS</div>
              <div className="flex-1 pl-2">JUGADOR (FC 27)</div>
              <div className="w-12 text-center">GOLES</div>
              <div className="w-6 text-center"></div>
            </div>

            {tablaGoleadores.map((fila, i) => (
              <React.Fragment key={fila.id}>
                <div onClick={() => toggleExpandir(fila.id)} className="flex items-center py-3.5 px-2 sm:px-4 cursor-pointer hover:bg-blue-50/40 transition-colors">
                  <div className="w-8 text-center font-black text-blue-500 text-sm">{i + 1}</div>
                  <div className="flex-1 pl-2 flex flex-col justify-center min-w-0">
                    <div className="font-bold text-slate-800 text-sm sm:text-base truncate">{fila.jugadorFC}</div>
                    <div className="text-[10px] sm:text-xs text-slate-500 font-semibold truncate mt-0.5">{fila.equipo} ({fila.manager})</div>
                  </div>
                  <div className="w-12 text-center font-black text-blue-600 text-base sm:text-lg">{fila.goles}</div>
                  <div className="w-6 text-center text-[10px] text-slate-400">{expandido === fila.id ? '🔽' : '▶️'}</div>
                </div>
                {expandido === fila.id && (
                  <div className="bg-slate-50/80 px-4 py-4 border-t border-slate-100 shadow-inner">
                    <div className="font-bold text-slate-600 text-[10px] uppercase tracking-wider mb-3 border-b border-slate-200 pb-2">⚽ Goles anotados contra:</div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                      {Object.entries(fila.rivales).map(([rival, cant]) => {
                        const managerRival = jugadores.find(j => j.equipo === rival)?.nombre || 'Desconocido';
                        return (
                          <div key={rival} className="bg-white p-2.5 rounded-lg border border-slate-200 flex justify-between items-center shadow-sm">
                            <span className="text-slate-600 font-medium text-xs truncate pr-2">{rival} <span className="text-[9px] text-slate-400 block">({managerRival})</span></span>
                            <span className="font-black text-blue-600 bg-blue-50 px-2 py-0.5 rounded">{cant}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}
              </React.Fragment>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function VistaResultados({ partidos, jugadores }) {
  const partidosOrdenados = ordenarPorJornada(partidos);

  return (
    <div className="space-y-4">
      <div className="bg-slate-50 p-4 border-b border-slate-100 text-center rounded-2xl shadow-sm bg-white mb-6">
        <h2 className="text-xl font-bold text-slate-800">📅 Resultados de la Temporada</h2>
      </div>

      {partidosOrdenados.length === 0 ? (
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center text-slate-500 border border-slate-100">
          No hay partidos registrados todavía.
        </div>
      ) : partidosOrdenados.map((p, i) => {
        const managerLocal = jugadores.find(j => j.equipo === p.local)?.nombre || '';
        const managerVisitante = jugadores.find(j => j.equipo === p.visitante)?.nombre || '';

        return (
          <div key={p.id || i} className="bg-white rounded-2xl shadow-md border border-slate-100 p-5 flex flex-col relative overflow-hidden transition-all hover:shadow-lg">
            {p.jornada && (
              <div className="text-center text-xs font-bold text-blue-600 uppercase tracking-widest mb-3 border-b border-slate-100 pb-2">{p.jornada}</div>
            )}
            <div className="flex justify-between items-center mb-4 gap-2">
              <div className="w-[35%] text-right">
                <div className="font-black text-slate-800 text-sm md:text-base leading-tight">{p.local}</div>
                <div className="text-xs text-slate-400 font-semibold">{managerLocal}</div>
              </div>
              <div className="w-[30%] flex justify-center flex-shrink-0">
                <div className="w-full max-w-[90px] text-center font-black text-xl md:text-2xl text-white bg-slate-900 rounded-xl py-2 shadow-sm whitespace-nowrap">
                  {p.golesLocal} - {p.golesVisitante}
                </div>
              </div>
              <div className="w-[35%] text-left">
                <div className="font-black text-slate-800 text-sm md:text-base leading-tight">{p.visitante}</div>
                <div className="text-xs text-slate-400 font-semibold">{managerVisitante}</div>
              </div>
            </div>
            {p.anotadores && p.anotadores.length > 0 && (
              <div className="bg-slate-50 rounded-xl p-3.5 text-[11px] md:text-xs text-slate-600 border border-slate-100">
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-2">
                  {p.anotadores.map((a, j) => <li key={j} className="flex items-center gap-1.5 font-medium">{a}</li>)}
                </ul>
              </div>
            )}
          </div>
        );
      })}
    </div>
  );
}

function VistaReportar({ jugadores, torneo, colPartidos, setVista, setResultadoReciente }) {
  const [jornada, setJornada] = useState('');
  const [local, setLocal] = useState('');
  const [visitante, setVisitante] = useState('');
  const [golesLocal, setGolesLocal] = useState('');
  const [golesVisitante, setGolesVisitante] = useState('');
  const [incidencias, setIncidencias] = useState([]);
  
  const maxJornadas = torneo === 'champions' ? 19 : 17;

  const agregarIncidencia = () => {
    if (!local && !visitante) return alert('Selecciona los equipos primero');
    setIncidencias([...incidencias, { equipo: local || visitante, tipo: '⚽ Gol', jugador: '', cantidad: 1 }]);
  };

  const actualizarIncidencia = (index, campo, valor) => {
    const nuevas = [...incidencias];
    nuevas[index][campo] = valor;
    if (campo === 'equipo') nuevas[index].jugador = '';
    setIncidencias(nuevas);
  };

  const eliminarIncidencia = (index) => setIncidencias(incidencias.filter((_, i) => i !== index));

  const guardarResultado = async (e) => {
    e.preventDefault();
    if (!jornada) return alert('Por favor selecciona la Jornada del partido.');
    if (!local || !visitante || local === visitante) return alert('Selecciona equipos válidos diferentes.');
    if (golesLocal === '' || golesVisitante === '') return alert('Ingresa los goles.');
    
    const anotadoresMapeados = incidencias.map(inc => {
      const cantStr = (inc.tipo === '⚽ Gol' && inc.cantidad > 1) ? ` x${inc.cantidad}` : '';
      return `${inc.tipo.split(' ')[0]} ${inc.jugador}${cantStr} (${inc.equipo})`;
    });

    const nuevoPartido = {
      jornada,
      local, visitante, 
      golesLocal: parseInt(golesLocal), golesVisitante: parseInt(golesVisitante),
      anotadores: anotadoresMapeados,
      incidencias: incidencias,
      fecha: new Date().toISOString()
    };

    await addDoc(collection(db, colPartidos), nuevoPartido);
    setResultadoReciente(nuevoPartido);
    setVista('tarjeta');
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
      <div className="bg-slate-50 p-6 border-b border-slate-100 text-center">
        <h2 className="text-xl font-bold text-slate-800">Registrar Marcador ({torneo === 'champions' ? 'Champions' : 'Liga MX'})</h2>
        <p className="text-sm text-slate-500 mt-1">Ingresa el resultado final de tu partido</p>
      </div>
      
      <form onSubmit={guardarResultado} className="p-6 md:p-8 space-y-8">
        <div className="mb-2">
          <label className="block text-xs font-bold text-slate-500 uppercase tracking-widest mb-2 text-center">Jornada / Fase</label>
          <select className="w-full max-w-xs mx-auto block p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 font-bold text-center" value={jornada} onChange={e => setJornada(e.target.value)} required>
            <option value="">Seleccionar Jornada...</option>
            {[...Array(maxJornadas).keys()].map(num => <option key={num + 1} value={`Jornada ${num + 1}`}>Jornada {num + 1}</option>)}
            <option value="Octavos de Final">Octavos de Final</option>
            <option value="Cuartos de Final">Cuartos de Final</option>
            <option value="Semifinal">Semifinal</option>
            <option value="Final">Final</option>
          </select>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 relative">
          <div className="hidden md:flex absolute top-[60%] left-1/2 -translate-x-1/2 -translate-y-1/2 bg-slate-900 text-white w-10 h-10 rounded-full items-center justify-center font-black text-sm z-10 shadow-lg border-4 border-white">VS</div>
          
          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 relative">
            <div className="absolute -top-3 left-4 bg-blue-600 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">LOCAL</div>
            <select className="w-full mt-2 p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 font-medium" value={local} onChange={e => setLocal(e.target.value)} required>
              <option value="">Elegir Equipo...</option>
              {jugadores.map(j => <option key={j.id} value={j.equipo}>{j.equipo} ({j.nombre})</option>)}
            </select>
            <div className="mt-4">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 text-center">Cantidad de goles</label>
              <select className="w-full p-4 text-4xl text-center bg-white border border-slate-200 rounded-xl font-black text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none" value={golesLocal} onChange={e => setGolesLocal(e.target.value)} required>
                <option value="" disabled>-</option>
                {[...Array(21).keys()].map(num => <option key={num} value={num}>{num}</option>)}
              </select>
            </div>
          </div>

          <div className="bg-slate-50 p-5 rounded-2xl border border-slate-100 relative">
            <div className="absolute -top-3 left-4 bg-slate-700 text-white text-xs font-bold px-3 py-1 rounded-full shadow-sm">VISITANTE</div>
            <select className="w-full mt-2 p-3 bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-slate-700 font-medium" value={visitante} onChange={e => setVisitante(e.target.value)} required>
              <option value="">Elegir Equipo...</option>
              {jugadores.map(j => <option key={j.id} value={j.equipo}>{j.equipo} ({j.nombre})</option>)}
            </select>
            <div className="mt-4">
              <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-widest mb-1 text-center">Cantidad de goles</label>
              <select className="w-full p-4 text-4xl text-center bg-white border border-slate-200 rounded-xl font-black text-slate-800 focus:ring-2 focus:ring-blue-500 outline-none" value={golesVisitante} onChange={e => setGolesVisitante(e.target.value)} required>
                <option value="" disabled>-</option>
                {[...Array(21).keys()].map(num => <option key={num} value={num}>{num}</option>)}
              </select>
            </div>
          </div>
        </div>

        <div className="border-t border-slate-100 pt-6">
          <label className="block text-sm font-bold text-slate-700 mb-4">Eventos del Partido</label>
          <div className="space-y-3">
            {incidencias.map((inc, index) => (
              <div key={index} className="flex flex-col md:flex-row gap-2 items-center bg-slate-50 p-3 rounded-xl border border-slate-200">
                <select value={inc.equipo} onChange={e => actualizarIncidencia(index, 'equipo', e.target.value)} className="w-full md:w-1/4 p-2 text-sm bg-white border border-slate-200 rounded-lg outline-none">
                  {local && <option value={local}>{local}</option>}
                  {visitante && <option value={visitante}>{visitante}</option>}
                </select>
                <select value={inc.tipo} onChange={e => actualizarIncidencia(index, 'tipo', e.target.value)} className="w-full md:w-1/4 p-2 text-sm bg-white border border-slate-200 rounded-lg outline-none font-bold">
                  <option value="⚽ Gol">⚽ Gol</option>
                  <option value="🟨 Tarjeta Amarilla">🟨 Tarjeta Amarilla</option>
                  <option value="🟥 Tarjeta Roja">🟥 Tarjeta Roja</option>
                </select>
                <select value={inc.jugador} onChange={e => actualizarIncidencia(index, 'jugador', e.target.value)} className="w-full md:w-2/4 p-2 text-sm bg-white border border-slate-200 rounded-lg outline-none">
                  <option value="">Seleccionar Jugador...</option>
                  {obtenerPlantilla(inc.equipo, torneo).map((jug, i) => (
                    <option key={i} value={jug}>{jug}</option>
                  ))}
                </select>
                {inc.tipo === '⚽ Gol' && (
                  <div className="w-full md:w-28 flex flex-col">
                    <label className="text-[10px] font-bold text-slate-500 uppercase text-center mb-1">Goles</label>
                    <select value={inc.cantidad || 1} onChange={e => actualizarIncidencia(index, 'cantidad', parseInt(e.target.value) || 1)} className="w-full p-2 text-sm bg-white border border-slate-200 rounded-lg outline-none text-center font-bold text-blue-600">
                      {Array.from({ length: 20 }, (_, i) => i + 1).map(num => <option key={num} value={num}>{num}</option>)}
                    </select>
                  </div>
                )}
                <button type="button" onClick={() => eliminarIncidencia(index)} className="w-full md:w-auto px-3 py-2 mt-2 md:mt-0 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 font-bold self-end md:self-auto">X</button>
              </div>
            ))}
          </div>
          <button type="button" onClick={agregarIncidencia} className="mt-4 w-full border-2 border-dashed border-blue-300 text-blue-600 font-bold py-3 rounded-xl hover:bg-blue-50 transition-colors">
            + Añadir Evento al Reporte
          </button>
        </div>

        <button type="submit" className="w-full bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white font-bold py-4 rounded-xl shadow-lg shadow-blue-500/30 transform transition-transform active:scale-[0.98]">
          Guardar y Generar Tarjeta
        </button>
      </form>
    </div>
  );
}

function TarjetaResultado({ resultado, jugadores, torneo, setVista }) {
  const tarjetaRef = useRef(null);
  
  const compartirWhatsApp = async () => {
    if (!tarjetaRef.current) return;
    const canvas = await html2canvas(tarjetaRef.current, { useCORS: true, backgroundColor: null, scale: 2 });
    canvas.toBlob(async (blob) => {
      const file = new File([blob], 'marcador.png', { type: 'image/png' });
      if (navigator.canShare && navigator.canShare({ files: [file] })) {
        try { await navigator.share({ title: `Resultado: ${resultado.local} vs ${resultado.visitante}`, files: [file] }); } 
        catch (error) { console.log('Cancelado'); }
      } else {
        const link = document.createElement('a'); link.download = 'marcador.png'; link.href = canvas.toDataURL(); link.click();
      }
    });
  };

  if (!resultado) return null;

  const managerLocal = jugadores.find(j => j.equipo === resultado.local)?.nombre || '';
  const managerVisitante = jugadores.find(j => j.equipo === resultado.visitante)?.nombre || '';

  return (
    <div className="flex flex-col items-center">
      <div 
        ref={tarjetaRef} 
        className="w-full max-w-sm bg-slate-950 text-white p-7 rounded-[2rem] shadow-2xl relative overflow-hidden border border-slate-800 flex flex-col" 
        style={{ 
          backgroundImage: 'url("https://images.unsplash.com/photo-1518605368461-1e1e38ce1542?auto=format&fit=crop&q=80&w=800")', 
          backgroundSize: 'cover', 
          backgroundPosition: 'center', 
          backgroundBlendMode: 'overlay', 
          backgroundColor: torneo === 'champions' ? 'rgba(15, 20, 48, 0.96)' : 'rgba(11, 16, 28, 0.96)'
        }}
      >
        <div className="text-center mb-5 mt-1">
          <span className="bg-white/10 backdrop-blur-md border border-white/20 px-4 py-1.5 rounded-full text-[10px] font-black tracking-[0.2em] text-white shadow-sm uppercase">
            {torneo === 'champions' ? 'CHAMPIONS' : 'LIGA MX'} • {resultado.jornada || 'FC 27'}
          </span>
        </div>

        <div className="flex justify-between items-start gap-3 px-1 mb-4 text-center">
          <div className="flex-1 min-w-0">
            <span className="bg-blue-500/20 text-blue-300 border border-blue-500/30 text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">LOCAL</span>
            <div className="font-black text-base md:text-lg text-white mt-2 leading-tight break-words">{resultado.local}</div>
            <div className="text-[11px] text-slate-400 font-bold truncate mt-0.5">({managerLocal})</div>
          </div>
          <div className="w-[10%] pt-6 font-black text-slate-500 text-xs tracking-widest flex-shrink-0">VS</div>
          <div className="flex-1 min-w-0">
            <span className="bg-slate-700/40 text-slate-300 border border-slate-700/50 text-[9px] px-2 py-0.5 rounded-full font-bold uppercase tracking-wider">VISITANTE</span>
            <div className="font-black text-base md:text-lg text-white mt-2 leading-tight break-words">{resultado.visitante}</div>
            <div className="text-[11px] text-slate-400 font-bold truncate mt-0.5">({managerVisitante})</div>
          </div>
        </div>

        <div className="bg-black/40 backdrop-blur-sm rounded-2xl py-3.5 px-6 border border-white/5 mb-5 flex flex-col items-center justify-center shadow-inner">
          <div className="text-4xl md:text-5xl font-black text-yellow-400 tracking-normal drop-shadow-[0_0_12px_rgba(250,204,21,0.3)] whitespace-nowrap">
            {resultado.golesLocal} <span className="text-white/65 mx-1 font-extrabold">-</span> {resultado.golesVisitante}
          </div>
          <span className="text-[9px] text-emerald-400 font-black uppercase tracking-widest mt-1.5 flex items-center gap-1">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span> Finalizado
          </span>
        </div>

        {resultado.anotadores && resultado.anotadores.length > 0 && (
          <div className="bg-black/55 backdrop-blur-md p-4 rounded-2xl border border-white/10 shadow-lg flex-grow">
            <p className="font-bold text-slate-500 text-[10px] uppercase tracking-wider mb-2.5 border-b border-white/5 pb-1.5">REPORTE DEL PARTIDO</p>
            <ul className="space-y-2 text-xs font-semibold text-slate-200">
              {resultado.anotadores.map((a, i) => (
                <li key={i} className="flex items-center gap-2 leading-tight bg-white/[0.02] p-1 px-2 rounded-lg border border-white/[0.03]">{a}</li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <button onClick={compartirWhatsApp} className="mt-8 bg-[#25D366] hover:bg-[#128C7E] text-white font-bold py-4 px-8 rounded-2xl shadow-lg shadow-[#25D366]/30 flex items-center gap-3 transform transition-transform active:scale-95 w-full max-w-sm justify-center">
        Enviar al Grupo de WhatsApp
      </button>
      <button onClick={() => setVista('tabla')} className="mt-4 text-slate-500 font-medium hover:text-slate-800 transition-colors mb-6">Volver a las tablas</button>
    </div>
  );
}

function VistaAdmin({ partidos, jugadores, jugadoresMX, torneo, colPartidos, colJugadores, jornadasLiberadas, db }) {
  const [pass, setPass] = useState('');
  const [modoRegistro, setModoRegistro] = useState('existente');
  const [nombre, setNombre] = useState('');
  const [equipo, setEquipo] = useState('');
  
  if (pass !== 'admin123') {
    return (
      <div className="max-w-sm mx-auto mt-12 bg-white p-8 rounded-2xl shadow-xl border border-slate-100 text-center">
        <div className="w-16 h-16 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">🔒</div>
        <h2 className="text-xl font-bold text-slate-800 mb-2">Acceso Restringido</h2>
        <p className="text-sm text-slate-500 mb-6">Solo Ema puede configurar el torneo</p>
        <input type="password" placeholder="Contraseña de Admin" className="w-full p-4 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-center font-bold tracking-widest transition-all mb-4" onChange={e => setPass(e.target.value)} />
      </div>
    );
  }

  const esCL = torneo === 'champions';
  const equiposDisponibles = Object.keys(esCL ? PLANTILLAS_CHAMPIONS : PLANTILLAS_LIGAMX);

  const toggleJornada = async (num) => {
    const nuevas = jornadasLiberadas.includes(num)
      ? jornadasLiberadas.filter(j => j !== num)
      : [...jornadasLiberadas, num].sort((a, b) => a - b);
    await setDoc(doc(db, 'config', 'champions'), { jornadasLiberadas: nuevas }, { merge: true });
  };

  const agregarJugador = async (e) => {
    e.preventDefault();
    if (!nombre || !equipo) return alert('Completa el jugador y su equipo.');
    await addDoc(collection(db, colJugadores), { nombre: nombre.trim(), equipo: equipo.trim() });
    setNombre(''); setEquipo('');
    alert(`✅ Participante inscrito en ${esCL ? 'Champions League' : 'Liga MX'}.`);
  };

  const eliminarJugador = async (id) => {
    if (window.confirm('¿Eliminar a este participante del torneo?')) {
      await deleteDoc(doc(db, colJugadores, id));
    }
  };

  const eliminarPartido = async (id) => {
    if (window.confirm('¿Estás seguro de eliminar este partido? Los puntos y goles se restarán automáticamente.')) {
      await deleteDoc(doc(db, colPartidos, id));
      alert('🗑️ Partido eliminado.');
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* PANEL DE CONTROL DE JORNADAS (SOLO CHAMPIONS) */}
      {esCL && (
        <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-indigo-100">
          <div className="flex items-center gap-3 mb-2">
            <span className="text-2xl">🔓</span>
            <h2 className="text-xl font-bold text-slate-800">Liberar Jornadas (Calendario)</h2>
          </div>
          <p className="text-xs text-slate-500 mb-2">
            Toca una jornada para hacerla visible u ocultarla a los jugadores. En índigo = Visible; en gris = Oculta.
          </p>
          <div className="bg-indigo-50 border border-indigo-100 text-indigo-800 text-[11px] font-semibold px-3 py-2 rounded-xl mb-5">
            📌 Referencia interna: Jornadas 1–9: Cruces parejos por nivel • Jornadas 10–19: Cruces mixtos
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
            {Array.from({ length: 19 }, (_, i) => i + 1).map(num => {
              const activa = jornadasLiberadas.includes(num);
              return (
                <button
                  key={num}
                  type="button"
                  onClick={() => toggleJornada(num)}
                  className={`py-2.5 rounded-xl text-xs font-black transition-all border ${
                    activa
                      ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                      : 'bg-slate-50 text-slate-400 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {activa ? '🔓' : '🔒'} J{num}
                </button>
              );
            })}
          </div>
        </div>
      )}

      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-slate-100">
        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
          <span className="text-2xl">⚙️</span>
          <h2 className="text-xl font-bold text-slate-800">Admin: {esCL ? '🇪🇺 Champions League' : '🇲🇽 Liga MX'}</h2>
        </div>

        {esCL && (
          <div className="flex gap-2 mb-5 bg-slate-100 p-1 rounded-xl">
            <button
              type="button"
              onClick={() => { setModoRegistro('existente'); setNombre(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${modoRegistro === 'existente' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600'}`}
            >
              Elegir Jugador de Liga MX
            </button>
            <button
              type="button"
              onClick={() => { setModoRegistro('nuevo'); setNombre(''); }}
              className={`flex-1 py-2 text-xs font-bold rounded-lg transition-all ${modoRegistro === 'nuevo' ? 'bg-indigo-600 text-white shadow' : 'text-slate-600'}`}
            >
              + Inscribir Jugador Nuevo
            </button>
          </div>
        )}

        <form onSubmit={agregarJugador} className="space-y-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              {esCL && modoRegistro === 'existente' ? 'Seleccionar Jugador Actual (Liga MX)' : 'Nombre o ID del Jugador'}
            </label>
            {esCL && modoRegistro === 'existente' ? (
              <select
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-indigo-500 outline-none"
                value={nombre}
                onChange={e => setNombre(e.target.value)}
                required
              >
                <option value="">Elegir jugador existente...</option>
                {jugadoresMX.map(j => (
                  <option key={j.id} value={j.nombre}>{j.nombre} (Ex {j.equipo})</option>
                ))}
              </select>
            ) : (
              <input
                type="text"
                placeholder="Ej. Dylan"
                className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
                value={nombre}
                onChange={e => setNombre(e.target.value)}
                required
              />
            )}
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">
              Equipo ({esCL ? 'Champions League' : 'Liga MX'})
            </label>
            <select
              className="w-full p-3 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none"
              value={equipo}
              onChange={e => setEquipo(e.target.value)}
              required
            >
              <option value="">Seleccionar Equipo...</option>
              {equiposDisponibles.map(eq => (
                <option key={eq} value={eq}>{eq}</option>
              ))}
            </select>
          </div>

          <button type="submit" className="w-full mt-4 bg-slate-800 hover:bg-slate-900 text-white font-bold py-4 rounded-xl shadow-lg transition-colors">
            + Asignar / Inscribir Participante
          </button>
        </form>

        {jugadores.length > 0 && (
          <div className="mt-6 pt-5 border-t border-slate-100">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-3">Inscritos en {esCL ? 'Champions' : 'Liga MX'} ({jugadores.length})</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 max-h-60 overflow-y-auto pr-1">
              {jugadores.map(j => (
                <div key={j.id} className="flex justify-between items-center bg-slate-50 px-3 py-2 rounded-lg border border-slate-200 text-xs">
                  <span className="font-bold text-slate-700 truncate">{j.nombre} <span className="text-slate-400 font-normal">({j.equipo})</span></span>
                  <button onClick={() => eliminarJugador(j.id)} className="text-red-500 hover:text-red-700 font-bold ml-2">✕</button>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl shadow-xl border border-slate-100">
        <div className="flex items-center gap-3 mb-6 border-b border-slate-100 pb-4">
          <span className="text-2xl">🗑️</span>
          <h2 className="text-xl font-bold text-slate-800">Eliminar Partidos ({esCL ? 'Champions' : 'Liga MX'})</h2>
        </div>
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-2">
          {partidos.length === 0 ? (
            <p className="text-sm text-slate-500 text-center py-4">No hay partidos registrados para eliminar.</p>
          ) : [...partidos].reverse().map((p) => (
            <div key={p.id} className="flex flex-col gap-3 bg-slate-50 p-4 rounded-xl border border-slate-200">
              <div className="flex justify-between items-start">
                <div>
                  <span className="text-xs font-bold text-blue-600 block mb-1">{p.jornada || 'Sin Jornada'}</span>
                  <span className="font-semibold text-slate-800 text-base">{p.local} {p.golesLocal} - {p.golesVisitante} {p.visitante}</span>
                  <span className="text-[10px] text-slate-500 font-medium block mt-1">
                    📅 {p.fecha ? new Date(p.fecha).toLocaleString('es-MX', { dateStyle: 'short', timeStyle: 'short' }) : 'Fecha desconocida'}
                  </span>
                </div>
                <button onClick={() => eliminarPartido(p.id)} className="bg-red-500 hover:bg-red-600 text-white text-xs font-bold py-2 px-4 rounded-lg transition-colors shadow-sm flex-shrink-0">
                  Eliminar
                </button>
              </div>
              {p.anotadores && p.anotadores.length > 0 && (
                <div className="bg-white p-2.5 rounded-lg border border-slate-100 text-[10px] text-slate-600">
                  <ul className="list-disc pl-4 space-y-1">
                    {p.anotadores.map((a, j) => <li key={j}>{a}</li>)}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
