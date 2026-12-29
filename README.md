# Stadskörning i Stockholm

## Installera på mobilen

Öppna den publicerade adressen i Safari på iPhone eller Chrome på Android. På iPhone väljer du Dela → Lägg till på hemskärmen. På Android använder du Installera app eller Lägg till på startskärmen i menyn. Öppna appen från hemskärmen med nätverk första gången och vänta tills Inställningar visar ”Klar för offlinekörning”. Om du rensar webbläsarens lagring behöver du ansluta igen.

Dra ratten i sidled med vänster tumme. Nära mitten styr du med små utslag. När du släpper återgår ratten mjukt till mitten. Vid hög fart minskar styrutslaget. Du kan välja de tidigare styrpilarna i Inställningar. De små gröna pilarna är blinkers.

**Håll jämn fart** genom att hålla inne Gas. Fartbegränsaren är på från start och planar ut accelerationen vid kartans hastighetsgräns där den är känd. Stäng av den i Inställningar för att öva på att reglera farten helt själv.

**Håll fart** låser aktuell fart från 10 km/h, så att du kan släppa gasen. Tryck igen eller bromsa för att avbryta. Ett nytt tryck på gasen avbryter också farthållaren. Med fartbegränsaren aktiv sänks farthållarens inställning om kartans gräns blir lägre. Du behöver själv bromsa i tid före sänkta hastighetsgränser, kurvor och hinder. Farthållaren tar ingen hänsyn till framförvarande bilar eller trafikljus.

Svep åt sidan på vägen och håll kvar för att se korsande trafik. Kör i liggande läge. När mobilen står upprätt pausas körningen. Stäng av rotationslåset om mobilen inte växlar läge automatiskt.

## Fristående fil för dator

Öppna filen Stockholm.html i en aktuell webbläsare med WebGL 2. Den fungerar utan nätverk. Vid start står bilen på Fleminggatan, strax före ett obevakat övergångsställe. Håll in mellanslag för att vänta medan fotgängaren går över. När personen har passerat kan du släppa bromsen och gasa.

| Kommando | Funktion |
| --- | --- |
| W A S D eller piltangenter | Gas, styrning, broms och backning |
| Mellanslag | Bromsa och stå still |
| F | Håll aktuell fart eller koppla ur farthållaren |
| Q / E | Blinka vänster / höger. Tryck igen för att avbryta |
| C | Växla mellan tre kameror |
| Z / X / B | Titta åt vänster, höger eller bakåt |
| R | Placera bilen på vägen igen |
| M | Byt startplats via kartan eller gatunamn |
| P eller Esc | Pausa och läs körpassets anmärkningar och råd |

På pekskärm finns reglage för körning och blinkers. Tryck på kartan för att välja gata. Tryck på anmärkningsräknaren för återkoppling med tid och gata. Nytt körpass nollställer statistiken. Ingen körhistorik sparas när sidan laddas om.

## Vad du kan öva på

Hastighetsval, stopplikt, signaler, enkelriktning, vissa väjningssituationer och avstånd till andra bilar. Råd om blinkers och placering redovisas separat. Några bra övningar är att jämföra ett pass med tidig inbromsning mot ett med sen inbromsning, ta en tur i förarvyn och sedan kontrollera anmärkningarna.

## Kartunderlag och begränsningar

Gator, huskonturer, vatten, parker och många trafikpunkter kommer från [© OpenStreetMap-bidragsgivare](https://www.openstreetmap.org/copyright) via [BBBike Stockholm](https://download.bbbike.org/osm/bbbike/Stockholm/). Kartdatabasen i public/city.json omfattas av [ODbL 1.0](https://opendatacommons.org/licenses/odbl/1-0/). Den kan även laddas ned via inställningarna. Utdraget täcker cirka 10,8 × 8 km runt centrala Stockholm. Urvalet inkluderar vissa vägar utanför innerstaden och kan sakna vägar som inte har registrerats som tillgängliga för bil.

Körbanans bredd, vissa skyltpositioner och vägmarkeringar beräknas från vägarnas egenskaper. Husens fasader, fordon, trafikanter och signalernas växling är simulerade. Broar och korsningar ligger på ett plan och tunnlar har utelämnats. Fordonstrafiken är förenklad. Kartan kan sakna trafikregler, skyltar och vägändringar. Exempelvis kan inte högerregeln, alla svängförbud eller tillfälliga föreskrifter bedömas. Använd simulatorn som komplement till övningskörning med handledare. Följ aktuell skyltning ute i trafiken.

## Utveckling

Kör npm ci med Node.js 22.12 eller senare, sedan npm run dev. npm test kör simuleringstester. npm run portable skapar en fristående version i dist/Stockholm.html med alla resurser inbäddade.

För ett nytt kartutdrag, spara Stockholm.osm.pbf från BBBike som raw/stockholm.pbf och kör extract.py med Python, osmium och shapely. Kontrollera strandlinjer och startplatser manuellt vid uppdateringar av underlaget.

Kör npm run build för att bygga webbappen inklusive service worker. Kör node mobile-test.mjs efter bygget med Playwright Chromium installerat, eller ange sökvägen via CHROMIUM.
