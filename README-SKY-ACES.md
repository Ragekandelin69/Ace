# Sky Aces – mobiiliversio (ensimmäinen integroitu testiversio)

Tämä paketti pohjautuu käyttäjän toimittamaan Ace-repositorion ZIP-tiedostoon.
Mukana ovat alkuperäiset `triplane.js`, `triplane.wasm` ja `triplane.data`-tiedostot sekä uusi mobiiliohjaus.

## Käyttö

Julkaise koko tämän kansion sisältö GitHub Pagesissa. Avaa sivu puhelimessa ja käännä laite vaakasuuntaan.

## Kosketusohjaimet

- Vasen virtuaalitatti: ylös = X (nokkaa ylös), alas = W (nokkaa alas).
- Tatin selkeä vaakasuuntainen työntö = S (koneen pyöräytys / hallista lähtö).
- TEHO: pidä pohjassa = Tab.
- AMMU: 2.
- POMMI: 1.

Huomaa, että alkuperäisessä pelissä vaakasuuntainen ohjaus ei ole jatkuva vasen/oikea-ohjaus: S tekee yhden pyöräytyksen. Siksi tatin vaakaliike laukaisee yhden pyöräytyksen ja vapautuu, kun tatti palautetaan keskialueelle.

## Testausstatus

Tiedostot on yhdistetty käyttäjän toimittamaan selainversioon ja paketti on tarkistettu staattisesti. Emme ole voineet ajaa iOS Safaria tai alkuperäistä WebAssembly-peliä tässä ympäristössä. Siksi kosketusnäppäinten välittyminen SDL/WebAssembly-pelille pitää vielä varmistaa puhelimessa. Jos SDL:n selaininput ei hyväksy synteettisiä näppäimistötapahtumia, toteutus on siirrettävä pelin SDL/Emscripten-syötekerrokseen ja WASM käännettävä uudelleen.

## Alkuperä ja lisenssi

Pelin alkuperäiset tiedostot ja sisältö kuuluvat alkuperäisille oikeudenhaltijoille ja niiden lisenssi on GPL-3.0-or-later. Säilytä kaikki alkuperäiset tekijänoikeus- ja lisenssitiedot. Sky Aces on muokatun version nimi, ei alkuperäisen pelin virallinen julkaisu.


## iPhone-näppäimistö

Pilotin nimen syöttöruudussa napauta muistikirjan nimiriviä. `mobile-keyboard.js`
kohdistaa oikean HTML-syöttökentän käyttäjän napautuksen aikana, jolloin iOS Safari
voi avata oman näppäimistön. Näppäimistön tapahtumat kuplivat pelin Emscripten/SDL-
kuuntelijoille. Tämä on staattisesti tarkistettu; lopullinen toiminta pitää vielä
varmistaa iPhonen Safarissa.
