"""Adds the five STUDIO LESSONS to Part 5 of the manual (before the final mission), in the 9 languages.

    python3 tools/lessons.py          # run from manual/ ; idempotent (skips a file that already has the lessons)

The structure is the same everywhere; only the strings differ. Page names that the steps point to
(e.g. "Chord pulse") are read from each language's own chapters, so the references always match.
"""
import os, re, sys, yaml

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.dirname(HERE)
LANGS = ['en', 'es', 'fr', 'de', 'it', 'pt', 'ru', 'zh', 'ja']

# page titles in the English chapters -> key used in the strings
REFS = {'bonus': ('02-beats.yaml', 'Bonus beats'), 'bass': ('04-melody.yaml', 'Bassline recipes'),
        'chords': ('04-melody.yaml', 'One-finger chords'), 'pulse': ('04-melody.yaml', 'Chord pulse'),
        'melody': ('04-melody.yaml', 'Write a melody'), 'wobble': ('04-melody.yaml', 'Wobble lab'),
        'mixer': ('03-sound-fx.yaml', 'The mixer & the DROP'), 'save': ('05-songs.yaml', 'Save your loops'),
        'order': ('05-songs.yaml', 'Put your song in order')}

S = {}
S['en'] = dict(
    title='Studio lessons',
    lead='Five full tracks to build, from easy to hard. Each one uses what you learned in Parts 2 to 5, and the credits say where each style comes from.',
    lv=['BEGINNER', 'MEDIUM', 'ADVANCED'], lesson='LESSON',
    how_t='HOW EVERY LESSON WORKS',
    how_b='Same order every time: **1** drums, **2** bass, **3** chords, **4** melody, **5** save the loops and chain them. Make the big loop first, then take things away (Part 5).',
    note='These are lessons in styles, not copies of songs. The patterns are only a start: change them until they are yours. Ready-made files (MIDI and SLOOP 3 projects): manual/lessons in the repository.',
    cr_t='WHERE IT COMES FROM',
    t=['The sound of 90s hip hop: a heavy kick, a snappy snare and a lazy swing.',
       'A club beat that never stops, with a bass that bounces between the kicks.',
       'A four-on-the-floor kick and a squelchy bass that never stops moving.',
       'Slow and heavy: all the space in the beat is left for the wobble.',
       'Fast, rolling and full of energy. Build four sections and play them in order.'],
    s=[['[knob:ALGORITHM] to track **5**, [knob:PRESETS] to [scr:BOOMBAP], tempo **100**. Punch in the beat above, then turn [knob:KNOB 1] (swing) on the [scr:TRACKS] screen to about **20%**.',
        'Track **1** → [scr:808 BOOM] (magic keys, key C, MIN). Press [w:5], hold [btn:SEQ], press [p:1] [p:7]. Then press [w:3], hold [btn:SEQ], press [p:11].',
        'Track **2** → [scr:RHODES]. Make the 4-chord pulse with [w:5] [w:10] [w:8] [w:9] (see {pulse}).',
        'Track **3** → [scr:KALIMBA]. Write a short melody of only 3 or 4 notes (see {melody}). Then save the loop in pattern 1 (see {save}).'],
       ['[knob:ALGORITHM] to track **5**, [knob:PRESETS] to [scr:HOUSE], tempo **124**. Punch in the HOUSE beat from {bonus}.',
        'Track **1** → [scr:MONO BASS]. Press [w:5], hold [btn:SEQ], press [p:3] [p:7] [p:11] [p:15]. Kick and bass take turns: **BOOM-bass BOOM-bass**.',
        'Track **2** → [scr:RAVE STAB] (chord mode OFF!). Press [w:5], hold [btn:SEQ], press [p:1] [p:9].',
        'Hold [btn:FX] and turn [knob:KNOB 3] (DUCK). The synths pump with the kick, like in a real club.'],
       ['[knob:ALGORITHM] to track **5**, [knob:PRESETS] to [scr:TECHNO], tempo **130**. Punch in the TECHNO beat from Part 2.',
        'Track **1** → [scr:ACID 303]. Make the acid bassline from {bass}.',
        'Tap [btn:EDIT] until the screen says [scr:FLT]. Turn [knob:KNOB 1] (CUT) and [knob:KNOB 2] (RES) while it plays. That is the squelch!',
        'Track **2** → [scr:RAVE STAB]. Press [w:5], hold [btn:SEQ], press [p:1] [p:7] [p:11]. Then save the loop in pattern 1 (see {save}).'],
       ['[knob:ALGORITHM] to track **5**, [knob:PRESETS] to [scr:DUBSTEP], tempo **140**. Punch in the DUBSTEP beat from Part 2.',
        'Track **1** → [scr:WOBBLE]. Tap [btn:OCT-] first, then record the long notes live (see {bass}).',
        'Make the bass wobble in time with {wobble}.',
        'Track **2** → [scr:DARK STR]. Make the chord pulse ({pulse}), but only [w:5] on steps 1 to 8 and [w:8] on steps 9 to 16.'],
       ['[knob:ALGORITHM] to track **5**, [knob:PRESETS] to [scr:JUNGLE], tempo **174**. Punch in the two-step from Part 2.',
        'Track **1** → [scr:REESE]: record the 4-bar bassline from {bass}. Track **2** → [scr:WARM PAD]: make the chord pulse ({pulse}). Track **3** → [scr:GLASS BELL]: a short melody ({melody}).',
        'Save the **DROP** first: drums, bass, pad and melody, in pattern **3** of every track (see {save}).',
        'Make the other sections by taking things away: **INTRO** (drums and pad) in pattern 1, **BUILD** (add the bass) in pattern 2, **BREAK** (pad only) in pattern 4. Then play 1-2-3-4-2-3 (see {order}).']],
    m=[['Punch in the beat at 100 BPM and add the swing.', 'Write a melody with only 3 notes. Less is more!'],
       ['Build the beat, the bass and the stab.', 'Try the D.HOUSE kit with the same pattern.'],
       ['Squelch the filter for 8 whole bars.', 'Mute the bass for one bar, then bring it back (see {mixer}).'],
       ['Make the wobble match the beat.', 'Take the bass out for one bar before the drop (see {mixer}).'],
       ['Save four sections in patterns 1 to 4.', 'Play your song 1-2-3-4-2-3 live.']],
    c=['Boom bap is the hard kick-and-snare sound of 1990s New York hip hop. The name copies the sound: BOOM is the kick, BAP is the snare.',
       'House music started in Chicago clubs in the early 1980s. Its steady kick on every beat comes from disco.',
       'Detroit techno was born in the mid-1980s with Juan Atkins, Derrick May and Kevin Saunderson. The squelchy acid bass comes from the Roland TB-303; the Chicago group Phuture made it famous in 1987.',
       'Dubstep started in South London in the early 2000s. One snare in the middle of the bar leaves room for the huge bass.',
       'Drum & bass grew out of UK jungle in the early 1990s. The Reese bass is named after Reese, an alias of the Detroit producer Kevin Saunderson.'],
    brk='Swing: on the [scr:TRACKS] screen, [knob:KNOB 1] to about 20%.')
S['es'] = dict(
    title='Lecciones de estudio',
    lead='Cinco temas completos para montar, de fácil a difícil. Cada uno usa lo que aprendiste en las Partes 2 a 5, y los créditos dicen de dónde viene cada estilo.',
    lv=['PRINCIPIANTE', 'MEDIO', 'AVANZADO'], lesson='LECCIÓN',
    how_t='CÓMO FUNCIONA CADA LECCIÓN',
    how_b='Siempre el mismo orden: **1** batería, **2** bajo, **3** acordes, **4** melodía, **5** guarda los loops y enlázalos. Haz primero el loop grande y después ve quitando cosas (Parte 5).',
    note='Son lecciones de estilos, no copias de canciones. Los patrones son solo un punto de partida: cámbialos hasta que sean tuyos. Archivos ya hechos (MIDI y proyectos SLOOP 3): carpeta manual/lessons del repositorio.',
    cr_t='DE DÓNDE VIENE',
    t=['El sonido del hip hop de los 90: bombo pesado, caja seca y un swing perezoso.',
       'Un ritmo de club que no para, con un bajo que rebota entre los bombos.',
       'Un bombo a negras y un bajo chillón que nunca deja de moverse.',
       'Lento y pesado: todo el hueco del ritmo es para el wobble.',
       'Rápido, rodante y lleno de energía. Monta cuatro secciones y tócalas en orden.'],
    s=[['[knob:ALGORITHM] a la pista **5**, [knob:PRESETS] a [scr:BOOMBAP], tempo **100**. Mete el ritmo de arriba y luego gira [knob:KNOB 1] (swing) en la pantalla [scr:TRACKS] hasta más o menos el **20%**.',
        'Pista **1** → [scr:808 BOOM] (teclas mágicas, tono C, MIN). Pulsa [w:5], mantén [btn:SEQ], pulsa [p:1] [p:7]. Después pulsa [w:3], mantén [btn:SEQ], pulsa [p:11].',
        'Pista **2** → [scr:RHODES]. Haz el pulso de 4 acordes con [w:5] [w:10] [w:8] [w:9] (mira {pulse}).',
        'Pista **3** → [scr:KALIMBA]. Escribe una melodía corta de solo 3 o 4 notas (mira {melody}). Luego guarda el loop en el patrón 1 (mira {save}).'],
       ['[knob:ALGORITHM] a la pista **5**, [knob:PRESETS] a [scr:HOUSE], tempo **124**. Mete el ritmo HOUSE de {bonus}.',
        'Pista **1** → [scr:MONO BASS]. Pulsa [w:5], mantén [btn:SEQ], pulsa [p:3] [p:7] [p:11] [p:15]. El bombo y el bajo se turnan: **BOOM-bajo BOOM-bajo**.',
        'Pista **2** → [scr:RAVE STAB] (¡modo acordes OFF!). Pulsa [w:5], mantén [btn:SEQ], pulsa [p:1] [p:9].',
        'Mantén [btn:FX] y gira [knob:KNOB 3] (DUCK). Los sintes bombean con el bombo, como en un club de verdad.'],
       ['[knob:ALGORITHM] a la pista **5**, [knob:PRESETS] a [scr:TECHNO], tempo **130**. Mete el ritmo TECHNO de la Parte 2.',
        'Pista **1** → [scr:ACID 303]. Haz la línea de bajo acid de {bass}.',
        'Pulsa [btn:EDIT] hasta que la pantalla diga [scr:FLT]. Gira [knob:KNOB 1] (CUT) y [knob:KNOB 2] (RES) mientras suena. ¡Ese es el chillido!',
        'Pista **2** → [scr:RAVE STAB]. Pulsa [w:5], mantén [btn:SEQ], pulsa [p:1] [p:7] [p:11]. Luego guarda el loop en el patrón 1 (mira {save}).'],
       ['[knob:ALGORITHM] a la pista **5**, [knob:PRESETS] a [scr:DUBSTEP], tempo **140**. Mete el ritmo DUBSTEP de la Parte 2.',
        'Pista **1** → [scr:WOBBLE]. Pulsa antes [btn:OCT-] y graba las notas largas en directo (mira {bass}).',
        'Haz que el bajo haga wobble al compás con {wobble}.',
        'Pista **2** → [scr:DARK STR]. Haz el pulso de acordes ({pulse}), pero solo [w:5] en los pasos 1 a 8 y [w:8] en los pasos 9 a 16.'],
       ['[knob:ALGORITHM] a la pista **5**, [knob:PRESETS] a [scr:JUNGLE], tempo **174**. Mete el two-step de la Parte 2.',
        'Pista **1** → [scr:REESE]: graba el bajo de 4 compases de {bass}. Pista **2** → [scr:WARM PAD]: haz el pulso de acordes ({pulse}). Pista **3** → [scr:GLASS BELL]: una melodía corta ({melody}).',
        'Guarda primero el **DROP**: batería, bajo, pad y melodía, en el patrón **3** de cada pista (mira {save}).',
        'Haz las demás secciones quitando cosas: **INTRO** (batería y pad) en el patrón 1, **BUILD** (añade el bajo) en el patrón 2, **BREAK** (solo pad) en el patrón 4. Luego toca 1-2-3-4-2-3 (mira {order}).']],
    m=[['Mete el ritmo a 100 BPM y añade el swing.', 'Escribe una melodía de solo 3 notas. ¡Menos es más!'],
       ['Monta el ritmo, el bajo y el stab.', 'Prueba el kit D.HOUSE con el mismo patrón.'],
       ['Haz chillar el filtro durante 8 compases enteros.', 'Silencia el bajo un compás y vuelve a traerlo (mira {mixer}).'],
       ['Haz que el wobble case con el ritmo.', 'Quita el bajo un compás antes del drop (mira {mixer}).'],
       ['Guarda cuatro secciones en los patrones 1 a 4.', 'Toca tu tema 1-2-3-4-2-3 en directo.']],
    c=['El boom bap es el sonido duro de bombo y caja del hip hop de Nueva York de los años 90. El nombre imita el sonido: BOOM es el bombo y BAP es la caja.',
       'La música house nació en los clubs de Chicago a principios de los años 80. Su bombo constante en cada tiempo viene de la música disco.',
       'El techno de Detroit nació a mediados de los años 80 con Juan Atkins, Derrick May y Kevin Saunderson. El bajo acid chillón viene del Roland TB-303; el grupo de Chicago Phuture lo hizo famoso en 1987.',
       'El dubstep nació en el sur de Londres a principios de los años 2000. Una sola caja en mitad del compás deja sitio al bajo enorme.',
       'El drum & bass salió del jungle británico a principios de los años 90. El bajo Reese se llama así por Reese, un alias del productor de Detroit Kevin Saunderson.'])
S['fr'] = dict(
    title='Leçons de studio',
    lead='Cinq morceaux complets à construire, du facile au difficile. Chacun utilise ce que tu as appris dans les Parties 2 à 5, et les crédits disent d’où vient chaque style.',
    lv=['DÉBUTANT', 'MOYEN', 'AVANCÉ'], lesson='LEÇON',
    how_t='COMMENT FONCTIONNE CHAQUE LEÇON',
    how_b='Toujours le même ordre : **1** batterie, **2** basse, **3** accords, **4** mélodie, **5** sauvegarde les boucles et enchaîne-les. Fais d’abord la grosse boucle, puis enlève des choses (Partie 5).',
    note='Ce sont des leçons de styles, pas des copies de chansons. Les patterns ne sont qu’un début : change-les jusqu’à ce qu’ils soient à toi. Fichiers prêts à l’emploi (MIDI et projets SLOOP 3) : dossier manual/lessons du dépôt.',
    cr_t='D’OÙ ÇA VIENT',
    t=['Le son du hip hop des années 90 : une grosse grosse caisse, une caisse claire sèche et un swing paresseux.',
       'Un rythme de club qui ne s’arrête jamais, avec une basse qui rebondit entre les grosses caisses.',
       'Une grosse caisse à chaque temps et une basse acide qui ne cesse de bouger.',
       'Lent et lourd : toute la place du rythme est laissée au wobble.',
       'Rapide, roulant et plein d’énergie. Construis quatre sections et joue-les dans l’ordre.'],
    s=[['[knob:ALGORITHM] sur la piste **5**, [knob:PRESETS] sur [scr:BOOMBAP], tempo **100**. Entre le rythme ci-dessus, puis tourne [knob:KNOB 1] (swing) sur l’écran [scr:TRACKS] vers **20 %**.',
        'Piste **1** → [scr:808 BOOM] (touches magiques, tonalité C, MIN). Appuie sur [w:5], maintiens [btn:SEQ], appuie sur [p:1] [p:7]. Puis appuie sur [w:3], maintiens [btn:SEQ], appuie sur [p:11].',
        'Piste **2** → [scr:RHODES]. Fais la pulsation de 4 accords avec [w:5] [w:10] [w:8] [w:9] (voir {pulse}).',
        'Piste **3** → [scr:KALIMBA]. Écris une courte mélodie de 3 ou 4 notes seulement (voir {melody}). Puis sauvegarde la boucle dans le pattern 1 (voir {save}).'],
       ['[knob:ALGORITHM] sur la piste **5**, [knob:PRESETS] sur [scr:HOUSE], tempo **124**. Entre le rythme HOUSE de {bonus}.',
        'Piste **1** → [scr:MONO BASS]. Appuie sur [w:5], maintiens [btn:SEQ], appuie sur [p:3] [p:7] [p:11] [p:15]. Grosse caisse et basse se relaient : **BOOM-basse BOOM-basse**.',
        'Piste **2** → [scr:RAVE STAB] (mode accords OFF !). Appuie sur [w:5], maintiens [btn:SEQ], appuie sur [p:1] [p:9].',
        'Maintiens [btn:FX] et tourne [knob:KNOB 3] (DUCK). Les synthés pompent avec la grosse caisse, comme dans un vrai club.'],
       ['[knob:ALGORITHM] sur la piste **5**, [knob:PRESETS] sur [scr:TECHNO], tempo **130**. Entre le rythme TECHNO de la Partie 2.',
        'Piste **1** → [scr:ACID 303]. Fais la ligne de basse acid de {bass}.',
        'Appuie sur [btn:EDIT] jusqu’à ce que l’écran affiche [scr:FLT]. Tourne [knob:KNOB 1] (CUT) et [knob:KNOB 2] (RES) pendant la lecture. C’est le couinement acid !',
        'Piste **2** → [scr:RAVE STAB]. Appuie sur [w:5], maintiens [btn:SEQ], appuie sur [p:1] [p:7] [p:11]. Puis sauvegarde la boucle dans le pattern 1 (voir {save}).'],
       ['[knob:ALGORITHM] sur la piste **5**, [knob:PRESETS] sur [scr:DUBSTEP], tempo **140**. Entre le rythme DUBSTEP de la Partie 2.',
        'Piste **1** → [scr:WOBBLE]. Appuie d’abord sur [btn:OCT-], puis enregistre les notes longues en direct (voir {bass}).',
        'Fais « wobbler » la basse en rythme avec {wobble}.',
        'Piste **2** → [scr:DARK STR]. Fais la pulsation d’accords ({pulse}), mais seulement [w:5] sur les pas 1 à 8 et [w:8] sur les pas 9 à 16.'],
       ['[knob:ALGORITHM] sur la piste **5**, [knob:PRESETS] sur [scr:JUNGLE], tempo **174**. Entre le two-step de la Partie 2.',
        'Piste **1** → [scr:REESE] : enregistre la ligne de basse de 4 mesures de {bass}. Piste **2** → [scr:WARM PAD] : fais la pulsation d’accords ({pulse}). Piste **3** → [scr:GLASS BELL] : une courte mélodie ({melody}).',
        'Sauvegarde d’abord le **DROP** : batterie, basse, pad et mélodie, dans le pattern **3** de chaque piste (voir {save}).',
        'Fais les autres sections en enlevant des choses : **INTRO** (batterie et pad) dans le pattern 1, **BUILD** (ajoute la basse) dans le pattern 2, **BREAK** (pad seul) dans le pattern 4. Puis joue 1-2-3-4-2-3 (voir {order}).']],
    m=[['Entre le rythme à 100 BPM et ajoute le swing.', 'Écris une mélodie de 3 notes seulement. Moins, c’est plus !'],
       ['Construis le rythme, la basse et le stab.', 'Essaie le kit D.HOUSE avec le même pattern.'],
       ['Fais couiner le filtre pendant 8 mesures entières.', 'Coupe la basse pendant une mesure, puis ramène-la (voir {mixer}).'],
       ['Fais en sorte que le wobble colle au rythme.', 'Retire la basse une mesure avant le drop (voir {mixer}).'],
       ['Sauvegarde quatre sections dans les patterns 1 à 4.', 'Joue ton morceau 1-2-3-4-2-3 en direct.']],
    c=['Le boom bap est le son dur de grosse caisse et de caisse claire du hip hop new-yorkais des années 1990. Le nom imite le son : BOOM est la grosse caisse, BAP est la caisse claire.',
       'La house est née dans les clubs de Chicago au début des années 1980. Sa grosse caisse régulière à chaque temps vient du disco.',
       'La techno de Détroit est née au milieu des années 1980 avec Juan Atkins, Derrick May et Kevin Saunderson. La basse acid couinante vient du Roland TB-303 ; le groupe de Chicago Phuture l’a rendue célèbre en 1987.',
       'Le dubstep est né dans le sud de Londres au début des années 2000. Une seule caisse claire au milieu de la mesure laisse la place à l’énorme basse.',
       'La drum & bass est issue de la jungle britannique du début des années 1990. La basse Reese doit son nom à Reese, un pseudonyme du producteur de Détroit Kevin Saunderson.'])
S['de'] = dict(
    title='Studio-Lektionen',
    lead='Fünf komplette Tracks zum Nachbauen, von leicht bis schwer. Jeder nutzt, was du in den Teilen 2 bis 5 gelernt hast, und die Quellenangaben sagen, woher der Stil kommt.',
    lv=['ANFÄNGER', 'MITTEL', 'FORTGESCHRITTEN'], lesson='LEKTION',
    how_t='SO LÄUFT JEDE LEKTION',
    how_b='Immer dieselbe Reihenfolge: **1** Drums, **2** Bass, **3** Akkorde, **4** Melodie, **5** Loops speichern und verketten. Bau zuerst den großen Loop, dann nimm Dinge weg (Teil 5).',
    note='Das sind Lektionen in Stilen, keine Kopien von Songs. Die Patterns sind nur ein Anfang: Ändere sie, bis sie dir gehören. Fertige Dateien (MIDI und SLOOP-3-Projekte): Ordner manual/lessons im Repository.',
    cr_t='WOHER ES KOMMT',
    t=['Der Sound des Hip-Hop der 90er: eine schwere Kick, eine knackige Snare und ein lässiger Swing.',
       'Ein Club-Beat, der nie aufhört, mit einem Bass, der zwischen den Kicks hüpft.',
       'Eine Kick auf jedem Schlag und ein quäkender Bass, der nie stillsteht.',
       'Langsam und schwer: der ganze Platz im Beat gehört dem Wobble.',
       'Schnell, rollend und voller Energie. Bau vier Abschnitte und spiel sie der Reihe nach.'],
    s=[['[knob:ALGORITHM] auf Spur **5**, [knob:PRESETS] auf [scr:BOOMBAP], Tempo **100**. Gib den Beat oben ein, dann dreh auf dem Bildschirm [scr:TRACKS] [knob:KNOB 1] (Swing) auf etwa **20 %**.',
        'Spur **1** → [scr:808 BOOM] (Zaubertasten, Tonart C, MIN). Drück [w:5], halte [btn:SEQ], drück [p:1] [p:7]. Dann drück [w:3], halte [btn:SEQ], drück [p:11].',
        'Spur **2** → [scr:RHODES]. Mach den Puls aus 4 Akkorden mit [w:5] [w:10] [w:8] [w:9] (siehe {pulse}).',
        'Spur **3** → [scr:KALIMBA]. Schreib eine kurze Melodie mit nur 3 oder 4 Noten (siehe {melody}). Speichere den Loop dann in Pattern 1 (siehe {save}).'],
       ['[knob:ALGORITHM] auf Spur **5**, [knob:PRESETS] auf [scr:HOUSE], Tempo **124**. Gib den HOUSE-Beat von {bonus} ein.',
        'Spur **1** → [scr:MONO BASS]. Drück [w:5], halte [btn:SEQ], drück [p:3] [p:7] [p:11] [p:15]. Kick und Bass wechseln sich ab: **BUMM-Bass BUMM-Bass**.',
        'Spur **2** → [scr:RAVE STAB] (Akkordmodus AUS!). Drück [w:5], halte [btn:SEQ], drück [p:1] [p:9].',
        'Halte [btn:FX] und dreh [knob:KNOB 3] (DUCK). Die Synths pumpen mit der Kick, wie in einem echten Club.'],
       ['[knob:ALGORITHM] auf Spur **5**, [knob:PRESETS] auf [scr:TECHNO], Tempo **130**. Gib den TECHNO-Beat aus Teil 2 ein.',
        'Spur **1** → [scr:ACID 303]. Bau die Acid-Basslinie aus {bass}.',
        'Tippe [btn:EDIT], bis der Bildschirm [scr:FLT] zeigt. Dreh [knob:KNOB 1] (CUT) und [knob:KNOB 2] (RES), während es läuft. Das ist das Quäken!',
        'Spur **2** → [scr:RAVE STAB]. Drück [w:5], halte [btn:SEQ], drück [p:1] [p:7] [p:11]. Speichere den Loop dann in Pattern 1 (siehe {save}).'],
       ['[knob:ALGORITHM] auf Spur **5**, [knob:PRESETS] auf [scr:DUBSTEP], Tempo **140**. Gib den DUBSTEP-Beat aus Teil 2 ein.',
        'Spur **1** → [scr:WOBBLE]. Tippe zuerst [btn:OCT-], dann nimm die langen Noten live auf (siehe {bass}).',
        'Bring den Bass im Takt zum Wobbeln mit {wobble}.',
        'Spur **2** → [scr:DARK STR]. Mach den Akkordpuls ({pulse}), aber nur [w:5] auf den Schritten 1 bis 8 und [w:8] auf den Schritten 9 bis 16.'],
       ['[knob:ALGORITHM] auf Spur **5**, [knob:PRESETS] auf [scr:JUNGLE], Tempo **174**. Gib den Two-Step aus Teil 2 ein.',
        'Spur **1** → [scr:REESE]: nimm die 4-taktige Basslinie aus {bass} auf. Spur **2** → [scr:WARM PAD]: mach den Akkordpuls ({pulse}). Spur **3** → [scr:GLASS BELL]: eine kurze Melodie ({melody}).',
        'Speichere zuerst den **DROP**: Drums, Bass, Pad und Melodie, in Pattern **3** jeder Spur (siehe {save}).',
        'Mach die anderen Abschnitte, indem du Dinge wegnimmst: **INTRO** (Drums und Pad) in Pattern 1, **BUILD** (Bass dazu) in Pattern 2, **BREAK** (nur Pad) in Pattern 4. Spiel dann 1-2-3-4-2-3 (siehe {order}).']],
    m=[['Gib den Beat mit 100 BPM ein und füge den Swing hinzu.', 'Schreib eine Melodie mit nur 3 Noten. Weniger ist mehr!'],
       ['Bau Beat, Bass und Stab.', 'Probier das Kit D.HOUSE mit demselben Pattern.'],
       ['Lass den Filter 8 ganze Takte quäken.', 'Schalte den Bass einen Takt stumm und hol ihn zurück (siehe {mixer}).'],
       ['Lass den Wobble zum Beat passen.', 'Nimm den Bass einen Takt vor dem Drop raus (siehe {mixer}).'],
       ['Speichere vier Abschnitte in den Patterns 1 bis 4.', 'Spiel deinen Song 1-2-3-4-2-3 live.']],
    c=['Boom Bap ist der harte Kick-und-Snare-Sound des New Yorker Hip-Hop der 1990er. Der Name ahmt den Klang nach: BOOM ist die Kick, BAP die Snare.',
       'House-Musik entstand Anfang der 1980er in Chicagoer Clubs. Die gleichmäßige Kick auf jedem Schlag stammt vom Disco.',
       'Detroit Techno entstand Mitte der 1980er mit Juan Atkins, Derrick May und Kevin Saunderson. Der quäkende Acid-Bass kommt vom Roland TB-303; die Chicagoer Gruppe Phuture machte ihn 1987 berühmt.',
       'Dubstep entstand Anfang der 2000er im Süden Londons. Eine einzige Snare in der Taktmitte lässt Platz für den riesigen Bass.',
       'Drum & Bass wuchs Anfang der 1990er aus dem britischen Jungle. Der Reese-Bass ist nach Reese benannt, einem Alias des Detroiter Produzenten Kevin Saunderson.'])
S['it'] = dict(
    title='Lezioni di studio',
    lead='Cinque brani completi da costruire, dal facile al difficile. Ognuno usa quello che hai imparato nelle Parti da 2 a 5, e i crediti dicono da dove viene ogni stile.',
    lv=['PRINCIPIANTE', 'MEDIO', 'AVANZATO'], lesson='LEZIONE',
    how_t='COME FUNZIONA OGNI LEZIONE',
    how_b='Sempre lo stesso ordine: **1** batteria, **2** basso, **3** accordi, **4** melodia, **5** salva i loop e concatenali. Fai prima il loop grande, poi togli cose (Parte 5).',
    note='Sono lezioni di stili, non copie di canzoni. I pattern sono solo un inizio: cambiali finché non diventano tuoi. File già pronti (MIDI e progetti SLOOP 3): cartella manual/lessons del repository.',
    cr_t='DA DOVE VIENE',
    t=['Il suono dell’hip hop anni ’90: cassa pesante, rullante secco e uno swing pigro.',
       'Un ritmo da club che non si ferma mai, con un basso che rimbalza tra le casse.',
       'Una cassa su ogni battito e un basso acido che non smette mai di muoversi.',
       'Lento e pesante: tutto lo spazio del ritmo è lasciato al wobble.',
       'Veloce, scorrevole e pieno di energia. Costruisci quattro sezioni e suonale in ordine.'],
    s=[['[knob:ALGORITHM] sulla traccia **5**, [knob:PRESETS] su [scr:BOOMBAP], tempo **100**. Inserisci il ritmo qui sopra, poi gira [knob:KNOB 1] (swing) nella schermata [scr:TRACKS] fino a circa il **20%**.',
        'Traccia **1** → [scr:808 BOOM] (tasti magici, tonalità C, MIN). Premi [w:5], tieni [btn:SEQ], premi [p:1] [p:7]. Poi premi [w:3], tieni [btn:SEQ], premi [p:11].',
        'Traccia **2** → [scr:RHODES]. Fai la pulsazione di 4 accordi con [w:5] [w:10] [w:8] [w:9] (vedi {pulse}).',
        'Traccia **3** → [scr:KALIMBA]. Scrivi una melodia breve di sole 3 o 4 note (vedi {melody}). Poi salva il loop nel pattern 1 (vedi {save}).'],
       ['[knob:ALGORITHM] sulla traccia **5**, [knob:PRESETS] su [scr:HOUSE], tempo **124**. Inserisci il ritmo HOUSE di {bonus}.',
        'Traccia **1** → [scr:MONO BASS]. Premi [w:5], tieni [btn:SEQ], premi [p:3] [p:7] [p:11] [p:15]. Cassa e basso si alternano: **BOOM-basso BOOM-basso**.',
        'Traccia **2** → [scr:RAVE STAB] (modo accordi OFF!). Premi [w:5], tieni [btn:SEQ], premi [p:1] [p:9].',
        'Tieni [btn:FX] e gira [knob:KNOB 3] (DUCK). I synth pompano con la cassa, come in un vero club.'],
       ['[knob:ALGORITHM] sulla traccia **5**, [knob:PRESETS] su [scr:TECHNO], tempo **130**. Inserisci il ritmo TECHNO della Parte 2.',
        'Traccia **1** → [scr:ACID 303]. Fai la linea di basso acid di {bass}.',
        'Tocca [btn:EDIT] finché lo schermo mostra [scr:FLT]. Gira [knob:KNOB 1] (CUT) e [knob:KNOB 2] (RES) mentre suona. Questo è lo squittio acid!',
        'Traccia **2** → [scr:RAVE STAB]. Premi [w:5], tieni [btn:SEQ], premi [p:1] [p:7] [p:11]. Poi salva il loop nel pattern 1 (vedi {save}).'],
       ['[knob:ALGORITHM] sulla traccia **5**, [knob:PRESETS] su [scr:DUBSTEP], tempo **140**. Inserisci il ritmo DUBSTEP della Parte 2.',
        'Traccia **1** → [scr:WOBBLE]. Tocca prima [btn:OCT-], poi registra le note lunghe dal vivo (vedi {bass}).',
        'Fai ondeggiare il basso a tempo con {wobble}.',
        'Traccia **2** → [scr:DARK STR]. Fai la pulsazione di accordi ({pulse}), ma solo [w:5] sui passi da 1 a 8 e [w:8] sui passi da 9 a 16.'],
       ['[knob:ALGORITHM] sulla traccia **5**, [knob:PRESETS] su [scr:JUNGLE], tempo **174**. Inserisci il two-step della Parte 2.',
        'Traccia **1** → [scr:REESE]: registra la linea di basso di 4 battute di {bass}. Traccia **2** → [scr:WARM PAD]: fai la pulsazione di accordi ({pulse}). Traccia **3** → [scr:GLASS BELL]: una breve melodia ({melody}).',
        'Salva prima il **DROP**: batteria, basso, pad e melodia, nel pattern **3** di ogni traccia (vedi {save}).',
        'Fai le altre sezioni togliendo cose: **INTRO** (batteria e pad) nel pattern 1, **BUILD** (aggiungi il basso) nel pattern 2, **BREAK** (solo pad) nel pattern 4. Poi suona 1-2-3-4-2-3 (vedi {order}).']],
    m=[['Inserisci il ritmo a 100 BPM e aggiungi lo swing.', 'Scrivi una melodia di sole 3 note. Meno è meglio!'],
       ['Costruisci il ritmo, il basso e lo stab.', 'Prova il kit D.HOUSE con lo stesso pattern.'],
       ['Fai squittire il filtro per 8 battute intere.', 'Silenzia il basso per una battuta, poi riportalo (vedi {mixer}).'],
       ['Fai in modo che il wobble vada a tempo col ritmo.', 'Togli il basso una battuta prima del drop (vedi {mixer}).'],
       ['Salva quattro sezioni nei pattern da 1 a 4.', 'Suona il tuo brano 1-2-3-4-2-3 dal vivo.']],
    c=['Il boom bap è il suono duro di cassa e rullante dell’hip hop newyorkese degli anni ’90. Il nome imita il suono: BOOM è la cassa, BAP è il rullante.',
       'La house è nata nei club di Chicago all’inizio degli anni ’80. La cassa costante su ogni battito viene dalla disco.',
       'La techno di Detroit è nata a metà degli anni ’80 con Juan Atkins, Derrick May e Kevin Saunderson. Il basso acid squittente viene dal Roland TB-303; il gruppo di Chicago Phuture lo rese famoso nel 1987.',
       'La dubstep è nata nel sud di Londra all’inizio degli anni 2000. Un solo rullante a metà battuta lascia spazio all’enorme basso.',
       'La drum & bass è nata dalla jungle britannica all’inizio degli anni ’90. Il basso Reese prende il nome da Reese, uno pseudonimo del produttore di Detroit Kevin Saunderson.'])
S['pt'] = dict(
    title='Lições de estúdio',
    lead='Cinco faixas completas para montar, do fácil ao difícil. Cada uma usa o que você aprendeu nas Partes 2 a 5, e os créditos dizem de onde vem cada estilo.',
    lv=['INICIANTE', 'MÉDIO', 'AVANÇADO'], lesson='LIÇÃO',
    how_t='COMO FUNCIONA CADA LIÇÃO',
    how_b='Sempre a mesma ordem: **1** bateria, **2** baixo, **3** acordes, **4** melodia, **5** salve os loops e encadeie. Faça primeiro o loop grande, depois vá tirando coisas (Parte 5).',
    note='São lições de estilos, não cópias de músicas. Os padrões são só um começo: mude até ficarem seus. Arquivos prontos (MIDI e projetos SLOOP 3): pasta manual/lessons do repositório.',
    cr_t='DE ONDE VEM',
    t=['O som do hip hop dos anos 90: bumbo pesado, caixa seca e um swing preguiçoso.',
       'Uma batida de clube que não para, com um baixo que quica entre os bumbos.',
       'Um bumbo em todo tempo e um baixo ácido que nunca para de se mexer.',
       'Lento e pesado: todo o espaço da batida fica para o wobble.',
       'Rápido, rolante e cheio de energia. Monte quatro seções e toque na ordem.'],
    s=[['[knob:ALGORITHM] na faixa **5**, [knob:PRESETS] em [scr:BOOMBAP], tempo **100**. Coloque a batida de cima e depois gire [knob:KNOB 1] (swing) na tela [scr:TRACKS] até uns **20%**.',
        'Faixa **1** → [scr:808 BOOM] (teclas mágicas, tom C, MIN). Aperte [w:5], segure [btn:SEQ], aperte [p:1] [p:7]. Depois aperte [w:3], segure [btn:SEQ], aperte [p:11].',
        'Faixa **2** → [scr:RHODES]. Faça o pulso de 4 acordes com [w:5] [w:10] [w:8] [w:9] (veja {pulse}).',
        'Faixa **3** → [scr:KALIMBA]. Escreva uma melodia curta de só 3 ou 4 notas (veja {melody}). Depois salve o loop no padrão 1 (veja {save}).'],
       ['[knob:ALGORITHM] na faixa **5**, [knob:PRESETS] em [scr:HOUSE], tempo **124**. Coloque a batida HOUSE de {bonus}.',
        'Faixa **1** → [scr:MONO BASS]. Aperte [w:5], segure [btn:SEQ], aperte [p:3] [p:7] [p:11] [p:15]. Bumbo e baixo se revezam: **BUM-baixo BUM-baixo**.',
        'Faixa **2** → [scr:RAVE STAB] (modo acordes OFF!). Aperte [w:5], segure [btn:SEQ], aperte [p:1] [p:9].',
        'Segure [btn:FX] e gire [knob:KNOB 3] (DUCK). Os sintetizadores bombeiam com o bumbo, como num clube de verdade.'],
       ['[knob:ALGORITHM] na faixa **5**, [knob:PRESETS] em [scr:TECHNO], tempo **130**. Coloque a batida TECHNO da Parte 2.',
        'Faixa **1** → [scr:ACID 303]. Faça a linha de baixo acid de {bass}.',
        'Toque [btn:EDIT] até a tela mostrar [scr:FLT]. Gire [knob:KNOB 1] (CUT) e [knob:KNOB 2] (RES) enquanto toca. Esse é o chiado acid!',
        'Faixa **2** → [scr:RAVE STAB]. Aperte [w:5], segure [btn:SEQ], aperte [p:1] [p:7] [p:11]. Depois salve o loop no padrão 1 (veja {save}).'],
       ['[knob:ALGORITHM] na faixa **5**, [knob:PRESETS] em [scr:DUBSTEP], tempo **140**. Coloque a batida DUBSTEP da Parte 2.',
        'Faixa **1** → [scr:WOBBLE]. Toque [btn:OCT-] primeiro e depois grave as notas longas ao vivo (veja {bass}).',
        'Faça o baixo ondular no tempo com {wobble}.',
        'Faixa **2** → [scr:DARK STR]. Faça o pulso de acordes ({pulse}), mas só [w:5] nos passos 1 a 8 e [w:8] nos passos 9 a 16.'],
       ['[knob:ALGORITHM] na faixa **5**, [knob:PRESETS] em [scr:JUNGLE], tempo **174**. Coloque o two-step da Parte 2.',
        'Faixa **1** → [scr:REESE]: grave a linha de baixo de 4 compassos de {bass}. Faixa **2** → [scr:WARM PAD]: faça o pulso de acordes ({pulse}). Faixa **3** → [scr:GLASS BELL]: uma melodia curta ({melody}).',
        'Salve primeiro o **DROP**: bateria, baixo, pad e melodia, no padrão **3** de cada faixa (veja {save}).',
        'Faça as outras seções tirando coisas: **INTRO** (bateria e pad) no padrão 1, **BUILD** (some o baixo) no padrão 2, **BREAK** (só o pad) no padrão 4. Depois toque 1-2-3-4-2-3 (veja {order}).']],
    m=[['Coloque a batida a 100 BPM e adicione o swing.', 'Escreva uma melodia de só 3 notas. Menos é mais!'],
       ['Monte a batida, o baixo e o stab.', 'Experimente o kit D.HOUSE com o mesmo padrão.'],
       ['Deixe o filtro chiar por 8 compassos inteiros.', 'Silencie o baixo por um compasso e traga de volta (veja {mixer}).'],
       ['Faça o wobble combinar com a batida.', 'Tire o baixo um compasso antes do drop (veja {mixer}).'],
       ['Salve quatro seções nos padrões 1 a 4.', 'Toque sua música 1-2-3-4-2-3 ao vivo.']],
    c=['O boom bap é o som duro de bumbo e caixa do hip hop de Nova York dos anos 1990. O nome imita o som: BOOM é o bumbo, BAP é a caixa.',
       'A house music nasceu nos clubes de Chicago no começo dos anos 1980. O bumbo constante em todo tempo vem da disco.',
       'O techno de Detroit nasceu em meados dos anos 1980 com Juan Atkins, Derrick May e Kevin Saunderson. O baixo acid chiante vem do Roland TB-303; o grupo de Chicago Phuture o tornou famoso em 1987.',
       'O dubstep nasceu no sul de Londres no começo dos anos 2000. Uma só caixa no meio do compasso deixa espaço para o baixo enorme.',
       'O drum & bass saiu do jungle britânico no começo dos anos 1990. O baixo Reese tem o nome de Reese, um pseudônimo do produtor de Detroit Kevin Saunderson.'])
S['ru'] = dict(
    title='Студийные уроки',
    lead='Пять целых треков, которые можно собрать, от простого к сложному. Каждый использует то, что ты узнал в Частях 2–5, а в источниках сказано, откуда взялся стиль.',
    lv=['НОВИЧОК', 'СРЕДНИЙ', 'ПРОДВИНУТЫЙ'], lesson='УРОК',
    how_t='КАК УСТРОЕН КАЖДЫЙ УРОК',
    how_b='Всегда один порядок: **1** ударные, **2** бас, **3** аккорды, **4** мелодия, **5** сохрани лупы и свяжи их. Сначала сделай большой луп, потом убирай лишнее (Часть 5).',
    note='Это уроки стилей, а не копии песен. Паттерны — только начало: меняй их, пока они не станут твоими. Готовые файлы (MIDI и проекты SLOOP 3): папка manual/lessons в репозитории.',
    cr_t='ОТКУДА ЭТО',
    t=['Звук хип-хопа 90-х: тяжёлый бочонок, хлёсткий малый барабан и ленивый свинг.',
       'Клубный бит, который не останавливается, с басом, прыгающим между бочками.',
       'Бочка на каждую долю и квакающий бас, который ни секунды не стоит на месте.',
       'Медленно и тяжело: всё место в бите оставлено под вобл.',
       'Быстро, катится и полон энергии. Собери четыре секции и сыграй их по порядку.'],
    s=[['[knob:ALGORITHM] на дорожку **5**, [knob:PRESETS] на [scr:BOOMBAP], темп **100**. Введи бит выше, затем на экране [scr:TRACKS] поверни [knob:KNOB 1] (свинг) примерно до **20%**.',
        'Дорожка **1** → [scr:808 BOOM] (волшебные клавиши, тональность C, MIN). Нажми [w:5], удерживай [btn:SEQ], нажми [p:1] [p:7]. Затем нажми [w:3], удерживай [btn:SEQ], нажми [p:11].',
        'Дорожка **2** → [scr:RHODES]. Сделай пульс из 4 аккордов: [w:5] [w:10] [w:8] [w:9] (см. {pulse}).',
        'Дорожка **3** → [scr:KALIMBA]. Напиши короткую мелодию всего из 3–4 нот (см. {melody}). Потом сохрани луп в паттерн 1 (см. {save}).'],
       ['[knob:ALGORITHM] на дорожку **5**, [knob:PRESETS] на [scr:HOUSE], темп **124**. Введи бит HOUSE из {bonus}.',
        'Дорожка **1** → [scr:MONO BASS]. Нажми [w:5], удерживай [btn:SEQ], нажми [p:3] [p:7] [p:11] [p:15]. Бочка и бас чередуются: **БУМ-бас БУМ-бас**.',
        'Дорожка **2** → [scr:RAVE STAB] (режим аккордов ВЫКЛ!). Нажми [w:5], удерживай [btn:SEQ], нажми [p:1] [p:9].',
        'Удерживай [btn:FX] и поверни [knob:KNOB 3] (DUCK). Синтезаторы качаются вместе с бочкой, как в настоящем клубе.'],
       ['[knob:ALGORITHM] на дорожку **5**, [knob:PRESETS] на [scr:TECHNO], темп **130**. Введи бит TECHNO из Части 2.',
        'Дорожка **1** → [scr:ACID 303]. Сделай эйсид-бас из {bass}.',
        'Нажимай [btn:EDIT], пока на экране не появится [scr:FLT]. Крути [knob:KNOB 1] (CUT) и [knob:KNOB 2] (RES) во время игры. Вот и квакание!',
        'Дорожка **2** → [scr:RAVE STAB]. Нажми [w:5], удерживай [btn:SEQ], нажми [p:1] [p:7] [p:11]. Потом сохрани луп в паттерн 1 (см. {save}).'],
       ['[knob:ALGORITHM] на дорожку **5**, [knob:PRESETS] на [scr:DUBSTEP], темп **140**. Введи бит DUBSTEP из Части 2.',
        'Дорожка **1** → [scr:WOBBLE]. Сначала нажми [btn:OCT-], затем запиши длинные ноты вживую (см. {bass}).',
        'Заставь бас вобблить в такт по странице {wobble}.',
        'Дорожка **2** → [scr:DARK STR]. Сделай пульс аккордов ({pulse}), но только [w:5] на шагах 1–8 и [w:8] на шагах 9–16.'],
       ['[knob:ALGORITHM] на дорожку **5**, [knob:PRESETS] на [scr:JUNGLE], темп **174**. Введи two-step из Части 2.',
        'Дорожка **1** → [scr:REESE]: запиши бас на 4 такта из {bass}. Дорожка **2** → [scr:WARM PAD]: сделай пульс аккордов ({pulse}). Дорожка **3** → [scr:GLASS BELL]: короткая мелодия ({melody}).',
        'Сначала сохрани **DROP**: ударные, бас, пад и мелодию — в паттерн **3** каждой дорожки (см. {save}).',
        'Остальные секции делай, убирая лишнее: **INTRO** (ударные и пад) в паттерн 1, **BUILD** (добавь бас) в паттерн 2, **BREAK** (только пад) в паттерн 4. Затем сыграй 1-2-3-4-2-3 (см. {order}).']],
    m=[['Введи бит на 100 BPM и добавь свинг.', 'Напиши мелодию всего из 3 нот. Меньше — лучше!'],
       ['Собери бит, бас и стаб.', 'Попробуй кит D.HOUSE с тем же паттерном.'],
       ['Заставь фильтр квакать целых 8 тактов.', 'Выключи бас на один такт, потом верни (см. {mixer}).'],
       ['Сделай так, чтобы вобл попадал в бит.', 'Убери бас на один такт перед дропом (см. {mixer}).'],
       ['Сохрани четыре секции в паттерны 1–4.', 'Сыграй свой трек 1-2-3-4-2-3 вживую.']],
    c=['Бум-бэп — жёсткий звук бочки и малого барабана нью-йоркского хип-хопа 1990-х. Название копирует звук: БУМ — бочка, БЭП — малый барабан.',
       'Хаус родился в клубах Чикаго в начале 1980-х. Ровная бочка на каждую долю пришла из диско.',
       'Детройтский техно родился в середине 1980-х с Хуаном Аткинсом, Деррик Мэем и Кевином Сондерсоном. Квакающий эйсид-бас идёт от Roland TB-303; чикагская группа Phuture сделала его знаменитым в 1987 году.',
       'Дабстеп родился на юге Лондона в начале 2000-х. Один малый барабан посреди такта оставляет место огромному басу.',
       'Драм-н-бейс вырос из британского джангла в начале 1990-х. Бас Reese назван в честь Reese — псевдонима детройтского продюсера Кевина Сондерсона.'])
S['zh'] = dict(
    title='工作室课程',
    lead='五首完整的曲子，从易到难。每一首都用到你在第 2 到第 5 部分学过的内容，来源说明会告诉你每种风格从哪里来。',
    lv=['入门', '中级', '高级'], lesson='课程',
    how_t='每节课怎么进行',
    how_b='每次顺序都一样：**1** 鼓，**2** 贝斯，**3** 和弦，**4** 旋律，**5** 保存循环并串起来。先做最丰满的循环，再一点点拿掉东西（第 5 部分）。',
    note='这些是风格课，不是歌曲的复制。节奏型只是起点：改到变成你自己的。现成文件（MIDI 和 SLOOP 3 工程）：仓库中的 manual/lessons 文件夹。',
    cr_t='风格的来历',
    t=['90 年代嘻哈的声音：沉重的底鼓、清脆的军鼓和慵懒的摇摆。',
       '一首不停的俱乐部节奏，贝斯在底鼓之间跳动。',
       '每拍一下底鼓，加上一直在动的尖叫贝斯。',
       '缓慢而沉重：节奏里所有的空隙都留给摇摆低音。',
       '快速、滚动、充满能量。做四个段落，按顺序演奏。'],
    s=[['[knob:ALGORITHM] 到音轨 **5**，[knob:PRESETS] 到 [scr:BOOMBAP]，速度 **100**。输入上面的节奏，然后在 [scr:TRACKS] 屏幕上转动 [knob:KNOB 1]（摇摆）到大约 **20%**。',
        '音轨 **1** → [scr:808 BOOM]（魔法键，调 C，MIN）。按 [w:5]，按住 [btn:SEQ]，按 [p:1] [p:7]。再按 [w:3]，按住 [btn:SEQ]，按 [p:11]。',
        '音轨 **2** → [scr:RHODES]。用 [w:5] [w:10] [w:8] [w:9] 做 4 个和弦的脉冲（见 {pulse}）。',
        '音轨 **3** → [scr:KALIMBA]。写一段只有 3 或 4 个音的短旋律（见 {melody}）。然后把循环保存到样式 1（见 {save}）。'],
       ['[knob:ALGORITHM] 到音轨 **5**，[knob:PRESETS] 到 [scr:HOUSE]，速度 **124**。输入 {bonus} 里的 HOUSE 节奏。',
        '音轨 **1** → [scr:MONO BASS]。按 [w:5]，按住 [btn:SEQ]，按 [p:3] [p:7] [p:11] [p:15]。底鼓和贝斯轮流：**咚-贝斯 咚-贝斯**。',
        '音轨 **2** → [scr:RAVE STAB]（和弦模式关闭！）。按 [w:5]，按住 [btn:SEQ]，按 [p:1] [p:9]。',
        '按住 [btn:FX]，转动 [knob:KNOB 3]（DUCK）。合成器随底鼓一起律动，就像真正的俱乐部。'],
       ['[knob:ALGORITHM] 到音轨 **5**，[knob:PRESETS] 到 [scr:TECHNO]，速度 **130**。输入第 2 部分的 TECHNO 节奏。',
        '音轨 **1** → [scr:ACID 303]。做 {bass} 里的酸性贝斯线。',
        '点按 [btn:EDIT]，直到屏幕显示 [scr:FLT]。播放时转动 [knob:KNOB 1]（CUT）和 [knob:KNOB 2]（RES）。这就是酸性的尖叫声！',
        '音轨 **2** → [scr:RAVE STAB]。按 [w:5]，按住 [btn:SEQ]，按 [p:1] [p:7] [p:11]。然后把循环保存到样式 1（见 {save}）。'],
       ['[knob:ALGORITHM] 到音轨 **5**，[knob:PRESETS] 到 [scr:DUBSTEP]，速度 **140**。输入第 2 部分的 DUBSTEP 节奏。',
        '音轨 **1** → [scr:WOBBLE]。先点按 [btn:OCT-]，然后现场录入长音（见 {bass}）。',
        '用 {wobble} 让贝斯随节拍摇摆。',
        '音轨 **2** → [scr:DARK STR]。做和弦脉冲（{pulse}），但只在第 1 到 8 步用 [w:5]，第 9 到 16 步用 [w:8]。'],
       ['[knob:ALGORITHM] 到音轨 **5**，[knob:PRESETS] 到 [scr:JUNGLE]，速度 **174**。输入第 2 部分的 two-step 节奏。',
        '音轨 **1** → [scr:REESE]：录入 {bass} 里 4 小节的贝斯线。音轨 **2** → [scr:WARM PAD]：做和弦脉冲（{pulse}）。音轨 **3** → [scr:GLASS BELL]：一段短旋律（{melody}）。',
        '先保存 **DROP**：鼓、贝斯、音垫和旋律，保存在每条音轨的样式 **3**（见 {save}）。',
        '用“拿掉东西”做其他段落：**INTRO**（鼓和音垫）存到样式 1，**BUILD**（加上贝斯）存到样式 2，**BREAK**（只有音垫）存到样式 4。然后演奏 1-2-3-4-2-3（见 {order}）。']],
    m=[['以 100 BPM 输入节奏并加上摇摆。', '写一段只有 3 个音的旋律。少即是多！'],
       ['做出节奏、贝斯和 stab。', '用同样的节奏型试试 D.HOUSE 套件。'],
       ['让滤波器尖叫整整 8 小节。', '把贝斯静音一小节，再放回来（见 {mixer}）。'],
       ['让摇摆低音和节拍对上。', '在 drop 前一小节把贝斯拿掉（见 {mixer}）。'],
       ['把四个段落保存到样式 1 到 4。', '现场演奏你的曲子 1-2-3-4-2-3。']],
    c=['Boom bap 是 1990 年代纽约嘻哈里硬朗的底鼓加军鼓的声音。名字模仿声音：BOOM 是底鼓，BAP 是军鼓。',
       'House 音乐 1980 年代初诞生于芝加哥的俱乐部。每拍一下的稳定底鼓来自迪斯科。',
       '底特律 techno 诞生于 1980 年代中期，代表人物有 Juan Atkins、Derrick May 和 Kevin Saunderson。尖叫的酸性贝斯来自 Roland TB-303；芝加哥组合 Phuture 在 1987 年让它出了名。',
       'Dubstep 2000 年代初诞生于伦敦南部。小节中间只有一下军鼓，给巨大的贝斯留出空间。',
       'Drum & bass 1990 年代初从英国 jungle 发展而来。Reese 贝斯得名于 Reese，那是底特律制作人 Kevin Saunderson 的别名。'])
S['ja'] = dict(
    title='スタジオ・レッスン',
    lead='やさしいものから難しいものまで、5つの曲をまるごと作ります。どれもパート2〜5で学んだことを使い、クレジットでそれぞれのスタイルの由来がわかります。',
    lv=['初級', '中級', '上級'], lesson='レッスン',
    how_t='レッスンの進め方',
    how_b='いつも同じ順番です：**1** ドラム、**2** ベース、**3** コード、**4** メロディ、**5** ループを保存してつなぐ。まず盛りだくさんのループを作り、そこから引き算していきます（パート5）。',
    note='これはスタイルのレッスンで、曲のコピーではありません。パターンは出発点にすぎません。自分のものになるまで変えてみてください。すぐ使えるファイル（MIDI と SLOOP 3 プロジェクト）：リポジトリの manual/lessons フォルダ。',
    cr_t='このスタイルの由来',
    t=['90年代ヒップホップのサウンド：重いキック、キレのあるスネア、ゆるいスウィング。',
       '止まらないクラブ・ビートと、キックの合間をはねるベース。',
       '毎拍のキックと、動きっぱなしのうねるベース。',
       'ゆっくりで重い：ビートの空きはすべてウォブルのために。',
       '速くて転がるようなエネルギーいっぱいの曲。4つのセクションを作って順番に演奏します。'],
    s=[['[knob:ALGORITHM] でトラック **5**、[knob:PRESETS] で [scr:BOOMBAP]、テンポ **100**。上のビートを入力し、[scr:TRACKS] 画面で [knob:KNOB 1]（スウィング）を約 **20%** に回します。',
        'トラック **1** → [scr:808 BOOM]（マジックキー、キー C、MIN）。[w:5] を押し、[btn:SEQ] を押したまま [p:1] [p:7] を押します。次に [w:3] を押し、[btn:SEQ] を押したまま [p:11] を押します。',
        'トラック **2** → [scr:RHODES]。[w:5] [w:10] [w:8] [w:9] で4コードのパルスを作ります（{pulse} 参照）。',
        'トラック **3** → [scr:KALIMBA]。3〜4音だけの短いメロディを書きます（{melody} 参照）。そのあとループをパターン1に保存します（{save} 参照）。'],
       ['[knob:ALGORITHM] でトラック **5**、[knob:PRESETS] で [scr:HOUSE]、テンポ **124**。{bonus} の HOUSE ビートを入力します。',
        'トラック **1** → [scr:MONO BASS]。[w:5] を押し、[btn:SEQ] を押したまま [p:3] [p:7] [p:11] [p:15] を押します。キックとベースが交代で鳴ります：**ドン-ベース ドン-ベース**。',
        'トラック **2** → [scr:RAVE STAB]（コードモードはOFF！）。[w:5] を押し、[btn:SEQ] を押したまま [p:1] [p:9] を押します。',
        '[btn:FX] を押したまま [knob:KNOB 3]（DUCK）を回します。シンセがキックに合わせてポンピングし、本物のクラブのようになります。'],
       ['[knob:ALGORITHM] でトラック **5**、[knob:PRESETS] で [scr:TECHNO]、テンポ **130**。パート2の TECHNO ビートを入力します。',
        'トラック **1** → [scr:ACID 303]。{bass} のアシッド・ベースラインを作ります。',
        '画面に [scr:FLT] と出るまで [btn:EDIT] をタップします。演奏しながら [knob:KNOB 1]（CUT）と [knob:KNOB 2]（RES）を回します。これがアシッドのうねりです！',
        'トラック **2** → [scr:RAVE STAB]。[w:5] を押し、[btn:SEQ] を押したまま [p:1] [p:7] [p:11] を押します。そのあとループをパターン1に保存します（{save} 参照）。'],
       ['[knob:ALGORITHM] でトラック **5**、[knob:PRESETS] で [scr:DUBSTEP]、テンポ **140**。パート2の DUBSTEP ビートを入力します。',
        'トラック **1** → [scr:WOBBLE]。先に [btn:OCT-] をタップし、長い音をライブで録音します（{bass} 参照）。',
        '{wobble} でベースをリズムに合わせてウォブルさせます。',
        'トラック **2** → [scr:DARK STR]。コードのパルス（{pulse}）を作りますが、ステップ1〜8は [w:5] だけ、ステップ9〜16は [w:8] だけにします。'],
       ['[knob:ALGORITHM] でトラック **5**、[knob:PRESETS] で [scr:JUNGLE]、テンポ **174**。パート2のツーステップを入力します。',
        'トラック **1** → [scr:REESE]：{bass} の4小節のベースラインを録音。トラック **2** → [scr:WARM PAD]：コードのパルス（{pulse}）を作る。トラック **3** → [scr:GLASS BELL]：短いメロディ（{melody}）。',
        'まず **DROP** を保存します：ドラム、ベース、パッド、メロディを、各トラックのパターン **3** に（{save} 参照）。',
        '残りのセクションは引き算で作ります：**INTRO**（ドラムとパッド）はパターン1、**BUILD**（ベースを足す）はパターン2、**BREAK**（パッドだけ）はパターン4。そして 1-2-3-4-2-3 の順に演奏します（{order} 参照）。']],
    m=[['ビートを100 BPMで入力して、スウィングを足す。', '3音だけのメロディを書く。少ないほどいい！'],
       ['ビート、ベース、スタブを作る。', '同じパターンで D.HOUSE キットを試す。'],
       ['フィルターを丸8小節うねらせる。', 'ベースを1小節ミュートして、戻す（{mixer} 参照）。'],
       ['ウォブルをビートに合わせる。', 'ドロップの1小節前にベースを抜く（{mixer} 参照）。'],
       ['4つのセクションをパターン1〜4に保存する。', '自分の曲を 1-2-3-4-2-3 でライブ演奏する。']],
    c=['ブーンバップは、1990年代のニューヨーク・ヒップホップの硬いキックとスネアのサウンドです。名前は音をまねたもので、BOOM がキック、BAP がスネアです。',
       'ハウスは1980年代初めにシカゴのクラブで生まれました。毎拍刻む安定したキックはディスコから来ています。',
       'デトロイト・テクノは1980年代半ばに、ホアン・アトキンス、デリック・メイ、ケヴィン・サンダーソンによって生まれました。うねるアシッド・ベースは Roland TB-303 から生まれ、シカゴのグループ Phuture が1987年に有名にしました。',
       'ダブステップは2000年代初めにロンドン南部で生まれました。小節の真ん中に1発だけのスネアが、巨大なベースの居場所をつくります。',
       'ドラムンベースは1990年代初めにイギリスのジャングルから育ちました。リース・ベースの名前は、デトロイトのプロデューサー、ケヴィン・サンダーソンの別名 Reese に由来します。'])


# track 4 (the extra synth): an arpeggio on every lesson, so the lessons use all five tracks of the SMK-37
AR = {
    'en': ('Track **4** → [scr:{snd}]. Tap [btn:ARP], then [knob:KNOB 1] MODE to [scr:UP] and [knob:KNOB 2] RATE to [scr:1/16]. Hold [w:5]: da-da-da-da! (see {melody}).', ' It is part of the DROP.'),
    'es': ('Pista **4** → [scr:{snd}]. Pulsa [btn:ARP], luego [knob:KNOB 1] MODE a [scr:UP] y [knob:KNOB 2] RATE a [scr:1/16]. Mantén [w:5]: ¡ta-ta-ta-ta! (mira {melody}).', ' Forma parte del DROP.'),
    'fr': ('Piste **4** → [scr:{snd}]. Appuie sur [btn:ARP], puis [knob:KNOB 1] MODE sur [scr:UP] et [knob:KNOB 2] RATE sur [scr:1/16]. Maintiens [w:5] : ta-ta-ta-ta ! (voir {melody}).', ' Elle fait partie du DROP.'),
    'de': ('Spur **4** → [scr:{snd}]. Tippe [btn:ARP], dann [knob:KNOB 1] MODE auf [scr:UP] und [knob:KNOB 2] RATE auf [scr:1/16]. Halte [w:5]: da-da-da-da! (siehe {melody}).', ' Sie gehört zum DROP.'),
    'it': ('Traccia **4** → [scr:{snd}]. Tocca [btn:ARP], poi [knob:KNOB 1] MODE su [scr:UP] e [knob:KNOB 2] RATE su [scr:1/16]. Tieni [w:5]: ta-ta-ta-ta! (vedi {melody}).', ' Fa parte del DROP.'),
    'pt': ('Faixa **4** → [scr:{snd}]. Toque [btn:ARP], depois [knob:KNOB 1] MODE em [scr:UP] e [knob:KNOB 2] RATE em [scr:1/16]. Segure [w:5]: ta-ta-ta-ta! (veja {melody}).', ' Faz parte do DROP.'),
    'ru': ('Дорожка **4** → [scr:{snd}]. Нажми [btn:ARP], затем [knob:KNOB 1] MODE на [scr:UP] и [knob:KNOB 2] RATE на [scr:1/16]. Удерживай [w:5]: та-та-та-та! (см. {melody}).', ' Она входит в DROP.'),
    'zh': ('音轨 **4** → [scr:{snd}]。点按 [btn:ARP]，然后把 [knob:KNOB 1] MODE 转到 [scr:UP]，把 [knob:KNOB 2] RATE 转到 [scr:1/16]。按住 [w:5]：嗒嗒嗒嗒！（见 {melody}）。', '它是 DROP 的一部分。'),
    'ja': ('トラック **4** → [scr:{snd}]。[btn:ARP] をタップし、[knob:KNOB 1] MODE を [scr:UP]、[knob:KNOB 2] RATE を [scr:1/16] にします。[w:5] を押し続けます：タタタタ！（{melody} 参照）。', 'これも DROP の一部です。'),
}
ARP_SND = ['LOFI FLUTE', 'FM PLUCK', 'SUPERSAW', 'SYNC LEAD', 'PWM LEAD']
ARP_POS = [2, 3, 3, 4, 2]          # where the arp step goes in each lesson

BPM = [100, 124, 130, 140, 174]
KIT = ['BOOMBAP', 'HOUSE', 'TECHNO', 'DUBSTEP', 'JUNGLE']
LV = [0, 0, 1, 1, 2]
NAMES = ['BOOM BAP', 'HOUSE', 'ACID TECHNO', 'DUBSTEP', 'DRUM & BASS']
ING = [[('5 · DRUMS', 'BOOMBAP'), ('1 · BASS', '808 BOOM'), ('2 · CHORDS', 'RHODES'), ('3 · MELODY', 'KALIMBA'), ('4 · EXTRA', 'LOFI FLUTE')],
       [('5 · DRUMS', 'HOUSE'), ('1 · BASS', 'MONO BASS'), ('2 · CHORDS', 'RAVE STAB'), ('4 · EXTRA', 'FM PLUCK')],
       [('5 · DRUMS', 'TECHNO'), ('1 · BASS', 'ACID 303'), ('2 · CHORDS', 'RAVE STAB'), ('4 · EXTRA', 'SUPERSAW')],
       [('5 · DRUMS', 'DUBSTEP'), ('1 · BASS', 'WOBBLE'), ('2 · CHORDS', 'DARK STR'), ('4 · EXTRA', 'SYNC LEAD')],
       [('5 · DRUMS', 'JUNGLE'), ('1 · BASS', 'REESE'), ('2 · CHORDS', 'WARM PAD'), ('3 · MELODY', 'GLASS BELL'), ('4 · EXTRA', 'PWM LEAD')]]
ACT = [['turn', 'press', 'turn', 'press'], ['turn', 'press', 'press', 'hold'], ['turn', 'press', 'tap', 'press'],
       ['turn', 'tap', 'look', 'press'], ['turn', 'press', 'tap', 'press']]   # the colour of each step number
GRID1 = [['KICK', [1, 7, 11]], ['SNARE', [5, 13]], ['HAT', [1, 3, 5, 7, 9, 11, 13, 15]]]
TOK = re.compile(r'\[[a-z]+:[^\]]*\]|\{[a-z]+\}|\*\*')


def titles(lang):
    """{ref key: that language's page title}, matched by position in the English chapters."""
    out = {}
    for key, (fn, en_title) in REFS.items():
        en = yaml.safe_load(open(os.path.join(ROOT, 'content', 'en', fn), encoding='utf-8'))['pages']
        lg = yaml.safe_load(open(os.path.join(ROOT, 'content', lang, fn), encoding='utf-8'))['pages']
        i = [p.get('title') for p in en].index(en_title)
        out[key] = lg[i]['title']
    return out


def check(lang):
    e, l = S['en'], S[lang]
    pairs = [(e['how_b'], l['how_b'])] + list(zip(e['t'], l['t'])) + list(zip(e['c'], l['c']))
    for a, b in zip(e['s'], l['s']):
        pairs += list(zip(a, b))
    for a, b in zip(e['m'], l['m']):
        pairs += list(zip(a, b))
    for a, b in pairs:
        if sorted(TOK.findall(a)) != sorted(TOK.findall(b)):
            raise SystemExit(f'token mismatch in {lang}:\n  {a}\n  {b}')
    for a, b in zip(AR['en'], AR[lang]):
        if sorted(TOK.findall(a)) != sorted(TOK.findall(b)):
            raise SystemExit(f'token mismatch in {lang} (arp):\n  {a}\n  {b}')
    assert len(l['s']) == 5 and all(len(x) == 4 for x in l['s']) and len(l['m']) == 5 and len(l['c']) == 5 and len(l['t']) == 5


def pages(lang):
    L, T = S[lang], titles(lang)
    q = ('「', '」') if lang in ('ja', 'zh') else ('«', '»') if lang in ('es', 'fr', 'it', 'pt', 'ru') else ('„', '“') if lang == 'de' else ('“', '”')

    def sub(s):
        return re.sub(r'\{([a-z]+)\}', lambda m: q[0] + T[m.group(1)] + q[1], s)
    def steps_of(i):
        arp = AR[lang][0].replace('{snd}', ARP_SND[i]) + (AR[lang][1] if i == 4 else '')
        items = [(ACT[i][k], x) for k, x in enumerate(L['s'][i])]
        items.insert(ARP_POS[i], ('tap', arp))
        return [{act: sub(x)} for act, x in items]
    out = [{'title': L['title'], 'lead': L['lead'], 'blocks': [
        {'table': {'rows': [[L['lv'][LV[i]], f'{BPM[i]} BPM', f'**{NAMES[i]}**'] for i in range(5)]}},
        {'cols': {'left': [{'tip': {'title': L['how_t'], 'body': L['how_b']}}], 'right': [{'note': L['note']}]}}]}]
    for i in range(5):
        blocks = []
        if i == 0:
            blocks.append({'minirec': {'title': NAMES[0], 'bpm': BPM[0], 'kit': KIT[0], 'rows': GRID1}})
        blocks.append({'cols': {'ratio': 'w60' if i == 0 else 'w55',
                                'left': [{'steps': steps_of(i)}],
                                'right': [{'table': {'rows': [[a, f'[scr:{b}]'] for a, b in ING[i]]}}]
                                         + ([] if i == 2 else [{'tip': {'title': L['cr_t'], 'body': L['c'][i]}}])}})
        if i == 2:                                        # the longest credit goes full width, under the steps
            blocks.append({'tip': {'title': L['cr_t'], 'body': L['c'][i]}})
        blocks.append({'mission': {'title': NAMES[i].title() if i != 4 else 'DnB', 'items': [sub(x) for x in L['m'][i]]}})
        out.append({'title': f'{L["lesson"]} {i + 1} · {NAMES[i]}', 'lead': f'**{L["lv"][LV[i]]} · {BPM[i]} BPM.** {L["t"][i]}', 'blocks': blocks})
    return out


def main():
    for lang in LANGS:
        check(lang)
        f = os.path.join(ROOT, 'content', lang, '05-songs.yaml')
        txt = open(f, encoding='utf-8').read()
        marker = 'lessons: studio'
        if marker in txt:
            print(lang, 'already has the lessons'); continue
        ps = pages(lang)
        ps[0]['lessons'] = 'studio'                       # harmless marker so a second run does nothing
        dump = yaml.safe_dump(ps, allow_unicode=True, width=10 ** 6, sort_keys=False)
        lines = txt.split('\n')
        idx = max(i for i, ln in enumerate(lines) if ln.startswith('- '))   # the last page: the final mission
        lines[idx:idx] = dump.rstrip('\n').split('\n')
        open(f, 'w', encoding='utf-8').write('\n'.join(lines))
        print(lang, 'added', len(ps), 'pages')


if __name__ == '__main__':
    main()
