# Interaktives Lernportal: Gele & Naturstoffe (Chemie Kursstufe Basisfach)

> **Didaktisches Lernlabor: Von der Panna Cotta zur Makromolekülstruktur**  
> Konzipiert für den Einsatz im Basisfach der Kursstufe (Klassen 11/12, Gymnasium Baden-Württemberg, Schule Birklehof).  
> Orientiert am **Bildungsplan 2016 Chemie (Fassung vom 25.03.2022)** und der offiziellen **Jahresplanung für das Basisfach (`Curriculum-BF_G8.md`)**.

---

## 🎯 Didaktisches Konzept & Curriculare Anbindung

Das Thema **3.3.3 Naturstoffe** schlägt im Basisfach der Kursstufe die Brücke zwischen den Grundlagen der organischen Chemie aus Klasse 10 und der Faszination makromolekularer Stoffsysteme in unserem Alltag.

Die offizielle Jahresplanung des Landes Baden-Württemberg (`Curriculum-BF_G8.md`, S. 4 & S. 10) sieht vor:
> *„Der Themenbereich der Naturstoffe, insbesondere der der Kohlenhydrate und Proteine, wird beispielhaft kontextbezogen an Verdickungsmitteln erarbeitet und auch fachlich vertieft.“*

Dieses Lernportal setzt diesen Bildungsplan-Kontext als **dualen Vergleichspfad** um:

```
                          [Panna Cotta Küchenlabor]
                     Rezeptur: Gelatine vs. Iota-Carrageen
                                     │
                        [Sol-Gel-Phänomensimulator]
                         (Kinetik, H-Brücken, Maschen)
                                     │
             ┌───────────────────────┴───────────────────────┐
             ▼                                               ▼
      [Strang A: Proteine]                        [Strang B: Kohlenhydrate]
   • Aminosäuren & Chiralität                  • D-Glucose & D-Fructose (Aldo-/Ketose)
   • Zwitterionen-Struktur (IEP)               • D-Glucose: Fischer, Ringschluss & Haworth
   • Peptidbindung (Kondensation/Hydrolyse)    • Disaccharid-Simulator (Maltose/Saccharose)
   • Primär- bis Quartärstruktur (Kollagen)    • Stärke (Amylose/Amylopektin) vs. Cellulose
   • Denaturierung vs. enzymat. Hydrolyse      • Transfer auf Iota-Carrageen (0,15 g)
             │                                               │
             └───────────────────────┬───────────────────────┘
                                     ▼
                      [Synthese: Molekularer Vergleich]
             Zwei chemisch grundverschiedene Molekülwelten,
             derselbe makroskopische Effekt (Gelbildung)
                                     │
                    [Diagnose & Portfolio-Leistungsnachweis]
                 • Formatives Quiz mit Erklär-Feedback (16 BE)
                 • Klausur-Transferaufgaben (AFB II–III, 22 BE)
                 • Kompetenzraster Bildungsplan 3.3.3
                 • A4-Druckexport für die Lehrkraft
```

---

## 🔬 Interaktive Kernkomponenten

1. **Sol-Gel-Temperaturlabor (HTML5 Canvas Physik):**
   * Dynamische molekulare Partikelsimulation mit stufenlosem Temperaturregler (0 °C bis 90 °C).
   * Veranschaulicht, wie sich flexible Polymerketten beim Abkühlen an Verknüpfungszonen (Junction Zones) zu einem elastischen 3D-Netzwerk verknäulen.
   * Visualisiert das Phänomen der **Hydratisierung**: Anlagerung von Wassermolekülen über Wasserstoffbrücken an polare Gruppen der Ketten (Hydrathülle) sowie mechanisch-elektrostatische Immobilisierung von Wasser in den Hohlräumen der Netz-Struktur.
   * Interaktive viskoelastische Verformung: Beim Ziehen mit der Maus/Touch federt das Gel-Netzwerk elastisch zurück; im flüssigen Sol weichen die gelösten Ketten und das Wasser hydrodynamisch aus.
2. **Aminosäuren- & Proteinstruktur-Baukasten (BP 3.3.3):**
   * **Interaktiver Aminosäure- & Chiralitäts-Inspector:** Vergleichende Betrachtung von L-Alanin (chiral, Cα*, L-Reihe), Glycin (achirale Ausnahme mit R = H und Spiegelebene), D-Alanin (Enantiomer) sowie systematische Fischer-Projektionsregeln für Aminosäuren.
   * Detaillierte Darstellung der funktionellen Gruppen: Basische **Aminogruppe** (−NH₂ / Ammoniumgruppe −NH₃⁺) und saure **Carboxygruppe** (−COOH / Carboxylatgruppe −COO⁻) sowie intramolekulare Protonenübertragung zum **Zwitterion** am isoelektrischen Punkt (IEP).
   * **Dipeptid-Kondensationssimulator:** Klick-Interaktion zur Verknüpfung von Glycin und L-Alanin zu Glycylalanin (+ H₂O) mit Rückreaktion (Hydrolyse).
   * **Geometrie der Peptidbindung:** Planarer Charakter durch Mesomerie (ca. 40 % Doppelbindungscharakter der C−N-Bindung, keine freie Drehbarkeit bei Raumtemperatur, 6 Atome in einer Ebene).
   * Stufenweiser Struktur-Explorer von der Primärstruktur über Sekundärstruktur (α-Helix/β-Faltblatt mit H-Brücken im Rückgrat) und Tertiärstruktur (4 Seitenketten-Wechselwirkungen) bis zur **Quartärstruktur** (Kollagen-Tripelhelix & Gelatine-Netzwerk).
   * Direkter Vergleich **Thermische Denaturierung vs. enzymatische Hydrolyse (Proteolyse)** am Kiwi-/Ananas-Rätsel (Actinidain/Bromelain).

3. **Monosaccharid-, Disaccharid- & Polysaccharid-Architekt (BP 3.3.3):**
   * **Die Carbonylgruppe im Fokus:** Vergleich zwischen Aldohexosen (endständiges C1-Aldehyd in D-Glucose, Pyranose) und Ketohexosen (nicht-endständige C2-Ketogruppe in D-Fructose, Furanose).
   * **Chiralitätszentren & Fischer-Projektion:** D-Glucose mit 4 asymmetrischen C-Atomen (C2–C5), Ta-Tü-Ta-Ta-Regel und D-Zuordnung am referenzgebenden C5.
   * **Interaktiver 3-Phasen-Ringschluss-Explorer:**
     * Phase 1: Offene Kette mit Carbonyl-C1 (elektrophil δ⁺) und nucleophiler C5-OH-Gruppe.
     * Phase 2: Konformationelle Faltung und intramolekularer nucleophiler Angriff (Halbacetal-Mechanismus mit Pfeildiagramm).
     * Phase 3: Haworth-Projektion (Sechsring / Pyranose) mit neuem 5. Chiralitätszentrum am C1 (α- vs. β-Anomer, Mutarotationsgleichgewicht) und zentraler **FLoH-Regel** („Fischer links – oben Haworth“).
   * **Interaktiver Disaccharid-Kondensations-Simulator:** Klick-Interaktion zur α-1,4-Verknüpfung zweier α-D-Glucopyranosen zu **Maltose** (+ H₂O, reduzierend) sowie Umschaltung auf **Saccharose** (α-1,β-2-glykosidisch, nicht-reduzierend) und Vergleich mit **Lactose** (β-1,4, reduzierend).
   * **Polysaccharid-Vergleich & Carrageen-Transfer:** Lineare, linksgängige Helix der **Amylose** (α-1,4, Gelbildung durch Retrogradation) vs. baumartig verzweigtes **Amylopektin** (zusätzliche α-1,6-Verzweigungen) vs. **Cellulose** (β-1,4-verknüpfte, gestreckte Fasern – kein Gel!) sowie schlüssiger Rückbezug auf die 0,15 g **Iota-Carrageen** im Panna-Cotta-Labor (Doppelhelices + Ca²⁺-Ionenbrücken an Sulfatgruppen).

4. **Diagnose- und Kompetenzmodul:**
   * Streng auf die im Portal behandelten Inhalte und Operatoren des Bildungsplans BW Basisfach abgestimmt (Single-Operator-Prinzip).
   * Formatives Quiz (8 Aufgaben, 16 BE) mit erklärendem Sofort-Feedback.
   * Vier offene Klausur-Transferaufgaben (22 BE) über AFB II–III mit einblendbarer Musterlösung und Bildungsplan-Operatoren.
   * Selbstevaluationsraster zu den Kompetenzen 3.3.3 (3 & 4) mit permanenter Speicherung im `localStorage`.

---

## 🖨️ PDF-Portfolio-Export für Schule Birklehof

Oben rechts befindet sich der Button **`🖨️ PDF / Druck`**:
* Aktiviert ein spezielles Druck-Stylesheet (`@media print`), das Bildschirm-Bedienelemente ausblendet.
* Erzeugt ein offizielles, mehrseitiges Schüler-Portfolio mit:
  * Schulkopf: Schule Birklehof – Kursstufe Chemie Basisfach
  * Name, Kurs, Datum und erreichter BE-Punktzahl
  * Vollständig dokumentierten Schüler-Freitextantworten
  * Ausgefülltem Kompetenzraster nach Bildungsplan 3.3.3
  * Unterschriftenfeldern für Schüler/in und Fachlehrkraft

---

## 🖼️ Integriertes Bild- und Strukturmaterial (`assets/`)

Das Lernportal bindet hochwertige Fachgrafiken und authentische Strukturzeichnungen ein:

* **Proteine (Strang A):**
  * `sekundaerstruktur_helix_faltblatt.png`: α-Helix und β-Faltblatt mit H-Brücken zwischen Peptidbindungen
  * `tertiaerstruktur_wechselwirkungen.png`: Vier Seitenketten-Wechselwirkungen (Disulfidbrücken, London-Kräfte, H-Brücken, Ionenbindungen)
  * `myoglobin_tertiaerstruktur.png`: 3D-Bändermodell des Myoglobins mit Häm-Tasche und gebundenem Sauerstoff
* **Kohlenhydrate (Strang B):**
  * `glucose_fischer_projektion.png`: D-Glucose in offenkettiger Fischer-Projektion (Chiralitätszentren, D-Reihe)
  * `glucose_haworth_alpha.png`: α-D-Glucopyranose in Haworth-Projektion (Halbacetal-Sechsring, C1-OH unten)
  * `glucose_haworth_beta.png`: β-D-Glucopyranose in Haworth-Projektion (Halbacetal-Sechsring, C1-OH oben)
  * `glycosidische_bindung_saccharose.png`: Kondensation von Glucose und Fructose zu Saccharose unter H₂O-Abspaltung
  * `amylose_struktur.png`: Unverzweigte α-1,4-verknüpfte Glucopyranose-Kette der Amylose (n = 100 bis 4.500)
  * `amylopektin_struktur.png`: Verzweigte Struktur des Amylopektins mit Hauptstrang (α-1,4) und Seitenast (α-1,6)

---

## 🚀 Schnelle Inbetriebnahme

Die Webanwendung ist vollkommen autark und benötigt keine externen Node.js- oder Server-Abhängigkeiten:
1. Den Ordner `KS_Basisfach/Lernportal_Gele_Naturstoffe/` im Dateimanager öffnen.
2. Doppelklick auf `index.html` – öffnet sich direkt in jedem modernen Webbrowser (Safari, Chrome, Firefox, Edge).
3. Vollständig für die Verwendung auf Schul-iPads, Tablets und Laptops optimiert.

# Lernportal-Gelbildner
