/** @odoo-module alias=root.widget */

import { PublicRoot, createPublicRoot } from "@web/legacy/js/public/public_root";
import lazyloader from "@web/legacy/js/public/lazyloader";

const prom = createPublicRoot(PublicRoot).then(async (rootInstance) => {
    if (window.frameElement) {
        window.dispatchEvent(new CustomEvent("PUBLIC-ROOT-READY", { detail: { rootInstance } }));
    }
    return rootInstance;
});
lazyloader.registerPageReadinessDelay(prom);
export default prom;
