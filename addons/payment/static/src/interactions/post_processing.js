import { _t } from "@web/core/l10n/translation";
import { browser } from "@web/core/browser/browser";
import { rpc } from '@web/core/network/rpc';
import { registry } from '@web/core/registry';
import { Interaction } from '@web/public/interaction';

export class PaymentPostProcessing extends Interaction {
    static selector = 'div[name="o_payment_status"]';

    setup() {
        // Create a bus listener to trigger post processing
        this.notificationType = 'PAYMENT_TRIGGER_POST_PROCESSING';
        this.busService = this.services.bus_service;
        this.busService.addChannel(this.el.dataset.notificationChannel);
        this.busService.subscribe(this.notificationType, this.triggerPostProcessing.bind(this));
        // Redirect automatically after 7 seconds
        this.redirectTimeout = this.waitForTimeout(() => {
            const landingRoute = this.el.dataset.landingRoute;
            if (landingRoute) {
                this.destroyNotificationListener();
                window.location = landingRoute;
            }
        }, 7000);
        // Make sure bus listener is disposed properly when interaction is destroyed
        this.registerCleanup(this.destroyNotificationListener);
    }

    async triggerPostProcessing() {
        const postProcessingData = await rpc('/payment/post_process', { csrf_token: odoo.csrf_token });
        const { state, landing_route, state_message } = postProcessingData;
        clearTimeout(this.redirectTimeout);
        if (['cancel', 'error'].includes(state)) {
            const defaultErrorMessage = _t("Payment was not successful, please try again.");
            browser.sessionStorage.setItem("errorMessage", state_message || defaultErrorMessage);
        }
        else {
            window.location = landing_route;
        }
    }

    destroyNotificationListener() {
        this.busService.unsubscribe(this.notificationType, this.triggerPostProcessing.bind(this));
        this.busService.deleteChannel(this.el.dataset.notificationChannel);
    }
}

registry
    .category('public.interactions')
    .add('payment.payment_post_processing', PaymentPostProcessing);
