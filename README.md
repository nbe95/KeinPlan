# KeinPlan

Ein inoffizielles Tool zur einfachen Erstellung von Stundenlisten mittels Daten eines öffentlich
erreichbaren *KaPlan* Servers.

Alle Komponenten sind als Docker-Images verfügbar und können so auf beliebigen Systemen ausgeführt
werden. Nach jedem Pull Request in `main` werden diese via CI automatisch gebaut, veröffentlicht und
deployt.

## Haftungsausschluss

> KeinPlan ist ein rein privates Projekt und steht in keinerlei Verbindung zu KaPlan oder einer
> bestimmten Pfarrgemeinde.

Jegliche Nutzung erfolgt rein auf eigene Verantwortung des Anwenders und ohne jegliche Gewähr. Dies
gilt insbesondere für den Inhalt und die formale Korrektheit erstellter Stunden­listen.

## Features

### Frontend

Zur einfachen Bedienung des Tools im Browser gibt es ein interaktives *next.js* Web-Frontend,
welches (intern) auf Port 3000 lauscht.

Lokale Entwicklung mittels `npm run dev` etc. Siehe `package.json`.

### Backend

Die eigentlichen Kernfunktionalitäten von KeinPlan finden sich im Backend, welches u. a. die
folgenden Endpunkte bereitstellt:

- `GET /kaplan`: Schnittstelle zum *KaPlan* Server, die Anfragen entgegennimmt und mit den
  Ergebnissen möglichst geschickt umgeht (Caching usw.)
- `POST /time-sheet`: Endpunkt für die Generierung von Stundenlisten

> [!NOTE]
> Alle Endpunkte erhalten das URL-Präfix `/api/v1`.

Die eigentliche Generierung der Stundenlisten geschieht intern via Jinja2-Templates. Resultierende
Markdown-Dateien werden mittels LaTeX in PDFs umgewandelt.

Auf einem Produktivserver, der zwecks SSL/TLS als reverse Proxy konfiguriert sein sollte, müssen
Anfragen an den `/api`-Pfad ans Backend geleitet werden (ohne die URL dabei zu ändern). Alle
anderen Anfragen sind fürs Frontend bestimmt.

Für ein möglichst simples und sicheres Setup sollte ein Netzwerk erstellt werden, das den Reverse
Proxy samt aller Container umfasst, welche darüber erreichbar sein sollen. Diese können dann auch
anhand ihrer Namen untereinander kommunizieren. Es müssen dann keine Ports (außer natürlich 80/443)
extra nach außen geöffnet werden.

Lokale Entwicklung mittels [PDM](https://pdm-project.org/): `pdm run dev` etc. Siehe
`pyproject.toml`.
