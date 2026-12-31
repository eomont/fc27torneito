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

// BASE DE DATOS COMPLETA DE PLANTILLAS CHAMPIONS LEAGUE (TEMPORADA 2026-27 · 22 CLUBES · 620 JUGADORES)
const PLANTILLAS_CHAMPIONS_DETALLE = {"Liverpool":{"formacion":"4-2-3-1","jugadores":[{"n":"Alisson Becker","p":"POR","r":"T"},{"n":"Joe Gomez","p":"DFC / LD / LI","r":"T"},{"n":"Jérémy Jacquet","p":"DFC","r":"T"},{"n":"Milos Kerkez","p":"LI","r":"T"},{"n":"Jeremie Frimpong","p":"LD / CAD / ED","r":"T"},{"n":"Dominik Szoboszlai","p":"MCO / MC / LD","r":"T"},{"n":"Alexis Mac Allister","p":"MC","r":"T"},{"n":"Trey Nyoni","p":"MCD / MC","r":"T"},{"n":"Alexander Isak","p":"DC","r":"T"},{"n":"Víctor Muñoz","p":"EI / ED / DC","r":"T"},{"n":"Rio Ngumoha","p":"EI / ED","r":"T"},{"n":"Giorgi Mamardashvili","p":"POR","r":"S"},{"n":"Freddie Woodman","p":"POR","r":"S"},{"n":"Vítězslav Jaroš","p":"POR","r":"S"},{"n":"Harvey Davies","p":"POR","r":"S"},{"n":"Virgil van Dijk","p":"DFC","r":"S"},{"n":"Conor Bradley","p":"LD","r":"S"},{"n":"Giovanni Leoni","p":"DFC","r":"S"},{"n":"Kostas Tsimikas","p":"LI","r":"S"},{"n":"Ronald Araújo","p":"DFC / LD","r":"S"},{"n":"Luke Chambers","p":"LI / DFC","r":"S"},{"n":"Wataru Endō","p":"MCD / DFC","r":"S"},{"n":"Florian Wirtz","p":"MCO / MI","r":"S"},{"n":"Ryan Gravenberch","p":"MCD / MC","r":"S"},{"n":"James McConnell","p":"MC","r":"S"},{"n":"Federico Chiesa","p":"ED / DC","r":"S"},{"n":"Cody Gakpo","p":"EI / ED / DC","r":"S"},{"n":"Hugo Ekitike","p":"DC","r":"S"},{"n":"Bradley Barcola","p":"EI / ED","r":"S"},{"n":"Lewis Koumas","p":"DC / EI / ED","r":"S"},{"n":"Jayden Danns","p":"DC","r":"S"}]},"Athletic Club":{"formacion":"4-2-3-1","jugadores":[{"n":"Unai Simón","p":"POR","r":"T"},{"n":"Dani Vivian","p":"DFC","r":"T"},{"n":"Aymeric Laporte","p":"DFC","r":"T"},{"n":"Hugo Rincón","p":"LD","r":"T"},{"n":"Yuri Berchiche","p":"LI","r":"T"},{"n":"Oihan Sancet","p":"MCO","r":"T"},{"n":"Iñigo Ruiz de Galarreta","p":"MC / MCD","r":"T"},{"n":"Beñat Gerenabarrena","p":"MC / MCD","r":"T"},{"n":"Iñaki Williams","p":"DC / ED","r":"T"},{"n":"Nico Williams","p":"EI / ED","r":"T"},{"n":"Robert Navarro","p":"ED / MCO","r":"T"},{"n":"Álex Padilla","p":"POR","r":"S"},{"n":"Mikel Santos","p":"POR","r":"S"},{"n":"Aitor Paredes","p":"DFC","r":"S"},{"n":"Yeray Álvarez","p":"DFC","r":"S"},{"n":"Jesús Areso","p":"LD","r":"S"},{"n":"Iker Monreal","p":"DFC","r":"S"},{"n":"Johaneko Louis-Jean","p":"LD","r":"S"},{"n":"Unai Egiluz","p":"DFC","r":"S"},{"n":"Beñat Prados","p":"MCD / MC","r":"S"},{"n":"Mikel Jauregizar","p":"MC / MCD","r":"S"},{"n":"Alejandro Rego","p":"MC","r":"S"},{"n":"Peio Canales","p":"MCO / MC","r":"S"},{"n":"Selton Sánchez","p":"MC","r":"S"},{"n":"Álex Berenguer","p":"EI / ED / MCO","r":"S"},{"n":"Gorka Guruzeta","p":"DC","r":"S"},{"n":"Maroan Sannadi","p":"DC","r":"S"},{"n":"Nico Serrano","p":"EI / ED","r":"S"},{"n":"Álvaro Djaló","p":"EI / ED","r":"S"},{"n":"Asier Hierro","p":"DC","r":"S"}]},"Juventus":{"formacion":"3-4-2-1","jugadores":[{"n":"Guglielmo Vicario","p":"POR","r":"T"},{"n":"Zeki Çelik","p":"LD / CAD / DFC","r":"T"},{"n":"Bremer","p":"DFC","r":"T"},{"n":"Pierre Kalulu","p":"DFC / LD","r":"T"},{"n":"Andrea Cambiaso","p":"LI / CAI / LD","r":"T"},{"n":"Jhon Lucumí","p":"DFC","r":"T"},{"n":"Teun Koopmeiners","p":"MC / MCD / MCO","r":"T"},{"n":"Weston McKennie","p":"MC / LD / CAD","r":"T"},{"n":"Nico González","p":"MCO / ED / EI","r":"T"},{"n":"Randal Kolo Muani","p":"DC / MP","r":"T"},{"n":"Nick Woltemade","p":"DC / MCO","r":"T"},{"n":"Kamil Grabara","p":"POR","r":"S"},{"n":"Carlo Pinsoglio","p":"POR","r":"S"},{"n":"Neto","p":"POR","r":"S"},{"n":"Federico Gatti","p":"DFC","r":"S"},{"n":"Lloyd Kelly","p":"DFC / LI","r":"S"},{"n":"Daniele Rugani","p":"DFC","r":"S"},{"n":"Juan Cabal","p":"DFC / LI","r":"S"},{"n":"Filippo Pagnucco","p":"LI / CAI","r":"S"},{"n":"Manuel Locatelli","p":"MC / MCD","r":"S"},{"n":"Douglas Luiz","p":"MC","r":"S"},{"n":"Kerim Alajbegović","p":"MCO / EI","r":"S"},{"n":"Khéphren Thuram","p":"MC","r":"S"},{"n":"Pape Matar Sarr","p":"MC / MCO","r":"S"},{"n":"Augusto Owusu","p":"MC / MCD","r":"S"},{"n":"Stefano Turco","p":"LD / MD","r":"S"},{"n":"Francisco Conceição","p":"ED / EI","r":"S"},{"n":"Kenan Yıldız","p":"MCO / MP","r":"S"},{"n":"Edon Zhegrova","p":"ED / EI","r":"S"},{"n":"Jérémie Boga","p":"EI / MCO","r":"S"},{"n":"Arkadiusz Milik","p":"DC","r":"S"},{"n":"Jeff Ekhator","p":"DC / ED","r":"S"},{"n":"Justin Oboavwoduo","p":"DC","r":"S"}]},"Chelsea":{"formacion":"4-2-3-1","jugadores":[{"n":"Emiliano Martínez","p":"POR","r":"T"},{"n":"Maxence Lacroix","p":"DFC","r":"T"},{"n":"Levi Colwill","p":"DFC","r":"T"},{"n":"Malo Gusto","p":"LD","r":"T"},{"n":"Pep Chavarría","p":"LI","r":"T"},{"n":"Cole Palmer","p":"MCO / ED","r":"T"},{"n":"Morgan Rogers","p":"MCO / EI","r":"T"},{"n":"Moisés Caicedo","p":"MCD","r":"T"},{"n":"Roméo Lavia","p":"MCD","r":"T"},{"n":"Pedro Neto","p":"ED / EI","r":"T"},{"n":"Danny Welbeck","p":"DC","r":"T"},{"n":"Teddy Sharman-Lowe","p":"POR","r":"S"},{"n":"Mike Penders","p":"POR","r":"S"},{"n":"Gabriel Slonina","p":"POR","r":"S"},{"n":"Marco Palestra","p":"LD","r":"S"},{"n":"Wesley Fofana","p":"DFC","r":"S"},{"n":"Jorrel Hato","p":"LI","r":"S"},{"n":"Reece James","p":"LD","r":"S"},{"n":"Aarón Anselmino","p":"DFC","r":"S"},{"n":"Josh Acheampong","p":"LD / DFC","r":"S"},{"n":"Olutayo Subuloye","p":"DFC","r":"S"},{"n":"Valentín Barco","p":"MC","r":"S"},{"n":"Jordan Henderson","p":"MC","r":"S"},{"n":"Reggie Watson","p":"MC","r":"S"},{"n":"Mahdi Nicoll-Jazuli","p":"MC","r":"S"},{"n":"João Pedro","p":"DC","r":"S"},{"n":"Jamie Gittens","p":"EI / ED","r":"S"},{"n":"Emmanuel Emegha","p":"DC","r":"S"},{"n":"Geovany Quenda","p":"ED","r":"S"},{"n":"Estêvão","p":"ED","r":"S"}]},"Atlético de Madrid":{"formacion":"4-4-2","jugadores":[{"n":"Jan Oblak","p":"POR","r":"T"},{"n":"Dávid Hancko","p":"DFC / LI","r":"T"},{"n":"Cristian Romero","p":"DFC","r":"T"},{"n":"Álex Grimaldo","p":"LI / MI","r":"T"},{"n":"Johnny Cardoso","p":"MCD / MC","r":"T"},{"n":"Koke","p":"MC","r":"T"},{"n":"Lee Kang-in","p":"MCO / MP / ED","r":"T"},{"n":"Pablo Barrios","p":"MC / MI","r":"T"},{"n":"Marcos Llorente","p":"LD / MD / MC","r":"T"},{"n":"Arnau Ortiz","p":"MI / MP / DC","r":"T"},{"n":"Giuliano Simeone","p":"MD / ED","r":"T"},{"n":"Juan Musso","p":"POR","r":"S"},{"n":"Salvi Esquivel","p":"POR","r":"S"},{"n":"Marc Pubill","p":"LD","r":"S"},{"n":"Robin Le Normand","p":"DFC","r":"S"},{"n":"Jorge Domínguez","p":"DFC","r":"S"},{"n":"Dani Martínez","p":"DEF","r":"S"},{"n":"Obed Vargas","p":"MC","r":"S"},{"n":"Rodri Mendoza","p":"MC","r":"S"},{"n":"Álex Baena","p":"MCO / MI","r":"S"},{"n":"Morten Hjulmand","p":"MCD / MC","r":"S"},{"n":"Jorge Castillo","p":"MC","r":"S"},{"n":"Alexander Sørloth","p":"DC","r":"S"},{"n":"Ademola Lookman","p":"EI / MP","r":"S"},{"n":"Jonathan David","p":"DC","r":"S"},{"n":"Julián Alvarez","p":"DC / MP","r":"S"}]},"Galatasaray":{"formacion":"4-2-3-1","jugadores":[{"n":"Uğurcan Çakır","p":"POR","r":"T"},{"n":"Ismail Jakobs","p":"LI","r":"T"},{"n":"Dávinson Sánchez","p":"DFC","r":"T"},{"n":"Abdülkerim Bardakcı","p":"DFC","r":"T"},{"n":"Roland Sallai","p":"LD / ED","r":"T"},{"n":"Gabriel Sara","p":"MC","r":"T"},{"n":"Yunus Akgün","p":"ED","r":"T"},{"n":"Lucas Torreira","p":"MCD","r":"T"},{"n":"Barış Alper Yılmaz","p":"EI / ED","r":"T"},{"n":"Aleksey Batrakov","p":"MCO","r":"T"},{"n":"Victor Osimhen","p":"DC","r":"T"},{"n":"Günay Güvenç","p":"POR","r":"S"},{"n":"Jankat Yılmaz","p":"POR","r":"S"},{"n":"Enes Emre Büyük","p":"POR","r":"S"},{"n":"El Chadaille Bitshiabu","p":"DFC","r":"S"},{"n":"Eren Elmalı","p":"LI","r":"S"},{"n":"Kaan Ayhan","p":"DFC / LD / MCD","r":"S"},{"n":"Kazımcan Karataş","p":"LI","r":"S"},{"n":"Wilfried Singo","p":"LD","r":"S"},{"n":"Arda Ünyay","p":"DFC","r":"S"},{"n":"Eyüp Aydın","p":"MCD","r":"S"},{"n":"Leroy Sané","p":"ED","r":"S"},{"n":"Lesley Ugochukwu","p":"MCD","r":"S"},{"n":"İlkay Gündoğan","p":"MC","r":"S"},{"n":"Rafael Leão","p":"EI","r":"S"},{"n":"Armando Güner","p":"ED","r":"S"},{"n":"Berat Luş","p":"EI","r":"S"},{"n":"Renato Nhaga","p":"MC","r":"S"},{"n":"Mario Lemina","p":"MCD","r":"S"},{"n":"Deniz Gül","p":"DC","r":"S"},{"n":"Ada Yüzgeç","p":"DC","r":"S"}]},"Aston Villa":{"formacion":"4-2-3-1","jugadores":[{"n":"Zion Suzuki","p":"POR","r":"T"},{"n":"Matty Cash","p":"LD","r":"T"},{"n":"Taylor Harwood-Bellis","p":"DFC","r":"T"},{"n":"Tyrone Mings","p":"DFC","r":"T"},{"n":"Ian Maatsen","p":"LI","r":"T"},{"n":"Ross Barkley","p":"MC","r":"T"},{"n":"John McGinn","p":"MC / ED","r":"T"},{"n":"Boubacar Kamara","p":"MCD","r":"T"},{"n":"Emiliano Buendía","p":"MCO","r":"T"},{"n":"Johan Manzambi","p":"MC / MI","r":"T"},{"n":"Nicolas Jackson","p":"DC","r":"T"},{"n":"Marco Bizot","p":"POR","r":"S"},{"n":"James Wright","p":"POR","r":"S"},{"n":"Victor Lindelöf","p":"DFC","r":"S"},{"n":"Matteo Ruggeri","p":"LI","r":"S"},{"n":"Pau Torres","p":"DFC","r":"S"},{"n":"Aaron Wan-Bissaka","p":"LD","r":"S"},{"n":"Modou Kéba Cissé","p":"DFC","r":"S"},{"n":"Travis Patterson","p":"LI","r":"S"},{"n":"Jamaldeen Jimoh-Aloba","p":"MCO","r":"S"},{"n":"Amadou Onana","p":"MCD","r":"S"},{"n":"Lamare Bogarde","p":"MCD / LD","r":"S"},{"n":"Leon Goretzka","p":"MCD / MC","r":"S"},{"n":"João Gomes","p":"MC","r":"S"},{"n":"Fletcher Boyd","p":"MCO","r":"S"},{"n":"Alejandro Garnacho","p":"EI","r":"S"},{"n":"Tammy Abraham","p":"DC","r":"S"},{"n":"Ibrahim Mbaye","p":"ED","r":"S"},{"n":"Brian Madjo","p":"DC","r":"S"},{"n":"Alysson","p":"ED","r":"S"},{"n":"George Hemmings","p":"EI","r":"S"},{"n":"Rory Wilson","p":"DC","r":"S"},{"n":"Mason Cotcher","p":"DC","r":"S"}]},"Bayern Múnich":{"formacion":"4-2-3-1","jugadores":[{"n":"Manuel Neuer","p":"POR","r":"T"},{"n":"Dayot Upamecano","p":"DFC","r":"T"},{"n":"Jonathan Tah","p":"DFC","r":"T"},{"n":"Alphonso Davies","p":"LI","r":"T"},{"n":"Konrad Laimer","p":"LD / MC","r":"T"},{"n":"Joshua Kimmich","p":"MCD / MC","r":"T"},{"n":"Jamal Musiala","p":"MCO","r":"T"},{"n":"Aleksandar Pavlović","p":"MCD / MC","r":"T"},{"n":"Harry Kane","p":"DC","r":"T"},{"n":"Luis Díaz","p":"EI","r":"T"},{"n":"Michael Olise","p":"ED / MCO","r":"T"},{"n":"Sven Ulreich","p":"POR","r":"S"},{"n":"Jannis Bärtl","p":"POR","r":"S"},{"n":"David Podar-Știube","p":"POR","r":"S"},{"n":"Jonas Urbig","p":"POR","r":"S"},{"n":"Leon Klanac","p":"POR","r":"S"},{"n":"Leonard Prescott","p":"POR","r":"S"},{"n":"Kim Min-jae","p":"DFC","r":"S"},{"n":"Nathaniel Brown","p":"LI / MI","r":"S"},{"n":"Hiroki Itō","p":"DFC / LI","r":"S"},{"n":"Sacha Boey","p":"LD","r":"S"},{"n":"Cassiano Kiala","p":"DFC","r":"S"},{"n":"Filip Pavić","p":"DFC","r":"S"},{"n":"Josip Stanišić","p":"LD / DFC","r":"S"},{"n":"Tarek Buchmann","p":"DFC","r":"S"},{"n":"Vincent Manuba","p":"LD / DFC","r":"S"},{"n":"Tom Bischof","p":"MC / MCD","r":"S"},{"n":"Ismael Saibari","p":"MC / MCO","r":"S"},{"n":"Erblin Osmani","p":"MC","r":"S"},{"n":"Bara Sapoko Ndiaye","p":"MC","r":"S"},{"n":"Lennart Karl","p":"MCO / ED","r":"S"},{"n":"David Santos Daiber","p":"MCD / MC","r":"S"},{"n":"Guido Della Rovere","p":"MCO / MC","r":"S"},{"n":"Serge Gnabry","p":"ED / EI / DC","r":"S"},{"n":"Bastian Assomo","p":"DC","r":"S"},{"n":"Noah Codjo-Evora","p":"DC","r":"S"},{"n":"Tim Binder","p":"ED","r":"S"},{"n":"Maycon Cardozo","p":"DC / EX","r":"S"}]},"Manchester City":{"formacion":"4-2-3-1","jugadores":[{"n":"Gerónimo Rulli","p":"POR","r":"T"},{"n":"Rúben Dias","p":"DFC","r":"T"},{"n":"Marc Guéhi","p":"DFC","r":"T"},{"n":"Matheus Nunes","p":"LD / MC","r":"T"},{"n":"Nico O'Reilly","p":"LI / MC / MCO","r":"T"},{"n":"Elliot Anderson","p":"MC / MCD","r":"T"},{"n":"Rayan Cherki","p":"MCO / ED","r":"T"},{"n":"Ayyoub Bouaddi","p":"MC / MCD","r":"T"},{"n":"Erling Haaland","p":"DC","r":"T"},{"n":"Jérémy Doku","p":"EI / ED","r":"T"},{"n":"Antoine Semenyo","p":"ED / EI","r":"T"},{"n":"Gianluigi Donnarumma","p":"POR","r":"S"},{"n":"Marcus Bettinelli","p":"POR","r":"S"},{"n":"Rayan Aït-Nouri","p":"LI","r":"S"},{"n":"Vitor Reis","p":"DFC / LD","r":"S"},{"n":"Joško Gvardiol","p":"DFC / LI","r":"S"},{"n":"Abdukodir Khusanov","p":"DFC / LD","r":"S"},{"n":"Kaden Braithwaite","p":"DFC","r":"S"},{"n":"Rico Lewis","p":"LD / MC","r":"S"},{"n":"Josh Wilson-Esbrand","p":"LI","r":"S"},{"n":"Mateo Kovačić","p":"MC / MCD","r":"S"},{"n":"Enzo Fernández","p":"MC / MCO / MCD","r":"S"},{"n":"Phil Foden","p":"MCO / EI / ED","r":"S"},{"n":"Iliman Ndiaye","p":"EI / ED","r":"S"},{"n":"Allan","p":"ED / EI","r":"S"},{"n":"Ryan McAidoo","p":"ED","r":"S"},{"n":"Floyd Samba","p":"MCO / DC","r":"S"}]},"Bayer Leverkusen":{"formacion":"3-4-2-1","jugadores":[{"n":"Mark Flekken","p":"POR","r":"T"},{"n":"Facundo Medina","p":"DFC / LI","r":"T"},{"n":"Miguel Gutiérrez","p":"LI / CAI","r":"T"},{"n":"Jarell Quansah","p":"DFC","r":"T"},{"n":"Edmond Tapsoba","p":"DFC","r":"T"},{"n":"Lucas Vázquez","p":"LD / ED","r":"T"},{"n":"Equi Fernández","p":"MCD / MC","r":"T"},{"n":"Malik Tillman","p":"MCO","r":"T"},{"n":"Aleix García","p":"MC / MCD","r":"T"},{"n":"Afonso Moreira","p":"EI / ED","r":"T"},{"n":"Patrik Schick","p":"DC","r":"T"},{"n":"Janis Blaswich","p":"POR","r":"S"},{"n":"Niklas Lomb","p":"POR","r":"S"},{"n":"Loïc Badé","p":"DFC","r":"S"},{"n":"Tim Oermann","p":"DFC / LD","r":"S"},{"n":"Guéla Doué","p":"LD","r":"S"},{"n":"Jonas Hofmann","p":"MCO / ED","r":"S"},{"n":"Robert Andrich","p":"MCD / MC","r":"S"},{"n":"Kennet Eichhorn","p":"MC","r":"S"},{"n":"Ibrahim Maza","p":"MCO / MP","r":"S"},{"n":"Montrell Culbreath","p":"MCO / DEL","r":"S"},{"n":"Martin Terrier","p":"EI / DC","r":"S"},{"n":"Moussa Diaby","p":"ED / EI","r":"S"},{"n":"Victor Boniface","p":"DC","r":"S"},{"n":"Nathan Tella","p":"ED / CAD","r":"S"},{"n":"Eliesse Ben Seghir","p":"EI / MCO","r":"S"},{"n":"Christian Kofane","p":"DC","r":"S"}]},"Real Betis":{"formacion":"4-2-3-1","jugadores":[{"n":"Álvaro Valles","p":"POR","r":"T"},{"n":"Héctor Bellerín","p":"LD","r":"T"},{"n":"Natan","p":"DFC","r":"T"},{"n":"Marc Bartra","p":"DFC","r":"T"},{"n":"Junior Firpo","p":"LI","r":"T"},{"n":"Nelson Deossa","p":"MC / MCD","r":"T"},{"n":"Marc Roca","p":"MCD / MC","r":"T"},{"n":"Isco","p":"MCO","r":"T"},{"n":"Cucho Hernández","p":"DC","r":"T"},{"n":"Abde Ezzalzouli","p":"EI","r":"T"},{"n":"Aitor Ruibal","p":"ED / LD","r":"T"},{"n":"Diego Conde","p":"POR","r":"S"},{"n":"Diego Llorente","p":"DFC","r":"S"},{"n":"Fran García","p":"LI","r":"S"},{"n":"Ángel Ortiz","p":"LD / MC","r":"S"},{"n":"Valentín Gómez","p":"DFC","r":"S"},{"n":"Facundo Bernal","p":"MCD / MC","r":"S"},{"n":"Pablo Fornals","p":"MC / MCO / ED","r":"S"},{"n":"Álvaro Fidalgo","p":"MC / MCO","r":"S"},{"n":"Rodrigo Riquelme","p":"EI / MCO","r":"S"},{"n":"Giovani Lo Celso","p":"MCO / MC","r":"S"},{"n":"Dani Ceballos","p":"MC","r":"S"},{"n":"Antony","p":"ED","r":"S"},{"n":"Iker Losada","p":"MCO / MP / DC","r":"S"},{"n":"Troy Parrott","p":"DC","r":"S"}]},"Tottenham":{"formacion":"4-2-3-1","jugadores":[{"n":"Antonín Kinský","p":"POR","r":"T"},{"n":"Andy Robertson","p":"LI","r":"T"},{"n":"Jan Paul van Hecke","p":"DFC","r":"T"},{"n":"Pedro Porro","p":"LD / CAD","r":"T"},{"n":"Micky van de Ven","p":"DFC / LI","r":"T"},{"n":"James Maddison","p":"MCO / ED","r":"T"},{"n":"Sandro Tonali","p":"MC / MCD","r":"T"},{"n":"Mateus Fernandes","p":"MC / MCD","r":"T"},{"n":"Mathys Tel","p":"EI / ED / DC","r":"T"},{"n":"Dominic Solanke","p":"DC","r":"T"},{"n":"Mohammed Kudus","p":"ED / MCO / DC","r":"T"},{"n":"Martin Dúbravka","p":"POR","r":"S"},{"n":"Brandon Austin","p":"POR","r":"S"},{"n":"Tosin Adarabioyo","p":"DFC","r":"S"},{"n":"Marcos Senesi","p":"DFC","r":"S"},{"n":"Destiny Udogie","p":"LI / CAI","r":"S"},{"n":"Ben Davies","p":"DFC / LI","r":"S"},{"n":"Xavi Simons","p":"MCO / EI","r":"S"},{"n":"Conor Gallagher","p":"MC / MCD / MCO","r":"S"},{"n":"Archie Gray","p":"MCD / LD / DFC / MC","r":"S"},{"n":"Lucas Bergvall","p":"MC / MCO","r":"S"},{"n":"Rodrigo Bentancur","p":"MCD / MC","r":"S"},{"n":"Richarlison","p":"DC / EI","r":"S"},{"n":"Sávio (Savinho)","p":"EI / ED","r":"S"},{"n":"Dejan Kulusevski","p":"MCO / ED / DC","r":"S"},{"n":"Omar Marmoush","p":"DC / EI","r":"S"},{"n":"Mykhaylo Mudryk","p":"EI","r":"S"},{"n":"Wilson Odobert","p":"EI / ED / MCO","r":"S"},{"n":"Luca Williams-Barnett","p":"EI / DC","r":"S"}]},"Inter de Milán":{"formacion":"3-5-2","jugadores":[{"n":"Josep Martínez","p":"POR","r":"T"},{"n":"John Stones","p":"DFC / MCD","r":"T"},{"n":"Manuel Akanji","p":"DFC","r":"T"},{"n":"Federico Dimarco","p":"CAI / MI / LI","r":"T"},{"n":"Alessandro Bastoni","p":"DFC","r":"T"},{"n":"Djed Spence","p":"CAD / LD / LI","r":"T"},{"n":"Hakan Çalhanoğlu","p":"MCD / MC","r":"T"},{"n":"Curtis Jones","p":"MC / MCO / MCD","r":"T"},{"n":"Nicolò Barella","p":"MC","r":"T"},{"n":"Marcus Thuram","p":"DC","r":"T"},{"n":"Lautaro Martínez","p":"DC","r":"T"},{"n":"Raffaele Di Gennaro","p":"POR","r":"S"},{"n":"Ivan Provedel","p":"POR","r":"S"},{"n":"Benjamin Pavard","p":"DFC / LD","r":"S"},{"n":"Carlos Augusto","p":"CAI / LI / DFC","r":"S"},{"n":"Yann Aurel Bisseck","p":"DFC / LD","r":"S"},{"n":"Leonardo Bovio","p":"DFC","r":"S"},{"n":"Aleksandar Stanković","p":"MCD / MC / DFC","r":"S"},{"n":"Piotr Zieliński","p":"MC / MCO / MCD","r":"S"},{"n":"Petar Sučić","p":"MC / MCD","r":"S"},{"n":"Luis Henrique","p":"ED / EI / CAD","r":"S"},{"n":"Andy Diouf","p":"MC / MD / CAD","r":"S"},{"n":"Henrikh Mkhitaryan","p":"MC / MCO","r":"S"},{"n":"Ange-Yoan Bonny","p":"DC","r":"S"},{"n":"Francesco Pio Esposito","p":"DC","r":"S"}]},"Manchester United":{"formacion":"4-2-3-1","jugadores":[{"n":"Senne Lammens","p":"POR","r":"T"},{"n":"Diogo Dalot","p":"LD / LI","r":"T"},{"n":"Harry Maguire","p":"DFC","r":"T"},{"n":"Lisandro Martínez","p":"DFC","r":"T"},{"n":"Leny Yoro","p":"DFC","r":"T"},{"n":"Luke Shaw","p":"LI","r":"T"},{"n":"Bruno Fernandes","p":"MCO / MC","r":"T"},{"n":"Youri Tielemans","p":"MC / MCD","r":"T"},{"n":"Kobbie Mainoo","p":"MC / MCD","r":"T"},{"n":"Matheus Cunha","p":"DC / MP / EI","r":"T"},{"n":"Bryan Mbeumo","p":"ED / DC","r":"T"},{"n":"Karl Darlow","p":"POR","r":"S"},{"n":"Noussair Mazraoui","p":"LD / LI","r":"S"},{"n":"Matthijs de Ligt","p":"DFC","r":"S"},{"n":"Patrick Dorgu","p":"LI / CAI / ED","r":"S"},{"n":"Ayden Heaven","p":"DFC","r":"S"},{"n":"Harry Amass","p":"LI","r":"S"},{"n":"Mason Mount","p":"MCO / MC","r":"S"},{"n":"Andrey Santos","p":"MC / MCD","r":"S"},{"n":"Carlos Baleba","p":"MCD / MC","r":"S"},{"n":"Tyler Fletcher","p":"MC","r":"S"},{"n":"Marcus Rashford","p":"EI / DC","r":"S"},{"n":"Joshua Zirkzee","p":"DC / MP","r":"S"},{"n":"Amad Diallo","p":"ED / MCO","r":"S"},{"n":"Benjamin Šeško","p":"DC","r":"S"},{"n":"Shea Lacey","p":"ED / MCO","r":"S"}]},"Arsenal":{"formacion":"4-2-3-1","jugadores":[{"n":"David Raya","p":"POR","r":"T"},{"n":"Ben White","p":"LD / DFC","r":"T"},{"n":"Gabriel Magalhães","p":"DFC","r":"T"},{"n":"Ezri Konsa","p":"DFC / LD","r":"T"},{"n":"Riccardo Calafiori","p":"LI / DFC / LD","r":"T"},{"n":"Martin Ødegaard","p":"MCO / MC","r":"T"},{"n":"Bruno Guimarães","p":"MC / MCD","r":"T"},{"n":"Declan Rice","p":"MCD / MC","r":"T"},{"n":"Bukayo Saka","p":"ED","r":"T"},{"n":"Christos Tzolis","p":"EI / ED","r":"T"},{"n":"Kai Havertz","p":"DC / MCO","r":"T"},{"n":"Kepa Arrizabalaga","p":"POR","r":"S"},{"n":"Illan Meslier","p":"POR","r":"S"},{"n":"William Saliba","p":"DFC","r":"S"},{"n":"Cristhian Mosquera","p":"DFC / LD","r":"S"},{"n":"Piero Hincapié","p":"DFC / LI","r":"S"},{"n":"Jurriën Timber","p":"LD / LI / DFC","r":"S"},{"n":"Myles Lewis-Skelly","p":"LI / MCD / MC","r":"S"},{"n":"Eberechi Eze","p":"MCO / EI","r":"S"},{"n":"Mikel Merino","p":"MC / MCO / DC","r":"S"},{"n":"Martín Zubimendi","p":"MCD / MC","r":"S"},{"n":"Viktor Gyökeres","p":"DC","r":"S"},{"n":"Noni Madueke","p":"ED / EI","r":"S"},{"n":"Max Dowman","p":"ED / MCO","r":"S"}]},"Real Madrid":{"formacion":"4-3-3","jugadores":[{"n":"Thibaut Courtois","p":"POR","r":"T"},{"n":"Dean Huijsen","p":"DFC","r":"T"},{"n":"Trent Alexander-Arnold","p":"LD","r":"T"},{"n":"Marc Cucurella","p":"LI","r":"T"},{"n":"Antonio Rüdiger","p":"DFC","r":"T"},{"n":"Jude Bellingham","p":"MCO / MC","r":"T"},{"n":"Federico Valverde","p":"MC / ED","r":"T"},{"n":"Aurélien Tchouaméni","p":"MCD / MC","r":"T"},{"n":"Arda Güler","p":"ED / MCO","r":"T"},{"n":"Vinícius Júnior","p":"EI","r":"T"},{"n":"Kylian Mbappé","p":"DC / EI","r":"T"},{"n":"Andriy Lunin","p":"POR","r":"S"},{"n":"Raúl Asencio","p":"DFC / LD","r":"S"},{"n":"Éder Militão","p":"DFC","r":"S"},{"n":"Ibrahima Konaté","p":"DFC","r":"S"},{"n":"Álvaro Carreras","p":"LI","r":"S"},{"n":"Ferland Mendy","p":"LI","r":"S"},{"n":"Denzel Dumfries","p":"LD","r":"S"},{"n":"Eduardo Camavinga","p":"MC / MCD / LI","r":"S"},{"n":"Bernardo Silva","p":"MC / MCO / ED","r":"S"},{"n":"Endrick","p":"DC","r":"S"},{"n":"Rodrygo","p":"ED / EI / DC","r":"S"},{"n":"Carlos Espí","p":"DC","r":"S"},{"n":"Brahim Díaz","p":"MCO / ED","r":"S"},{"n":"Yan Diomande","p":"EI / ED","r":"S"}]},"Napoli":{"formacion":"4-3-3","jugadores":[{"n":"Vanja Milinković-Savić","p":"POR","r":"T"},{"n":"Amir Rrahmani","p":"DFC","r":"T"},{"n":"Rafa Marín","p":"DFC","r":"T"},{"n":"Mathías Olivera","p":"LI","r":"T"},{"n":"Giovanni Di Lorenzo","p":"LD","r":"T"},{"n":"Scott McTominay","p":"MC / MCO","r":"T"},{"n":"Kevin De Bruyne","p":"MCO / MC","r":"T"},{"n":"Stanislav Lobotka","p":"MCD / MC","r":"T"},{"n":"Rasmus Højlund","p":"DC","r":"T"},{"n":"Matteo Politano","p":"ED","r":"T"},{"n":"Noa Lang","p":"EI","r":"T"},{"n":"Alex Meret","p":"POR","r":"S"},{"n":"Nikita Contini","p":"POR","r":"S"},{"n":"Costantino Favasuli","p":"LD / CAR","r":"S"},{"n":"Alessandro Buongiorno","p":"DFC","r":"S"},{"n":"Benoît Badiashile","p":"DFC","r":"S"},{"n":"Sam Beukema","p":"DFC","r":"S"},{"n":"Luca Marianucci","p":"DFC","r":"S"},{"n":"Leonardo Spinazzola","p":"LI / CAR","r":"S"},{"n":"Billy Gilmour","p":"MCD / MC","r":"S"},{"n":"Antonio Vergara","p":"MCO / MC","r":"S"},{"n":"André-Frank Zambo Anguissa","p":"MC / MCD","r":"S"},{"n":"David Neres","p":"ED / EI","r":"S"},{"n":"Lorenzo Lucca","p":"DC","r":"S"},{"n":"Giovane","p":"DC / ED","r":"S"},{"n":"Alisson Santos","p":"EI / ED","r":"S"}]},"Borussia Dortmund":{"formacion":"3-4-2-1","jugadores":[{"n":"Gregor Kobel","p":"POR","r":"T"},{"n":"Waldemar Anton","p":"DFC","r":"T"},{"n":"Nico Schlotterbeck","p":"DFC","r":"T"},{"n":"Joane Gadou","p":"DFC","r":"T"},{"n":"Daniel Svensson","p":"CAR / LI","r":"T"},{"n":"Julian Ryerson","p":"CAR / LD","r":"T"},{"n":"Jobe Bellingham","p":"MCO / MC","r":"T"},{"n":"Felix Nmecha","p":"MC / MCD","r":"T"},{"n":"Maximilian Beier","p":"MCO / DC","r":"T"},{"n":"Joey Veerman","p":"MC / MCD","r":"T"},{"n":"Serhou Guirassy","p":"DC","r":"T"},{"n":"Patrick Drewes","p":"POR","r":"S"},{"n":"Silas Ostrzinski","p":"POR","r":"S"},{"n":"Alexander Meyer","p":"POR","r":"S"},{"n":"Ramy Bensebaini","p":"DFC / LI","r":"S"},{"n":"Emre Can","p":"DFC / MCD","r":"S"},{"n":"Kauã Prates","p":"LI / CAR","r":"S"},{"n":"Filippo Mané","p":"DFC","r":"S"},{"n":"Jan-Luca Riedl","p":"DFC","r":"S"},{"n":"Luca Reggiani","p":"DFC","r":"S"},{"n":"Carney Chukwuemeka","p":"MC / MCO","r":"S"},{"n":"Ethan Nwaneri","p":"MCO / ED","r":"S"},{"n":"Konstantinos Karetsas","p":"MCO / ED","r":"S"},{"n":"Marcel Sabitzer","p":"MC","r":"S"},{"n":"Justin Lerma","p":"MCO / MC","r":"S"},{"n":"Enzo dos Santos","p":"MC","r":"S"},{"n":"Giannis Konstantelias","p":"MCO / EI","r":"S"},{"n":"Mussa Kaba","p":"MCD / MC","r":"S"},{"n":"Fábio Silva","p":"DC","r":"S"},{"n":"Samuele Inácio","p":"DC / MCO","r":"S"},{"n":"Mathis Albert","p":"ED / EI","r":"S"}]},"Barcelona":{"formacion":"4-2-3-1","jugadores":[{"n":"Joan Garcia","p":"POR","r":"T"},{"n":"Alejandro Balde","p":"LI","r":"T"},{"n":"Pau Cubarsí","p":"DFC","r":"T"},{"n":"Jules Koundé","p":"LD / DFC","r":"T"},{"n":"Eric García","p":"DFC / MCD","r":"T"},{"n":"Fermín López","p":"MCO / MC","r":"T"},{"n":"Pedri","p":"MC","r":"T"},{"n":"Rodri","p":"MCD / MC","r":"T"},{"n":"Gabriel Jesus","p":"DC","r":"T"},{"n":"Lamine Yamal","p":"ED","r":"T"},{"n":"Raphinha","p":"EI / MCO","r":"T"},{"n":"Wojciech Szczęsny","p":"POR","r":"S"},{"n":"Dominik Livaković","p":"POR","r":"S"},{"n":"João Cancelo","p":"LD / LI","r":"S"},{"n":"Xavi Espart","p":"LD / DFC","r":"S"},{"n":"Andreas Christensen","p":"DFC","r":"S"},{"n":"Gerard Martín","p":"LI / DFC","r":"S"},{"n":"Brian Fariñas","p":"MCD / MC","r":"S"},{"n":"Gavi","p":"MC","r":"S"},{"n":"Dani Olmo","p":"MCO / EI","r":"S"},{"n":"Frenkie de Jong","p":"MC / MCD","r":"S"},{"n":"Marc Bernal","p":"MCD","r":"S"},{"n":"Karim Adeyemi","p":"DC / EI / ED","r":"S"},{"n":"Anthony Gordon","p":"EI / DC","r":"S"},{"n":"Roony Bardghji","p":"ED","r":"S"}]},"PSG":{"formacion":"4-3-3","jugadores":[{"n":"Matvey Safonov","p":"POR","r":"T"},{"n":"Achraf Hakimi","p":"LD","r":"T"},{"n":"Marquinhos","p":"DFC","r":"T"},{"n":"Nuno Mendes","p":"LI","r":"T"},{"n":"Willian Pacho","p":"DFC","r":"T"},{"n":"Vitinha","p":"MC / MCD","r":"T"},{"n":"Warren Zaïre-Emery","p":"MC","r":"T"},{"n":"João Neves","p":"MC / MCD","r":"T"},{"n":"Khvicha Kvaratskhelia","p":"EI","r":"T"},{"n":"Ferran Torres","p":"DC / ED","r":"T"},{"n":"Ousmane Dembélé","p":"ED / DC","r":"T"},{"n":"Alessandro Longoni","p":"POR","r":"S"},{"n":"Lucas Chevalier","p":"POR","r":"S"},{"n":"Lucas Beraldo","p":"DFC","r":"S"},{"n":"Illia Zabarnyi","p":"DFC","r":"S"},{"n":"Lucas Digne","p":"LI","r":"S"},{"n":"Lucas Hernandez","p":"DFC / LI","r":"S"},{"n":"David Boly","p":"LD / DFC","r":"S"},{"n":"Fabián Ruiz","p":"MC","r":"S"},{"n":"Maghnes Akliouche","p":"MCO / ED","r":"S"},{"n":"Senny Mayulu","p":"MC / MCO","r":"S"},{"n":"Dro Fernández","p":"MC / MCO","r":"S"},{"n":"Désiré Doué","p":"EI / MCO / ED","r":"S"},{"n":"Mika Godts","p":"EI","r":"S"},{"n":"Quentin Ndjantou","p":"DC / ED","r":"S"}]},"AC Milan":{"formacion":"3-4-2-1","jugadores":[{"n":"Mike Maignan","p":"POR","r":"T"},{"n":"Koni De Winter","p":"DFC / LD","r":"T"},{"n":"Strahinja Pavlović","p":"DFC","r":"T"},{"n":"Davide Bartesaghi","p":"LI / DFC / CAI","r":"T"},{"n":"Mario Gila","p":"DFC / LD","r":"T"},{"n":"Christian Pulisic","p":"MCO / ED / EI","r":"T"},{"n":"Luka Modrić","p":"MCD / MC / MCO","r":"T"},{"n":"Diego Moreira","p":"MI / CAI / MD","r":"T"},{"n":"Alphadjo Cisse","p":"MCO / EI / MP","r":"T"},{"n":"Yunus Musah","p":"MC / MCD","r":"T"},{"n":"Gonçalo Ramos","p":"DC","r":"T"},{"n":"Pietro Terracciano","p":"POR","r":"S"},{"n":"Lorenzo Torriani","p":"POR","r":"S"},{"n":"Pervis Estupiñán","p":"LI / CAI / MI","r":"S"},{"n":"Sankhoun Diawara","p":"DFC / LI","r":"S"},{"n":"Fikayo Tomori","p":"DFC / LD","r":"S"},{"n":"Valeri Vladimirov","p":"DFC","r":"S"},{"n":"Filippo Terracciano","p":"DFC / LD / LI","r":"S"},{"n":"Matteo Gabbia","p":"DFC / MCD","r":"S"},{"n":"Ruben Loftus-Cheek","p":"MCO / MC / MCD","r":"S"},{"n":"Adrien Rabiot","p":"MC / MCO / MCD","r":"S"},{"n":"Omari Hutchinson","p":"MCO / ED / CAD","r":"S"},{"n":"Christian Comotto","p":"MC","r":"S"},{"n":"Ardon Jashari","p":"MCD / MC","r":"S"},{"n":"Alexis Saelemaekers","p":"MD / CAD / MCO","r":"S"},{"n":"Samuel Chukwueze","p":"ED / CAD / MD","r":"S"},{"n":"Francesco Camarda","p":"DC","r":"S"}]},"Roma":{"formacion":"3-4-2-1","jugadores":[{"n":"Mile Svilar","p":"POR","r":"T"},{"n":"Devyne Rensch","p":"CAD / CAI","r":"T"},{"n":"Evan Ndicka","p":"DFC","r":"T"},{"n":"Mario Hermoso","p":"DFC / LI","r":"T"},{"n":"Leonardo Balerdi","p":"DFC","r":"T"},{"n":"Emanuele Lulli","p":"CAD","r":"T"},{"n":"Bryan Cristante","p":"MCD / MC / DFC","r":"T"},{"n":"Marten de Roon","p":"MCD / MC","r":"T"},{"n":"Donyell Malen","p":"DC / EI","r":"T"},{"n":"Matías Soulé","p":"ED / MP","r":"T"},{"n":"Paulo Dybala","p":"ED / MCO / MP","r":"T"},{"n":"Devis Vásquez","p":"POR","r":"S"},{"n":"Giorgio De Marzi","p":"POR","r":"S"},{"n":"Pierluigi Gollini","p":"POR","r":"S"},{"n":"Konstantinos Koulierakis","p":"DFC","r":"S"},{"n":"Nahuel Molina","p":"CAD / CAI","r":"S"},{"n":"Gianluca Mancini","p":"DFC / LD","r":"S"},{"n":"Wesley","p":"CAD / CAI","r":"S"},{"n":"Daniele Ghilardi","p":"DFC","r":"S"},{"n":"Lorenzo Pellegrini","p":"MCO / MC","r":"S"},{"n":"Manu Koné","p":"MC / MCD","r":"S"},{"n":"Niccolò Pisilli","p":"MC / MCO","r":"S"},{"n":"Alessandro Di Nunzio","p":"MC","r":"S"},{"n":"Rodrigo Mora","p":"MCO / EI","r":"S"},{"n":"Santiago Castro","p":"DC","r":"S"},{"n":"Antonio Arena","p":"DC","r":"S"}]}};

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

// BOMBOS CHAMPIONS (11 FUERTES vs 11 MEDIOS/DÉBILES PARA JORNADAS 1-11 PAREJAS)
const BOMBO_FUERTES = [
  { manager: "Cesar", equipo: "Real Madrid" },
  { manager: "Migue", equipo: "Barcelona" },
  { manager: "Martín", equipo: "PSG" },
  { manager: "Iván", equipo: "Bayern Múnich" },
  { manager: "Jorge", equipo: "Manchester City" },
  { manager: "José Luis", equipo: "Arsenal" },
  { manager: "Carlos", equipo: "Liverpool" },
  { manager: "Garcia", equipo: "Inter de Milán" },
  { manager: "Aldo", equipo: "Atlético de Madrid" },
  { manager: "Alex", equipo: "Chelsea" },
  { manager: "Luka MVP", equipo: "AC Milan" }
];

const BOMBO_MEDIOS = [
  { manager: "García", equipo: "Juventus" },
  { manager: "Tata", equipo: "Borussia Dortmund" },
  { manager: "Alejandro", equipo: "Manchester United" },
  { manager: "Yeyyo", equipo: "Tottenham" },
  { manager: "Tetos", equipo: "Napoli" },
  { manager: "Dylan", equipo: "Aston Villa" },
  { manager: "Joseph", equipo: "Real Betis" },
  { manager: "Hugo", equipo: "Galatasaray" },
  { manager: "Edgar", equipo: "Athletic Club" },
  { manager: "Félix", equipo: "Bayer Leverkusen" },
  { manager: "Luis Fernando", equipo: "Roma" }
];

// GENERADOR DETERMINÍSTICO DEL CALENDARIO CHAMPIONS (21 JORNADAS TODOS CONTRA TODOS · 22 EQUIPOS)
const generarCalendarioChampions = () => {
  const jornadas = [];
  const roundRobinImpar = (lista) => {
    const arr = [...lista, null]; // 12 posiciones (11 equipos + descanso)
    const n = arr.length;
    const rondas = [];
    for (let r = 0; r < n - 1; r++) {
      const partidosRonda = [];
      let libre = null;
      for (let i = 0; i < n / 2; i++) {
        const t1 = r % 2 === 0 ? arr[i] : arr[n - 1 - i];
        const t2 = r % 2 === 0 ? arr[n - 1 - i] : arr[i];
        if (!t1) libre = t2;
        else if (!t2) libre = t1;
        else partidosRonda.push({ local: t1, visitante: t2 });
      }
      rondas.push({ partidos: partidosRonda, libre });
      arr.splice(1, 0, arr.pop());
    }
    return rondas;
  };

  const rondasA = roundRobinImpar(BOMBO_FUERTES);
  const rondasB = roundRobinImpar(BOMBO_MEDIOS);

  // Jornadas 1 a 11: 5 duelos Bombo A, 5 duelos Bombo B y 1 cruce entre los libres de cada bombo
  for (let j = 0; j < 11; j++) {
    const cruceLibre = j % 2 === 0
      ? { local: rondasA[j].libre, visitante: rondasB[j].libre }
      : { local: rondasB[j].libre, visitante: rondasA[j].libre };
    jornadas.push({
      numero: j + 1,
      etiqueta: `Jornada ${j + 1}`,
      partidos: [...rondasA[j].partidos, ...rondasB[j].partidos, cruceLibre]
    });
  }

  // Jornadas 12 a 21: los 10 cruces mixtos restantes (k = 1..10)
  for (let k = 1; k <= 10; k++) {
    const partidosInter = [];
    for (let i = 0; i < 11; i++) {
      const eqA = BOMBO_FUERTES[i];
      const eqB = BOMBO_MEDIOS[(i + k) % 11];
      const local = (i + k) % 2 === 0 ? eqA : eqB;
      const visitante = (i + k) % 2 === 0 ? eqB : eqA;
      partidosInter.push({ local, visitante });
    }
    jornadas.push({
      numero: 11 + k,
      etiqueta: `Jornada ${11 + k}`,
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
  if ((n1 === 'milan' || n1 === 'ac milan') && (n2 === 'milan' || n2 === 'ac milan')) return true;
  if ((n1 === 'roma' || n1 === 'as roma') && (n2 === 'roma' || n2 === 'as roma')) return true;
  if ((n1.includes('athletic') || n1.includes('bilbao')) && (n2.includes('athletic') || n2.includes('bilbao'))) return true;
  if (n1.includes('leverkusen') && n2.includes('leverkusen')) return true;
  if (n1.includes('bayern') && n2.includes('bayern')) return true;
  if ((n1 === 'madrid' || n1 === 'real madrid') && (n2 === 'madrid' || n2 === 'real madrid')) return true;
  // Evitar falso positivo entre "AC Milan" e "Inter de Milán"
  if ((n1.includes('inter') && !n2.includes('inter')) || (!n1.includes('inter') && n2.includes('inter'))) return false;
  return n1.includes(n2) || n2.includes(n1);
};

const obtenerPlantilla = (equipoBuscado, torneo) => {
  if (!equipoBuscado) return ['Plantilla no registrada'];
  if (torneo === 'champions') {
    for (const [nombreEquipo, data] of Object.entries(PLANTILLAS_CHAMPIONS_DETALLE)) {
      if (equiposCoinciden(nombreEquipo, equipoBuscado)) {
        return data.jugadores.map(j => j.n);
      }
    }
    return ['Plantilla no registrada'];
  }
  for (const [nombreEquipo, jugadores] of Object.entries(PLANTILLAS_LIGAMX)) {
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
    if (vista === 'liguilla' || vista === 'calendario' || vista === 'plantillas' || vista === 'tarjeta') {
      setVista('tabla');
    }
  };

  const esCL = torneo === 'champions';
  const partidos = esCL ? partidosCL : partidosMX;
  const jugadores = esCL ? jugadoresCL : jugadoresMX;
  const colPartidos = esCL ? 'partidos_champions' : 'partidos';
  const colJugadores = esCL ? 'jugadores_champions' : 'jugadores';

  return (
    <div className="min-h-screen bg-slate-50 font-sans text-slate-800 pb-12 text-left">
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
              <>
                <button onClick={() => setVista('calendario')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-semibold transition-all flex-grow ${vista === 'calendario' ? 'bg-indigo-600 shadow-md text-white' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'}`}>🗓️ Calendario</button>
                <button onClick={() => setVista('plantillas')} className={`px-3 py-2.5 rounded-xl text-[11px] sm:text-sm font-semibold transition-all flex-grow ${vista === 'plantillas' ? 'bg-indigo-600 shadow-md text-white' : 'text-slate-300 hover:text-white hover:bg-slate-700/50'}`}>👥 Plantillas</button>
              </>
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
        {vista === 'plantillas' && esCL && <VistaPlantillasChampions partidos={partidosCL} jugadores={jugadoresCL} />}
        {vista === 'goleadores' && <VistaGoleadores partidos={partidos} jugadores={jugadores} />}
        {vista === 'resultados' && <VistaResultados partidos={partidos} jugadores={jugadores} />}
        {vista === 'reportar' && <VistaReportar jugadores={jugadores} torneo={torneo} colPartidos={colPartidos} setVista={setVista} setResultadoReciente={setResultadoReciente} />}
        {vista === 'tarjeta' && <TarjetaResultado resultado={resultadoReciente} jugadores={jugadores} torneo={torneo} setVista={setVista} />}
        {vista === 'admin' && <VistaAdmin partidos={partidos} jugadores={jugadores} jugadoresMX={jugadoresMX} torneo={torneo} colPartidos={colPartidos} colJugadores={colJugadores} jornadasLiberadas={jornadasLiberadas} db={db} />}
      </main>
    </div>
  );
}

// VISTA: PLANTILLAS CHAMPIONS (FORMACIÓN HABITUAL + POSICIÓN, NOMBRE, AMARILLAS Y GOLES)
function VistaPlantillasChampions({ partidos, jugadores }) {
  const equiposLista = Object.keys(PLANTILLAS_CHAMPIONS_DETALLE);
  const [equipoSel, setEquipoSel] = useState(equiposLista[0]);

  const dataEquipo = PLANTILLAS_CHAMPIONS_DETALLE[equipoSel];
  const managerRegistrado = jugadores.find(j => equiposCoinciden(j.equipo, equipoSel))?.nombre;
  const managerDefault = [...BOMBO_FUERTES, ...BOMBO_MEDIOS].find(b => equiposCoinciden(b.equipo, equipoSel))?.manager || '';
  const manager = managerRegistrado || managerDefault;

  // Calcular goles y tarjetas amarillas por jugador de este equipo desde los partidos de Champions
  const stats = {};
  let totalGolesEquipo = 0;
  let totalAmarillasEquipo = 0;

  partidos.forEach(p => {
    if (p.incidencias && Array.isArray(p.incidencias)) {
      p.incidencias.forEach(inc => {
        if (!inc.jugador || !equiposCoinciden(inc.equipo, equipoSel)) return;
        const key = normalizarNombre(inc.jugador);
        if (!stats[key]) stats[key] = { goles: 0, amarillas: 0 };
        if (inc.tipo === '⚽ Gol') {
          const cant = inc.cantidad ? parseInt(inc.cantidad) : 1;
          stats[key].goles += cant;
          totalGolesEquipo += cant;
        } else if (inc.tipo === '🟨 Tarjeta Amarilla') {
          stats[key].amarillas += 1;
          totalAmarillasEquipo += 1;
        }
      });
    } else if (p.anotadores && Array.isArray(p.anotadores)) {
      p.anotadores.forEach(a => {
        const match = a.match(/(⚽|🟨) (.*?)(?: x(\d+))? \((.*?)\)/);
        if (match && equiposCoinciden(match[4].trim(), equipoSel)) {
          const key = normalizarNombre(match[2].trim());
          if (!stats[key]) stats[key] = { goles: 0, amarillas: 0 };
          if (match[1] === '⚽') {
            const cant = match[3] ? parseInt(match[3]) : 1;
            stats[key].goles += cant;
            totalGolesEquipo += cant;
          } else if (match[1] === '🟨') {
            stats[key].amarillas += 1;
            totalAmarillasEquipo += 1;
          }
        }
      });
    }
  });

  const titulares = dataEquipo.jugadores.filter(j => j.r === 'T');
  const suplentes = dataEquipo.jugadores.filter(j => j.r !== 'T');

  const renderFilas = (lista) => lista.map((jug, idx) => {
    const st = stats[normalizarNombre(jug.n)] || { goles: 0, amarillas: 0 };
    return (
      <div key={idx} className="flex items-center py-2.5 px-3 sm:px-4 text-xs sm:text-sm hover:bg-indigo-50/30 transition-colors">
        <div className="w-20 sm:w-24 flex-shrink-0">
          <span className="inline-block bg-slate-100 text-slate-600 font-bold text-[10px] px-2 py-0.5 rounded-md truncate max-w-full">
            {jug.p || '-'}
          </span>
        </div>
        <div className="flex-1 font-bold text-slate-800 truncate pr-2">{jug.n}</div>
        <div className="w-14 text-center">
          {st.amarillas > 0 ? (
            <span className="inline-flex items-center justify-center bg-amber-100 text-amber-800 font-black text-xs px-2 py-0.5 rounded-full">
              🟨 {st.amarillas}
            </span>
          ) : (
            <span className="text-slate-300 font-semibold">0</span>
          )}
        </div>
        <div className="w-14 text-center">
          {st.goles > 0 ? (
            <span className="inline-flex items-center justify-center bg-indigo-100 text-indigo-700 font-black text-xs px-2 py-0.5 rounded-full">
              ⚽ {st.goles}
            </span>
          ) : (
            <span className="text-slate-300 font-semibold">0</span>
          )}
        </div>
      </div>
    );
  });

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl shadow-md border border-slate-100 p-4">
        <label className="block text-[11px] font-bold text-slate-400 uppercase tracking-widest mb-2 text-center">
          Seleccionar Equipo
        </label>
        <select
          value={equipoSel}
          onChange={e => setEquipoSel(e.target.value)}
          className="w-full max-w-md mx-auto block p-3 bg-slate-50 border border-slate-200 rounded-xl font-bold text-slate-800 text-sm focus:ring-2 focus:ring-indigo-500 outline-none"
        >
          {equiposLista.map(eq => {
            const mgr = jugadores.find(j => equiposCoinciden(j.equipo, eq))?.nombre ||
                        [...BOMBO_FUERTES, ...BOMBO_MEDIOS].find(b => equiposCoinciden(b.equipo, eq))?.manager || '';
            return <option key={eq} value={eq}>{eq}{mgr ? ` (${mgr})` : ''}</option>;
          })}
        </select>
      </div>

      <div className="bg-gradient-to-r from-indigo-950 via-blue-950 to-slate-900 text-white rounded-2xl shadow-lg p-5">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <div className="text-[10px] font-bold uppercase tracking-widest text-indigo-300">Plantilla Oficial 2026-27</div>
            <h2 className="text-2xl font-black mt-0.5">{equipoSel}</h2>
            {manager && <div className="text-xs text-slate-300 font-semibold mt-0.5">Mánager: {manager}</div>}
          </div>
          <div className="flex flex-wrap gap-2">
            <div className="bg-white/10 border border-white/15 rounded-xl px-3.5 py-2 text-center">
              <div className="text-[9px] uppercase tracking-wider text-indigo-200 font-bold">Formación Habitual</div>
              <div className="text-base font-black text-white">{dataEquipo.formacion}</div>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-center">
              <div className="text-[9px] uppercase tracking-wider text-indigo-200 font-bold">⚽ Goles</div>
              <div className="text-base font-black text-emerald-300">{totalGolesEquipo}</div>
            </div>
            <div className="bg-white/10 border border-white/15 rounded-xl px-3 py-2 text-center">
              <div className="text-[9px] uppercase tracking-wider text-indigo-200 font-bold">🟨 Amarillas</div>
              <div className="text-base font-black text-amber-300">{totalAmarillasEquipo}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        <div className="flex text-[10px] sm:text-xs font-bold text-slate-500 bg-slate-50 py-3 px-3 sm:px-4 border-b border-slate-100">
          <div className="w-20 sm:w-24">POSICIÓN</div>
          <div className="flex-1">JUGADOR</div>
          <div className="w-14 text-center">🟨 AMAR.</div>
          <div className="w-14 text-center">⚽ GOLES</div>
        </div>

        <div className="bg-indigo-50/70 px-3 sm:px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-indigo-700 border-b border-indigo-100">
          Titulares ({titulares.length})
        </div>
        <div className="divide-y divide-slate-100">
          {renderFilas(titulares)}
        </div>

        <div className="bg-slate-100/80 px-3 sm:px-4 py-1.5 text-[10px] font-black uppercase tracking-widest text-slate-500 border-y border-slate-200">
          Suplentes ({suplentes.length})
        </div>
        <div className="divide-y divide-slate-100">
          {renderFilas(suplentes)}
        </div>
      </div>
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

function VistaCalendarioChampions({ partidos, jugadores, jornadasLiberadas }) {
  const jornadasVisibles = CALENDARIO_CHAMPIONS.filter(j => jornadasLiberadas.includes(j.numero));
  const [jornadaSel, setJornadaSel] = useState(() => jornadasVisibles[jornadasVisibles.length - 1]?.numero || 1);

  useEffect(() => {
    if (jornadasVisibles.length > 0 && !jornadasLiberadas.includes(jornadaSel)) {
      setJornadaSel(jornadasVisibles[jornadasVisibles.length - 1].numero);
    }
  }, [jornadasLiberadas, jornadaSel, jornadasVisibles]);

  const resolverManager = (item) => {
    const reg = jugadores.find(j => equiposCoinciden(j.equipo, item.equipo));
    return reg ? reg.nombre : item.manager;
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
          const eqLocal = m.local.equipo;
          const eqVis = m.visitante.equipo;
          const mgrLocal = resolverManager(m.local);
          const mgrVis = resolverManager(m.visitante);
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
                  <div className="text-[10px] text-slate-400 font-semibold truncate">{mgrLocal}</div>
                </div>
                <div className="px-2.5 py-1 rounded-lg bg-slate-900 text-white font-black text-xs whitespace-nowrap">
                  {jugado ? `${jugado.golesLocal} - ${jugado.golesVisitante}` : 'VS'}
                </div>
                <div className="flex-1 text-left min-w-0">
                  <div className="font-black text-slate-800 text-xs sm:text-sm truncate">{eqVis}</div>
                  <div className="text-[10px] text-slate-400 font-semibold truncate">{mgrVis}</div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {jornadasVisibles.length < 21 && (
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
  
  const maxJornadas = torneo === 'champions' ? 21 : 17;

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
  const equiposDisponibles = Object.keys(esCL ? PLANTILLAS_CHAMPIONS_DETALLE : PLANTILLAS_LIGAMX);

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
            📌 Referencia interna: Jornadas 1–11: Cruces parejos por nivel • Jornadas 12–21: Cruces mixtos (22 equipos)
          </div>
          <div className="grid grid-cols-5 sm:grid-cols-7 gap-2">
            {Array.from({ length: 21 }, (_, i) => i + 1).map(num => {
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
                placeholder="Ej. Luka MVP"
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
