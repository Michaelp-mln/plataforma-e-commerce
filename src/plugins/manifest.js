import { installPlugin } from '../core/pluginManager.jsx';
import wishlist from './wishlist.jsx';
import promo from './promo.jsx';
import ambience from './ambience.jsx';

// Manifesto de plugins — para criar um novo, exporte { name, version, setup }
// e adicione aqui. Nenhum outro arquivo do host precisa mudar.
[wishlist, promo, ambience].forEach(installPlugin);
