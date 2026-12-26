// Polígonos de exclusión de lotes armados a mano, trazas de rutas rurales y rebajes de cordón
// Acceso a Peyrano (traza real curva de OSM, corta en el borde norte de Iriondo z = -637, incluye la curva S a ~550 m al NE) y Ruta Provincial 18 (curva real OSM)
const ACC_PTS = [[-0.31,-637.0],[-2.3,-1133.0],[-1.2,-1153.7],[0.8,-1162.6],[3.9,-1172.5],[36.3,-1243.1],[47.8,-1272.7],[51.0,-1290.6],[52.7,-1308.4],[53.2,-1327.2],[49.0,-2663.0],[50.5,-2671.7],[54.3,-2680.3],[58.7,-2687.7],[63.8,-2693.5],[68.4,-2697.8]];
const ACC_RAMP_S = [[49.0,-2663.0],[56.2,-2673.4],[62.1,-2677.5],[69.5,-2681.7],[74.0,-2682.8],[78.4,-2682.1],[82.3,-2680.3]];
const ACC_RAMP_N = [[49.0,-2663.0],[48.1,-2676.5],[47.1,-2692.3],[46.9,-2703.4],[45.0,-2713.8],[41.5,-2722.1],[34.6,-2735.8],[29.0,-2744.5]];
const R18_PTS = [[4329.8,-592.0],[2616.8,-1137.4],[1224.5,-1580.9],[1095.4,-1620.0],[1049.2,-1637.9],[1011.1,-1653.7],[966.9,-1676.0],[929.1,-1696.9],[892.9,-1719.8],[855.2,-1746.8],[820.9,-1775.3],[788.8,-1803.8],[761.0,-1834.0],[729.7,-1869.5],[82.3,-2680.3],[68.4,-2697.8],[50.0,-2719.5],[29.0,-2744.5],[-72.4,-2870.8],[-892.7,-3896.1]];
// Zona Cooperativa / Plazoleta del Inmigrante (OSM): RP 20-S de tierra hacia el NO, RP 26-S (pasa junto al cementerio)
const RP20S_PTS = [[-466.6,26.6],[-489.1,16.4],[-579.5,-24.6],[-613.2,-42.6],[-633.3,-55.1],[-649.1,-67.4],[-681.4,-95.6],[-705.6,-119.4],[-726.6,-144.2],[-765.3,-197.3],[-1254.1,-926.1],[-1487,-1270],[-2166.2,-2280.2],[-3188.4,-3804]];
const RP26S_PTS = [[-478.9,66.9],[-737.8,-17.8],[-1180.2,-157.4],[-1330.5,-206.7],[-2166.3,-480.7],[-2755.2,-670.8],[-3129,-796.2]];
const CINCO_ESQ = [[-439.6,-35.8],[-440.2,-43.5]];   // une la curva de Maipú con Dr. Brunet (cruce de 5 esquinas)
const COOP_POLY = [[-492,-82.5],[-492,-12],[-535,-12],[-583,-60],[-583,-98],[-526,-98],[-526,-82.5]];   // predio de la Cooperativa Agríc. Ganad.
const CASA1070_POLY = [[-480, -430], [-398, -430], [-398, -405.5], [-434, -405.5], [-434, -383], [-480, -383]];   // Av. 25 de Mayo 1070 (casa, galería y pileta) + baldío de la esquina de Monguillot + canchita de al lado + Monguillot lado sur hasta Buenos Aires (armados a mano)
const LAV25_POLY = [[-480, -386], [-449, -386], [-449, -350.4], [-480, -350.4]];   // esquina Av. 25 de Mayo y Bv. Lavalle (lado norte): casa de ladrillo con cipreses y pileta (armada a mano)
const LAV25_E_POLY = [[-449, -386], [-437, -386], [-437, -350.4], [-449, -350.4]];   // Bv. Lavalle lado norte, al lado de la esquina de 25 de Mayo: casa del cartel VENDO (armada a mano)
const ACOPIO_POLY = [[-437.5, -413.4], [-398.5, -413.4], [-398.5, -350.4], [-437.5, -350.4]];   // planta de acopio de Bv. Lavalle y Buenos Aires: galpón, silos y maquinaria (armada a mano)
const DESCAMPADO_O_POLY = [[-463.6, 40.7], [-443.5, -24.3], [-433.3, -29.3], [-387.2, -15.9], [-292.6, 16.8], [-282.0, 22.6], [-305.8, 93.7]];   // descampado de pasto del lado NE de las vías, del paso a nivel oeste al alambrado del Semillero (sin desvíos: se cortan en civic.js)
const CHACRA26_POLY = [[-530, 108], [-498, 108], [-498, 134], [-530, 134]];   // chacra de la esquina 25 de Mayo / RP 26-S (galpón de bloques y tinglado): se arma a mano en parque_estacion.js
const SEMILLERO_POLY = [[-280.6, 23.2], [-130.8, 72.0], [-153.3, 141.0], [-303.1, 92.2]];   // planta de silos del Semillero entre las vías y Maipú (alambrado alto; ninguna vía pasa por adentro)
const BRUNET_IND_POLY = [[-282, -39.5], [-257, -39.5], [-257, -16.5], [-282, -16.5]];   // Dr. Brunet lado sur, de la escuela a la esquina de Bv. Independencia (cerco de piedra, chalet de techo azul, esquina con tuyas)
const ESC_BRUNET_POLY = [[-257, -39.5], [-203, -39.5], [-203, -25.5], [-231, -25.5], [-231, -8], [-257, -8]];   // Escuela Secundaria sobre Dr. Brunet y casas hasta la esquina de Santa Fe (armadas a mano)
const CASA_IRI_POLY = [[-52, -624.5], [-13.5, -624.5], [-13.5, -590], [-52, -590]];   // casa grande de ladrillo de Av. Centenario e Iriondo, enfrente de la Shell (armada a mano)
const CENT_O_BOL_POLY = [[-52, -590], [-13.5, -590], [-13.5, -543], [-52, -543]];   // Av. Centenario lado oeste, de la casa de ladrillo de Iriondo a la esquina de Bolívar (armado a mano)
const CENT_O_MONG_BOL_POLY = [[-45, -515], [-30, -515], [-30, -527.5], [-13.5, -527.5], [-13.5, -445.5], [-45, -445.5]];   // Av. Centenario lado oeste, de Monguillot a Bolívar (armado a mano)
const CENT_E_MONG_BOL_POLY = [[13.5, -529.5], [33.0, -529.5], [33.0, -518.0], [27.0, -518.0], [27.0, -485.0], [41.0, -485.0], [41.0, -470.0], [33.0, -470.0], [33.0, -445.5], [13.5, -445.5]];   // Av. Centenario lado este, de Monguillot a Bolívar (armado a mano)
const CENT_BOL_POLY = [[13.5, -582], [89.5, -582], [89.5, -543], [13.5, -543]];   // manzana completa de la Shell (mitad sur: Av. Centenario, Bolívar y Entre Ríos armadas a mano)
const SHELL_POLY = [[12, -628], [89.5, -628], [89.5, -582], [12, -582]];   // Shell de Av. Centenario e Iriondo y patio de camiones hasta Entre Ríos (armado a mano)
const HOGAR_POLY = [[398, -624.5], [428, -624.5], [436, -629], [479.5, -680], [479.5, -543], [398, -543]];   // cuadra San Juan / Iriondo-RP 10-S / Av. 9 de Julio / Bolívar: Hogar de Ancianos y casas de Bolívar (armada a mano)
const HOGAR_SUR_POLY = [[392, -533], [485.5, -533], [485.5, -439.5], [392, -439.5]];   // manzana San Juan / 9 de Julio / Bolívar / Monguillot (generador de casas por tipo)
// RP 10-S (OSM): sale de Iriondo antes de 9 de Julio, dobla en diagonal, recibe a 9 de Julio y sigue de tierra hasta cruzar la Ruta 18
const RP10S_E = [[412, -632.5], [421, -632.8], [429.8, -636], [437.5, -640.8], [482.3, -694.4], [827.7, -1118.5], [842.5, -1140.7], [849.8, -1158.1], [853.8, -1175], [865.4, -1271.1], [870.8, -1284.9], [878.2, -1296], [1224.5, -1580.9], [1747, -2010.3]];
const IRIONDO_TIERRA = [[419, -632.5], [432, -631.2], [450, -630.6], [468, -631], [481, -632.2], [488, -632.5]];   // callecita de tierra: Iriondo sigue derecho hasta 9 de Julio, entre el Hogar y la diagonal
const NUEVE_JULIO_N =[[487.5, -628], [487.8, -679], [486.8, -684.8], [482.3, -694.4]];   // Av. 9 de Julio pasando Iriondo hasta la RP 10-S
const CASITAS_COOP_POLY =[[-492,-82.5],[-526,-82.5],[-526,-98],[-536,-98],[-536,-135],[-492,-135]];   // casitas al norte del Semillero + galpón gris de techo redondo (armados a mano)
const PLAZA_INM = [[-433.3,-42],[-395.5,-42],[-395.5,-30.5]];   // Plazoleta del Inmigrante (triángulo Dr. Brunet / Maipú / Buenos Aires)
const TRI_SEMILLERO_POLY = [[-487,-47],[-440,-47],[-466,26],[-487,17]];   // triángulo verde frente al Semillero Don Enrique (Av. 25 de Mayo / Dr. Brunet / Bv. Ferrocarril NE / RP 20-S)
// Monte de Eucaliptus de Peyrano (OSM way 657068658), continuación de Chacabuco de tierra (way 177488538) y Arroyo del Medio (way 304789153)
const MONTE_POLY = [[878.4,613.7],[974.3,632.6],[1026.0,600.5],[1140.6,697.2],[1251.9,802.0],[1326.3,900.8],[1420.5,1049.0],[1491.5,1181.7],[1528.0,1309.4],[1521.0,1345.4],[1467.0,1360.4],[1447.7,1374.0],[1410.1,1362.6],[1385.1,1372.4],[1329.8,1344.4],[1308.9,1317.9],[1259.7,1344.5],[1223.1,1335.4],[1188.2,1281.1],[1153.6,1264.4],[1117.3,1263.4],[1075.8,1234.0],[1048.3,1245.0],[1030.6,1284.2],[881.2,1273.1],[879.9,979.5]];
const CHACABUCO_EXT = [[487.1,382.5],[674.1,445.3],[712.5,464.1],[795.4,500.1],[893.0,543.3],[994.4,600.2],[1001.2,601.5],[1007.7,601.0],[1012.0,595.4],[1018.8,585.7],[1027.5,574.4],[1034.3,569.3],[1039.8,566.6],[1046.4,565.9],[1303.5,649.2],[1700.0,778.0]];
const ARROYO_PTS = [[313.9,968.7],[474.3,1012.4],[534.4,1068.5],[535.3,1084.5],[511.2,1105.4],[478.9,1135.4],[443.5,1166.0],[428.5,1193.0],[434.4,1234.1],[419.6,1272.8],[379.9,1287.8],[379.1,1311.7],[411.2,1326.4],[460.8,1329.4],[527.2,1333.6],[546.1,1315.4],[647.9,1303.1],[687.0,1302.2],[782.4,1299.6],[837.1,1294.3],[864.8,1289.7],[891.5,1295.3],[906.9,1311.3],[961.7,1316.5],[996.9,1311.8],[1031.1,1321.7],[1055.3,1313.4],[1056.3,1280.1],[1061.2,1254.4],[1086.8,1255.3],[1124.3,1281.6],[1178.1,1290.7],[1202.1,1334.1],[1225.6,1353.4],[1253.3,1387.3],[1282.3,1378.9],[1289.8,1349.7],[1314.0,1348.7],[1370.4,1386.9],[1418.7,1381.0],[1447.1,1390.3],[1475.1,1370.6],[1565.1,1352.0],[1610.8,1359.0],[1626.2,1379.7],[1640.3,1409.4],[1661.6,1431.7],[1695.7,1446.1],[1750.8,1423.4],[1772.6,1389.3],[1794.2,1361.4],[1821.6,1362.6],[1874.4,1396.4],[1894.3,1430.0]];
const PLAZA_SAGRADA_POLY = [[-148.0, 54.4], [-101.8, 54.4], [-101.8, 69.5]];   // Plazoleta de la Sagrada Familia (triángulo La Rioja / Córdoba / Bv. Ferrocarril)
const COOP_FP = [];
const AGUA_POLY = [[105.3, -329.7], [121.2, -329.7], [121.2, -295.8], [105.3, -295.8]];   // lote del tanque de agua potable (Entre Ríos 978 y Bv. Lavalle)
const ESQ_AGUA_POLY = [[63.5, -329.5], [89.6, -329.5], [89.6, -276.5], [63.5, -276.5]];   // casa simétrica de la esquina Bv. Lavalle / Entre Ríos / Plaza SE y lote baldío lindante al sur (enfrente del tanque de agua)
const PLAZA_SE_SUR_POLY = [[13.5, -279.5], [89.6, -279.5], [89.6, -250.5], [13.5, -250.5]];   // mitad sur completa de la manzana de Plaza SE (calle de la plaza, esquina Av. Centenario/San Luis, San Luis y Entre Ríos hasta el baldío)
const QUINTA_POLY = [[-70.4, 95.0], [-95.2, 87.3], [-97, 128], [-78.1, 128]];   // (retirada 5 m de las calles para la cuneta con vereda)   // quinta de la esquina de Maipú (curva) — cercada con enredaderas, invernadero y casetita
const TERM_POLY =[[-56, 150], [15, 150], [15, 176], [-56, 176]];   // Terminal de Ómnibus "Lo del Tío", casita, Almacén de Arébalo y galpón (Av. Centenario y Catamarca, antes de la vía)
const GALP26_POLY = [[-505, 80], [-505, 100.5], [-523.5, 100.5], [-523.5, 80]];   // galpón de ladrillo al arrancar la RP 26-S (entrada con alcantarilla) — se arma aparte
const SANLUIS_E_POLY = [[33.5, -234.5], [90, -234.5], [90, -216], [33.5, -216]];
const ENTRERIOS_O_POLY = [[76, -222.5], [90, -222.5], [90, -153], [76, -153]];
const JUJUY_S_POLY = [[46, -172], [77, -172], [77, -152.5], [46, -152.5]];   // Jujuy (lado sur) entre el galpón de la esquina y Entre Ríos (casas armadas a mano)   // Entre Ríos (lado oeste) entre San Luis y Jujuy (casas armadas a mano)   // San Luis entre el tapial de la esquina de Av. Centenario y Entre Ríos (casas armadas a mano)
const DIABLITO_S_POLY = [[13.5, -125], [36, -125], [36, -50], [13.5, -50]];   // Av. Centenario lado este, de Diablito Bar a la esquina de Dr. Brunet (casas armadas a mano)
const AVC_O_POLY = [[-42, -120], [-13.5, -120], [-13.5, -55.5], [-42, -55.5]];   // Av. Centenario lado oeste, de Jujuy a Dr. Brunet con la Farmacia Ferretti (casas armadas a mano)
const SAGARDUY_POLY = [[-77.5, -409], [-21.5, -409], [-21.5, -400.4], [-77.5, -400.4]];   // calle Sagarduy (tramo norte de la L de la plaza de la Comuna), casas armadas a mano
const BOMB_N_POLY =[[-77.5, -409], [-63.4, -409], [-63.4, -398], [-77.5, -398]];   // sector beige del Cuartel de Bomberos (lado de la plaza)
const MUSEO_POLY =[[-89.6, -372], [-66, -372], [-66, -350.4], [-89.6, -350.4]];   // Museo con su anexo, tanque rojo, fuente y patio con maquinaria (armado a mano)
const CORD_BOMB_POLY =[[-89.6, -409], [-77.5, -409], [-77.5, -398.2], [-89.6, -398.2]];   // Córdoba lado este, casitas crema hasta el Cuartel de Bomberos (armadas a mano)
const MONG_S_POLY =[[-89.6, -429.6], [-34, -429.6], [-34, -409], [-89.6, -409]];   // Monguillot lado sur, del Taller de Mario a la esquina de Córdoba (casas armadas a mano)
const MONG_POLY =[[-38, -429.6], [-13.4, -429.6], [-13.4, -402.4], [-38, -402.4]];   // esquina Av. Centenario y Monguillot (frente a la Comuna): casa de ladrillo, Taller de Mario / tatuajes MatiMarc
const ESCEN_N_POLY =[[41, -429.5], [66.5, -429.5], [66.5, -400.4], [41, -400.4]];   // calle en L de la plaza del escenario, lado norte (baldío a la derecha de la Comuna y casa de la esquina)
const ESCEN_E_POLY = [[63.4, -403], [80, -403], [80, -350.4], [63.4, -350.4]];   // calle en L de la plaza del escenario, lado este (hasta Bv. Lavalle)
const LAV_ER_MONG_POLY = [[66.5, -429.5], [89.6, -429.5], [89.6, -350.5], [66.5, -350.5]];   // mitad este de la manzana del Festival/Comuna: Bv. Lavalle, Entre Ríos y Monguillot (armada a mano)
const CORDOBA_E_POLY =[[-89.6, -114.4], [-70, -114.4], [-70, -80], [-89.6, -80]];   // Córdoba lado este, de Dr. Brunet al Banco Macro (casas armadas a mano)
const BRUNET_S_POLY = [[-89.6, -39.6], [-44, -39.6], [-44, -18], [-89.6, -18]];   // Dr. Brunet lado sur, del playón de Lo del Ariga a la esquina de Córdoba con el Punto Digital (casas armadas a mano)
const ARIGA_POLY =[[-54, -39.6], [-13.4, -39.6], [-13.4, -13], [-54, -13]];   // esquina Av. Centenario y Dr. Brunet (lado sur): vieja estación de servicio con el kiosco "Lo del Ariga" (armada a mano)
const CENT_O_BRUNET_RIOJA_POLY = [[-43, -13], [-13.4, -13], [-13.4, 42.5], [-43, 42.5]];   // Av. Centenario lado oeste, de Lo del Ariga hasta La Rioja + casa de piedra sobre La Rioja (armada a mano)
const CENT_E_BRUNET_RIOJA_POLY = [[13.0, -39.5], [42.0, -39.5], [42.0, -25.0], [38.0, -25.0], [38.0, 18.0], [46.0, 18.0], [46.0, 43.5], [13.0, 43.5]];   // Av. Centenario lado este, de Dr. Brunet hasta La Rioja (armado a mano)
const CENT_E_RIOJA_CAT_POLY = [[13.0, 57.5], [90.0, 57.5], [90.0, 140.5], [13.0, 140.5]];   // Manzana (5,7) completa: Av. Centenario, La Rioja, Entre Ríos (Pilates Gym + casas) y Catamarca (armada a mano)
const CENT_O_RIOJA_CAT_POLY = [[-43.0, 57.5], [-13.0, 57.5], [-13.0, 140.5], [-43.0, 140.5]];   // Av. Centenario lado oeste, de La Rioja hasta Catamarca + vueltas por La Rioja y Catamarca (armado a mano)
const BV_FC_CAT_POLY = [[-55.0, 82.0], [-38.0, 82.0], [-38.0, 141.0], [-65.0, 141.0], [-52.0, 95.0]];   // resto de la manzana Catamarca + Bv. Ferrocarril (SE VENDE, baldío, casa rosa, CCA, casa blanca, casona con balaustrada y tapial premoldeado)
const LA_RIOJA_ESTACION_POLY = [[-93.5, 57.0], [-40.0, 57.0], [-40.0, 85.0], [-60.0, 85.0], [-93.5, 73.5]];   // La Rioja sur (x = -41..-93) + curva norte Bv. Ferrocarril + vieja estación de servicio y gomería (esquina La Rioja / Córdoba / Bv. FC)
const MANZANA_BRUNET_RIOJA_POLY = [[-89.6, -39.6], [-13.4, -39.6], [-13.4, 42.5], [-89.6, 42.5]];   // manzana completa Dr. Brunet / Av. Centenario / La Rioja / Córdoba (armada a mano)
const BRUNET_N_POLY =[[-89.6, -80], [-26, -80], [-26, -55.4], [-89.6, -55.4]];   // Dr. Brunet lado norte, de la Ferretti a la esquina de Córdoba (casas armadas a mano)
const MANZANA_BRUNET_POLY = [[-89.6, -137], [-13.5, -137], [-13.5, -55.4], [-89.6, -55.4]];   // manzana completa Dr. Brunet / Av. Centenario / Jujuy / Córdoba (frentes e interior armados a mano)
const JUJUY_N_POLY =[[-60.8, -137], [-13.5, -137], [-13.5, -118], [-60.8, -118]];   // Jujuy lado norte, del Banco Macro a la esquina de Av. Centenario (casas armadas a mano)
const JUJUY_SO_POLY =[[-89.6, -172], [-56.8, -172], [-56.8, -153], [-89.6, -153]];   // Jujuy lado sur, de la Comisaría a la esquina de Córdoba (casas armadas a mano)
const COMISARIA_POLY =[[-57.5, -172], [-40.6, -172], [-40.6, -153], [-57.5, -153]];   // Comisaría sobre Jujuy, al oeste de la Plaza Malvinas (armada a mano)
const CORREO_N_POLY =[[-48, -234.5], [-13.5, -234.5], [-13.5, -187.3], [-48, -187.3]];   // Av. Centenario lado oeste, del Correo a San Luis (casas armadas a mano)
const SANLUIS_SO_POLY = [[-89.6, -234.5], [-19.3, -234.5], [-19.3, -221.5], [-35.0, -221.5], [-35.0, -183.0], [-48.0, -183.0], [-48.0, -172.0], [-71.5, -172.0], [-71.5, -165.0], [-89.6, -165.0]];   // San Luis lado sur + Córdoba lado este (San Luis a Jujuy) + pulmón interno con pileta en L (armado a mano)
const MALV_POLY =[[-47, -185], [-13, -185], [-13, -152.5], [-47, -152.5]];   // Plaza Islas Malvinas (esquina Jujuy y Av. Centenario, lado oeste) + Correo Argentino (Av. Centenario 821)
const CENT_EAST_POLY =[[13, -234.5], [53, -234.5], [53, -152.5], [13, -152.5]];   // Av. Centenario lado este, de la esquina de Jujuy hasta San Luis (incluye lote de naranjos y AMFAC)
const AMFAC_INT_POLY = [[13, -234.5], [90, -234.5], [90, -152.5], [13, -152.5]];   // manzana completa de AMFAC / Peghi / Soc. Italiana (frentes e interior armados a mano)
const ESC186_POLY = [[-89.6, -300], [-55.5, -300], [-55.5, -250.5], [-89.6, -250.5]];   // Escuela Primaria N° 186 + Escuela Taller N° 167 (sin cajas sueltas de Overture en el patio)
const CORRIENTES_25MAYO_POLY = [[-486, 540], [-392, 540], [-392, 633], [-486, 633]];   // manzana completa Gran Av. 25 de Mayo / Corrientes / Buenos Aires / Av. 3 de Febrero (armada a mano)
const POLIDEPORTIVO_POLY = [[-353, 378], [-231, 378], [-231, 504], [-353, 504]];   // Polideportivo Gral. San Martín (predio completo armado a mano)
const CORDOBA_LAVALLE_SF_MONG_POLY = [[-188, -430.5], [-104.5, -430.5], [-104.5, -349.5], [-188, -349.5]];   // manzana completa Córdoba / Bv. Lavalle / Santa Fe / Monguillot (armada a mano)
const MZ25_OESTE_POLY = [[-483, -331.5], [-394.5, -331.5], [-394.5, -247], [-398, -247], [-398, -55.5], [-483, -55.5]];   // tres manzanas entre Gran Av. 25 de Mayo y Buenos Aires, de Bv. Lavalle a Dr. Brunet (incluye San Luis y Jujuy, que solo excluyen relleno)
const BRUNET_ER_RIOJA_POLY = [[32.0, -40.5], [90.5, -40.5], [90.5, 43.0], [44.0, 43.0], [44.0, 18.0], [38.0, 18.0], [38.0, -25.0], [32.0, -25.0]];   // manzana Dr. Brunet / Entre Ríos / La Rioja (resto este junto a Av. Centenario armada a mano)
const SF_LAV_CORD_SL_POLY = [[-188.0, -330.5], [-104.5, -330.5], [-104.5, -249.5], [-188.0, -249.5]];   // manzana completa Santa Fe / Bv. Lavalle / Córdoba / San Luis (armada a mano)
const LAV_SF_MONG_IND_POLY = [[-283.5, -431.0], [-202.0, -431.0], [-202.0, -349.0], [-283.5, -349.0]];   // manzana completa Bv. Lavalle / Santa Fe / Monguillot / Bv. Independencia (armada a mano)
const IND_LAV_SF_SL_POLY = [[-283.0, -330.5], [-202.0, -330.5], [-202.0, -249.5], [-283.0, -249.5]];   // manzana completa Santa Fe / Bv. Lavalle / Bv. Independencia / San Luis (plaza SE + sector en L armado a mano)
const CEC_POLY = [[-17, -1125], [-14, -1160], [6, -1208], [16, -1236], [-85, -1248], [-102, -1140]];   // Centro Empleados de Comercio de Peyrano (Acceso a Peyrano, lado oeste)
const POLLOS_POLY = [[-105, -1115], [-225, -1115], [-225, -1018], [-105, -1018]];   // Criadero de pollos sobre el Acceso (3 galpones avícolas + casita)
const ACOPIO_ACC_POLY = [[-14, -1010], [-120, -1010], [-120, -920], [-14, -920]];   // Planta de acopio sobre el Acceso (silos, noria, galpón parabólico, balanza y tejido)
const IRI_NO_POLY = [[-76, -692], [-10, -692], [-10, -634], [-76, -634]];   // Esquina NO de Acceso a Peyrano e Iriondo (casa gris moderna con ochava, tapial premoldeado, cactus y quinta trasera)
const LA_IMPERIAL_POLY = [[-187.5, -40.0], [-105.0, -40.0], [-105.0, 42.5], [-187.5, 42.5]];   // Manzana (3,6) completa: Dr. Brunet, Santa Fe, La Rioja y Córdoba (armada a mano)
const IND_BRUNET_SF_POLY = [[-220.0, -40.0], [-202.5, -40.0], [-202.5, 36.0], [-282.5, 36.0], [-282.5, -16.5], [-220.0, -16.5]];   // Manzana (2,6): Santa Fe oeste + Bv. Ferrocarril NE completa hasta BAR + cerco Bv. Independencia (cierra 100% con ESC_BRUNET y BRUNET_IND)
const BRUNET_N_55_POLY = [[13.0, -137.5], [90.0, -137.5], [90.0, -55.0], [13.0, -55.0]];   // Manzana (5,5) completa: Av. Centenario, Dr. Brunet, Entre Ríos, Jujuy e interior (armada a mano)
const BRUNET_SUR_INDBA_POLY = [[-383.0, -40.5], [-302.5, -40.5], [-302.5, 2.5], [-383.0, -25.0]];   // Manzana (1,6) completa: Dr. Brunet sur, Bv. Independencia oeste, Buenos Aires este y Bv. Ferrocarril NE (armada a mano)

// rebajes de cordón: zonas [x0, z0, x1, z1] donde la vereda no frena al auto (entrada a la Shell)
const CAR_OPEN = [[8.8, -630.0, 13.7, -586],
  [-461, -153.5, -456.6, -149], [-398.5, -214.2, -394, -210.8], [-398.5, -203.9, -394, -200.6], [-413.6, -235.5, -408.6, -231],   // entradas de la manzana 25 de Mayo / Jujuy / Buenos Aires / San Luis
  [-415, -141, -411.6, -136.5], [-447.4, -141, -443.6, -136.5], [-466.3, -141, -462.9, -136.5], [-474.6, -141, -470.8, -136.5], [-435.6, -56, -433, -51.8],   // garajes de Jujuy y Dr. Brunet (manzana 25 de Mayo)
  [-398.5, -68.7, -394, -65.5], [-398.5, -74.7, -394, -71.3], [-398.5, -80.6, -394, -77.6], [-398.5, -95.4, -394, -92.2], [-398.5, -106.2, -394, -103.2],   // garajes de Buenos Aires entre Dr. Brunet y Jujuy
  [-14, -604.6, -8.5, -600.2], [-14, -615, -8.5, -612.2], [-45.6, -629, -41, -624],   // garajes y portón de la casa de ladrillo de enfrente de la Shell
  [-14, -589.8, -8.5, -580.3], [-14, -573, -8.5, -568.6],   // portón verde con la cochera de la casa moderna y portón blanco (Av. Centenario oeste)
  [-14, -486.4, -8.5, -482.3], [-14, -503.2, -8.5, -498.3], [-26.8, -531.0, -23.4, -526.5],   // portón madera casa naranja, entrada galpón y garaje casa rosada Bolívar (Av. Centenario oeste Monguillot-Bolívar)
  [8.5, -457.2, 14.2, -454.2], [8.5, -485.2, 14.2, -480.0], [8.5, -502.6, 14.2, -497.5], [8.5, -509.4, 14.2, -505.4], [8.5, -520.8, 14.2, -516.8], [27.5, -531.0, 31.8, -526.5],   // garajes y entradas de Av. Centenario este (Monguillot-Bolívar) y Bolívar
  [13.5, -630, 67, -624],   // playón de la Shell abierto sobre Iriondo
  [8.5, -584.9, 13.7, -579.2],   // portón de chapa al lado de la Shell sobre Av. Centenario
  [37.8, -544.0, 42.8, -539.2], [76.5, -544.0, 88.0, -539.2],   // entradas sobre Bolívar (portón tapial blanco y galpón esquina Entre Ríos)
  [-214.8, -43.5, -211.6, -39.5], [-253.1, -43.5, -250.1, -39.5], [-266.2, -43.5, -263.2, -39.5],   // portones de Dr. Brunet: chapa blanco cerca de Santa Fe, garaje de la casa blanca y portón de madera   // portón de chapa blanco de Dr. Brunet, cerca de la esquina de Santa Fe
  // portones de garaje / pasillos de autos (sin cordón enfrente): Dr. Brunet lado norte y Av. Centenario lado oeste (Jujuy–Brunet)
  [-72.3, -56, -68.7, -49.5], [-42.8, -56, -39.8, -49.5],
  [-14, -115.3, -8.5, -113.5], [-14, -106.2, -8.5, -103.6], [-14, -99.6, -8.5, -96.8], [-14, -96.4, -8.5, -93.6],
  // playón de la vieja estación "Lo del Ariga" (esquina Av. Centenario y Dr. Brunet, lado sur) y portón del edificio de al lado
  [-31, -44.5, -13.5, -38.5], [-14, -39.5, -8.5, -14.0],
  // entradas vehiculares de Av. Centenario oeste (Lo del Ariga -> La Rioja) y portón de madera sobre La Rioja
  [-14, -14.0, -8.5, -11.2], [-14, -7.8, -8.5, -1.6], [-14, 6.2, -8.5, 9.4], [-14, 20.4, -8.5, 23.4], [-14, 31.8, -8.5, 34.4], [-26.2, 41.5, -21.3, 46.0],
  // entradas vehiculares de La Rioja norte (x = -37..-89.5) y Córdoba este (z = 34.5..-19.5): garaje terracota, portón blanco galpón, portón galpón parabólico, cochera blanca
  [-48.0, 41.5, -44.0, 46.0], [-69.0, 41.5, -65.5, 46.0], [-94.2, -1.2, -88.5, 4.2], [-94.2, -19.2, -88.5, -16.0],
  // entradas vehiculares de Av. Centenario este (Dr. Brunet -> La Rioja) y (La Rioja -> Catamarca), y oeste (La Rioja -> Catamarca)
  [8.5, -33.4, 14.2, -23.0], [8.5, -10.2, 14.2, -7.2], [8.5, 3.6, 14.2, 14.8], [8.5, 17.0, 14.2, 20.4],
  [8.5, 93.8, 14.2, 101.2], [8.5, 113.5, 14.2, 117.2],
  [-38.5, 54.0, -34.0, 59.0], [-14.2, 69.8, -8.5, 73.6], [-14.2, 76.5, -8.5, 80.2], [-14.2, 101.0, -8.5, 104.2], [-14.2, 118.4, -8.5, 122.4], [-14.2, 129.2, -8.5, 132.4],
  [-35.2, 139.2, -32.2, 143.2], [-41.8, 139.2, -39.2, 143.2],   // entradas vehiculares sobre Catamarca (lote alambrado / casa rosa)
  [-48.0, 53.5, -42.6, 58.5], [-51.8, 53.5, -48.2, 58.5], [-73.2, 53.5, -70.6, 58.5],   // garajes y portón rojo sobre La Rioja sur
  [-93.5, 53.5, -73.0, 58.5], [-94.0, 54.0, -88.5, 73.5],   // playón abierto de la vieja estación de servicio / gomería (La Rioja y Córdoba)
  // portones de Dr. Brunet lado sur (casa rosada, portón de chapa, galpón, esquina del Punto Digital)
  [-43.5, -44.5, -41, -38.5], [-53.9, -44.5, -51.4, -38.5], [-69.9, -44.5, -66.1, -38.5], [-86.1, -44.5, -83.7, -38.5],
  // portones de Córdoba lado este (portón de chapa acanalada, portón marrón, portón de reja del pasillo)
  [-94.5, -80.1, -88.5, -76.4], [-94.5, -83.6, -88.5, -80.8], [-94.5, -87.4, -88.5, -85.5],
  // Monguillot lado sur: garaje metido, galpón grande y portones oxidados
  [-39.5, -434.5, -36, -428.5], [-66.6, -434.5, -48.5, -428.5],
  [-94.5, -419.4, -88.5, -416.6],   // garaje de la casa de tejas sobre Córdoba
  // Monguillot lado sur entre 25 de Mayo y Buenos Aires: huellas al fondo del pasto y garajes (casa blanca de 2 plantas, garaje blanco, casa de la esquina)
  [-442.5, -434.5, -440, -428.5], [-431.8, -434.5, -428.6, -428.5], [-423.2, -434.5, -420.1, -428.5], [-405.4, -434.5, -402.2, -428.5],
  [-462.2, -350.5, -459.2, -347.5],
  [-432, -350.5, -428, -347.5],   // tranquera de la planta de acopio sobre Bv. Lavalle
  [-398.6, -392, -394.5, -386],
  // portones de San Luis lado sur y Córdoba lado este (San Luis a Jujuy)
  [-43.8, -238.5, -36.8, -234.0], [-48.2, -238.5, -44.8, -234.0], [-60.5, -238.5, -54.5, -234.0], [-72.8, -238.5, -69.8, -234.0],
  [-94.0, -216.4, -89.0, -213.2], [-94.0, -203.8, -89.0, -200.6], [-94.0, -191.2, -89.0, -187.4], [-94.0, -177.8, -89.0, -175.4], [-94.0, -168.4, -89.0, -165.2],
  [424.5, -543.5, 428.5, -539.5], [441, -543.5, 445.5, -539.5], [394.5, -577.5, 398.5, -573.5],   // portones de la cuadra del Hogar de Ancianos (Bolívar y San Juan)
  // entradas vehiculares de manzana Córdoba / Bv. Lavalle / Santa Fe / Monguillot
  [-191.5, -364.8, -186.5, -355.0], [-191.5, -371.8, -186.5, -367.6], [-191.5, -389.0, -186.5, -385.8],   // Santa Fe: galpón parabólico, portón blanco chapa y entrada SUV
  [-179.0, -351.0, -173.8, -347.5], [-151.0, -351.0, -147.2, -347.5], [-145.6, -351.0, -141.4, -347.5], [-135.6, -351.0, -130.8, -347.5], [-130.5, -351.0, -126.6, -347.5],   // Bv. Lavalle: galpón parabólico, garaje ladrillo, casa piedra, portón negro y casa beige
  [-106.5, -370.2, -101.5, -364.2], [-106.5, -390.2, -101.5, -384.6], [-106.5, -421.1, -101.5, -415.8],   // Córdoba: esquina hormigón, garaje/túnel casa crema y galpón ladrillo
  // entradas vehiculares de manzana Dr. Brunet / Entre Ríos / La Rioja (mitad este)
  [37.8, -43.5, 41.0, -39.0], [46.0, -43.5, 49.2, -39.0], [62.0, -43.5, 65.2, -39.0], [66.0, -43.5, 69.0, -39.0], [79.0, -43.5, 81.8, -39.0],   // Dr. Brunet sur
  [89.0, -21.0, 93.5, -18.0], [89.0, -5.8, 93.5, -2.6], [89.0, 7.6, 93.5, 11.0], [89.0, 16.2, 93.5, 18.8], [89.0, 29.2, 93.5, 33.4],   // Entre Ríos oeste
  [44.0, 41.5, 46.8, 46.0], [62.4, 41.5, 64.8, 46.0], [75.8, 41.5, 78.2, 46.0],   // La Rioja norte
  // entradas vehiculares de manzana Santa Fe / Bv. Lavalle / Córdoba / San Luis
  [-160.0, -332.0, -156.5, -329.0], [-149.0, -332.0, -144.8, -329.0], [-144.4, -332.0, -140.2, -329.0], [-129.5, -332.0, -126.2, -329.0], [-116.4, -332.0, -112.8, -329.0],   // Bv. Lavalle norte
  [-106.0, -321.5, -101.5, -317.8], [-106.0, -306.5, -101.5, -302.8], [-106.0, -296.0, -101.5, -292.6], [-106.0, -282.4, -101.5, -279.0], [-106.0, -272.2, -101.5, -268.8],   // Córdoba este
  [-120.8, -251.0, -116.6, -246.5], [-126.4, -251.0, -121.6, -246.5], [-151.2, -251.0, -145.8, -246.5], [-170.0, -251.0, -166.0, -246.5], [-179.2, -251.0, -175.0, -246.5],   // San Luis sur
  [-191.0, -269.5, -186.5, -265.2], [-191.0, -287.2, -186.5, -283.6], [-191.0, -291.5, -186.5, -287.5], [-191.0, -307.2, -186.5, -304.0], [-191.0, -317.2, -186.5, -313.5],   // Santa Fe oeste
  // entradas vehiculares de manzana Bv. Lavalle / Santa Fe / Monguillot / Bv. Independencia
  [-256.2, -434.0, -249.8, -428.5], [-240.0, -352.0, -231.5, -347.5],   // quinta Monguillot y acceso abierto al potrero en Bv. Lavalle
  // entradas vehiculares de manzana Santa Fe / Bv. Lavalle / Bv. Independencia / San Luis
  [-203.5, -321.5, -198.5, -318.2], [-203.5, -301.5, -198.5, -298.0], [-203.5, -291.5, -198.5, -288.2], [-203.5, -280.5, -198.5, -274.0], [-203.5, -263.5, -198.5, -259.5],   // Santa Fe oeste
  [-219.0, -251.0, -215.2, -246.5], [-232.0, -251.0, -228.5, -246.5], [-249.5, -251.0, -245.5, -246.5], [-281.5, -251.0, -277.8, -246.5],   // San Luis sur
  // entradas vehiculares de manzana Santa Fe / Dr. Brunet / Córdoba / La Rioja (Dr. Brunet sur + Santa Fe este)
  [-135.2, -43.5, -131.8, -39.5], [-147.6, -43.5, -143.8, -39.5], [-158.8, -43.5, -156.5, -39.5], [-168.6, -43.5, -164.4, -39.5], [-176.5, -43.5, -173.4, -39.5],
  [-191.0, -10.0, -187.0, -6.5], [-191.0, -5.4, -187.0, -2.0], [-191.0, 17.8, -187.0, 21.8], [-191.0, 24.4, -187.0, 27.6],
  [-171.6, 42.0, -168.6, 46.0], [-158.8, 42.0, -155.4, 46.0], [-154.2, 42.0, -151.2, 46.0], [-141.3, 42.0, -138.3, 46.0], [-128.4, 42.0, -125.6, 46.0],
  [-105.5, 11.6, -101.5, 14.5], [-105.5, -3.5, -101.5, 0.3], [-105.5, -18.2, -101.5, -14.8], [-105.5, -21.8, -101.5, -18.2],
  // entradas vehiculares Manzana (2,6) Santa Fe oeste (garajes SW2, taller SW3, cochera SW4, cochera SW6, garaje SW7)
  [-203.0, -27.2, -199.0, -24.8], [-203.0, -24.1, -199.0, -21.5], [-203.0, -21.5, -199.0, -15.8], [-203.0, -9.5, -199.0, -5.8], [-203.0, 10.2, -199.0, 13.8], [-203.0, 18.7, -199.0, 23.2],
  // entradas vehiculares Manzana (5,7) Entre Ríos oeste (portón ER1, garaje ER1, cochera tinglado ER3) + Catamarca norte (portón ancho galpón, garaje CAT3)
  [89.0, 81.0, 93.5, 84.8], [89.0, 94.0, 93.5, 97.0], [89.0, 118.2, 93.5, 122.0], [44.5, 139.2, 52.0, 143.5], [56.8, 139.2, 60.4, 143.5],
  // entradas vehiculares Manzana (5,5) Dr. Brunet norte (BN1, BN2, BN3 doble garaje, BN4 caoba, BN6 pasillo) + Entre Ríos oeste (BN8, ER2 chalet, ER3 portón blanco, ER6 portón bordó)
  [25.0, -55.8, 28.5, -51.5], [28.5, -55.8, 31.8, -51.5], [42.5, -55.8, 50.2, -51.5], [50.2, -55.8, 53.8, -51.5], [68.8, -55.8, 72.6, -51.5],
  [89.0, -68.6, 93.5, -65.8], [89.0, -72.8, 93.5, -69.5], [89.0, -79.0, 93.5, -76.0], [89.0, -104.2, 93.5, -101.0], [89.0, -117.5, 93.5, -113.8], [89.0, -131.2, 93.5, -128.4],
  // entradas vehiculares Manzana (5,5) Jujuy sur (portones J4 y peluquería J5)
  [51.4, -140.8, 54.4, -136.8], [41.5, -140.8, 46.4, -136.8], [37.4, -140.8, 41.5, -136.8],
  // entradas vehiculares Manzana (1,6) Dr. Brunet sur (portón amarillo, patio malla, tinglado, garaje blanco)
  [-321.6, -43.5, -318.2, -39.2], [-332.8, -43.5, -329.0, -39.2], [-341.2, -43.5, -337.0, -39.2], [-354.4, -43.5, -351.8, -39.2]];

export {
  ACC_PTS,
  ACC_RAMP_S,
  ACC_RAMP_N,
  R18_PTS,
  RP20S_PTS,
  RP26S_PTS,
  CINCO_ESQ,
  COOP_POLY,
  CASA1070_POLY,
  LAV25_POLY,
  LAV25_E_POLY,
  ACOPIO_POLY,
  SEMILLERO_POLY,
  DESCAMPADO_O_POLY,
  CHACRA26_POLY,
  BRUNET_IND_POLY,
  ESC_BRUNET_POLY,
  CASA_IRI_POLY,
  CENT_O_BOL_POLY,
  CENT_O_MONG_BOL_POLY,
  CENT_E_MONG_BOL_POLY,
  CENT_BOL_POLY,
  SHELL_POLY,
  HOGAR_POLY,
  HOGAR_SUR_POLY,
  RP10S_E,
  IRIONDO_TIERRA,
  NUEVE_JULIO_N,
  CASITAS_COOP_POLY,
  PLAZA_INM,
  TRI_SEMILLERO_POLY,
  MONTE_POLY,
  CHACABUCO_EXT,
  ARROYO_PTS,
  PLAZA_SAGRADA_POLY,
  COOP_FP,
  AGUA_POLY,
  ESQ_AGUA_POLY,
  PLAZA_SE_SUR_POLY,
  QUINTA_POLY,
  TERM_POLY,
  GALP26_POLY,
  SANLUIS_E_POLY,
  ENTRERIOS_O_POLY,
  JUJUY_S_POLY,
  DIABLITO_S_POLY,
  AVC_O_POLY,
  SAGARDUY_POLY,
  BOMB_N_POLY,
  MUSEO_POLY,
  CORD_BOMB_POLY,
  MONG_S_POLY,
  MONG_POLY,
  ESCEN_N_POLY,
  ESCEN_E_POLY,
  LAV_ER_MONG_POLY,
  CORDOBA_E_POLY,
  BRUNET_S_POLY,
  ARIGA_POLY,
  CENT_O_BRUNET_RIOJA_POLY,
  CENT_E_BRUNET_RIOJA_POLY,
  CENT_E_RIOJA_CAT_POLY,
  CENT_O_RIOJA_CAT_POLY,
  BV_FC_CAT_POLY,
  LA_RIOJA_ESTACION_POLY,
  MANZANA_BRUNET_RIOJA_POLY,
  BRUNET_N_POLY,
  MANZANA_BRUNET_POLY,
  JUJUY_N_POLY,
  JUJUY_SO_POLY,
  COMISARIA_POLY,
  CORREO_N_POLY,
  SANLUIS_SO_POLY,
  MALV_POLY,
  CENT_EAST_POLY,
  AMFAC_INT_POLY,
  ESC186_POLY,
  CORRIENTES_25MAYO_POLY,
  POLIDEPORTIVO_POLY,
  CORDOBA_LAVALLE_SF_MONG_POLY,
  BRUNET_ER_RIOJA_POLY,
  MZ25_OESTE_POLY,
  SF_LAV_CORD_SL_POLY,
  LAV_SF_MONG_IND_POLY,
  IND_LAV_SF_SL_POLY,
  CEC_POLY,
  POLLOS_POLY,
  ACOPIO_ACC_POLY,
  IRI_NO_POLY,
  LA_IMPERIAL_POLY,
  IND_BRUNET_SF_POLY,
  BRUNET_N_55_POLY,
  BRUNET_SUR_INDBA_POLY,
  CAR_OPEN
};
