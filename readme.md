# CONVERTI

Webapp per esercitarsi con la conversione fonetica (Major System) in italiano, inglese, spagnolo e francese. Si installa anche come app e funziona senza connessione.

*A web game for practicing the Major System in Italian, [English](https://converti.alongale.com/en/) and [Spanish](https://converti.alongale.com/es/).*

🔗 **[Live Demo](https://converti.alongale.com/)** (sito live)
🔗 **[Allenamento conversione fonetica](https://converti.alongale.com/allenamento-conversione-fonetica.html)** (guida pratica)

---


## Conversione fonetica
La conversione fonetica è una tecnica di memorizzazione dei numeri. Funziona convertendo i numeri in consonanti e, aggiungendo opportunamente delle vocali, trasformarle in parole che si possono ricordare con più facilità di una serie di numeri, in modo particolare usando altre regole mnemoniche. 

Ogni cifra viene convertita in una consonante. 
| Num. |	Suono |	Lettere |	Esempio
| --- | --- | --- | --- |
1 |	dentale |	T, D | 	tè, dio, ateo, due, atto |
2 |	nasale |	N, GN |	neo, anno, gnè |
3 |	mugolante |	M | amo, mio, emme |
4 |	vibrante |	R |	ara, re, oro, erre |
5 |	liquido |	L, GL |	ali, lui, aglio, li |
6 |	palatale |	C, G (dolci) |	ciao, oggi, ci, gi, agio |
7 |	gutturale |	C, G (dure), K |	occhio, eco, chi, qui, ago, gay, acca |
8 |	labiodentale |	F, V |	ufo, uva, via, uffa, avvio |
9 |	labiale |	P, B |	boa, ape, oppio, oboe |
0 |	sibilante |	S, SC, Z |	sei, esse, zio, ozio, ascia, scia |


Per convertire una parola in un corrispondente numerico (e viceversa) vanno rispettate alcune regole:

* Le vocali non corrispondono a nessuna cifra, quindi non vanno considerate;
* Le consonanti doppie vanno considerate come un unico suono;
* Bisogna sempre valutare il suono che la lettera produce. Per esempio, "gl" in "sciogliere" ha un suono liquido, perciò corrisponde a 5, mentre in "glicine" "gl" produce due suoni separati ("g" gutturale e "l" liquida), corrispondenti a 75. Sempre in "sciogliere", "sc" produce un suono sibilante corrispondente a 0, mentre in "scatola" "sc" produce due suoni separati ("s" sibilante e "c" gutturale), corrispondenti a 07.

Grazie alla conversione fonetica è possibile ricordare una quantità innumerevole di cifre. Di seguito un esempio per ricordare il Pi greco fino alla trentaduesima cifra decimale.
* Pi greco con 32 cifre decimali: 3,14159265358979323846264338327950
* Una TROTA ALPINA voleva volare fino in CIELO, ma prima di partire si mise la MAGLIA, perché aveva paura del freddo: una vera FOBIA. Arrivata in quota incontrò un'OCA, dalla cui coda mancavano delle PIUME. Gliele aveva strappate uno GNOMO VORACE, che quando non mangia oche si sazia divorando NOCI, noci che coglie dai RAMI coperti di MUFFA, sporcandosi la MANICA vicino al POLSO. 

```
(3,) 
TROTA   141
ALPINA  592
CIELO    65
MAGLIA   35
FOBIA    89
OCA       7
PIUME    93
GNOMO    23 
VORACE  846
NOCI     26
RAMI     43
MUFFA    38
MANICA  327
POLSO   950
```


## Lingue
Ogni lingua ha il proprio codice, le proprie regole e i propri dizionari.

| | 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Italiano | S, SC, Z | T, D | N, GN | M | R | L, GL | C, G dolci | C, G dure, K | F, V | P, B |
| English | S, Z | T, D, TH | N | M | R | L | CH, SH, J | K, hard G | F, V | P, B |
| Español | R, RR | T, D | N, Ñ | M | C fuerte, K, Q | L, LL, Y | S, Z, C suave | F | CH, G, J | B, V, P |

- **Inglese:** la scrittura non basta, quindi per le parole del dizionario vale la pronuncia americana (*knight* = 21, *ring* = 427). Le regole di scrittura servono solo per le parole sconosciute.
- **Spagnolo:** le fonti non concordano sulla J; qui vale 8 come la G, perché ha lo stesso suono.
- **Francese:** contano i suoni, secondo le pronunce di Lexique: lettere mute, vocali nasali e il suono di *fille* non valgono cifre (*temps* = 1, *fille* = 8).

## Gioco
- **Da numeri:** trova una o più parole con i suoni del numero.
- **Da parole:** scrivi il numero corrispondente.
- A tempo o senza tempo, con difficoltà crescente (un suono in più ogni 3 risposte giuste) o fissa.
- **Lezione iniziale:** le dieci cifre, due alla volta, con domande a scelta.
- **Sfida del giorno:** cinque domande ricavate dalla data, uguali per chi gioca nella stessa lingua.
- “Salta” mostra una soluzione; gli errori si ripassano con “Ripassa gli errori”.

## Lab
- **Converti:** da un numero, una data o un telefono a frasi pronte, o composte una parola alla volta. Da una parola al numero, lettera per lettera.
- **Tabella 00–99:** una parola personale per ogni numero, con allenamento.
- **Salvati:** frasi con una nota, solo su questo dispositivo.

## Dizionari
Il dizionario grande controlla che le parole esistano; quello comune fornisce domande e idee. Dalle impostazioni si possono esportare e sostituire (`.txt`, una parola per riga). Il dizionario comune si carica per primo e basta per iniziare; quello grande arriva in sottofondo. Restano nel browser (IndexedDB). Crediti in [dictionaries/CREDITS.txt](dictionaries/CREDITS.txt).

## Sviluppo
Il sito è statico. Home, guida, privacy e sitemap sono **generate**: non modificarle a mano.

| Cosa cambiare | Dove |
| --- | --- |
| Testi delle pagine | `tools/page-texts.mjs` |
| Regole, tabella 00–99 e testi di gioco | `js/lang/<lingua>.js` |
| Partita, sfida, lezione, Lab, dizionari | `js/game.js`, `js/daily.js`, `js/learn.js`, `js/lab.js`, `js/dictionaries.js` |
| Immagini per le condivisioni (servono Chrome e internet) | `node tools/build-share-images.mjs` |

```bash
node tools/build-pages.mjs
```

Prima di pubblicare aggiorna `VERSION` in `tools/build-pages.mjs`. Se cambi le regole o le parole, rigenera i dizionari con `tools/build-dictionaries.mjs` e aumenta `dictionaryVersions` nel file della lingua.
