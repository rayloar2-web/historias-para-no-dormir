# REFERENCIA (no hace falta leer lib/). Copiar `episodios/_plantilla.js`.
y arriba, piso y=0, cámara en +z; rad. Personajes en reposo miran a +z ; de espaldas `g.rotation.y=Math.PI`.
## Episodio (contrato)
`export default async function(T)` → `{scene,camera,tomas,cuadro(i,tGlobal)}`. T=`{total,lineas:[[[palabra,t0,t1]]],claves,gancho:[l1,l2]}`.
Toma `{id,en:[línea,palabra],cam:[A,B],foto:0..1 (cuadro de --uno, def .6),pose({t,k,d,T})}`; t s en la toma, k 0..1, d duración, `T(l,w,fin)` s de una palabra relativo a la toma.
Crear objetos una vez; `base()` restablece cada cuadro y `pose` modifica (sin Math.random).
### Lo que puede devolver pose()
- `ov` carteles[] · `sub` 0..1 altura subtítulo (def .7; usado .3–.82) · `subHasta` s de la toma: lo oculta.
- `azul` 0..1 noche (living: apaga árbol y luz principal, baja fuego) · `frontal` 0..1 (def 1; .08 casi oscuro) · `destello` 0..1 flash frío.
- `luzCara {p,a,i,color=0xffd0a8}` foco angosto p→a; i 6–40 (110 picado al piso).
- `borde [{p,i,color=0x8ab4ff}]` máx 2 contraluces; i .7–11, alcance 7.
- `expo` def .82 living (noche .62–.72, máx 1.2); ≈1.3 cuarto/pasillo.
- `apert` def 2.5 desenfoque (.8 nítido, 4.5 muy borroso). 

ov: `{tipo:'num',txt,at}` (círculo amarillo) · `{tipo:'gancho'}` (T.gancho, arriba) · `{tipo:'carta',l1,l2}` (arriba) · `{tipo:'grande',txt}` (arriba) · `{tipo:'check',at,desde}` · `{tipo:'globo',txt,at,desde}` · `{tipo:'duda',at,desde}`. `at`=Vector3 mundo (usar `mundo(obj,[x,y,z] local)`); `desde`=segundos desde que apareció (rebote .16 s).
## lib/episodio.js
- `cortes(T,tomas)` pone t0/t1; devuelve W(l,w,fin).
- `camara(cam,[{p,l,f},{p,l,f}],e)` → punto mirado; f=fov vertical. `avance(k)` ease sin frenar.
- `ant(a,b,t)` gesto 0→1 con anticipación y rebote (~-.1..1.1). `mundo(obj,v)`.
- `suelto(brazo,hombro,hasta,opts)` mano que entra en cuadro (mundo).
- `parpadeo(T,tomas,[[pj,periodo,fase,radioOjo]])` → `f(tg,saltar=índice)`; llamar DESPUÉS de pose. radioOjo dibuja pestañas (Noel1 .17, Noel2 .14, Pulga 0). No parpadea en cortes ni en claves.
base.js: `THREE,V,mesh(geo,mat,[pos],padre,{r,s,cast}),grupo(pos,padre,rot),clamp,lerp,suave(a,b,x),suave2,azar(seed),caja,esfera,torno,tubo,esculpir`.
## Reparto (lib/reparto.js): nombre → devuelve
`ojo`: `.abrir(k)` 0 cerrado,1 abierto,1.2 enorme; `.mirar(yaw,pitch)` ±.6; yaw+ → +x, pitch+ → arriba. `cab.rotation.x`+ agacha la cabeza.
| | alto (escala 1) | cabeza y / ojos y,z | torso.y reposo | hombro (torso) | piel |
|-|-|-|-|-|-|
| pulga() | 2.9, ancho ±.75 | 2.2 / 2.2, .46 | .78 | ±.26,.66,0 | #edbb9c |
| noel1() | 4.45, ±1.7 (usar 0.9) | 3.4 / 3.41, .67 | .9 | ±.78,1.45,0 | #dca184 |
| noel2() | 5.25, ±2.1 (usar 0.92) | 4.2 / 4.22, .75 | 1.152 | ±.98,1.88,0 | #dca184 |
Comunes: `{g,torso,cab,brazos[0 = -x, 1 = +x],reposo(),ojos}`.
- pulga (nena pijama): `cara(n='neutra',[yaw,pitch])`: neutra|curiosa|asustada|aliviada(ojos cerrados, sonríe)|sorpresa. Ojos solo vía cara().
- noel1 (papá disfrazado, zapatillas azules): `c,pies, barba, estirar(dy,dz)` (tira barba, ≈0..1), `sacarBarba(bool visible), correr(k 0..1 careta corrida → cara falsa,fuera 0..1), sinGorro(v), cinturon(v), bigote,sonrisa,lentes`.
- noel2 (alto, botas con barro, barba gris): `c,pies,barba, sonreir(k 0..1)`, `cinturon(v)`; ojos en reposo .8.
- `brazo(padre,hombro,{r=.2,mat,piel,puno=null,tam=1,liso=false})` → `{poner,mano,H,ver(v)}`. `poner(fin,{codo=[±.35,-.1,-.15],curva=.35 (rad o [3]),giro=0,dir=null})`: fin en coords del padre (`local(torso,[mundo])`, reparto.js). La manga siempre llega. Caché por fin+codo+curva+giro: cambiar solo dir o H no redibuja.
- Materiales (materiales.js; `terciopelo(c,brillo)` en reparto): `tela(c,{rep,patron:'lunares'|'rayas'|'cuadros'|'flores',p2})`, `arcilla(c)`, `fieltro(c)`, `madera(c,{tablas,rep})`, `papel(c,dibujo)`, `pintura(c)`, `metal(c)`, `brillo(c,i)`, `textura(w,h,fn(ctx))`.

- **Familia (lib/familia.js)**, miran +z, todos `{g,torso,cab,ojos,reposo(),cara(n,[yaw,pitch]),respirar(t)}` (`ojos` sirve para `parpadeo`, radioOjo 0): `mama()` alto ≈3.9, ojos y≈3.2 · neutra|sonrisa|confundida|quieta; `reposo()` sostiene `taza`, `sinTaza()`. `papa()` ≈4.2, ojos y≈3.4 (cara de noel1) · neutra|sonrisa; `lentes,bigote`.
  `tomi()` ≈3.1, ojos y≈2.45 · neutra|risa|asustado. `coco()` perro ≈1.8 con orejas, largo ≈2 · neutra|contento (boca abierta)|alerta; `boca(0..1)`, `olfatear(k,t)` 0..1 hocico al piso, `menear(t,k)` cola; `reposo()` cierra cola/cuello. `brazos` (no Coco) como los de reparto.

Demo (personajes.js): `nene()` alto 3.7, cab y2.72, torso.y 1.0, `{g,torso,cab,ojos,linterna}` · `figura()` 6.45, `{g,cab,brazos(rotation),ojos,sonrisa,doblar(0..~.7)}` · `santa()` 6.1, cab y5, `{g,cab,ojos,brazos(rotation)}` · `mano(mat,{tam,largo,garra,liso})` → `{g,dedos,curvar(i 0..4(pulgar),rad)}` (dedos +z, curvan a -y).
## Set living(scene) (set_living.js) → `{estado(t,o), tren, arbol:{g,luces}, arbol2, perchero}`
Pared z=-5.1, zócalo y≤1.55, alfombra 9×7 en 0,0 (y .015).
Árbol [3.35,0,-3.5] alto 7 (2 superpuestos; `arbol.g` es uno). Chimenea [-3.45,0,-4.35] ancho 3.7, repisa y3.2. Ventana con fuegos [0,4.35,-4.85] 2.7×3.1, cortinas x±2. Reloj (12) [0,7.15,-4.85] r.76. Perchero MAMÁ/PULGA/PAPÁ [-2.36,6,-3.85] (x±.76). Cuadro [2.55,6.9,-4.9]. Tren [-3.3,0,1.6]. Regalos x 1.9..4.3, z -1.6..-3.3, y uno en [-3.9,0,-.8]. NO hay sillón (solo en escenas/e3.js).
Luces del árbol: `arbol.luces[i].m.emissiveIntensity` (tras estado).
## Set cuarto (set_cuarto.js): `cuarto(sc,{ocupante({taparHasta,borde})})` → `{estado,borde,taparHasta}`
estado: `abajo` 0..1 (luz bajo la cama), `rasante` 0..1 (piso), luzCara, borde, destello (sin azul/frontal).
Pared z=-4.7. Cama x±1.62, pies z.35, cabecera -3.95, colcha y2.46; almohada [0,3,-3.45]; hueco negro [0,.95,-2] 3.4×1.9. Mesa de luz+velador [-2.28,0,-2.55] (tapa y2.57). Peluche [1.08,2.55,-1.65]. Ventana luna [1.45,5,-4.45]. Nena sentada: cabeza ≈[0,3.74,-2.15] escala .66 (llamar taparHasta() en ocupante).
Cámara: p[.45,4.35,4.55] l[-.12,3.52,-2.2] f44 → p[.3,1.75,5.9] l[.08,1.3,-.2] f48.
## Set pasillo (set_pasillo.js): `pasillo(sc)` → `{estado,lamparas[5]:{bulbo,l,h}}`
estado: `on` 0..1 (0 apagón), `primera` factor lámpara cercana, `ventana` brillo fondo (1.5; .1 silueta), luzCara, borde, destello.
x±2.45, fondo z=-29 con ventanal [0,4,-28.7], vigas y8.3. Lámparas x-1.3 y5.75, z -.5,-7,-13.5,-20,-26. Mesita [1.95,0,-.9] y1.65.
`apagones(t,[seg,...],largo=.24)` → {on,fase}. `figuraEnFase(figura(),fase 0..3)` → [x,z] (CERCA: z -17,-10.5,-5.2,-.55); agregar `fig.g` a la escena.
Cám. p[.55,3.62,6.1] l[.02,2.6,-5] f48.
## Props
props.js (p=padre): `velador(p,pos)`, `peluche(p,pos,color)`, `bloques(p,[[x,y,z,ry,letra]])`, `tren(p,pos,ry)`, `libro(p,pos,ry,color)`, `marco(p,pos,w,h,seed,rz,ry)`, `ventana(p,pos,w,h,tex,mat,brillo)`, `cortina(p,pos,ancho,alto,mat,±1)`, `puerta(p,pos,ry,color,abierta)`, `regalo(p,pos,[w,h,d],ry,color,cinta0x)`, `arbol(p,pos,alto)`→{g,luces}, `media(p,pos,color,rz)`, `chimenea(p,pos)`→{g,brasas}, `pata(h,mat)`.
props_ep.js: `huellas(sc,ruta=[[x,z]..],n=12,{sep=.25,tam=[.5,1],y=.04})`→grupos[n] · `mesita(sc,pos)` 1.9×1.3, tapa y1.12 · `await telefono(sc,urlFoto|null,{nombre:'PAPÁ',estado})`→grupo .62×1.2, pantalla +z (acostado rotation.x=-PI/2+.06, y=1.2; foto: /build/N/foto.jpg) · `manoTelefono(torso,{mat,puno,hombro,piel})`→brazo (ocultar el brazo normal: brazos[1].ver(false)) · `gordos(mano,k≈1.3)`.
luces.js: `foco(sc,color,i,pos,obj,{ang,pen,dist,decay,sombra})`, `punto(sc,color,i,pos,dist)`, `direccional(sc,color,i,pos,obj)`, `haz(sc,de,a,r0,r1,color,op)`, `polvo(sc,n,min,max)`→f(t), `lucesDeToma(sc)`→f(o).
## Cámaras de 121 (Pulga [0,0,2]; Noel1 [-1.55,0,-.4] ×.9; Noel2 [1.65,0,-.4] ×.92)
| toma | p→l f | luzCara p/a/i |
|-|-|-|
| general de tres (Pulga de espaldas) | [0,2.25,14.6]→[0,2.95,0] 38 | — |
| dos Noel medio | [0,3,10.4]→[0,2.95,0] 44 | [0,4.2,7.5]/[0,2.4,.8]/34 |
| cara Pulga (rot.y=0) | [0,2.35,6.6]→[0,2.1,2] 33 | [-2,3.5,6]/[0,2.2,2]/22 |
| cara Noel1 | [-1.2,3.1,4.6]→[-1.53,3,-.3] 34 | [-3,4,4]/[-1.5,3,0]/14 |
| cara Noel2 | [1.5,3.55,3.9]→[1.65,3.6,-.2] 32 | [1.6,2.2,3.6]/[1.65,3.6,0]/8 |
| ras del piso, pies (cinturon(false), g.rotation.y=.8) | [.6,.5,5.6]→[-.7,.34,-.3] 36 | [-.3,1.8,3]/[-1.3,.2,0]/10, apert 1.2 |
| contrapicado desde la altura de la nena (ocultar Pulga) | N1 [-.9,1.5,5.2]→[-1.5,3,-.3] 34 · N2 [1.1,1.9,6]→[1.65,3.75,-.3] 36 | [-3,3,4]/[-1.5,3,0]/25 |
| picado (huellas) | [-.5,12.2,5.6]→[-.85,0,-1.25] 44 | [.5,9,3]/[-1,0,-.8]/110, color 0xfff0dc |
| reloj | [0,3.6,7.5]→[0,5.3,-5] 40 | — |
B = A ~10 % más cerca.
Punto de vista (sin probar): p=ojos (Pulga y2.2), ocultar al dueño.
## Errores ya cometidos → `python3 ep.py errores ROL` (registro único: .claude/skills/video-3d/ERRORES.md)
- `--uno` sin `--tomas` borra build/N/uno; sin ambos borra build/N/cuadros. Abre 3 navegadores (`--procesos 2`).
## caja_viva.js (122; todo mira a +z)
- `cajaViva()` → `{g,abrir(0..1),ojos(k),dientes(k),respirar(t),crecer(k),tapa,nudo}`: alto ≈2.75 (borde y1.7), ancho 1.95, origen en el piso. Llamar abrir() cada cuadro. `correa()` → `{g,poner(a,b,{tension 0..1,piso}),cortar(k)}`: a=mano (lazo), b=en la caja (local y≈1.75, z≤.6). `apoyar(obj)` → apertura mínima para que la tapa apoye sin atravesar; `subirOjos(dy)`. `coco().traseras` = patas traseras con bisagra; `living().estado({fiesta 0..1, estable})` baja fuegos/árbol (1 = como siempre).
- `etiqueta(nombre)` → `{g,nombre(n),morph(de,a,k),balanceo(rad)}`: 1.9×1.3, origen arriba del cordón (cuelga .3–1.5 hacia abajo); COCO, TOMI, PAPÁ, PULGA.
- `fotoFamilia()` → `{g,estado(n,k)}`: marco 3.7×2.6, origen al centro; n 5|4(sin Coco)|3(sin Tomi)|2(sin papá)|1(solo Pulga)|0; k comprime al siguiente en irse.
- `mediaPie(parent, color, detalle?)` (lib/props_ep.js): media con silueta (caña, talón, punta); origen en el puño, pie hacia +x.
- `mama().mono.visible=true`: moño dorado del regalo en el rodete (apagado por defecto; `caja_viva.js` exporta `oroMono, lazosMono, diente`).
- `mama().cara('impostora',[0,0],k)`: k 0..1 estira la sonrisa hasta la boca de la caja (dientes de papel, ancho de cara) y ojos blancos; `cara('terror')` ojos enormes y boca en grito.
## libro_vivo.js (foto de perfil; mira a +z)
- `libroVivo()` → `{g,sup,inf,abrir(k 0..1),ojos(k 0..1.4),mirar(vMundo)}`: libro-boca bordó, lomo a la izquierda, ancho 2.9, fondo 1.85, origen al fondo y centro de altura; alto .9 cerrado, ≈2 abierto. Girar y≈+.4 y mirar desde arriba ≈.36 rad. Foto/banner: `node marca.cjs`.
## Movimiento (lib/movimiento.js; todo función pura de t; en base() llamar reposo()/sinTaza() a cada personaje ANTES)
- `pista(t,[[t0,v0],[t1,v1]])` curva sin tirones (número o arreglo) — `x = pista(t, [[0, -2], [.6, 0], [1.4, 1]])`
- `resorte(t,t0,{rebote,dur})` 0→1 con rebote — `cab.rotation.z = .2 * resorte(t, .8, {rebote: .2})`
- `sigue(fn,t,retraso,blando)` arrastre (cabeza/manos después del torso) — `cab.rotation.x += sigue(giro, t, .1, .1)`
- `articular(pj)` piernas separadas con rodilla (pulga, tomi, mama, papa; no sobre piernas reagrupadas como en 122) — `const pu = articular(pulga())`
- `caminar(pj,t,{desde,hasta,t0,t1,zancada,brio})` anda/corre sin patinar y frena — `caminar(pu, t, {desde: [0,0,-4], hasta: [0,0,1], t0: .1, t1: 2})`
- `vivo(pj,t,{semilla,cuanto})` respira, pesa, cabecea lento — `vivo(ma, t, {semilla: 5})` (en toda toma quieta)
- `gestoCara(pj,t,[[t0,cara],[t1,cara,mira]])` cambio de cara en 5 cuadros — `gestoCara(pu, t, [[0,'neutra'], [1.1,'sorpresa']])`
- `mirarA(pj,punto,k)` ojos primero, cabeza después (tras gestoCara) — `mirarA(ma, [-4,3,3], pista(t, [[.8,0], [1.9,1]]))`
- Medir sin renderizar: `python3 ep.py fluidez N [a6a,a9b]` (tirones, temblor, congelados, patinaje, todo junto). Demo: `episodios/demo_mov.js` + `python3 montar_demo.py`.
- Papá Noel (noel1/noel2) sirve en `caminar` (pesado y ancho; panza y barba llegan después), `vivo`, `mirarA` y `gestoCara` (neutra, sonrisa, sorpresa, serio)
- Coco: `trotar(co,t,{desde,hasta,t0,t1})`; `vivo` le menea la cola y lo hace olfatear
- `pj.codo = true` dobla la manga en el codo (apagado por defecto). Pelo, moño, barba y falda de mamá arrastran solos en `caminar`/`retroceder`
- Codo redondo: `pj.codo = true` (o `brazo.poner(fin, {doblez: largo})`); `muneca` (radianes) gira la mano en la muñeca, `caminar` ya la arrastra. En `caminar`, el ruedo de noel2 cede ante las botas
- `senalar(pj,t,punto,t0,{hasta})` y `retroceder(pj,t,t0)` (después de colocarlo; la cara va con `gestoCara`). Demo: `demo_mov2.js` + `montar_demo.py --mov2`
- **Caras (lib/caras.js)** REGLA: boca abierta = golpe < 0,7 s (sorpresa, grito) o está hablando; miedo sostenido con boca CERRADA; dos tomas seguidas nunca con la misma cara.
- Caras: `[pu, ma].forEach(rostro)` ANTES de `parpadeo()`; `caraEn(pu, t, [[0,'preocupada'], [1.1,'sorpresa',{dur:.16}], [1.6,'miedo']], {mira:[.2,0]})` (boca 1-2 cuadros después que ojos).
- Caras Pulga: neutra sonrisa risa preocupada miedo trago esfuerzo sorpresa bocanada grito puchero desconfiada alivio aliviada · mamá: neutra sonrisa confundida tierna fija terror (impostora: `cara('impostora',…)`).
- Caras, hablar: después de la cara, `hablar(pu, tg, T, linea, palabraDesde, palabraHasta, {fuerza})` (tg global; 1 normal, 1.6 grito, 0.4 casi sin mover). Lámina: `node render.cjs ep _caras --uno && python3 caras_lamina.py`.
- Puños agarrando algo: ver `punos()` en episodios/122.js (curva `[1.45,1.6,1.5]`, giro ∓1.5, mano a 0.9).
## Set dormitorio (123, set_dormitorio.js): `dormitorio(sc)` → `{estado,TOPE 2.15,HUECO 1.2,PUERTA,reloj,brillo,fondoBajo,ventilador}`; `golpes(t,[t0..])` exportado (segundos desde el último golpe)
- Cama largo en x (±2.75), cabecera +x, z -1.6..1.7, colchón y=TOPE, patas/hueco 0..1.2. Acostado: `g.position(-2.2,2.68,.5)`, `rotation.z=-PI/2` (cabeza +x). Puerta en pared z=-4.2, centro x=-4.6, 2.3×5.5 (abre hacia el pasillo). Cómoda+arbolito x-1.95, reloj 3:00 [1.9,2.53,-2.3], ventilador x1.05 z-3.25, brillo [.75,.05,.55].
- estado(t,o): `calido`, `brilloAbajo`, `puerta` 0..1, `golpe` (s), `luzPasillo`, `pies`, `ronca`, `tapa` (sábana sube), `chispa:false` (oculta la pantallita del brillo), luzCara, borde, destello. `fondoBajo.visible=false` para ver pies al otro lado.
- Cámaras: general p[0,6,15] l[0,2.5,-1] f42 · puerta p[-2.4,3.6,6] l[-4.4,2.4,-4] f44 · rendija p[-3.6,1.3,1.6] l[-4.6,.3,-4] f36 · despertador p[.9,3.9,4.2] l[1.75,3.2,-2.4] f32 · ras hueco p[.4,.75,8] l[.4,1.1,0] f36.
## reloj_celu.js (123)
- `relojMano({r:.17})` → `{g,pantalla(modo,{n,t,luz}),luz}`: modo 'pulso'|'verde'|'apagado'. Eje de muñeca = z (igual que `brazo().mano`), pantalla +y, arriba del texto -z; ≈.36×.42. Cerca: cámara a ~1.5, apert .8.
- `celular123()` → `{g,pantalla(nombre,o),luz}`: .78×1.55, pantalla +z. 'CORRIENDO'{t} · 'MAPA'{punto 0..3 PATIO→COCINA→PASILLO→PIEZA, t, salto≈1..1.4} · 'CHAT'{n 1|2, k 0..1 aparece, escribiendo:true, t} · 'PULSO'{n,t} · 'APAGADA'. o.luz 0..1, o.lado -1 = ilumina la cara que está detrás. Primer plano: cámara a ~4.5, f30, con el fondo libre delante (no metido en la cama).
- Con `pareja.js` (probado): acostado = `P=Group` en [-.1,2.15,.5], `P.rotation.y=-PI/2`, `marido.pj.acostado(1,{lado:1})`; ella `sentadoCama({alto:2.15})` en x -.4, z -.8. Reloj en muñeca: `relojMano({r:brazo.radioMuneca+.012})` y `brazo.muneca.add(rm.g)`.
## lib/pareja.js (123; miran +z)
- `esposa()` alto ≈3.9, ojos y3.30 z.46, hombros ±.37 y2.65 · `marido({palido,agitado})` ≈4.25, ojos y3.57 z.5, hombros ±.52 y2.87; `agitar(k)`, `respirar(t,k)` (después de vivo). Con `rostro/caraEn/hablar`, `vivo/caminar/senalar/mirarA` (ya articulados). Caras ella: neutra sonrisa preocupada desconfiada miedo sorpresa; él: neutra dormido abiertos fijo miedo tierno.
- `brazos[i]` (0 = -x): `poner(fin,{codo,dir,dorso,curva})`, `muneca` (grupo: +z a la mano, +y dorso), `radioMuneca` .052/.07, `marca(true)` = piel clara de la malla (apagada). `mostrarMunecas(k)` antebrazos en alto (va después de la pose). Ella: `melena(t,giro(t))` arrastre del pelo al girar la cabeza.
- Poses (ponen g.rotation y g.position.y: meter `g` en un Group para ubicar): `dePie()`, `sentadoCama({alto,piernas:'colgando'|'estiradas'})` alto = y del colchón (ojos ≈ alto+1.8/1.95; colgando: cadera al borde), `acostado(k 0 boca arriba..1 de costado,{lado,alto})`: origen del Group = colchón bajo la cadera, cabeza a z-1.6/-1.8, pies z+1.8 (cama ≥4.6 de largo); lado 1 mira +x; Group.rotation.y=-PI/2 → mira a cámara, cabeza a +x. Ojos cerrados: cara `dormido`.
- `manoLarga()` → grupo con `salir(k 0..1)` (brazo sale y apoya los dedos uno a uno), `puntas(k)` (solo 3 puntas), `muneca` (ancla reloj, +z a los dedos, +y arriba), `radioMuneca` .085. Origen = borde de la sombra, piso y=0; con k=1 ancho ±.75, puntas hasta z+1.85, muñeca (0,.38,.25); el brazo nace en z-4.6.
- pareja.js (visto en 123): `dePie/sentadoCama` después de `acostado` NO resetean `g.position.x/z`: en base() hacer `g.position.set(0,0,0); g.rotation.set(0,0,0)`. Estos personajes no tienen `cara()`: usar `caraEn(g.pj,…)`. `manoLarga().pj = null` para que `ep.py fluidez` no falle.
- 123 con papeles invertidos: `esposa({palido,agitado})` igual que marido (`agitar(k)`, caras dormido/abiertos/fijo/tierna, pestañas al cerrar); ambos tienen ahora preocupada/sonrisa/etc. Mano que agarra una muñeca: ver `agarrar()` en episodios/123.js. Golpe en la puerta del dormitorio = seco (sin vibración).
## Sets 124 (set_rancho.js, set_llano.js; láminas probadas con Pulga y Coco)
- `rancho(sc)` → `{estado,VENTANA [-1.1,2.7,-3],PUERTA [2.1,0,-3],FAROL,puerta,ventana,vidrio,afuera,mesaFarol,farol,ristra,tinaja,chinchorro}`; pared z=-3, x±4, piso y=0; expo .9 (noche .72). Mover `mesaFarol` mueve su luz.
- estado(t,o): `farol` 0..1 (def 1; .35 con azul=1), `azul`, `vaho`, `rendija` 0..1 (def 1), `llama` 0..1 acostada, `puerta` 0..1 abre hacia adentro (hueco abajo y<.45), `tapa` 0..1 algo ancho se sienta afuera, `lisa:true` tapa la ventana con adobe (sombras chinas), luzCara, borde, destello.
- `llano(sc)` → `{estado,rancho,ventana [-1,2,1.8],palma,luna,hierba}`; rancho 5×3.6×3.5 en 0,0 (cumbrera y5.2), palma [4.2,0,-2], luna [-5,13,-30] (en -4,9 la tapaba el techo); expo .65, cámara far ≥120. estado(t,o): `viento` (1), `ventana` 0..1, `silueta` bool (Pulga en la ventana), `niebla`, `luciernagas`, luzCara, borde. También exporta `adobe(), paja(), flecos(), pasto()`.
## El Silbón (124): lib/silbon.js y lib/props_silbon.js (todo mira a +z)
- `silbon()` alto ≈7.2 (ojos/ala y≈6.2, encorvado), origen en el piso, borde frío propio (`borde(k)`, def 1; NO usar luzCara). `reposo()` en base() y después: `caminar(k pasos)` → devuelve avance (1.5/paso; sumarlo a g.z) o `pasos(t)` (1.6 s/paso) · `agachar(k)` · `sentar(k)` · `doblar(k)` · `silbar(k)` · `mano(k)` palma ofrecida (brazo -x) · `volcar(k)` saco al frente y caen huesos · `saco(v)` · `respirar(t)` (siempre, con tg). Saco al hombro +x. Se combinan en cualquier orden.
- `ala()` → `{g,cab,respirar(t),silbar(k),borde(k)}`: solo sombrero (r≈1.25), cabeza y hombros; origen en el centro de la cabeza (a0b, a4, a11).
- `manoSilbon()` → `{g,salir(k),golpecito(k),palma(k),acomodar(t,k),borde(k)}`: antebrazo que nace en el origen (bajo la puerta) y mano hacia +z hasta ≈3.4, muñeca y .34; `golpecito` 1 = índice en alto, volver a 0 = golpe.
- props_silbon: `hueso({largo:.62,r:.085})` (largo en x, centrado) · `filaHuesos({n:9,paso:.36,hueco:6})` → `{g,poner(k),huesos,hueco,x(i)}` · `huesosRodando({n:4,desde:-1.1})` → `{g,rodar(k)}` · `cartelNumero('203')` → `{g,aparecer(k)}` .34×.2.
- `sombraChina('padre'|'hijo'|'abuelo'|'perro'|'flaca'|'aji',{arma:'vara'|'latigo'})` → `{g,opacidad(k)}` + hijo `bolsa(v)`, abuelo `alzar(k)`, perro `ladrar(k)`, flaca `huir(k)`. Pies en el origen, alto 1.8–3.5, 1 cm delante de la pared. padre y perro miran +x, hijo -x, abuelo y flaca +x.
- `coco()`: `sentado(k)` (≈ mismo lugar, patas traseras dobladas) · `orejas(k)` -1 gachas..1 paradas (después de `cara`) · `hueso(v)` en la boca (usar con `boca(.07)`); `reposo()` deshace sentado y orejas, NO quita el hueso. `vivo` le baja el hocico a ratos.
- rancho (124, ajuste): la ventana tiene capa cercana (matas + pasto alto que se mece) delante del telón; llama del farol en gota vertical. Sentada en el piso: `g.position.y=-.46` + `patas[i].poner(.66,0,0,-.46)` (dy negativo).
## Cadejo (125, lib/cadejo.js; mira a +z; lámina build/cadejo/lamina.png)
- `cadejo({color:'blanco'|'negro'})` ≈ lomo 3.5, orejas ≈5.3, largo ≈5 + cola. En base(): `reposo()`. `caminar(k ciclos)`/`galopar(k)`/`saltar(k 0..1)` devuelven el avance (2.2/ciclo, 5/ciclo, 5.5): sumarlo a g en su rumbo, no patinan. `mirar(yaw,pitch)`, `orejas(-1..1)`, `mandibula(k)`, `gruñir(k)`, `ojos(brillo)`, `cola(t)`, `cadena(t)` (cola y cadena: llamar siempre), `respirar(t)`, `sacudir(k 0..1)`, `barro(k,t)` (1 tapa todo; t anima goteo), `mechon(true)` (oreja -x, blanco sobre el barro), `borde(k)`.
- `cascosSueltos()` → `{g}`: patas de Coco x±.25 con cascos negros, alto 1.6 (cortar arriba del cuadro, a10b). `huellaCasco({tam=1})` → `{g}` .5×.54 en y .02, punta +z (falso Coco tam .55; iluminar fuerte y en picado).
- (125) `agachar(k)` baja cabeza y cuello (acecho; 0..1); `cascoPie(tam)` = un casco suelto para calzar a otro personaje (falso Coco en episodios/125.js, ver `falso()`).
## Set monte (125, set_monte.js; centro en 0,0, se camina en z; cámara far ≥160, expo ≈1.05)
- `monte(sc)` → `{estado,salpicar,burbujas,altura,caminoX(z),borde(z),gancho,rama,luna,grupos}`. `estado(t,{lugar:'camino'|'arroyo'|'bajada', viento, niebla, luciernagas, luna:[x,y,z], lunaK, cam, marco 0..1 (hojas oscuras en las esquinas), calma (agua), luzCara, borde, destello})`. Apoyar con `altura[lugar](x,z)`.
- camino: z -24..+12, ancho ±1.8 (centro `caminoX(z)`), barranca en +x desde `borde(z)`≈3.9 (lado libre para cámara lateral), luna [-5,13,-32]. arroyo: orilla y≈.22 en z>2, agua y=0 en z -5.4..+.8 (hundir al personaje con y<0), barranca detrás; `gancho` (1.3,.66,-.5) rama para el collar; antes de estado, en cada cuadro: `salpicar(t0,[x,0,z])`, `burbujas(k 0..1,[x,0,z])`. bajada: calle ±2.9, y=.12·z, pueblo y campanario hacia -z, monte hacia +z.
## La Llorona y el río (126): lib/llorona.js, lib/set_rio.js (lámina build/llorona/)
- `llorona()` alto ≈6.2 (cara y≈5.35), mira +z, origen en el piso, flota sola. En base(): `reposo()` y `respirar(tg)` (ondea velo, pelo y falda; sin él queda quieta).
- k 0..1, combinables: `llorar` (manos a la cara) · `sonreir` (negativo, hasta -1 = boca de llanto abierta y sin dientes) · `mirar(yaw,pitch)` · `abrirBrazos` · `agachar` (cara a la altura de Pulga) · `arrodillar` · `hundir` (baja 6.6·k; .62 asoma busto) · `velo` (def 1; 0 tapa la cara) · `borde`.
- `estirarBrazo(lado -1|1, objetivoMundo, k)` el brazo se alarga si no llega (colocar g antes) · `deslizar(d, v 0..1)` inclina y arrastra telas; devuelve d para sumar a g.z.
- `rio(sc)` → `{estado,salpicar,bote,altura,agua,PUERTA,luna,grupos}`; cámara far ≥160, expo ≈1. `estado(t,{lugar:'orilla'|'puente'|'pueblo',viento,niebla,luciernagas,calma,luna,lunaK,luzCara,borde,destello})`.
- orilla: caminar en z≥2.6 (y=0; `altura.orilla(x,z)`), agua y=-.15 en z -13..2; Llorona en g.y=-.15. puente: tablero y=0, x±1.3, z±7, agua y=-1.6. pueblo: camino en z, puerta iluminada en `PUERTA` ≈[2.2,0,-7.7].
- Antes de estado() en cada cuadro: `salpicar(t0,[x,0,z],k)` · `bote(x,z,rot,balanceo)` → grupo (largo 3.8, proa +z, piso y≈.1 local); sin llamarlo no se ve.

## Realce de imagen (`lib/realce.js`, desde el 127; se aplica solo a todo material)
- Ajustes por material en `userData`: `relieve` (0 a 1, ruido fino), `piel` (color: activa la luz que atraviesa la piel), `sss` (fuerza, 1), `contorno` (1.8), `sinRealce: true` para dejarlo afuera. Los `bumpMap` de canvas se convierten solos en mapas de normales.
- `sueloReflejo(sc, { y, pos: [x, z], tam: [ancho, largo], fuerza: 0.9, charcos: 1, borroso: 0.25, color })` devuelve la malla (usar `.visible` por lugar). Charcos en calle o barro: charcos 1. Madera encerada o baldosa: charcos 0, borroso 0.6, fuerza 0.5. Uno visible a la vez: cada uno dibuja la escena de nuevo.
- Con `SIN_REALCE=1 node render.cjs ...` se ve un episodio viejo como era. Comprobación: `ep.py tecnicas N`.

## Pantalla de opciones A/B (serie ELEGÍ, desde el 127)
- Partida: `pose()` devuelve `mitadB:'nombre'` y el episodio devuelve `mitades:{nombre:{pose}}` + `cuadro(i,tg,q=tomas[i])`. Arriba se ve la franja central de la toma (y 25 % a 75 % de su cuadro; se corre con `corte` 0..0.5), abajo la de la mitad B. En las dos se mueve la cámara. Cada mitad es apaisada (1080×960): encuadrar para eso. Libre de carteles: arriba de y 270 a 830, abajo de y 1180 a 1560.
- Cartel: `ov:[{tipo:'opciones',a:'ENTRA A LA CASA',ra:'con el limpio',b:'CORRE AL MONTE',rb:'con el embarrado',activa:'A'|'B'|null,cuenta:segundos que faltan o null,de:5}]`. La inactiva se oscurece; con activa 'A' el cartel B no se muestra todavía (`verB:true` lo muestra). Con partida usar `subHasta:0`.
## El Pombero (lib/pombero.js; mira a +z; lámina build/pombero/lamina.png, `node build/pombero/lamina.cjs && python3 build/pombero/armar.py`)
- `pombero()` alto ≈2.9, ojos y≈2.1: `reposo()`, `respirar(t)`, `ojos(0..1.3)`, `sonreir/mandibula/agachar (4 patas)/sentar/comprimir/borde(k)`, `mirar(yaw,pitch)`, `brazo(±1,mundo,k)` (se alarga; colocar g antes), `caminar(pasos)`→avance (.62/paso, sumarlo a g.z).
- `manoPeluda({tam})` → `{g,poner(desde,hasta,{eje,arriba,radio}),cerrar(k)}` (hasta = centro del antebrazo agarrado; arriba = lado del dorso, def. atrás) · `huellaPie(mat?,±1)` · `huellas(sc,[[x,z]..],{ver,sep,tam,y})`→`{g,pasos,ver(k)}`.
- `barroCoco(coco())` → `{poner(k)}`: llamarlo una vez recién creado el Coco; patas, panza, hocico y salpicones; collar limpio. Con `{ nivel: 1 }` (127): mucho más barro, para distinguir dos Cocos a primera vista.
## Set patio (lib/set_patio.js; rancho guaraní de noche, recién llovido; lámina build/patio/lamina.png, probar con `node build/patio/render.cjs`)
- `patio(sc)` → `{estado,altura,PUERTA [.9,0,-6],SENDERO [-5,0,0],reflejo:{patio,monte},luna,grupos}`; cámara far ≥170, expo ≈.9–1. `estado(t,{lugar:'patio'|'monte'|'adentro',farol 0..1 (0 apagón; adentro apaga la vela),puerta 0..1 (abre hacia adentro, luz cálida),viento,niebla,luciernagas,lunaK,luzCara,borde,destello})`; reflejos, goteras y luces se prenden solos según el lugar.
- `reflejo.patio.alReflejar(antes, despues)`: se llaman antes/después de dibujar el charco (ocultar al perro y mostrar otra figura en su lugar). Charco grande centrado en [.6,0,4.7] (z 2.5–7): personaje en [.6,0,3.2], cámara p[.7,4,13.5] l[.5,1.2,3.2] f36.
- Actuar en x±4.5, z -5..+7, y=0. Monte: sendero ±1.6, z -20..+8, charco en z≈2.2. Adentro: cama x -3.4..-.5, puerta con cerradura x≈1.75 z -3.1, vela [.2,1.84,-2.3], ventana [-1.55,3.55,-3.2].

## La miel (128, lib/props_miel.js; mira a +z; lámina build/miel/lamina.png: `node build/miel/lamina.cjs && python3 build/miel/armar.py` desde estilo3d/)
- `frascoMiel()` → `{g,nivel(0..1; .12 = una cucharada),brillo(k),luz}` alto .68, radio .27 · `cuchara()` → `{g,miel(k,caida?)}` largo .62, origen en el mango, pala +z · `vasoLeche()` → `{g,nivel}` alto .44 · `peine()` → `{g}` .56, dientes -y · `pelota()` → `{g,rodar(dist hacia +x),r .22}`.
- `correa({largo:3.2})` → `{g,poner(puntos,conLazo),pasar(k),enBoca(coco(),v),balanceo(rad)}`: `pasar` = origen en la línea de la puerta (afuera z<0), entra primero la chapita; `enBoca` cuelga de la cabeza de Coco (usar `boca(.18,false)`).
- `cocoFalso(coco())` → `{g,co,parar(0..1),caminar(pasos,total?)→avance (.34/paso, sumarlo a g en su rumbo; con total termina en total+1),relamer(0..1),brillo(0..1),reposo(),respirar(t)}`, parado ≈2.6. Cada cuadro: `reposo()`, `co.cara()`, `parar()`, `caminar()`; giros extra de cabeza con `+=` después. No usar `sentado/olfatear/vivo/trotar` parado.
- `otraPulga(pulga())` → `{g,pu,sonrisa(0..1),brillo(0..1),beber(0..1),mostrar(0..1,miel=0),reposo(),vaso,cuchara}`: `pu.cara()` antes de `sonrisa`; quietud = sin `vivo` ni parpadeo. `beber`/`mostrar` usan el brazo +x.
- `sombraPombero({opacidad,borde})` → `{g,opacidad(k),brazo(k)}`: pies en el origen, alto ≈2.6, 1 cm delante de la pared; el brazo llega a x≈4.1 (hacia -x: `g.scale.x=-1`).
- `mamaPeina(mama(),{cabeza:[0,2.08,.98],mesa:[.3,1.72,1.15]})` → `{peinar(t,k),servir(k,nivel),reposo(),peine,cuchara,frasco}` (coords de `mama().g`): `peinar` 1.7 s por pasada, mejor de 3/4 desde +x; `servir` = una cucharada, `mesa` = boca del vaso menos .5 en y (silla, mesa y vaso los pone la escena; ajustar `cabeza` a la silla).
- Movimiento sin medir todavía (solo cuadros quietos): correr `ep.py fluidez` al usarlos.

## Set cocina (128, lib/set_cocina.js; rancho de set_patio; lámina build/cocina/lamina.png)
- `cocina(sc)` → `{estado,grupos:{cocina,afuera},reflejo,…anclas}`; far ≥170, expo 1. `estado(t,{lugar:'cocina'|'afuera', farol 0..1 (0 = luna azul por la ventana; afuera apaga el interior), persiana 0..1 (0 recogida arriba; la misma en los dos), alacena 0..1, llave (vueltas), puerta 0..1 (hacia adentro), lunaK, luzCara, borde, destello})`. Reflejo planar solo en 'afuera'.
- cocina (pared z=-3.4, x -4.6..4.9): MESA [-1.25,1.35,-1.45] · FAROL [-1.85,1.8,-1.15] · SILLA1/2 [-2.65|.15,.87,-1.4] · SOMBRA [-.9,2.8,-3.4] (pared encalada; el personaje va en [-1.25,0,-2.55]) · ALACENA [-3.25,2.4,-2.62] · FRASCO [-3.25,2,-2.98] · VENTANA [1.15,2.6,-3.4] (2.4×2.5) · FUERA_VENTANA [1.15,.44,-4.15] (banco para que el perro asome) · PUERTA [3.45,0,-3.4] · CERRADURA [3.05,1.9,-2.95] · HENDIJA [3.45,.1,-3.4] (alto .24).
- afuera (la puerta queda a la izquierda): VENTANA_A [0,2.6,-3.4] · PUERTA_A/HENDIJA_A [-2.3,0|.1,-3.4] · ADENTRO1/2 [-.55,0,-4.4] / [.55,0,-4.7] · BANCO_A [0,.45,-3.05] · RANCHO_LEJOS [5.3,0,-19].
- Cámaras p→l f: general [0,4,19]→[0,2.6,-2] 44 · mesa [-.6,3.4,9.5]→[-1.2,2.3,-2] 40 · alacena [-2.2,2.9,6]→[-3.2,2.3,-3] 40 · llave [1.2,2.45,-.9]→[3.02,1.9,-2.95] 32 · sombra [-.6,3.2,8.5]→[-1.2,2.5,-2.5] 40 · ventana [1,2.8,6.2]→[1.3,2.4,-3.4] 44 · apaisada [0,3.6,12.5]→[0,2.3,-2] 34 · afuera [.6,3.4,10.5]→[0,2.4,-3.4] 42 · puerta desde afuera [-.9,3.2,12]→[-1.2,2.2,-3.4] 44 · sendero [-.5,3.6,12]→[2.2,2,-6] 46.
- No hacer primer plano de la llave con `puerta`>0 (parece flotar). Preferir planos cerrados: el general 9:16 deja mucha pared y piso.

## Abuela, farol y platito (lib/abuela.js, 129; miran a +z; lámina build/abuela/lamina.png, `node build/abuela/render.cjs && python3 build/abuela/armar.py`)
- `abuela()` alto ≈3.4, ojos y≈2.75: como `mama()` (`reposo/cara/respirar/brazos/ojos`); caras neutra|sonrisa|asustada|seria|quieta; sirve con `rostro/caraEn/hablar`.
- `delantal(bool)`, `manosDelantal(0..1)` (bulto), `manosPeludas(0..1)`, `mechon(0..1)` (se ve en plano medio, de frente o 3/4); `reposo()` apaga manos y mechón, no repone el delantal.
- `farolMano()` → `{g,llama(k,t),luz}` (llamar `llama` cada cuadro); `abuela().sostener(farol.g, 0|1)` lo cuelga de la mano y lo sigue; `sostener(null)` y `farol.g.visible=false` para quitarlo.
- `platitoAzul()` → `{g,miel(0..1)}`: diámetro 0.7, base y=0.
## Props abuela y mañana (129, lib/props_abuela.js; lámina build/props_abuela/lamina.png: `node build/props_abuela/render.cjs && python3 build/props_abuela/armar.py`)
- `escoba()` → `{g,enManos(abuela(),k 0 parada a su lado..1 cruzada)}` (después de reposo/cara) · `plato()` → `{g,humo(t,k)}` r .34 · `platoPerro()` r .37 · `pan()`; base y=0. Escoba: [0,2.3,8]→[0,1.7,0] 30.
- `cocinaDia(sc)` → `{estado(t,o),mantel(k,t),pies(k 1 a la vista..0 escondidos),vasos[pulga,vacía].nivel(v),PIES [-.72,0,-1.02],VASO1 [-1.72,1.37,-1.3],VASO2 [-.55,1.37,-1.17]}`; expo 1. Pulga [-1.55,-.28,-2.38], mamá [-.28,0,-2.42]. set_cocina acepta `dia:true`.
- cocina: servir [-.5,3.3,7.6]→[-.95,1.65,-1.6] 40 · ras [-.2,.75,3.4]→[-.82,.55,-1.2] 36 · vasos [.3,3.5,3.6]→[-.9,1.25,-1.3] 38 · panel 1080×960 [.1,1.5,4.4]→[-.95,.85,-1.3] 34.
- `casaDia(sc)` → `{estado(t,{humo}),CHIMENEA}` [.3,3.2,14.5]→[.5,4.3,-6] 46 · `pastoDia(sc)` → `{estado(t,k huellas de a una),FRASCO}` panel [1.5,3.6,8.6]→[.15,.2,2] 36. Cada escena en su propia THREE.Scene.

## Set abuela (129, lib/set_abuela.js; adobe rosado; lámina build/set_abuela/lamina.png: `node build/set_abuela/render.cjs && python3 build/set_abuela/armar.py` desde estilo3d/)
- `setAbuela(sc)` → `{estado,grupos:{frente,adentro},anclas,reflejo,luna}`; far ≥160, expo 1. `estado(t,{lugar:'frente'|'adentro', luzCara,borde,destello,viento 1 (2 = entran hojas adentro),niebla})`.
- frente: `sombra` null|-1..1 · `matas` 0..1 · `puerta` 0..1 + `cadena` 0|1 (puesta, tope en .42; de afuera solo se ve puesta) · `farol` 0..1. adentro: además `llama` 0..1 acostada · `silla2` balanceo · `bulto` · `respira` · `gira` · `hueco` · `levantar` 0..1 (cae a los pies) · `huellas` 0..7.
- anclas frente (pared z=0): PUERTA [-1.5,0,0] · RENDIJA y.14 · GOLPE [-1.25,2.3,0] · HUECO_PUERTA [-.85,0,-1.35] (abuela en la rendija) · VENTANA [1.6,2.6,0] (2.2×2.5) · ABUELA_VENTANA [1.45,.4,-1.9] · MESA_VENTANA [2.05,1.5,-1.15] · PASTO [.05,0,1.1] · CHARCO [-.4,0,3.9] · MATAS [5,0,2.4].
- anclas adentro (puerta en z=-3.6, paredes x±3.5 de una cara): PUERTA_A [-.6,0,-3.6] · MESA [-2.15,1.4,.1] · FAROL [-2.15,1.75,-.18] · SILLA1/2 [-3|-1.05,1.06,.05|.9] · CAMA [1.98,1.18,-2.53] · CABEZA_BULTO [2.45,1.8,-1.95] · HUECO [2.45,1.4,-1.56] (ojos en z-.08, mostrarlos solo con hueco>.8) · BORDE [2.45,1.7,-1.36] (dedos).
- frente p→l f: general [.6,3.4,16]→[0,2.9,0] 44 · puerta/sombra [.2,2.2,8.4]→[-1.4,1.5,0] 40 (personajes a los costados) · ventana [1,3.9,8.2]→[1.5,2.55,-.4] 40 (Pulga [.6,.12,1]) · rendija [.5,2.6,5]→[-.9,2.25,-.3] 30 · matas [3,2.8,13]→[4.6,1.9,1.5] 40.
- adentro: general [.3,4.6,11.4]→[-.1,1.7,-1.4] 46 · cadena [1.2,3.1,4.2]→[-.45,2.3,-3.4] 40 · mesa [.9,4.4,5.4]→[-1.9,1.35,.2] 40 · bulto [-1.1,3.9,4.8]→[1.6,1.3,-2.1] 40 · hueco [1.7,2.05,2.2]→[2.3,1.45,-1.7] 36 · umbral [-.5,3.7,-7.2]→[-.2,1.7,-1] 44.
