import { Interaction } from "@web/public/interaction";
import { registry } from "@web/core/registry";

/**
 * This interaction is only used in the module website_partnership and can be
 * seen at "/partners". We probably want to remove it at some point.
 */
export class PublishManagement extends Interaction {
    static selector = ".js_publish_management .js_publish_btn";
    dynamicContent = {
        _root: { "t-on-click.prevent": this.onPublishBtnClick },
    };

    async onPublishBtnClick(ev) {
        if (document.body.classList.contains("editor_enable")) {
            return;
        }

        const publishEl = ev.currentTarget.closest(".js_publish_management");
        const result = await this.services.orm.call(
            publishEl.dataset.object,
            "website_publish_button",
            [[parseInt(publishEl.dataset.id)]]
        );
        publishEl.classList.toggle("css_published", result);
        publishEl.classList.toggle("css_unpublished", !result);
        const itemEl = publishEl.closest("[data-publish]");
        if (itemEl) {
            itemEl.dataset.publish = result ? "on" : "off";
        }
    }
}

registry.category("public.interactions").add("website.publish_management", PublishManagement);
