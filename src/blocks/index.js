// Registro de todos los sectores/manzanas modelados a mano (1 archivo por zona = cero conflictos en Git)
import { buildNorteIriondoShell } from './norte_iriondo_shell.js';
import { buildCentroOesteBrunet } from './centro_oeste_brunet.js';
import { buildFestivalMonguillot } from './festival_monguillot.js';
import { buildSurClubesDiablito } from './sur_clubes_diablito.js';
import { buildOesteFerrocarrilRural } from './oeste_ferrocarril_rural.js';
import { buildPlazaSEAgua } from './plaza_se_agua.js';
import { buildManzanaAmfacMalvinas } from './manzana_amfac_malvinas.js';
import { buildSanLuisSurOeste } from './sanluis_sur_oeste.js';
import { buildSurTerminalQuinta } from './sur_terminal_quinta.js';
import { buildHogarSurBolivar } from './hogar_sur_bolivar.js';
import { buildComedorFerroviario } from './comedor_ferroviario.js';
import { buildSemilleroMaipu } from './semillero_maipu.js';
import { buildParqueEstacion } from './parque_estacion.js';
import { buildMonteEucaliptus } from './monte_eucaliptus.js';
import { buildAccesoPosta } from './acceso_posta.js';
import { buildCorrientes25Mayo } from './corrientes_25mayo.js';
import { buildCordobaLavalleSfMong } from './cordoba_lavalle_sf_mong.js';
import { buildBrunetEntreRiosRioja } from './brunet_entrerios_rioja.js';
import { buildManzanas25MayoOeste } from './manzanas_25mayo_oeste.js';
import { buildSantaFeLavalleCordobaSanLuis } from './santafe_lavalle_cordoba_sanluis.js';
import { buildLavalleSfMongInd } from './lavalle_sf_mong_ind.js';
import { buildIndLavalleSfSanLuis } from './ind_lavalle_sf_sanluis.js';

export function buildAllBlocks(ctx) {
  buildNorteIriondoShell(ctx);
  buildCentroOesteBrunet(ctx);
  buildFestivalMonguillot(ctx);
  buildSurClubesDiablito(ctx);
  buildOesteFerrocarrilRural(ctx);
  buildPlazaSEAgua(ctx);
  buildManzanaAmfacMalvinas(ctx);
  buildSanLuisSurOeste(ctx);
  buildSurTerminalQuinta(ctx);
  buildHogarSurBolivar(ctx);
  buildComedorFerroviario(ctx);
  buildSemilleroMaipu(ctx);
  buildParqueEstacion(ctx);
  buildMonteEucaliptus(ctx);
  buildAccesoPosta(ctx);
  buildCorrientes25Mayo(ctx);
  buildCordobaLavalleSfMong(ctx);
  buildBrunetEntreRiosRioja(ctx);
  buildManzanas25MayoOeste(ctx);
  buildSantaFeLavalleCordobaSanLuis(ctx);
  buildLavalleSfMongInd(ctx);
  buildIndLavalleSfSanLuis(ctx);
}
