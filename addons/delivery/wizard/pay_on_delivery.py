# Part of Odoo. See LICENSE file for full copyright and licensing details.

from odoo import api, fields, models
from odoo.fields import Domain


class PayOnDelivery(models.TransientModel):
    _name = 'pay.on.delivery'

    order_ids = fields.Many2many(comodel_name='sale.order', required=True)
    next_order_id = fields.Many2one(comodel_name='sale.order', compute='_compute_next_order_id')
    amount_on_delivery = fields.Monetary(related='next_order_id.amount_on_delivery')
    currency_id = fields.Many2one(related='next_order_id.currency_id')

    _confirmed_orders_context_key = 'payment_confirmed_order_ids'

    @api.depends_context(_confirmed_orders_context_key)
    def _compute_next_order_id(self):
        orders_pending_confirmation = self.order_ids.filtered_domain(
            Domain([
                ('id', 'not in', self._get_confirmed_order_ids()),
                ('amount_on_delivery', '>', 0),
            ])
        )
        for wizard in self:
            wizard.next_order_id = (wizard.order_ids & orders_pending_confirmation)[:1]

    def action_confirm_next_payment(self):
        """Display a confirmation wizard for each order payment until all are confirmed.

        Since each order requires individual payment confirmation, we sequentially
        display a wizard for each payment before confirming them all.
        """
        confirmed_self = self._with_confirmed_order_ids(self.next_order_id.ids)
        return confirmed_self._get_next_action()

    def _get_next_action(self):
        self.ensure_one()
        if not self.next_order_id:
            return self._get_final_action()
        # While the orders are not all confirmed, keep poping new confirmation wizard.
        return dict(self.get_formview_action(), name=self.env._("Pay on Delivery"), target='new')

    def _get_final_action(self):
        self.ensure_one()
        return self.order_ids.action_confirm_payment_on_delivery()

    @api.model
    def _get_confirmed_order_ids(self):
        return self.env.context.get(PayOnDelivery._confirmed_orders_context_key, [])

    @api.model
    def _with_confirmed_order_ids(self, order_ids):
        return self.with_context(**{
            PayOnDelivery._confirmed_orders_context_key: self._get_confirmed_order_ids() + order_ids
        })
