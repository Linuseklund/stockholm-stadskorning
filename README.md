# Stadskörning i Stockholm

## Installera på mobilen

Öppna den publicerade adressen i Safari på iPhone eller Chrome på Android. På iPhone väljer du Dela → Lägg till på hemskärmen. På Android använder du Installera app eller Lägg till på startskärmen i menyn. Öppna appen från hemskärmen med nätverk första gången och vänta tills Inställningar visar ”Klar för offlinekörning”. Om du rensar webbläsarens lagring behöver du ansluta igen.

## Övningsläge

Övningsläget är på från start. Du kan stänga av det i Inställningar. Appen kommer ihåg ditt val.

1. På Fleminggatan står en gående vid övergångsstället. Tryck en gång på **Broms** så att tiden börjar gå. Vänta tills personen har gått över och kontrollera att vägen är fri.
2. Välj exempelvis 30 km/h med **−** och **+**. Tryck på **Kör 30**. Du kan släppa gasen helt.
3. Bromsa i god tid, blinka och styr själv genom korsningen. När du släpper ratten i den nya gatans riktning hjälper bilen dig att räta upp kursen. Vid stora rattutslag sänks farten tillfälligt. Om farthållaren är på ökar bilen sedan farten igen till det valda målet.
4. Tryck en gång på **Broms** för att bromsa till stillastående. Håll inne knappen för att bromsa hårdare. Tryck på **Kör** för att återuppta vald fart eller använd Gas.

Styrhjälpen gör små korrigeringar i körfältet. Den kan tappa kursen vid vägdelningar, snäva kurvor eller otydliga körfält. Den styr inte undan för hinder. Du ansvarar själv för att välja väg och stanna i tid. Råd visas före vissa trafikljus, övergångsställen och korsningar. Stäng av Visa övningsråd för att öva utan ledtrådar. Anmärkningarna fungerar även utan råd.

## Reglage

Dra ratten i sidled med vänster tumme. Nära mitten styr du med små utslag. När du släpper återgår ratten mjukt till mitten. Vid hög fart minskar styrutslaget. Du kan välja de tidigare styrpilarna i Inställningar. De små gröna pilarna är blinkers.

**Välj fart direkt.** När bilen står stilla visar knappen Kör den hastighet som bilen kan accelerera till. Ändra med − eller + och tryck på exempelvis Kör 30. Bilen accelererar mjukt till 30 km/h och håller sedan farten utan att du behöver hålla inne Gas. Den gröna knappen visar vald fart och hastighetsmätaren visar aktuell fart. Du kan justera målet med − och + även under körning.

**Släpp gasen för att hålla farten.** Från 5 km/h håller bilen automatiskt farten när du släpper Gas. Bromsa för att stänga av farthållaren eller tryck på den gröna fartknappen för att rulla fritt. Du kan stänga av automatiken i Inställningar.

**Fartbegränsaren** är på från start och begränsar fartvalet utifrån kartans hastighetsgräns där den är känd. Om gränsen sänks minskar farten gradvis. Du behöver själv bromsa i tid före sänkta hastighetsgränser, kurvor och hinder. Farthållaren tar ingen hänsyn till framförvarande bilar eller trafikljus.

Svep åt sidan på vägen och håll kvar för att se korsande trafik. Kör i liggande läge. När mobilen står upprätt pausas körningen. Stäng av rotationslåset om mobilen inte växlar läge automatiskt.

## Fristående fil för dator

Öppna filen Stockholm.html i en aktuell webbläsare med WebGL 2. Den fungerar utan nätverk. Vid start står bilen på Fleminggatan, strax före ett obevakat övergångsställe. Tryck på mellanslag för att vänta medan fotgängaren går över. Kontrollera sedan vägen innan du startar med F eller W.

| Kommando | Funktion |
| --- | --- |
| W A S D eller piltangenter | Gas, styrning, broms och backning |
| Mellanslag | Bromsa och stå still |
| F | Starta eller pausa farthållaren |
| − / + | Sänk eller höj vald hastighet |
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
