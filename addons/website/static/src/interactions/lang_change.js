import { Interaction } from "@web/public/interaction";
import { registry } from "@web/core/registry";

export class LangChange extends Interaction {
    static selector = ".js_change_lang";
    dynamicContent = {
        _root: { "t-on-click.prevent.withTarget": this.onLangChangeClick },
    };

    onLangChangeClick(ev, el) {
        // In edit mode, the client action redirects the iframe to the correct
        // location with the chosen language.
        if (document.body.classList.contains("editor_enable")) {
            return;
        }
        const lang = encodeURIComponent(el.dataset.url_code);
        const url = encodeURIComponent(
            el.getAttribute("href").replace(/[&?]edit_translations[^&?]+/, "")
        );
        const hash = encodeURIComponent(window.location.hash);
        window.location.href = `/website/lang/${lang}?r=${url}${hash}`;
    }
}

registry.category("public.interactions").add("website.lang_change", LangChange);
